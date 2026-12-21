//COVERAGE_TAG: POST /wepos/v1/settings/access

import { test, expect, request, APIResponse } from '@playwright/test';
import { ApiUtils } from '@utils/apiUtils';
import { endPoints } from '@utils/apiEndPoints';
import { payloads } from '@utils/payloads';
import { auth } from '@utils/interfaces';

const { BASE_URL } = process.env;

/**
 * The legacy (Vue) settings page saves through admin-ajax `wepos_save_settings`,
 * which uses the posted `section` as the option name.
 *
 * `wepos_current_user_can_manage()` passes for anyone holding `manage_wepos`
 * (Dokan vendors, assigned cashiers, roles granted it via Access), so the
 * handler itself must require `manage_woocommerce` and refuse any option
 * outside wePOS's own sections. A role granted `manage_wepos` through Access
 * stands in for the vendor here, since the test site has no Dokan.
 */
test.describe('legacy settings save api test', () => {
    const posManagerRole = 'author';

    let apiUtils: ApiUtils;
    let posManagerId: string;
    let posManagerAuth: auth;
    let originalTagline: string;

    const setPosManagerCaps = async (grant: boolean) => {
        await apiUtils.post(endPoints.updateAccessSettings, {
            data: { [posManagerRole]: { wepos: { access_wepos: grant, manage_wepos: grant } } },
            headers: payloads.adminAuth,
        });
    };

    // wepos_nonce as the POS page localizes it for this user
    const getWeposNonce = async (userAuth: auth): Promise<string> => {
        const response = await apiUtils.request.get(`${BASE_URL}/wepos/`, { headers: userAuth });
        expect(response.ok()).toBeTruthy();
        const localized = (await response.text()).match(/var wepos = (\{.*\});/)?.[1];
        expect(localized, 'POS page localizes the wepos object').toBeTruthy();
        return JSON.parse(localized as string).nonce;
    };

    const ajax = async (userAuth: auth, form: Record<string, string>): Promise<[APIResponse, any]> => {
        const response = await apiUtils.request.post(`${BASE_URL}/wp-admin/admin-ajax.php`, {
            form: { ...form, nonce: await getWeposNonce(userAuth) },
            headers: userAuth,
        });
        // an unhandled PHP error returns HTML, not JSON
        const responseBody = await response.json().catch(() => null);
        return [response, responseBody];
    };

    const saveSettings = (userAuth: auth, section: string, settingsData: string | Record<string, string>) => {
        const form: Record<string, string> = { action: 'wepos_save_settings', section };

        if (typeof settingsData === 'string') {
            form.settingsData = settingsData;
        } else {
            for (const [key, value] of Object.entries(settingsData)) {
                form[`settingsData[${key}]`] = value;
            }
        }

        return ajax(userAuth, form);
    };

    const getTagline = async (): Promise<string> => (await apiUtils.getSiteSettings(payloads.adminAuth)).description;

    test.beforeAll(async () => {
        apiUtils = new ApiUtils(await request.newContext());
        originalTagline = await getTagline();

        await setPosManagerCaps(true);
        const posManager = { ...payloads.createUser(), roles: posManagerRole };
        [, posManagerId] = await apiUtils.createUser(posManager, payloads.adminAuth);
        posManagerAuth = payloads.userAuth(posManager.username, posManager.password);
    });

    test.afterAll(async () => {
        if ((await getTagline()) !== originalTagline) {
            await apiUtils.setSiteSettings({ description: originalTagline }, payloads.adminAuth);
        }
        await apiUtils.deleteUser(posManagerId, payloads.adminAuth);
        await setPosManagerCaps(false);
        await apiUtils.dispose();
    });

    test('pos manager without manage_woocommerce cannot overwrite a site option', { tag: ['@lite'] }, async () => {
        const [response, responseBody] = await saveSettings(posManagerAuth, 'blogdescription', 'wepos-regression-probe');
        expect(response.status()).toBe(401);
        expect(responseBody?.success).toBe(false);
        expect(await getTagline()).toBe(originalTagline);
    });

    test('pos manager without manage_woocommerce cannot save store-wide wePOS settings', { tag: ['@lite'] }, async () => {
        const [response, responseBody] = await saveSettings(posManagerAuth, 'wepos_general', { enable_fee_tax: 'no' });
        expect(response.status()).toBe(401);
        expect(responseBody?.success).toBe(false);
    });

    test('admin cannot save an option outside the wePOS sections', { tag: ['@lite'] }, async () => {
        const [response, responseBody] = await saveSettings(payloads.adminAuth, 'blogdescription', 'wepos-regression-probe');
        expect(response.status()).toBe(400);
        expect(responseBody?.success).toBe(false);
        expect(await getTagline()).toBe(originalTagline);
    });

    test('admin saves only registered fields, sanitized', { tag: ['@lite'] }, async () => {
        const [, current] = await ajax(payloads.adminAuth, { action: 'wepos_get_setting_values' });
        const barcodeField = current?.data?.wepos_general?.barcode_scanner_field || 'sku';

        // wrapping the current value in markup leaves the stored value unchanged once sanitized
        const [response, responseBody] = await saveSettings(payloads.adminAuth, 'wepos_general', {
            barcode_scanner_field: `<b>${barcodeField}</b><script>alert(1)</script>`,
            not_a_wepos_field: 'injected',
        });
        expect(response.status()).toBe(200);
        expect(responseBody?.success).toBe(true);
        expect(responseBody.data.settings.value.barcode_scanner_field).toBe(barcodeField);
        expect(responseBody.data.settings.value).not.toHaveProperty('not_a_wepos_field');
    });
});
