import { Page } from '@playwright/test';
import { BasePage } from '@pages/basePage';
import { selector } from '@pages/selectors';
import { data } from '@utils/testData';
import { receipt } from '@utils/interfaces';

// selectors
const receipts = selector.admin.wepos.receipts;
const sections = receipts.sections;

// switches turned on by each section's test, by their UI labels
const headerSwitches = [
    'Show Outlet Name',
    'Show Outlet Phone',
    'Show Outlet Email',
    'Show Outlet Website',
    'Show Outlet Address',
    'Show Cashier/Counter Info',
    'Show Order Date',
    'Show Order/Invoice Number',
    'Show Customer Info',
    'Show Vat/Tax Number',
    'Show Order Note',
];
const itemSwitches = ['Show Unit Cost Column', 'Show Discount Row', 'Show Tax Row', 'Show Fee Row', 'Show Shipping Row', 'Show Payment Method'];

export class Receipts extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // navigation

    async goToReceipts() {
        await this.gotoFresh(data.subUrls.backend.wepos.receipts);
        await this.toBeVisible(receipts.receiptsText);
    }

    // sections render collapsed (except Styles); open one if its first row is not on screen
    async ensureSectionIsOpen(section: string, firstRow: string) {
        if (!(await this.isVisible(firstRow))) {
            await this.click(section);
        }
        await this.toBeVisible(firstRow);
    }

    async enableSwitch(label: string) {
        const toggle = this.page.locator(receipts.switch(label));
        if ((await toggle.getAttribute('aria-checked')) !== 'true' && !(await toggle.isChecked().catch(() => false))) {
            await toggle.click();
        }
    }

    async saveReceipt() {
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.receipts, receipts.saveReceipt);
    }

    // receipts render properly
    async receiptsRenderProperly() {
        await this.goToReceipts();

        await this.toBeVisible(receipts.backToOutlets);
        await this.toBeVisible(receipts.saveReceipt);
        await this.toBeVisible(receipts.receiptPreview);

        // logo
        await this.toBeVisible(receipts.logoSectionText);
        await this.toBeVisible(receipts.logoDetails.width);
        await this.toBeVisible(receipts.logoDetails.height);

        // section toggles
        await this.multipleElementVisible(sections);

        // each section's fields
        await this.ensureSectionIsOpen(sections.stylesSection, receipts.input('Heading Font Size (px)'));
        await this.toHaveCount(receipts.styleDetails.padding, 4);
        await this.ensureSectionIsOpen(sections.headerDetailsSection, receipts.switch('Show Outlet Name'));
        await this.ensureSectionIsOpen(sections.itemDetailsSection, receipts.switch('Show Unit Cost Column'));
        await this.ensureSectionIsOpen(sections.footerDetailsSection, receipts.switch('Show Footer section'));
        await this.toBeVisible(receipts.footerDetails.footerText);
    }

    // set receipt logo
    async setReceiptLogo(receipt: receipt['logoDetails']) {
        await this.goToReceipts();
        if (await this.isVisible(receipts.logoDetails.uploadedImage)) {
            // the remove overlay covers the image (opacity-0 until hover) and takes the click
            await this.click(receipts.logoDetails.removeLogo);
            await this.notToBeVisible(receipts.logoDetails.uploadedImage);
        }
        await this.click(receipts.logoDetails.uploadLogo);
        await this.uploadMedia(receipt.logo);
        await this.toBeVisible(receipts.logoDetails.uploadedImage);
        await this.clearAndType(receipts.logoDetails.width, receipt.width);
        await this.clearAndType(receipts.logoDetails.height, receipt.height);
        await this.saveReceipt();
    }

    // set receipt style
    async setReceiptStyle(receipt: receipt['styleDetails']) {
        await this.goToReceipts();
        await this.ensureSectionIsOpen(sections.stylesSection, receipts.input('Heading Font Size (px)'));

        // padding inputs: top, right, bottom, left
        const padding = this.page.locator(receipts.styleDetails.padding);
        await padding.nth(0).fill(receipt.paddingTop);
        await padding.nth(1).fill(receipt.paddingRight);
        await padding.nth(2).fill(receipt.paddingBottom);
        await padding.nth(3).fill(receipt.paddingLeft);
        await this.clearAndType(receipts.input('Heading Font Size (px)'), receipt.headerFontSize);
        await this.clearAndType(receipts.input('Paragraph Font Size (px)'), receipt.paragraphFontSize);
        await this.saveReceipt();
    }

    // set receipt header details
    async setReceiptHeaderDetails(receipt: receipt['headersDetails']) {
        await this.goToReceipts();
        await this.ensureSectionIsOpen(sections.headerDetailsSection, receipts.switch('Show Outlet Name'));

        // labels only render while their switch is on
        for (const label of headerSwitches) {
            await this.enableSwitch(label);
        }
        await this.clearAndType(receipts.input('Phone Label'), receipt.phoneLabel);
        await this.clearAndType(receipts.input('Email Label'), receipt.emailLabel);
        await this.clearAndType(receipts.input('Cashier Name Label'), receipt.cashierNameLabel);
        await this.clearAndType(receipts.input('Counter Name Label'), receipt.counterNameLabel);
        await this.clearAndType(receipts.input('Invoice/Order ID Label'), receipt.invoiceIdLabel);
        await this.clearAndType(receipts.input('Customer Name Label'), receipt.customerNameLabel);
        await this.clearAndType(receipts.input('Customer ID Label'), receipt.counterIdLabel);
        await this.clearAndType(receipts.input('Vat/Tax Label'), receipt.taxLabel);
        await this.clearAndType(receipts.input('Vat/Tax Number'), receipt.taxNumber);
        await this.saveReceipt();
    }

    // set receipt item details
    async setReceiptItemDetails(receipt: receipt['itemDetails']) {
        await this.goToReceipts();
        await this.ensureSectionIsOpen(sections.itemDetailsSection, receipts.switch('Show Unit Cost Column'));

        for (const label of itemSwitches) {
            await this.enableSwitch(label);
        }
        await this.clearAndType(receipts.input('Product Column Label'), receipt.productColumnLabel);
        await this.clearAndType(receipts.input('Unit Cost Column Label'), receipt.unitCostColumnLabel);
        await this.clearAndType(receipts.input('Quantity Column Label'), receipt.quantityColumnLabel);
        await this.clearAndType(receipts.input('Total Column Label'), receipt.totalColumnLabel);
        await this.saveReceipt();
    }

    // set receipt footer details
    async setReceiptFooterDetails(footerText: string) {
        await this.goToReceipts();
        await this.ensureSectionIsOpen(sections.footerDetailsSection, receipts.switch('Show Footer section'));

        await this.enableSwitch('Show Footer section');
        await this.clearAndType(receipts.footerDetails.footerText, footerText);
        await this.saveReceipt();
    }
}
