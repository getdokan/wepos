import { test, expect, request } from '@playwright/test';
import { ApiUtils } from '@utils/apiUtils';
import { endPoints } from '@utils/apiEndPoints';
import { payloads } from '@utils/payloads';

/**
 * Another plugin can refuse an order by returning a WP_Error from
 * `woocommerce_rest_pre_insert_shop_order_object`. wePOS has to pass that error
 * on instead of treating it as an order. `mu-plugins/reject-order.php` returns
 * the error when the request carries the header below.
 */
test.describe('order rejected by another plugin api test', () => {
    let apiUtils: ApiUtils;
    let orderId: string;

    const rejectHeaders = { ...payloads.adminAuth, 'X-Wepos-Test-Reject-Order': '1' };

    test.beforeAll(async () => {
        apiUtils = new ApiUtils(await request.newContext());
        [, , orderId] = await apiUtils.createOrder(payloads.createProduct(), payloads.createOrder);
    });

    test.afterAll(async () => {
        await apiUtils.dispose();
    });

    test('updating an order returns the original error', { tag: ['@lite'] }, async () => {
        const [response, responseBody] = await apiUtils.put(endPoints.wc.updateOrder(orderId), { data: { customer_note: 'test' }, headers: rejectHeaders }, false);
        expect(response.status()).toBe(403);
        expect(responseBody.code).toBe('test_order_rejected');
    });

    test('creating an order returns the original error', { tag: ['@lite'] }, async () => {
        const [response, responseBody] = await apiUtils.post(endPoints.wc.createOrder, { data: { customer_note: 'test' }, headers: rejectHeaders }, false);
        expect(response.status()).toBe(403);
        expect(responseBody.code).toBe('test_order_rejected');
    });
});
