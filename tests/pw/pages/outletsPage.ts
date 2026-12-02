import { Page } from '@playwright/test';
import { BasePage } from '@pages/basePage';
import { selector } from '@pages/selectors';
import { data } from '@utils/testData';
import { outlet, counter, cashier } from '@utils/interfaces';

// selectors
const wepos = selector.admin.wepos;
const outlets = selector.admin.wepos.outlets;

export class Outlets extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // navigation

    async goToOutlets() {
        // fresh load: the React list only refetches on mount, and specs seed outlets through the API
        await this.gotoFresh(data.subUrls.backend.wepos.outlets);
        await this.toBeVisible(outlets.outletsText);
    }

    // pick an option in a plugin-ui SmartSelect (searchable combobox popover)
    async smartSelect(trigger: string, option: string) {
        await this.click(trigger);
        await this.clearAndType(wepos.smartSelect.searchInput, option);
        await this.click(wepos.smartSelect.option(option));
    }

    // the grid shows 12 outlets per page, oldest first, so outlets a spec just seeded sit on a
    // later page: walk "Next" until the card shows up
    async findOutlet(outletName: string) {
        const card = this.page.locator(outlets.outlet(outletName));
        const next = this.page.locator(outlets.nextPage);
        for (let i = 0; i < 50; i++) {
            if (await card.isVisible()) return;
            if (!(await next.isVisible())) break;
            await Promise.all([this.page.waitForResponse(resp => resp.url().includes(data.subUrls.api.wepos.outlet) && resp.ok()), next.click()]);
            await card.waitFor({ timeout: 2000 }).catch(() => {}); // let the new page render
        }
        await this.toBeVisible(outlets.outlet(outletName));
    }

    // open an outlet card's ••• menu and pick an item
    async openOutletMenu(outletName: string, item: string) {
        await this.findOutlet(outletName);
        await this.click(outlets.outletMoreOption(outletName));
        await this.click(item);
    }

    // outlets render properly
    async outletsRenderProperly() {
        await this.goToOutlets();

        await this.toBeVisible(outlets.addOutlet);

        const noOutlets = await this.isVisible(outlets.noOutletsFound);
        if (noOutlets) {
            console.log('No outlet found');
            return;
        }

        await this.toBeVisible(outlets.outletCount);
        await this.notToHaveCount(outlets.outlets, 0);
        await this.notToHaveCount(outlets.outletBody.outletHeader, 0);
        await this.notToHaveCount(outlets.outletBody.outletTabs, 0);
    }

    // update outlet fields
    async updateOutletFields(outlet: outlet) {
        const location = outlets.outletDetails.outletLocation;
        const contact = outlets.outletDetails.contactDetails;

        await this.clearAndType(outlets.outletDetails.outletName, outlet.outletName);

        // outlet location
        await this.clearAndType(location.address1, outlet.address1);
        await this.clearAndType(location.address2, outlet.address2);
        await this.smartSelect(location.country, outlet.country);
        await this.smartSelect(location.state, outlet.state);
        await this.clearAndType(location.city, outlet.city);
        await this.clearAndType(location.zipCode, outlet.zipCode);

        // contact details
        await this.clearAndType(contact.email, outlet.email);
        await this.clearAndType(contact.phone, outlet.phone);
        await this.clearAndType(contact.website, outlet.website);
    }

    // add outlet
    async addOutlet(outlet: outlet) {
        await this.goToOutlets();
        await this.click(outlets.addOutlet);
        await this.updateOutletFields(outlet);
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.createOutlet);
        await this.goToOutlets();
        await this.findOutlet(outlet.outletName);
    }

    // edit outlet
    async editOutlet(outletName: string, outlet: outlet) {
        await this.goToOutlets();
        await this.openOutletMenu(outletName, outlets.outletMoreOptions.editOutlet);
        await this.updateOutletFields(outlet);
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.updateOutlet);
        await this.toBeVisible(outlets.outlet(outlet.outletName));
    }

    // delete outlet
    async deleteOutlet(outletName: string) {
        await this.goToOutlets();
        await this.openOutletMenu(outletName, outlets.outletMoreOptions.deleteOutlet);
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.confirmDelete);
        await this.notToBeVisible(outlets.outlet(outletName));
    }

    // add counter
    async addCounter(outletName: string, counter: counter) {
        await this.goToOutlets();
        await this.openOutletMenu(outletName, outlets.outletMoreOptions.addCounter);
        await this.clearAndType(outlets.counter.name, counter.name);
        await this.clearAndType(outlets.counter.number, counter.number);
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.counter.addCounter);
        await this.toBeVisible(outlets.outletContent.counter(counter.name));
    }

    // edit counter
    async editCounter(outletName: string, counterName: string, counter: counter) {
        await this.goToOutlets();
        await this.findOutlet(outletName);
        await this.hover(outlets.outletContent.counter(counterName));
        await this.click(outlets.outletContent.editCounter(counterName));
        await this.clearAndType(outlets.counter.name, counter.name);
        await this.clearAndType(outlets.counter.number, counter.number);
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.counter.updateCounter);
        await this.toBeVisible(outlets.outletContent.counter(counter.name));
    }

    // delete counter
    async deleteCounter(outletName: string, counterName: string) {
        await this.goToOutlets();
        await this.findOutlet(outletName);
        await this.hover(outlets.outletContent.counter(counterName));
        await this.click(outlets.outletContent.deleteCounter(counterName));
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.confirmDelete);
        await this.notToBeVisible(outlets.outletContent.counter(counterName));
    }

    // assign a cashier: an existing one found by search, or a new one created from the inline form
    async addCashier(outletName: string, cashier: cashier, existingCashier: boolean = false) {
        const fullName = `${cashier.firstName} ${cashier.lastName}`;

        await this.goToOutlets();
        await this.openOutletMenu(outletName, outlets.outletMoreOptions.addCashier);
        await this.click(outlets.cashier.cashierDropdown);

        if (existingCashier) {
            await this.clearAndType(outlets.cashier.cashierInput, cashier.email);
            await this.click(outlets.cashier.searchedCashier(fullName));
            await this.press('Escape'); // close the multi-select popover, keep the dialog
            await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.cashier.assignCashier);
        } else {
            // an unmatched search opens the "Create New Cashier" form
            await this.clearAndType(outlets.cashier.cashierInput, `no-match-${Date.now()}`);
            const details = outlets.cashier.cashierDetails;
            await this.clearAndType(details.firstName, cashier.firstName);
            await this.clearAndType(details.lastName, cashier.lastName);
            await this.clearAndType(details.email, cashier.email);
            await this.clearAndType(details.password, cashier.password);
            await this.clearAndType(details.phone, cashier.phone);
            await this.clearAndType(details.website, cashier.website);
            // creating from the outlet assigns the new cashier and closes the dialog
            await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, details.create);
            await this.notToBeVisible(outlets.cashier.assignCashier);
        }

        await this.findOutlet(outletName); // the list refetches after assigning
        await this.click(outlets.outletContent.outletCashier(outletName));
        await this.toBeVisible(outlets.outletContent.cashier(fullName));
    }

    // delete cashier
    async deleteCashier(outletName: string, cashierName: string) {
        await this.goToOutlets();
        await this.findOutlet(outletName);
        await this.click(outlets.outletContent.outletCashier(outletName));
        await this.hover(outlets.outletContent.cashier(cashierName));
        await this.click(outlets.outletContent.deleteCashier(cashierName));
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.outlet, outlets.confirmDelete);
        await this.notToBeVisible(outlets.outletContent.cashier(cashierName));
    }
}
