import { ConsoleMessage, Page, expect } from '@playwright/test';
import { BasePage } from '@pages/basePage';
import { selector } from '@pages/selectors';
import { data } from '@utils/testData';
import { helpers } from '@utils/helpers';
import { productDetails, customerDetails, cashierProfileDetails, paymentGateway, responseBody } from '@utils/interfaces';

const { WEPOS_PRO } = process.env;

// selectors
const wepos = selector.admin.wepos;
const pos = selector.admin.wepos.viewPos;
const posReact = selector.admin.wepos.posReact;

export class Pos extends BasePage {
    outlet: string;
    counter: string;

    constructor(page: Page, outlet = '', counter = '') {
        super(page);
        this.outlet = outlet;
        this.counter = counter;
    }

    // navigation

    async goToPos(outlet = this.outlet, counter = this.counter) {
        await this.goIfNotThere(data.subUrls.backend.wepos.viewPos);
        // pro asks the cashier for an outlet and counter once per browser session
        await this.posReactLoginOrHome();
        if (WEPOS_PRO && (await this.isVisible(posReact.loginForm))) {
            await this.click(posReact.outlet);
            await this.click(posReact.option(outlet));
            await this.click(posReact.counter);
            await this.click(posReact.option(counter));
            await this.click(posReact.login);
        }
        await this.toBeVisible(posReact.productSearch);
    }

    // wait until the React POS settles on either the login form or the sale screen
    async posReactLoginOrHome() {
        await this.page.locator(`${posReact.loginForm}, ${posReact.productSearch}`).first().waitFor();
    }

    async gotoPosSubmenu(submenu: string) {
        await this.goToPos();
        await this.goto(submenu);
    }

    // click and wait for a write (POST/PUT/PATCH/DELETE) to an endpoint
    async clickAndWaitForWrite(subUrl: string, selector: string) {
        const [response] = await Promise.all([
            this.page.waitForResponse(resp => resp.url().includes(subUrl) && resp.request().method() !== 'GET'),
            this.page.locator(selector).click(),
        ]);
        expect(response.ok()).toBeTruthy();
        return response;
    }

    // type into a DataViews search box and wait for the list to refetch
    async searchDataView(searchInput: string, text: string, subUrl: string) {
        await Promise.all([this.page.waitForResponse(resp => resp.url().includes(subUrl) && resp.url().includes('search=')), this.clearAndType(searchInput, text)]);
    }

    // open a DataViews row's ⋮ menu and pick an action
    async rowAction(row: string, action: string) {
        await this.click(posReact.rowActions(row));
        await this.click(posReact.menuItem(action));
    }

    // pos render properly
    async posRenderProperly() {
        await this.goToPos();

        // search product
        await this.toBeVisible(pos.searchProduct);
        await this.toBeVisible(pos.searchType('Product'));
        await this.toBeVisible(pos.searchType('Scan'));

        // category
        await this.toBeVisible(pos.categoryDropdown);

        // layout style
        await this.toBeVisible(pos.layoutStyle('grid'));
        await this.toBeVisible(pos.layoutStyle('list'));

        // product container
        await this.toBeVisible(pos.productContainer);

        // customer
        await this.toBeVisible(pos.searchCustomer);
        await this.toBeVisible(pos.addNewCustomer);

        // more option
        await this.toBeVisible(pos.moreOption);

        // cart
        await this.toBeVisible(pos.cart.cart);

        // subtotal
        await this.toBeVisible(pos.cart.subtotal);

        // cart options
        await this.toBeVisible(pos.cart.addDiscount);
        await this.toBeVisible(pos.cart.addFee);
        await this.toBeVisible(pos.cart.addNote);

        // pay now
        await this.toBeVisible(pos.cart.payNow);
    }

    // search product
    async searchProduct(productName: string) {
        await this.goToPos();
        await this.click(pos.searchType('Product'));
        await this.clearInputField(pos.searchProduct);
        await this.type(pos.searchProduct, productName);
        await this.toBeVisible(pos.searchedProduct(productName));
    }

    // filter product
    async filterProducts(categoryName: string) {
        await this.goToPos();
        await this.click(pos.categoryDropdown);
        await this.click(pos.uncategorized);
        await this.toBeVisible(pos.selectedCategory(categoryName));
    }

