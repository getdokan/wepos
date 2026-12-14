<?php
namespace WeDevs\WePOS\REST;

/**
 * REST Manager Handler
 */
class Manager {

    /**
     * Class dir and class name mapping
     *
     * @var array
     */
    protected $class_map;

    /**
     * Load autometically
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function __construct() {
        $this->class_map = apply_filters( 'wepos_rest_api_class_map', array(
            WEPOS_INCLUDES . '/REST/PaymentController.php'  => '\WeDevs\WePOS\REST\PaymentController',
            WEPOS_INCLUDES . '/REST/SettingController.php'  => '\WeDevs\WePOS\REST\SettingController',
            WEPOS_INCLUDES . '/REST/AccessController.php'   => '\WeDevs\WePOS\REST\AccessController',
            WEPOS_INCLUDES . '/REST/TaxController.php'      => '\WeDevs\WePOS\REST\TaxController',
            WEPOS_INCLUDES . '/REST/CustomerController.php' => '\WeDevs\WePOS\REST\CustomerController',
            WEPOS_INCLUDES . '/REST/ProductController.php'  => '\WeDevs\WePOS\REST\ProductController',
            WEPOS_INCLUDES . '/REST/CouponController.php'   => '\WeDevs\WePOS\REST\CouponController',
        ) );

        // Init REST API routes.
        add_action( 'rest_api_init', array( $this, 'register_rest_routes' ), 10 );
        add_filter( 'woocommerce_rest_prepare_product_object', [ $this, 'product_response' ], 10, 3 );
        add_filter( 'woocommerce_rest_prepare_product_variation_object', [ $this, 'product_response' ], 10, 3 );
        add_filter( 'woocommerce_rest_prepare_product_cat', [ $this, 'category_response' ], 10, 3 );
        add_filter( 'woocommerce_rest_prepare_tax', [ $this, 'tax_response' ], 10, 3 );
        add_filter( 'woocommerce_rest_pre_insert_shop_order_object', [ $this, 'validate_item_stock_before_order' ], 10, 3 );
        add_filter( 'woocommerce_rest_pre_insert_shop_order_object', [ $this, 'convert_inclusive_line_totals' ], 20, 3 );
        add_action( 'woocommerce_rest_set_order_item', [ $this, 'apply_selected_variation_attributes' ], 10, 2 );
    }

    /**
     * Register REST API routes.
     *
     * @since 1.0.0
     */
    public function register_rest_routes() {
        foreach ( $this->class_map as $file_name => $controller ) {
            require_once $file_name;
            $controller = new $controller();
            $controller->register_routes();
        }
    }

