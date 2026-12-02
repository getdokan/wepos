import { Page, expect } from '@playwright/test';
import { BasePage } from '@pages/basePage';
import { selector } from '@pages/selectors';
import { data } from '@utils/testData';

// selectors
const licenseAdmin = selector.admin.wepos.license;

export class LicensePage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // navigation

    async goToLicense() {
        await this.goIfNotThere(data.subUrls.backend.wepos.license);
        await this.toBeVisible(licenseAdmin.licenseText);
    }

    // Serve an unlicensed status to this page only, so the activation form renders without
    // touching the stored license option: other pro specs run in parallel and lose every pro
    // REST route the moment that option goes invalid.
    async mockUnlicensedStatus() {
        await this.page.route(/\/wepos\/v1\/license\/status/, route =>
            route.fulfill({
                json: { success: true, status: { is_valid: false, data: { key: '', status: 'deactivate' }, expiry_days: 0, source_id: '', has_key: false } },
            }),
        );
    }

    // license render properly
    async adminLicenseRenderProperly() {
        await this.goToLicense();
        await this.toBeVisible(licenseAdmin.licenseActivationText);
        await this.toBeVisible(licenseAdmin.activateSection.licenseKeyInput);
        await this.toBeVisible(licenseAdmin.activeBadge);
        await this.toBeVisible(licenseAdmin.deactivateLicense);
        await this.toBeVisible(licenseAdmin.refreshLicense);
        await this.toBeVisible(licenseAdmin.licenseExpiry);
    }

    // activate license
    async activateLicense(key: string, type = 'correct') {
        if (type !== 'correct') {
            await this.mockUnlicensedStatus();
        }
        await this.goToLicense();
        const alreadyActivated = await this.isVisible(licenseAdmin.deactivateLicense);
        if (alreadyActivated) {
            console.log('License already activated!!');
            return;
        }

        await this.clearAndType(licenseAdmin.activateSection.licenseKeyInput, key);
        const response = await this.clickAndWaitForResponse(data.subUrls.api.wepos.licenseActivate, licenseAdmin.activateSection.activateLicense, type === 'correct' ? 200 : 400);

        if (type === 'correct') {
            await this.toBeVisible(licenseAdmin.activeBadge);
            await this.toBeVisible(licenseAdmin.refreshLicense);
        } else {
            const { message } = await response.json();
            expect(message).toBeTruthy();
            await this.toBeVisible(licenseAdmin.errorMessage(message));
        }
    }

    // refresh license
    async refreshLicense() {
        await this.goToLicense();
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.licenseStatus, licenseAdmin.refreshLicense);
        await this.toBeVisible(licenseAdmin.activeBadge);
    }

    // deactivate license
    async deactivateLicense() {
        await this.goToLicense();
        await this.click(licenseAdmin.deactivateLicense);
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.licenseDeactivate, licenseAdmin.confirmDeactivate);
        await this.toBeVisible(licenseAdmin.activateSection.activateLicense);
        await this.notToBeVisible(licenseAdmin.refreshLicense);
    }
}