    // toggle layout
    async toggleLayout(style: string) {
        await this.goToPos();
        await this.click(pos.layoutStyle(style));
        await this.toContainClass(pos.productContainer, style);
    }

    // search customer
    async searchCustomer(customerEmail: string) {
        await this.goToPos();
        await this.clearInputField(pos.searchCustomer);
        await this.type(pos.searchCustomer, customerEmail);
        await this.toContainText(pos.searchedCustomer, customerEmail);
    }

    async updateCustomerFields(customerDetails: customerDetails) {
        await this.clearAndType(pos.customerDetails.firstName, customerDetails.firstName);
        await this.clearAndType(pos.customerDetails.lastName, customerDetails.lastName);
        await this.clearAndType(pos.customerDetails.email, customerDetails.email);
        await this.clearAndType(pos.customerDetails.address1, customerDetails.address1);
        await this.clearAndType(pos.customerDetails.address2, customerDetails.address2);

        await this.click(pos.customerDetails.countryDropdown);
        await this.clearAndType(pos.customerDetails.countryInput, customerDetails.country);
        await this.click(pos.customerDetails.searchedCountry);

        await this.click(pos.customerDetails.stateDropdown);
        await this.clearAndType(pos.customerDetails.stateInput, customerDetails.state);
        await this.click(pos.customerDetails.searchedState);

        await this.clearAndType(pos.customerDetails.city, customerDetails.city);
        await this.clearAndType(pos.customerDetails.zipCode, customerDetails.zipCode);
        await this.clearAndType(pos.customerDetails.phone, customerDetails.phone);
    }

    // add new customer
    async addCustomer(customerDetails: customerDetails) {
        await this.goToPos();
        await this.click(pos.addNewCustomer);
        await this.updateCustomerFields(customerDetails);
        await this.clickAndWaitForResponse(data.subUrls.api.wepos.customers, pos.customerDetails.addCustomer, 201);
        await this.toHaveValue(pos.searchCustomer, `${customerDetails.firstName} ${customerDetails.lastName}`);
    }

    // empty cart
    async emptyCart() {
        await this.goToPos();
        await this.click(pos.moreOption);
        await this.click(pos.moreOptions.emptyCart);
        await this.toBeVisible(pos.cart.emptyCart);
    }

    // view keyboard shortcut
    async viewKeyboardShortcut() {
        await this.goToPos();
        await this.click(pos.moreOption);
        await this.click(pos.moreOptions.help);
        await this.toBeVisible(pos.shortcutKeys);

        await this.click(wepos.modal.closeModal);
    }

    //  switch counter
    async switchCounter(outletName: string, counterName: string) {
        await this.goToPos();
        await this.click(pos.moreOption);
        await this.clickAndWaitForResponseAndLoadState(data.subUrls.api.wepos.cashiers, pos.moreOptions.switchCounter);
        await this.goToPos(outletName, counterName);
    }

    //  logout
    async logout() {
        await this.goToPos();
        await this.click(pos.moreOption);
        await this.clickAndWaitForLoadState(pos.moreOptions.logout);
        const loggedInUser = await this.getCurrentUser();
        expect(loggedInUser).toBeUndefined();
    }

    // add product to cart
    async addToCart(productName: string) {
        await this.searchProduct(productName);
        await this.pressOnSelector(pos.searchedProduct(productName), 'Enter');
        await this.toBeVisible(pos.cart.cartProduct(productName));
    }

    // add customer to cart
    async addCustomerToCart(customerEmail: string, customerName: responseBody) {
        await this.searchCustomer(customerEmail);
        await this.click(pos.searchedCustomer);
        await this.toHaveValue(pos.searchCustomer, customerName);
    }

    // update cart product quantity
    async editCartProductQuantity(productName: string, quantity: string) {
        await this.addToCart(productName);
        await this.click(pos.cart.editCartProduct(productName));
        await this.clearAndType(pos.cart.productQuantityInput(productName), quantity);
        await this.toContainText(pos.cart.cartProductQuantity(productName), quantity);
    }

    // remove product from cart
    async removeCartProduct(productName: string) {
        await this.addToCart(productName);
        await this.click(pos.cart.removeCartProduct(productName));
        await this.notToBeVisible(pos.cart.cartProduct(productName));
    }