    /**
     * Modify product response for variations
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function product_response( $response, $product, $request ) {
        global $_wp_additional_image_sizes;
        $data           = $response->get_data();
        $type           = isset( $data['type'] ) ? $data['type'] : '';
        $variation_data = [];
        $tax_display_on_cart = get_option( 'woocommerce_tax_display_cart', 'excl' );

        if ( 'variable' == $type ) {
            foreach( $data['variations'] as $variation ) {
                $variation_api_class = new \WC_REST_Product_Variations_Controller();
                $response = $variation_api_class->get_item(
                    [
                        'id'         => $variation,
                        'product_id' => $variation,
                        'context'    => 'view'
                    ]
                );
                $variation_data[] = $response->get_data();
            }
        }

        $regular_price = $product->get_regular_price();
        $sale_price    = $product->get_sale_price();
        $decimals      = wc_get_price_decimals();
        $show_incl_tax = 'incl' === $tax_display_on_cart;

        // Compute tax per-price so sale and regular lines each report their own tax.
        $regular_excl_tax = (float) wc_get_price_excluding_tax( $product, [ 'price' => $regular_price ] );
        $regular_incl_tax = (float) wc_get_price_including_tax( $product, [ 'price' => $regular_price ] );
        $regular_tax      = $regular_incl_tax - $regular_excl_tax;

        // Sale price may be empty when the product is not on sale.
        $sale_excl_tax = '' === $sale_price ? 0.0 : (float) wc_get_price_excluding_tax( $product, [ 'price' => $sale_price ] );
        $sale_incl_tax = '' === $sale_price ? 0.0 : (float) wc_get_price_including_tax( $product, [ 'price' => $sale_price ] );
        $sale_tax      = $sale_incl_tax - $sale_excl_tax;

        $effective_tax   = $product->is_on_sale() ? $sale_tax : $regular_tax;
        $regular_display = $show_incl_tax ? $regular_excl_tax + $regular_tax : $regular_excl_tax;
        $sale_display    = $show_incl_tax ? $sale_excl_tax + $sale_tax : $sale_excl_tax;

        $data['variations']            = $variation_data;
        $data['tax_amount']            = wc_format_decimal( $effective_tax, $decimals );
        $data['regular_display_price'] = wc_format_decimal( $regular_display, $decimals );
        $data['sales_display_price']   = wc_format_decimal( $sale_display, $decimals );
        $data['barcode']               = $product->get_meta( '_wepos_barcode' );

        if ( ! empty( $data['images'] ) ) {
            foreach ( $data['images'] as $key => $image) {
                $image_urls = [];
                foreach ( $_wp_additional_image_sizes as $size => $value ) {
                    $image_info = wp_get_attachment_image_src( $image['id'], $size );
                    $data['images'][$key][$size] = $image_info[0];
                }
            }
        }

        $response->set_data( $data );

        return $response;
    }

    /**
     * Added some param in tax return
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function tax_response( $response, $tax, $request ) {
        $data = $response->get_data();
        $data['percentage_rate'] = \WC_Tax::get_rate_percent( $tax->tax_rate_id );
        $response->set_data( $data );
        return $response;
    }

    /**
     * Added some param in category return
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function category_response( $response, $category, $request ) {
        $data = $response->get_data();
        $data['parent_id'] = $category->parent ? $category->parent : null;
        $response->set_data( $data );
        return $response;
    }

    /**
     * Validate Stock in order item
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function validate_item_stock_before_order( $order, $request, $creating ) {
        $items = $order->get_items();

        foreach ( $items as $item ) {
            $product = $item->get_product();

            // Custom/misc lines have no product and no stock to validate.
            if ( ! $product ) {
                continue;
            }

            $is_manage_stock      = $product->get_manage_stock();
            $is_backorder_allowed = $product->get_backorders();

            if ( ! $is_manage_stock || 'no' !== $is_backorder_allowed ) {
                return $order;
            }

            // Stock this order already took (held / updated orders) is still available to it.
            $stock_quantity = $product->get_stock_quantity() + (int) $item->get_meta( '_reduced_stock' );
            $order_quantity = $item->get_quantity();

            if ( $order_quantity > $stock_quantity ) {
                throw new \WC_REST_Exception( 'woocommerce_rest_invalid_product_quantity', sprintf( __( 'The item %s already out of stock. Please remove this from cart', 'wepos' ), $product->get_name() ), 400 );
            }
        }

        return $order;
    }

    /**
     * Save the cashier's picks for "Any" variation attributes on the order line.
     *
     * WC_Order_Item_Product::set_product() copies the variation's own attributes,
     * which are empty for "Any" (e.g. size = ""). The POS posts the picked values
     * as `_wepos_selected_attributes`; write them as the same attribute meta the
     * WooCommerce checkout stores (taxonomy term slug, or the custom value).
     *
     * @since WEPOS_SINCE
     *
     * @param \WC_Order_Item $item   Order item being created or updated.
     * @param array          $posted Posted line item data.
     *
     * @return void
     */
    public function apply_selected_variation_attributes( $item, $posted ) {
        if ( ! $item instanceof \WC_Order_Item_Product ) {
            return;
        }

        $raw = $item->get_meta( '_wepos_selected_attributes', true );

        if ( '' === $raw ) {
            return;
        }

        // Transport only: never keep it on the order line.
        $item->delete_meta_data( '_wepos_selected_attributes' );

        $variation = $item->get_variation_id() ? wc_get_product( $item->get_variation_id() ) : null;
        $selected  = is_string( $raw ) ? json_decode( $raw, true ) : $raw;

        if ( ! $variation instanceof \WC_Product_Variation || ! is_array( $selected ) ) {
            return;
        }

        $parent = wc_get_product( $variation->get_parent_id() );

        if ( ! $parent ) {
            return;
        }

        // Map the labels the POS shows ("Size") to attribute keys ("pa_size" / "size").
        // "Any" attributes arrive with id 0, so the label is the only reliable link.
        $keys_by_label = [];
        foreach ( $parent->get_attributes() as $parent_attribute ) {
            if ( ! $parent_attribute instanceof \WC_Product_Attribute ) {
                continue;
            }

            $key = sanitize_title( $parent_attribute->get_name() );

            $keys_by_label[ wc_attribute_label( $parent_attribute->get_name(), $parent ) ] = $key;
            $keys_by_label[ $parent_attribute->get_name() ]                              = $key;
        }

        $variation_attributes = $variation->get_variation_attributes( false );

        foreach ( $selected as $attribute ) {
            if ( ! is_array( $attribute ) || empty( $attribute['name'] ) || ! isset( $attribute['option'] ) || '' === (string) $attribute['option'] ) {
                continue;
            }

            $option   = wc_clean( (string) $attribute['option'] );
            $meta_key = ! empty( $attribute['id'] )
                ? wc_attribute_taxonomy_name_by_id( absint( $attribute['id'] ) )
                : ( $keys_by_label[ (string) $attribute['name'] ] ?? '' );
            $taxonomy = ( $meta_key && taxonomy_exists( $meta_key ) ) ? $meta_key : '';

            // Only fill attributes the variation leaves open ("Any"); never override a fixed one.
            if ( ! $meta_key || ! array_key_exists( $meta_key, $variation_attributes ) || '' !== (string) $variation_attributes[ $meta_key ] ) {
                continue;
            }

            if ( $taxonomy ) {
                $term = get_term_by( 'name', $option, $taxonomy );
                $term = $term ? $term : get_term_by( 'slug', sanitize_title( $option ), $taxonomy );

                if ( ! $term ) {
                    continue;
                }

                $option = $term->slug;
            }

            $item->update_meta_data( $meta_key, $option );
        }
    }

