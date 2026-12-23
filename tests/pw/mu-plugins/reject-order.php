<?php
/**
 * Test helper: rejects a REST order the way another plugin would, by returning
 * a WP_Error before wePOS runs its own callbacks on the same filter.
 */
add_filter(
    'woocommerce_rest_pre_insert_shop_order_object',
    function ( $order, $request ) {
        if ( ! $request->get_header( 'X-Wepos-Test-Reject-Order' ) ) {
            return $order;
        }

        return new WP_Error( 'test_order_rejected', 'Rejected by the test helper.', [ 'status' => 403 ] );
    },
    5,
    2
);