    // add discount
    async addDiscount(productName: string, type: string, amount: string) {
        await this.addToCart(productName);
        await this.click(pos.cart.addDiscount);
        await this.clearAndType(pos.cart.feeDetails.feeInput, amount);
        await this.clickAndWaitForResponse(data.subUrls.api.wc.coupons, pos.cart.feeDetails.feeType(type), 201);
        await this.toContainText(pos.cart.feeDetails.feeAmount('Discount'), amount);
    }

    // add fee
    async addFee(productName: string, type: string, amount: string) {
        await this.addToCart(productName);
        await this.click(pos.cart.addFee);
        await this.clearAndType(pos.cart.feeDetails.feeInput, amount);
        await this.click(pos.cart.feeDetails.feeType(type));
        await this.toContainText(pos.cart.feeDetails.feeAmount('Fee'), amount);
    }

    // add note
    async addNote(productName: string, note: string) {
        await this.addToCart(productName);
        await this.click(pos.cart.addNote);
        await this.clearAndType(pos.cart.noteDetails.noteInput, note);
        await this.click(pos.cart.noteDetails.addNote);
        await this.toContainText(pos.cart.noteText, note);
    }

    // complete sale
    async completeSale(productName: string, paymentGateway: paymentGateway, closeModal: boolean = true) {
        await this.addToCart(productName);
        if (paymentGateway.name === 'cash') {
            await this.click(pos.cart.payNow);
            const amount = (await this.getElementText(pos.saleSummary.payAmount)) as string;
            await this.clearAndType(pos.saleSummary.cashInput, helpers.removeCurrencySign(amount));
        } else {
            await this.addCustomerToCart(paymentGateway.card.customer.customerEmail, paymentGateway.card.customer.customerFullName);
            await this.click(pos.cart.payNow);

            await this.click(pos.saleSummary.byCard);
            await this.clearAndType(pos.saleSummary.card.last4Digit, paymentGateway.card.last4Digit);
            await this.selectByValue(pos.saleSummary.card.cardType, paymentGateway.card.cardType);
            await this.clearAndType(pos.saleSummary.card.invoiceNumber, paymentGateway.card.invoiceNumber);
        }
        await this.clickAndAcceptAndWaitForResponse(data.subUrls.api.wc.orders, pos.saleSummary.processPayment, 201);
        await this.toBeVisible(pos.saleSummary.saleCompleted);
        await this.toBeVisible(pos.saleSummary.printReceipt);

        // close modal
        closeModal && (await this.click(wepos.modal.closeModal));
    }

    // complete sale with print receipt
    async completeSaleWithPrintReceipt(productName: string, paymentGateway: paymentGateway) {
        await this.completeSale(productName, paymentGateway, false);

        // add event listener to print button for assertion
        const pageFunction = (node: any) => node.addEventListener('click', () => console.log('Print button clicked!'));
        await this.evaluate(pos.saleSummary.printReceipt, pageFunction);
        const res = (await this.clickAndWaitForEvent('console', pos.saleSummary.printReceipt)) as unknown as ConsoleMessage;
        expect(res.text()).toBe('Print button clicked!');

        // await this.click(pos.saleSummary.printReceipt);
        await this.toBeVisible(pos.saleSummary.saleCompleted);
        await this.toBeVisible(pos.saleSummary.printReceipt);

        // close modal
        await this.click(wepos.modal.closeModal);
    }

    // products

    // view products
    async viewProducts() {
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.products);

