//COVERAGE_TAG: PUT /wepos/v1/customers/(?P<id>[\d]+)

import { test, expect, request } from '@playwright/test';
import { ApiUtils } from '@utils/apiUtils';
import { endPoints } from '@utils/apiEndPoints';
import { payloads } from '@utils/payloads';
import { auth } from '@utils/interfaces';

/**
 * POS operators may update customers through `wepos/v1/customers/<id>`, but the
 * route must only accept customer accounts as its target. Every user here is
 * created for the test, so the site's own accounts are never touched.
 */
test.describe('customer update permission api test', () => {
    const userIds: string[] = [];

    let apiUtils: ApiUtils;
    let shopManagerAuth: auth;
    let staffId: string;
    let staffAuth: auth;
    let staffEmail: string;
    let customerId: string;

    const createUser = async (role: string) => {
        const user = { ...payloads.createUser(), roles: role };
        const [, id] = await apiUtils.createUser(user, payloads.adminAuth);
        userIds.push(id);
        return { id, email: user.email, auth: payloads.userAuth(user.username, user.password) };
    };

    const updateCustomer = (id: string, data: object) => apiUtils.put(endPoints.updateCustomer(id), { data, headers: shopManagerAuth }, false);

    // the original credentials still log in, and the email is the original one
    const expectStaffUnchanged = async () => {
        const [response, responseBody] = await apiUtils.get(`${endPoints.serverUrl}/wp/v2/users/me`, { params: { context: 'edit' }, headers: staffAuth }, false);
        expect(response.status()).toBe(200);
        expect(String(responseBody.id)).toBe(staffId);
        expect(responseBody.email.toLowerCase()).toBe(staffEmail.toLowerCase());
    };

    test.beforeAll(async () => {
        apiUtils = new ApiUtils(await request.newContext());
        shopManagerAuth = (await createUser('shop_manager')).auth;
        ({ id: staffId, auth: staffAuth, email: staffEmail } = await createUser('administrator'));
        ({ id: customerId } = await createUser('customer'));
    });

    test.afterAll(async () => {
        for (const userId of userIds) {
            await apiUtils.deleteUser(userId, payloads.adminAuth);
        }
        await apiUtils.dispose();
    });

    test('shop manager can update a customer', { tag: ['@lite'] }, async () => {
        const [response, responseBody] = await updateCustomer(customerId, { first_name: 'Updated' });
        expect(response.status()).toBe(200);
        expect(responseBody.first_name).toBe('Updated');
    });

    for (const [field, value] of Object.entries({ password: 'changed-password', email: 'changed-email@example.com', first_name: 'Changed' })) {
        test(`shop manager cannot update ${field} of a non-customer`, { tag: ['@lite'] }, async () => {
            const [response, responseBody] = await updateCustomer(staffId, { [field]: value });
            expect(response.status()).toBe(403);
            expect(responseBody.code).toBe('wepos_rest_cannot_update');
            await expectStaffUnchanged();
        });
    }

    test('an id in the body cannot redirect the update to a non-customer', { tag: ['@lite'] }, async () => {
        const [response] = await updateCustomer(customerId, { id: Number(staffId), password: 'changed-password' });
        expect(response.status()).toBe(403);
        await expectStaffUnchanged();
    });

    test('shop manager can change the email of a customer', { tag: ['@lite'] }, async () => {
        const { id } = await createUser('customer');
        const email = payloads.createUser().email.toLowerCase();
        const [response, responseBody] = await updateCustomer(id, { email });
        expect(response.status()).toBe(200);
        expect(responseBody.email).toBe(email);
    });

    // A role granted POS access without `manage_woocommerce` or `list_users`
    // stands in for a vendor, since the test site has no Dokan.
    test.describe('pos operator', () => {
        const operatorRole = 'contributor';

        let operatorAuth: auth;
        let customer: { id: string; email: string; auth: auth };

        const setOperatorCaps = async (grant: boolean) => {
            await apiUtils.post(endPoints.updateAccessSettings, {
                data: { [operatorRole]: { wepos: { access_wepos: grant, manage_wepos: grant }, wc: { create_customers: grant } } },
                headers: payloads.adminAuth,
            });
        };

        const updateAsOperator = (id: string, data: object) => apiUtils.put(endPoints.updateCustomer(id), { data, headers: operatorAuth }, false);

        test.beforeAll(async () => {
            await setOperatorCaps(true);
            operatorAuth = (await createUser(operatorRole)).auth;
            customer = await createUser('customer');
        });

        test.afterAll(async () => {
            await setOperatorCaps(false);
        });

        test('can update the name of a customer', { tag: ['@lite'] }, async () => {
            const [response, responseBody] = await updateAsOperator(customer.id, { first_name: 'Updated', email: customer.email });
            expect(response.status()).toBe(200);
            expect(responseBody.first_name).toBe('Updated');
        });

        for (const [field, value] of Object.entries({ password: 'changed-password', email: 'changed-email@example.com' })) {
            test(`cannot change the ${field} of a customer`, { tag: ['@lite'] }, async () => {
                const [response, responseBody] = await updateAsOperator(customer.id, { [field]: value });
                expect(response.status()).toBe(403);
                expect(responseBody.code).toBe('wepos_rest_cannot_update_login');

                // the original password still logs in
                const [meResponse] = await apiUtils.get(`${endPoints.serverUrl}/wp/v2/users/me`, { headers: customer.auth }, false);
                expect(meResponse.status()).toBe(200);
            });
        }

        test('cannot update a non-customer', { tag: ['@lite'] }, async () => {
            const [response] = await updateAsOperator(staffId, { password: 'changed-password' });
            expect(response.status()).toBe(403);
            await expectStaffUnchanged();
        });

        test('can only read customers', { tag: ['@lite'] }, async () => {
            const read = (id: string) => apiUtils.get(endPoints.updateCustomer(id), { headers: operatorAuth }, false);
            expect((await read(customer.id))[0].status()).toBe(200);
            expect((await read(staffId))[0].status()).toBe(403);

            const [, users] = await apiUtils.get(endPoints.getAllCustomers, { params: { role: 'all', include: `${customer.id},${staffId}` }, headers: operatorAuth });
            expect(users.map((user: { id: number }) => String(user.id))).toEqual([customer.id]);
        });
    });

    test('updating an unknown customer returns 404', { tag: ['@lite'] }, async () => {
        const [response] = await updateCustomer('999999999', { first_name: 'Changed' });
        expect(response.status()).toBe(404);
    });
});
