<?php

namespace WeDevs\WePOS\Gateways;

/**
 * Gateway manager
 *
 * @since 1.1.9
 */
class Manager {

    /**
     * Gateway manager
     */
    public function __construct() {
        add_action( 'plugins_loaded', [ $this, 'init_gateways' ], 11, 1 );
        add_filter( 'woocommerce_payment_gateways', [ $this, 'payment_gateways' ] );
        add_filter( 'woocommerce_available_payment_gateways', [ $this, 'hide_pos_gateways_outside_register' ], 999 );
        add_action( 'woocommerce_admin_field_payment_gateways', [ $this, 'hide_pos_gateways_from_payment_settings' ], 1 );
    }

    /**
     * Hide POS gateways from the WooCommerce › Payments list.
     *
     * They are register-only, so listing them among the store's checkout
     * methods only confuses shop owners. WooCommerce fires this action right
     * before it reads the gateway list for the settings screen, so the
     * gateways stay registered everywhere else (orders, refunds, reports).
     * A gateway's own settings section is left alone, so its settings page
     * keeps working. A gateway that supports `wepos_payment_settings` stays
     * listed, see `is_listed_in_payment_settings()`.
     *
     * @since 2.1.0
     *
     * @return void
     */
    public function hide_pos_gateways_from_payment_settings() {
        global $current_section;

        if ( ! apply_filters( 'wepos_hide_gateways_from_payment_settings', true ) ) {
            return;
        }

        $payment_gateways = WC()->payment_gateways();

        if ( ! $payment_gateways || ! is_array( $payment_gateways->payment_gateways ) ) {
            return;
        }

        $pos_classes = array_map( 'strtolower', array_keys( $this->available_gateway() ) );

        foreach ( $payment_gateways->payment_gateways as $key => $gateway ) {
            if ( ! is_object( $gateway ) || ! in_array( strtolower( get_class( $gateway ) ), $pos_classes, true ) ) {
                continue;
            }

            // Viewing this gateway's own settings page: keep it.
            if ( is_string( $current_section ) && in_array( strtolower( $current_section ), [ strtolower( $gateway->id ), strtolower( get_class( $gateway ) ) ], true ) ) {
                continue;
            }

            if ( $this->is_listed_in_payment_settings( $gateway ) ) {
                continue;
            }

            unset( $payment_gateways->payment_gateways[ $key ] );
        }
    }

    /**
     * Whether a POS gateway stays in the WooCommerce › Payments list.
     *
     * POS gateways are hidden from that list. One that needs store-level
     * setup, such as API keys, opts back in by adding `wepos_payment_settings`
     * to its `$supports`, so shop owners can find its settings. It is still
     * kept off the website by `hide_pos_gateways_outside_register()`.
     *
     * @since WEPOS_SINCE
     *
     * @param object $gateway Payment gateway.
     *
     * @return bool
     */
    protected function is_listed_in_payment_settings( $gateway ) {
        return method_exists( $gateway, 'supports' ) && $gateway->supports( 'wepos_payment_settings' );
    }

    /**
     * Keep POS gateways off the website.
     *
     * POS gateways complete orders without taking money, so they are only
     * offered on the register. This covers every gateway registered through
     * `wepos_register_gateway`, whatever its own `is_available()` says.
     *
     * @since 2.1.0
     *
     * @param \WC_Payment_Gateway[] $gateways Available gateways keyed by ID.
     *
     * @return \WC_Payment_Gateway[]
     */
    public function hide_pos_gateways_outside_register( $gateways ) {
        if ( ! is_array( $gateways ) || wepos_is_frontend() ) {
            return $gateways;
        }

        $pos_classes = array_map( 'strtolower', array_keys( $this->available_gateway() ) );

        foreach ( $gateways as $id => $gateway ) {
            if ( is_object( $gateway ) && in_array( strtolower( get_class( $gateway ) ), $pos_classes, true ) ) {
                unset( $gateways[ $id ] );
            }
        }

        return $gateways;
    }

    /**
     * Initialize all gateways
     *
     * @since 1.0.0
     * @since 1.1.9 Refactored to separate manager class
     *
     * @return void
     */
    public function init_gateways() {
        if ( ! $this->is_wc_active() ) {
            return;
        }

        $gateways = $this->available_gateway();

        foreach ( $gateways as $class => $path ) {
            require_once $path;
        }
    }

    /**
     * Is WC active
     *
     * @since 1.0.8
     * @since 1.1.9 Refactored to separate manager class
     *
     * @return bool
     */
    public function is_wc_active() {
        if ( in_array( 'woocommerce/woocommerce.php', apply_filters( 'wepos_active_plugins', get_option( 'active_plugins' ) ) ) ) {
            return true;
        }

        return false;
    }

    /**
     * Add POS gateways
     *
     * @param $gateways
     *
     * @since 1.1.9 Refactored to separate manager class
     *
     * @return array
     */
    public function payment_gateways( $gateways ) {
        $available_gateway = $this->available_gateway();

        // else add default POS gateways
        return array_merge( $gateways, apply_filters( 'wepos_payment_gateway', array_keys( $available_gateway ) ) );
    }

    /**
     * Available Gateway
     *
     * @since 1.0.0
     * @since 1.1.9 Refactored to separate manager class
     *
     * @return array
     */
    public function available_gateway() {
        return apply_filters( 'wepos_register_gateway', [
            'WeDevs\WePOS\Gateways\Cash' => WEPOS_INCLUDES . '/Gateways/Cash.php'
        ] );
    }

}