        const products = posReact.products;
        await this.toBeVisible(products.productsText);
        await this.toBeVisible(products.tabs);
        await this.toBeVisible(products.searchProduct);
        await this.toBeVisible(products.table);
    }

    // search products
    async searchProductOnProductPage(productName: string) {
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.products);

        await this.searchDataView(posReact.products.searchProduct, productName, data.subUrls.api.wepos.products);
        await this.toBeVisible(posReact.products.productRow(productName));
    }

    // edit product: the React edit dialog has no category/tag pickers or backorder select
    async editProduct(productName: string, productDetails: productDetails) {
        await this.searchProductOnProductPage(productName);
        await this.rowAction(posReact.products.productRow(productName), 'Edit');

        await this.toBeVisible(`[role="dialog"] h2:has-text("Edit ${productName}")`);
        await this.clearAndType(posReact.dialogField('Name'), productDetails.title);
        await this.clearAndType(posReact.dialogField('SKU'), productDetails.sku);
        await this.clearAndType(posReact.dialogField('Regular Price'), productDetails.price);
        await this.clearAndType(posReact.dialogField('Sale Price'), String(Number(productDetails.price) - 20));
        await this.clearAndType(posReact.dialogField('Weight'), productDetails.weight);
        await this.clickAndWaitForWrite('/products/', posReact.dialogButton('Save'));
        await this.notToBeVisible(posReact.confirmDialog);
    }

    // delete product
    async deleteProduct(productName: string) {
        await this.searchProductOnProductPage(productName);
        await this.rowAction(posReact.products.productRow(productName), 'Delete');
        await this.clickAndWaitForWrite('/products/', posReact.confirm('Delete'));
        await this.notToBeVisible(posReact.products.productRow(productName));
    }

    // bulk action on product
    async bulkActionOnProducts(productName: string, action: string) {
        await this.searchProductOnProductPage(productName);
        await this.checkLocator(posReact.products.productCheckBox(productName));
        await this.click(posReact.bulkDelete);
        if (action === 'delete') {
            await this.clickAndWaitForWrite('/products', posReact.confirm('Delete'));
            await this.notToBeVisible(posReact.products.productRow(productName));
        }
    }

    // orders

    // view orders
    async viewOrders() {
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.orders);

        const orders = posReact.orders;
        await this.toBeVisible(orders.ordersText);
        await this.toBeVisible(orders.statusTabs);
        await this.toBeVisible(orders.searchOrder);
        await this.toBeVisible(orders.filterButton);
        await this.toBeVisible(orders.table);
    }

    // filter orders: by customer through the Filter popover, by status through the tabs
    async filterOrders(input: string, filterType: string) {
        const orders = posReact.orders;
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.orders);
        await this.toBeVisible(orders.table);

        switch (filterType) {
            case 'by-customer': {
                await this.click(orders.filterButton);
                await this.click(orders.filterField('Customer'));
                await this.click(orders.customerFilter);
                await this.clearAndType(orders.filterSearch, input);
                await this.clickAndWaitForResponse(data.subUrls.api.wepos.orders, posReact.option(input));
                break;
            }
            case 'by-status': {
                await this.clickAndWaitForResponse(data.subUrls.api.wepos.orders, orders.statusTab(input));
                await this.toHaveAttribute(orders.statusTab(input), 'aria-selected', 'true');
                break;
            }
            default:
                break;
        }

        await this.notToHaveCount(orders.rows, 0);
        if (filterType === 'by-status') {
            // retrying assertion: the table re-renders after the response, so a one-off row count
            // can still be the unfiltered list. Wait until no row lacks the filtered status.
            await this.toHaveCount(`${orders.rows}:not(:has(span:text-is("${input}")))`, 0);
        }
    }

    // search order
    async searchOrder(orderNumber: string) {
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.orders);

        await this.searchDataView(posReact.orders.searchOrder, orderNumber, data.subUrls.api.wepos.orders);
        await this.toBeVisible(posReact.orders.orderRow(orderNumber));
    }

    // go to order details
    async goToOrderDetails(orderNumber: string) {
        await this.goToPos();
        await this.goto(data.subUrls.backend.wepos.submenu.orderDetails(orderNumber));
        await this.toBeVisible(posReact.orders.orderDetails.orderText(orderNumber));
    }

    // view order details
    async viewOrderDetails(orderNumber: string) {
        const details = posReact.orders.orderDetails;
        await this.goToOrderDetails(orderNumber);

        await this.multipleElementVisible(details.sections);
        await this.toBeVisible(details.orderNoteInput);
        await this.toBeVisible(details.addNote);
    }

    // add order note
    async addOrderNote(orderNumber: string, orderNote: string) {
        const details = posReact.orders.orderDetails;
        await this.goToOrderDetails(orderNumber);
        await this.clearAndType(details.orderNoteInput, orderNote);
        await this.clickAndWaitForWrite('/notes', details.addNote);
        await this.toBeVisible(posReact.toast('Order note created successfully!'));
        await this.toBeVisible(details.note(orderNote));
    }

    // delete order note
    async deleteOrderNote(orderNumber: string, orderNote: string) {
        const details = posReact.orders.orderDetails;
        await this.goToOrderDetails(orderNumber);
        await this.click(details.deleteNote(orderNote));
        // a confirm dialog may guard the delete
        if (await this.isVisible(posReact.confirm('Delete'))) {
            await this.clickAndWaitForWrite('/notes', posReact.confirm('Delete'));
        }
        await this.toBeVisible(posReact.toast('Order note deleted successfully!'));
        await this.notToBeVisible(details.note(orderNote));
    }

    // customers

    // view customers
    async viewCustomers() {
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.customers);

        const customers = posReact.customers;
        await this.toBeVisible(customers.customerText);
        await this.toBeVisible(customers.addCustomer);
        await this.toBeVisible(customers.searchCustomer);
        await this.toBeVisible(customers.table);
    }

    // search customers
    async searchCustomerOnCustomerPage(customerEmail: string) {
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.customers);

        await this.searchDataView(posReact.customers.searchCustomer, customerEmail, data.subUrls.api.wepos.customers);
        await this.toBeVisible(posReact.customers.customerRowByEmail(customerEmail));
    }

    // fill the add/edit customer dialog's account fields
    async updateCustomerDialogFields(customerDetails: customerDetails) {
        await this.clearAndType(posReact.dialogField('First Name'), customerDetails.firstName);
        await this.clearAndType(posReact.dialogField('Last Name'), customerDetails.lastName);
        await this.clearAndType(posReact.dialogField('Email'), customerDetails.email);
    }

    // add customer on customer page
    async addCustomerOnCustomerPage(customerDetails: customerDetails) {
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.customers);
        await this.click(posReact.customers.addCustomer);
        await this.toBeVisible('[role="dialog"] h2:text-is("Add Customer")');
        await this.updateCustomerDialogFields(customerDetails);
        await this.clickAndWaitForWrite('/customers', posReact.dialogButton('Save'));
        await this.toBeVisible(posReact.toast('New customer added.'));
    }

    // edit customer
    async editCustomer(customerEmail: string, customerDetails: customerDetails) {
        await this.searchCustomerOnCustomerPage(customerEmail);
        await this.rowAction(posReact.customers.customerRowByEmail(customerEmail), 'Edit');
        await this.toBeVisible('[role="dialog"] h2:text-is("Edit Customer")');
        await this.updateCustomerDialogFields(customerDetails);
        await this.clickAndWaitForWrite('/customers/', posReact.dialogButton('Save'));
        await this.notToBeVisible('[role="dialog"] h2:text-is("Edit Customer")');
    }

    // delete customer
    async deleteCustomer(customerEmail: string) {
        await this.searchCustomerOnCustomerPage(customerEmail);
        await this.rowAction(posReact.customers.customerRowByEmail(customerEmail), 'Delete');
        await this.clickAndWaitForWrite('/customers/', posReact.confirm('Delete'));
        await this.notToBeVisible(posReact.customers.customerRowByEmail(customerEmail));
    }

    // bulk action on customer
    async bulkActionOnCustomers(customerEmail: string, action: string) {
        await this.searchCustomerOnCustomerPage(customerEmail);
        await this.checkLocator(posReact.customers.customerCheckBox(customerEmail));
        await this.click(posReact.bulkDelete);
        if (action === 'delete') {
            await this.clickAndWaitForWrite('/customers', posReact.confirm('Delete'));
            await this.notToBeVisible(posReact.customers.customerRowByEmail(customerEmail));
        }
    }

    // update cashier profile: Settings → Cashier Settings tab
    async updateCashierProfile(profileDetails: cashierProfileDetails) {
        const settings = posReact.settings;
        await this.gotoPosSubmenu(data.subUrls.backend.wepos.submenu.settings);
        await this.click(settings.cashierTab);

        await this.clearAndType(settings.field('First Name'), profileDetails.firstName);
        await this.clearAndType(settings.field('Last Name'), profileDetails.lastName);
        await this.clearAndType(settings.field('Phone'), profileDetails.phone);
        await this.clearAndType(settings.field('Address'), profileDetails.address);

        await this.click(settings.save);
        await this.toBeVisible(posReact.toast('Profile updated successfully'));
    }
}
