import { Page } from '@playwright/test';
import { BasePage } from '@pages/basePage';
import { selector } from '@pages/selectors';
import { data } from '@utils/testData';

// selectors
const reports = selector.admin.wepos.reports;
const filters = reports.filters;

// filter trigger per action, plus the label of its "no filter" option (user selects clear instead)
const filterMap: Record<string, { trigger: string; allLabel?: string; searchable: boolean }> = {
    'by-outlet': { trigger: filters.filterByOutlet, allLabel: 'All Outlets', searchable: false },
    'by-paymentMethod': { trigger: filters.filterByPaymentMethod, allLabel: 'All Methods', searchable: false },
    'by-customer': { trigger: filters.filterByCustomer, searchable: true },
    'by-cashier': { trigger: filters.filterByCashier, searchable: true },
};

export class Reports extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // navigation

    async goToReports() {
        await this.gotoFresh(data.subUrls.backend.wepos.reports);
        await this.toBeVisible(reports.reportText);
    }

    // reports render properly
    async reportsRenderProperly() {
        await this.goToReports();

        // filter bar
        const { filterInput, result, allOption, clear, ...filterTriggers } = filters;
        await this.multipleElementVisible(filterTriggers);

        // summary cards and widgets
        await this.multipleElementVisible(reports.overview);
        await this.multipleElementVisible(reports.widgets);
    }

    // filter reports: pick a value and wait for the summary to refetch with it
    async filterReports(input: string, action: string, clearFilter = true) {
        const filter = filterMap[action];
        await this.goToReports();

        await this.click(filter.trigger);
        if (filter.searchable) {
            await this.clearAndType(filters.filterInput, input);
        }
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.paymentSummary, filters.result(input));
        await this.toContainText(filter.trigger, input);

        clearFilter && (await this.clearFilter(action));
    }

    // clear a filter: back to its "all" option, or empty for the user selects
    async clearFilter(action = 'by-paymentMethod') {
        const filter = filterMap[action];
        await this.click(filter.trigger);
        if (filter.allLabel) {
            await this.clickAndWaitForResponse(data.subUrls.api.wepos.paymentSummary, filters.allOption(filter.allLabel));
            await this.toContainText(filter.trigger, filter.allLabel);
        } else {
            // user selects carry an inline "Clear" control on the trigger
            await this.press('Escape');
            await this.clickAndWaitForResponse(data.subUrls.api.wepos.paymentSummary, filters.clear(filter.trigger));
        }
    }
}
