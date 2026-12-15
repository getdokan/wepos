<?php
namespace WeDevs\WePOS\REST;

/**
* Payment API Controller
*/
class PaymentController extends \WC_REST_Orders_Controller {

    /**
     * Endpoint namespace
     *
     * @var string
     */
    protected $namespace = 'wepos/v1';

    /**
     * Route name
     *
     * @var string
     */
    protected $base = 'payment';

    /**
     * Whether a register payment is being processed right now.
     *
     * @since WEPOS_SINCE
     *
     * @var bool
     */
    protected static $processing_pos_payment = false;

    /**
     * Whether the current call stack is inside a register payment request.
     *
     * POS gateways (Cash, Card, ...) complete orders without taking money,
     * so they must only run when the register asks them to.
     *
     * @since WEPOS_SINCE
     *
     * @return bool
     */
    public static function is_processing_pos_payment() {
        return self::$processing_pos_payment;
    }

    /**
     * Register all routes related with payment
     *
     * @since 1.1.2
     *
     * @return void
     */
    public function register_routes() {
        register_rest_route( $this->namespace, '/' . $this->base . '/gateways', array(
            array(
                'methods'  => \WP_REST_Server::READABLE,
                'callback' => array( $this, 'get_available_gateways' ),
                'permission_callback' => array( $this, 'get_gateways_permissions_check' ),
                'args'     => $this->get_collection_params()
            ),
        ) );

        register_rest_route( $this->namespace, '/' . $this->base . '/process', array(
            array(
                'methods'             => \WP_REST_Server::CREATABLE,
                'callback'            => array( $this, 'process_payment' ),
                'permission_callback' => array( $this, 'payment_permissions_check' ),
                'args'                => $this->get_collection_params()
            ),
        ) );
    }

    /**
     * Process payment permission callback
     *
     * Besides the capability check, the order being paid is resolved and
     * passed to the `wepos_rest_payment_check_permissions` filter so
     * integrations (e.g. Dokan) can scope the request to orders the
     * current user is allowed to act on.
     *
     * @since 1.0.2
     * @since 2.0.3 Resolves the order and passes `$request` and `$order` to the permission filter.
     *
     * @param \WP_REST_Request $request Full details about the request.
     *
     * @return bool|\WP_Error
     *
     */
    public function payment_permissions_check( $request ) {
        $hasPermission = true;

        if ( ! current_user_can( 'publish_shop_orders' ) ) {
            $hasPermission = false;
        }

        $order = $hasPermission ? wc_get_order( absint( $request['id'] ) ) : false;

        if ( $hasPermission && ! $order instanceof \WC_Order ) {
            return new \WP_Error( 'wepos_rest_invalid_order', __( 'No order found', 'wepos' ), array( 'status' => 404 ) );
        }

        if ( ! apply_filters( "wepos_rest_{$this->base}_check_permissions", $hasPermission, $request, $order ) ) {
            return new \WP_Error( 'wepos_rest_cannot_create', __( 'Sorry, you cannot access this resources.', 'wepos' ), array( 'status' => rest_authorization_required_code() ) );
        }

        return true;
    }

    /**
     * Payment gateways list permission callback
     *
     * @since WEPOS_SINCE
     *
     * @param \WP_REST_Request $request Full details about the request.
     *
     * @return bool|\WP_Error
     */
    public function get_gateways_permissions_check( $request ) {
        $has_permission = wepos_user_can_access_pos()
            || current_user_can( 'publish_shop_orders' )
            || current_user_can( 'manage_woocommerce' );

        if ( ! apply_filters( "wepos_rest_{$this->base}_gateways_check_permissions", $has_permission, $request ) ) {
            return new \WP_Error( 'wepos_rest_cannot_view', __( 'Sorry, you cannot access this resources.', 'wepos' ), array( 'status' => rest_authorization_required_code() ) );
        }

        return true;
    }

    /**
     * Get available gateways
     *
     * @since 1.0.0
     *
     * @return \WP_Error|\WP_HTTP_Response|\WP_REST_Response
     */
    public function get_available_gateways( $request ) {
        $available_gateways = wepos()->gateways->available_gateway();
        $gateways = [];

        foreach ( $available_gateways as $class => $path ) {
            $gateways[] = new $class;
        }

        return rest_ensure_response( $gateways );
    }

    /**
     * Return calculate order data
     *
     * @since 1.0.0
     *
     * @return \WP_Error|\WP_HTTP_Response|\WP_REST_Response
     */
    public function process_payment( $request ) {
        $available_gateways = wepos()->gateways->available_gateway();
        $chosen_gateway = '';

        if ( empty( $request['id'] ) ) {
            return new \WP_Error( 'no-order-id', __( 'No order found', 'wepos' ), [ 'status' => 401 ] );
        }

        foreach ( $available_gateways as $class => $path ) {
            $gateway = new $class;

            if ( $gateway->id == $request['payment_method'] ) {
                $chosen_gateway = $gateway;
            }
        }

        if ( empty( $chosen_gateway->id ) ) {
            return new \WP_Error( 'no-payment-gateway', __( 'No payment gateway found for processing this payment', 'wepos' ), [ 'status' => 401 ] );
        }

        self::$processing_pos_payment = true;

        try {
            $process_payment = $chosen_gateway->process_payment( $request['id'] );
        } finally {
            self::$processing_pos_payment = false;
        }

        return rest_ensure_response( $process_payment );
    }

}