    /**
     * Net out bundled tax from POS line item totals when prices include tax.
     *
     * WC order line totals are always tax-exclusive, but the POS frontend
     * posts line totals in entry mode — the raw (gross) product price when the
     * store enters prices inclusive of tax. Without this conversion WC adds
     * tax on top of the gross amount and the order is taxed twice.
     *
     * Only payloads that explicitly post line totals are converted: the legacy
     * Vue frontend omits `total`/`subtotal`, letting WC derive the correct net
     * price itself, and must not be netted a second time.
     *
     * @since WEPOS_LITE_SINCE
     *
     * @param \WC_Order        $order    The order being saved.
     * @param \WP_REST_Request $request  Request data.
     * @param bool             $creating True when creating, false when updating.
     *
     * @return \WC_Order
     */
    public function convert_inclusive_line_totals( $order, $request, $creating ) {
        if ( empty( $request['line_items'] ) || ! wc_tax_enabled() || ! wc_prices_include_tax() ) {
            return $order;
        }

        $is_pos_order = false;

        foreach ( (array) ( $request['meta_data'] ?? [] ) as $meta ) {
            $key   = is_array( $meta ) ? ( $meta['key'] ?? '' ) : ( $meta->key ?? '' );
            $value = is_array( $meta ) ? ( $meta['value'] ?? '' ) : ( $meta->value ?? '' );

            if ( '_wepos_is_pos_order' === $key && $value ) {
                $is_pos_order = true;
                break;
            }
        }

        if ( ! $is_pos_order ) {
            return $order;
        }

        // Gross totals are only posted explicitly; payloads without them (legacy
        // Vue frontend) already carry WC-derived net totals.
        $posts_gross_totals = false;
        $posted_ids         = [];
        foreach ( (array) $request['line_items'] as $posted_item ) {
            if ( is_array( $posted_item ) && isset( $posted_item['total'] ) ) {
                $posts_gross_totals = true;

                if ( ! empty( $posted_item['id'] ) ) {
                    $posted_ids[] = absint( $posted_item['id'] );
                }
            }
        }

        if ( ! $posts_gross_totals ) {
            return $order;
        }

        foreach ( $order->get_items() as $item ) {
            // Only net lines posted in this request (by id, or new unsaved lines);
            // untouched lines of a partial update already hold net totals.
            if ( $item->get_id() && ! in_array( $item->get_id(), $posted_ids, true ) ) {
                continue;
            }

            $product   = $item->get_product();
            $tax_class = $item->get_tax_class();

            if ( $product ) {
                if ( ! $product->is_taxable() ) {
                    continue;
                }
            } else {
                // Custom/misc line — tax config travels in _wepos_pos_data meta.
                $pos_data = json_decode( (string) $item->get_meta( '_wepos_pos_data' ), true );

                if ( ! is_array( $pos_data ) || 'taxable' !== ( $pos_data['tax_status'] ?? 'taxable' ) ) {
                    continue;
                }

                $tax_class = $pos_data['tax_class'] ?? $tax_class;
            }

            // Prices entered inclusive of tax are defined against base rates.
            $rates = \WC_Tax::get_base_tax_rates( $tax_class );

            if ( empty( $rates ) ) {
                continue;
            }

            $total_tax    = array_sum( \WC_Tax::calc_inclusive_tax( (float) $item->get_total(), $rates ) );
            $subtotal_tax = array_sum( \WC_Tax::calc_inclusive_tax( (float) $item->get_subtotal(), $rates ) );

            $item->set_total( (float) $item->get_total() - $total_tax );
            $item->set_subtotal( (float) $item->get_subtotal() - $subtotal_tax );
        }

        return $order;
    }
}
