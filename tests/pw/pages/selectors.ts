export const selector = {
    // selectors
    frontend: {
        // fronted menus
        home: '//a[contains(text(),"Home")]',
        cart: '//a[contains(text(),"Cart")]',
        checkout: '//a[contains(text(),"Checkout")]',
        myAccount: '//a[contains(text(),"My account")]',
        shop: '//a[contains(text(),"Shop")]',

        // user login
        username: '#username',
        userPassword: '#password',
        rememberMe: '#rememberme',
        logIn: '//button[@value="Log in"]',
        lostPassword: '.woocommerce-LostPassword > a',

        // user logout
        customerLogout: '.woocommerce-MyAccount-navigation-link--customer-logout > a',
        vendorLogout: '.fa-power-off',

        // page not found
        pageNotFound: '//h1[text()="Oops! That page can’t be found."]',
    },

    backend: {
        // page not found
        pageNotFound: '//h1[text()="Oops! That page can’t be found."]',

        // setup
        alreadyInstalled: '//h1[contains(text(), "Already Installed")]',
        languageContinue: '#language-continue',
        letsGo: '//a[contains(text(), "go!")]',

        // db setup
        dbName: '#dbname',
        dbUserName: '#uname',
        dbPassword: '#pwd',
        dbHost: '#dbhost',
        dbTablePrefix: '#prefix',
        submit: '.step input',
        runTheInstallation: '.step a',

        // site info
        siteTitle: '#weblog_title',
        adminUserName: '#user_login',
        adminPassword: '#pass1',
        adminEmail: '#admin_email',
        searchEngineVisibility: '#blog_public',
        installWp: '#submit',
        successLoginIn: '.step a',

        // admin login
        email: '#user_login',
        password: '#user_pass',
        rememberMe: '#rememberme',
        login: '#wp-submit',
        dashboardMenu: '.wp-first-item > .wp-menu-name',
        dashboardText: '.wrap h1',

        // admin logout
        userMenu: 'li#wp-admin-bar-my-account',
        logout: 'li#wp-admin-bar-logout a',

        // logout message
        logoutSuccessMessage: 'div#login-message p',

        // login error
        loginError: '#login_error',
    },

    wpMedia: {
        uploadFiles: '//div[@class="supports-drag-drop" and @style="position: relative;"]//button[@id="menu-item-upload"]',
        mediaLibrary: '//div[@class="supports-drag-drop" and @style="position: relative;"]//button[@id="menu-item-browse"]',
        // wp image upload
        wpUploadFiles: '#menu-item-upload',
        uploadedMedia: 'div.attachment-preview',
        uploadedMediaFirst: '(//div[@class="supports-drag-drop" and @style="position: relative;"]//div[contains(@class,"attachment-preview")])[1]',
        selectFiles: '//div[@class="supports-drag-drop" and @style="position: relative;"]//button[@class="browser button button-hero"]',
        selectFilesInput: '//div[@class="supports-drag-drop" and @style="position: relative;"]//input[@type="file"]',
        selectUploadedMedia: '(//div[@class="supports-drag-drop" and @style="position: relative;"]//h2[contains(text(),"Media list")]/..//ul//li/div)[1]',
        select: '//div[@class="supports-drag-drop" and @style="position: relative;"]//button[contains(@class, "media-button-select")]',
    },

    // admin

    admin: {
        // admin dashboard
        aDashboard: {
            // dashboard menus
            dashboard: '.wp-first-item .wp-menu-name',
            posts: '.menu-icon-post .wp-menu-name',
            media: '.menu-icon-media .wp-menu-name',
            pages: '.menu-icon-page .wp-menu-name',
            comments: '.menu-icon-comments .wp-menu-name',
            wooCommerce: '.toplevel_page_woocommerce .wp-menu-name',
            wepos: '.toplevel_page_wepos .wp-menu-name',
            appearance: '.menu-icon-appearance .wp-menu-name',
            plugins: '.menu-icon-plugins .wp-menu-name',
            users: '.menu-icon-users .wp-menu-name',
            tools: '.menu-icon-tools .wp-menu-name',
            settings: '.menu-icon-settings .wp-menu-name',
            // collapse menu
            collapseMenu: '#collapse-button',
        },

        // dashboard
        dashboard: {
            // menus
            home: '//li[@id="menu-dashboard"]//a[contains(text(),"Home")]',
            updates: '//li[@id="menu-dashboard"]//a[contains(text(),"Updates ")]',
        },

        // wepos
        wepos: {
            // wepos menus
            menus: {
                outlets: '//li[contains(@class,"toplevel_page_wepos")]//a[text()="Outlets"]',
                receipts: '//li[contains(@class,"toplevel_page_wepos")]//a[text()="Receipts"]',
                reports: '//li[contains(@class,"toplevel_page_wepos")]//a[text()="Reports"]',
                settings: '//li[contains(@class,"toplevel_page_wepos")]//a[text()="Settings"]',
                viewPos: '//li[contains(@class,"toplevel_page_wepos")]//a[text()="View POS"]',
                license: '//li[contains(@class,"toplevel_page_wepos")]//a[text()="License"]',
            },

            // outlets
            // React admin: page content lives in an open shadow root (CSS/text engines only, no XPath);
            // dialogs, menus and popovers portal out to document.body.
            outlets: {
                outletsText: '#wepos-shadow-mount h1:text-is("Outlets")',
                addOutlet: '#wepos-shadow-mount button:has-text("Add Outlet")',
                outletCount: '#wepos-shadow-mount span:text-matches("^\\\\d+\\\\s+outlets?$")', // "1 outlet" / "12 outlets"
                noOutletsFound: '#wepos-shadow-mount :text("No outlets found")',

                outlets: '#wepos-shadow-mount [data-slot="card"]:has([data-slot="card-title"])',
                outletBody: {
                    outletHeader: '#wepos-shadow-mount [data-slot="card"] [data-slot="card-header"]',
                    outletTabs: '#wepos-shadow-mount [data-slot="card"] [role="tablist"]',
                },

                outlet: (outletName: string) => `#wepos-shadow-mount [data-slot="card"]:has([data-slot="card-title"]:text-is("${outletName}"))`,
                outletMoreOption: (outletName: string) => `#wepos-shadow-mount [data-slot="card"]:has([data-slot="card-title"]:text-is("${outletName}")) [data-slot="card-header"] button`,
                outletMoreOptions: {
                    addCounter: '[role="menu"] [role="menuitem"]:has(span:text-is("Add Counter")) >> visible=true',
                    addCashier: '[role="menu"] [role="menuitem"]:has(span:text-is("Add Cashier")) >> visible=true',
                    editOutlet: '[role="menu"] [role="menuitem"]:has(span:text-is("Edit")) >> visible=true',
                    deleteOutlet: '[role="menu"] [role="menuitem"]:has(span:text-is("Delete")) >> visible=true',
                },

                outletContent: {
                    // card tabs
                    outletCounter: (outletName: string) => `#wepos-shadow-mount [data-slot="card"]:has([data-slot="card-title"]:text-is("${outletName}")) [role="tab"]:has-text("Counters")`,
                    outletCashier: (outletName: string) => `#wepos-shadow-mount [data-slot="card"]:has([data-slot="card-title"]:text-is("${outletName}")) [role="tab"]:has-text("Cashiers")`,

                    // counter row ("name - number"): edit and delete icon buttons show on hover
                    counter: (counterName: string) => `#wepos-shadow-mount [role="tabpanel"] li:has(div:text("${counterName}"))`,
                    editCounter: (counterName: string) => `#wepos-shadow-mount [role="tabpanel"] li:has(div:text("${counterName}")) button >> nth=0`,
                    deleteCounter: (counterName: string) => `#wepos-shadow-mount [role="tabpanel"] li:has(div:text("${counterName}")) button >> nth=1`,

                    // cashier row
                    cashier: (cashierName: string) => `#wepos-shadow-mount [role="tabpanel"] li:has(span:text-is("${cashierName}"))`,
                    deleteCashier: (cashierName: string) => `#wepos-shadow-mount [role="tabpanel"] li:has(span:text-is("${cashierName}")) button`,
                },

                nextPage: '#wepos-shadow-mount a:has-text("Next")',

                // confirm dialogs (delete outlet / counter, remove cashier)
                confirmDelete: '[role="alertdialog"] button:text-matches("^(Delete|Remove)")',

                // outlet form modal
                outletDetails: {
                    outletName: '[role="dialog"] input[placeholder="e.g. Main Street Branch"]',
                    outletLocation: {
                        address1: '[role="dialog"] input[placeholder="Street address, P.O. box"]',
                        address2: '[role="dialog"] input[placeholder="Apartment, suite, unit, etc."]',
                        country: '[role="dialog"] div:has(> label:has-text("Country")) button[role="combobox"]',
                        // a combobox for countries with a state list, a plain input otherwise
                        state: '[role="dialog"] div:has(> label:has-text("State / Province")) button[role="combobox"]',
                        city: '[role="dialog"] input[placeholder="City name"]',
                        zipCode: '[role="dialog"] input[placeholder="Zip code"]',
                    },

                    // contact details
                    contactDetails: {
                        email: '[role="dialog"] input[placeholder="Email address"]',
                        phone: '[role="dialog"] input[placeholder="Phone number"]',
                        website: '[role="dialog"] input[placeholder="Website URL"]',
                    },
                },

                createOutlet: '[role="dialog"] button:text-is("Create Outlet")',
                updateOutlet: '[role="dialog"] button:text-is("Update Outlet")',

                // counter modal
                counter: {
                    name: '[role="dialog"] input[placeholder="Counter Name"]',
                    number: '[role="dialog"] input[placeholder="Counter Number"]',
                    addCounter: '[role="dialog"] button:text-is("Create Counter")',
                    updateCounter: '[role="dialog"] button:text-is("Update Counter")',
                },

                // assign cashiers modal (SmartMultiSelect with an inline create form when the search has no match)
                cashier: {
                    cashierDropdown: '[role="dialog"]:has-text("Assign Cashiers") [role="combobox"]',
                    cashierInput: 'input[placeholder="Search by name or email..."]',
                    searchedCashier: (cashierName: string) => `[role="listbox"] [role="option"]:has-text("${cashierName}")`,

                    // cashier details
                    cashierDetails: {
                        firstName: 'input[placeholder="First name"]',
                        lastName: 'input[placeholder="Last name"]',
                        email: '[role="dialog"]:has(input[placeholder="First name"]) input[placeholder="Email address"]',
                        password: '[role="dialog"]:has(input[placeholder="First name"]) input[placeholder="Password"]',
                        phone: '[role="dialog"]:has(input[placeholder="First name"]) input[placeholder="Phone number"]',
                        website: '[role="dialog"]:has(input[placeholder="First name"]) input[placeholder="Website URL"]',
                        create: 'button:text-is("Create Cashier")',
                    },

                    assignCashier: '[role="dialog"] button:text-is("Assign Cashiers")',
                },
            },

            // plugin-ui SmartSelect popover (portals to document.body)
            smartSelect: {
                searchInput: '[role="dialog"] input[role="combobox"][placeholder="Type to search..."] >> visible=true',
                option: (label: string) => `[role="listbox"] [role="option"]:text-is("${label}") >> visible=true`,
            },

            // React POS (wepos/#/) with pro: no shadow root; popovers and dialogs portal to document.body
            posReact: {
                // login
                loginForm: 'button:has-text("Login to POS")',
                outlet: '#wepos-react-app button[role="combobox"] >> nth=0',
                counter: '#wepos-react-app button[role="combobox"] >> nth=1',
                option: (label: string) => `[role="option"]:has-text("${label}") >> visible=true`,
                login: 'button:has-text("Login to POS")',

                // home screen
                productSearch: 'input#product-search',

                rowActions: (row: string) => `${row} button[aria-label="Actions"]`,
                menuItem: (label: string) => `[role="menuitem"]:has(span:text-is("${label}")) >> visible=true`,
                bulkDelete: '.dataviews-bulk-actions-footer button:text-is("Delete"), [class*="bulk"] button:text-is("Delete")',
                confirmDialog: '[role="alertdialog"], [role="dialog"]',
                confirm: (label: string) => `:is([role="alertdialog"], [role="dialog"]) button:text-is("${label}") >> visible=true`,
                dialogField: (label: string) => `[role="dialog"] div:has(> label:has-text("${label}")) :is(input, textarea) >> nth=0`,
                dialogButton: (label: string) => `[role="dialog"] button:text-is("${label}") >> visible=true`,
                toast: (message: string) => `[data-sonner-toast]:has-text("${message}")`,

                products: {
                    productsText: 'h1:text-is("Products")',
                    table: '#view-pos-products table',
                    tabs: '#view-pos-products [role="tablist"]',
                    searchProduct: '#view-pos-products input[placeholder="Search by product name, SKU, or category..."]',
                    productRow: (productName: string) => `#view-pos-products tbody tr:has(span:text-is("${productName}"))`,
                    productCheckBox: (productName: string) => `#view-pos-products tbody tr:has(span:text-is("${productName}")) input[type="checkbox"]`,
                },

                orders: {
                    ordersText: 'h1:text-is("Orders")',
                    table: '#wepos-orders table',
                    statusTabs: '#wepos-orders [role="tablist"]',
                    statusTab: (status: string) => `#wepos-orders [role="tab"]:text-is("${status}")`,
                    searchOrder: '#wepos-orders input[placeholder="Search orders"]',
                    export: 'button:has-text("Export")',
                    rows: '#wepos-orders tbody tr',
                    rowsWithCell: (text: string) => `#wepos-orders tbody tr:has(span:text-is("${text}"))`,
                    orderRow: (orderId: string) => `#wepos-orders tbody tr:has(a[href="#/orders/${orderId}"])`,
                    filterButton: '#wepos-orders button[title="Filter"]',
                    filterField: (label: string) => `button.group:text-is("${label}") >> visible=true`,
                    customerFilter: '#wepos-orders button[role="combobox"]:has-text("Customer")',
                    filterSearch: 'input[placeholder="Search…"] >> visible=true',

                    orderDetails: {
                        orderText: (orderId: string) => `h1:text-is("Order #${orderId}")`,
                        sections: {
                            billingAddress: 'div:text-is("Billing Address")',
                            shippingAddress: 'div:text-is("Shipping Address")',
                            generalDetails: 'div:text-is("General Details")',
                            orderNotes: 'div:text-is("Order Notes")',
                        },
                        orderNoteInput: 'textarea[placeholder="Write a note..."], input[placeholder="Write a note..."]',
                        addNote: 'button:text-is("Add Note")',
                        note: (note: string) => `p:text-is("${note}")`,
                        deleteNote: (note: string) => `div:has(> p:text-is("${note}")) button:text-is("Delete"), :is(li, div):has(> p:text-is("${note}")) >> button:text-is("Delete")`,
                    },
                },

                customers: {
                    customerText: 'h1:text-is("Customers")',
                    addCustomer: 'button:has-text("Add Customer")',
                    table: '#wepos-customers table',
                    searchCustomer: '#wepos-customers input[placeholder="Search customers"]',
                    customerRowByEmail: (email: string) => `#wepos-customers tbody tr:has(a[href="mailto:${email}"])`,
                    customerCheckBox: (email: string) => `#wepos-customers tbody tr:has(a[href="mailto:${email}"]) input[type="checkbox"]`,
                },

                settings: {
                    settingsText: 'h1:text-is("Settings")',
                    cashierTab: '[role="tab"]:text-is("Cashier Settings")',
                    field: (label: string) => `[role="tabpanel"] div:has(> label:text-is("${label}")) :is(input, textarea) >> nth=0`,
                    save: 'button:text-is("Save Changes") >> visible=true',
                },
            },

            // sonner toasts render inside the shadow root
            toast: (message: string) => `#wepos-shadow-mount [data-sonner-toast]:has-text("${message}")`,

            // receipts
            // React admin (shadow root). Each setting is a FieldRow: <div><label/><div>{control}</div></div>
            receipts: {
                receiptsText: '#wepos-shadow-mount h1:has-text("Receipt Settings")',
                backToOutlets: '#wepos-shadow-mount button:has-text("Back to Outlets")',
                saveReceipt: '#wepos-shadow-mount button:has-text("Save Receipt")',

                receiptPreview: '#wepos-shadow-mount :text("Invoice number")',
                logoSectionText: '#wepos-shadow-mount h2:text-is("Receipt Logo")',

                // collapsible section toggles
                sections: {
                    stylesSection: '#wepos-shadow-mount button:has(span:text-is("Styles"))',
                    headerDetailsSection: '#wepos-shadow-mount button:has(span:text-is("Header Details"))',
                    itemDetailsSection: '#wepos-shadow-mount button:has(span:text-is("Items Details"))',
                    footerDetailsSection: '#wepos-shadow-mount button:has(span:text-is("Footer Details"))',
                },

                // setting rows by label
                input: (label: string) => `#wepos-shadow-mount div:has(> label:text-is("${label}")) input`,
                switch: (label: string) => `#wepos-shadow-mount div:has(> label:text-is("${label}")) [role="switch"]`,

                // logo settings
                logoDetails: {
                    uploadLogo: '#wepos-shadow-mount span:text-is("Upload Logo")',
                    uploadedImage: '#wepos-shadow-mount h2:text-is("Receipt Logo") ~ div img',
                    removeLogo: '#wepos-shadow-mount div:has(> img) > div',
                    width: '#wepos-shadow-mount div:has(> label:text-is("Width")) input',
                    height: '#wepos-shadow-mount div:has(> label:text-is("Height")) input',
                },

                // style settings
                styleDetails: {
                    padding: '#wepos-shadow-mount div:has(> label:text-is("Padding (px)")) input',
                },

                // footer details
                footerDetails: {
                    footerText: '#wepos-shadow-mount div:has(> label:text-is("Footer Text")) [contenteditable="true"]',
                },
            },

            // reports
            // React admin "Dashboard" page (route #/reports), shadow root; filter popovers portal to document.body
            reports: {
                reportText: '#wepos-shadow-mount h1:text-is("Dashboard")',

                // filter bar: SmartSelect triggers, matched by their placeholder / "all" label
                filters: {
                    filterByDate: '#wepos-shadow-mount button[role="combobox"] >> nth=0',
                    filterByOutlet: '#wepos-shadow-mount button[role="combobox"] >> nth=1',
                    filterByPaymentMethod: '#wepos-shadow-mount button[role="combobox"] >> nth=2',
                    filterByCustomer: '#wepos-shadow-mount button[role="combobox"] >> nth=3',
                    filterByCashier: '#wepos-shadow-mount button[role="combobox"] >> nth=4',
                    // async user selects search through this input
                    filterInput: 'input[placeholder="Search…"] >> visible=true',
                    result: (value: string) => `[role="listbox"] [role="option"]:has-text("${value}") >> visible=true`,
                    allOption: (label: string) => `[role="listbox"] [role="option"]:text-is("${label}") >> visible=true`,
                    clear: (trigger: string) => `${trigger} >> span[role="button"]:has-text("Clear")`,
                },

                overview: {
                    totalSales: '#wepos-shadow-mount p:text-is("Total Sales")',
                    totalItems: '#wepos-shadow-mount p:text-is("Total Items Sold")',
                    totalOrders: '#wepos-shadow-mount p:text-is("Total Orders")',
                    averageOrderValue: '#wepos-shadow-mount p:text-is("Average Order Value")',
                },

                widgets: {
                    salesPerformance: '#wepos-shadow-mount div:text-is("Sales Performance Overview")',
                    topSellingItems: '#wepos-shadow-mount div:text-is("Top Selling Items")',
                    topCategories: '#wepos-shadow-mount div:text-is("Top Categories")',
                    inventoryAlerts: '#wepos-shadow-mount div:text-is("Inventory Alerts")',
                    recentOrders: '#wepos-shadow-mount div:text-is("Recent Orders")',
                },
            },

            // settings
            settings: {
                settingsText: '//h2[text()="Settings"]',

                sections: {
                    settingsMenuSection: 'div.wepos-settings h2.nav-tab-wrapper',
                    settingsMenuDetailsSection: 'div.wepos-settings div.metabox-holder',
                },

                saveChanges: (type: string) => `div#wepos_${type} input#submit`,
                saveSuccessMessage: 'div#setting-message_updated',

                // setting menus
                menus: {
                    general: '//a[contains(@class, "nav-tab") and contains(text(),"General")]',
                    receipts: '//a[contains(@class, "nav-tab") and contains(text(),"Receipts")]',
                },

                general: {
                    calculateTaxForFee: 'select#wepos_general\\[enable_fee_tax\\]', // yes, no
                    barcodeScannerField: 'select#wepos_general\\[barcode_scanner_field\\]', // id, sku, custom
                },

                receipts: {
                    headerIframe: 'tr.receipt_header iframe',
                    headerHtmlBody: '#tinymce',
                    footerIframe: 'tr.receipt_footer iframe',
                    footerHtmlBody: '#tinymce',
                },
            },

            modal: {
                modal: 'div.wepos-modal ',
                modalContent: 'div.wepos-modal div.wepos-modal-content',
                closeModal: 'span.modal-close',
            },

            viewPos: {
                loginForm: 'div.wepos-entrance-form',
                outlet: 'select#outlet',
                counter: 'select#counter',
                goToPos: 'input[value="Go to POS"]',
                backToMainSite: '.footer a',

                //sidebar
                sideBar: {
                    sidebar: 'div.wepos-sidebar-nav',
                    cashierAvatar: 'div.wepos-sidebar-nav div.avatar',

                    //menus
                    home: '//li//span[contains(text(),"Home")]/..',
                    products: '//li//span[contains(text(),"Products")]/..',
                    orders: '//li//span[contains(text(),"Orders")]/..',
                    customers: '//li//span[contains(text(),"Customers")]/..',
                    settings: '//li//span[contains(text(),"Settings")]/..',
                    help: '//li//span[contains(text(),"Help")]/..',
                    logout: '//span[contains(text(),"Logout")]',
                },

                // products
                products: {
                    productsText: '//h1[text()="Products"]',
                    searchProduct: 'div.wepos-search input[name="search"]',
                    bulkAction: 'div.wepos-simple-select select', // delete
                    apply: 'button.bulk-action-btn',

                    productTable: 'table.wepos-table',

                    allRows: '(//table[@class="wepos-table"]//tr//input)[1]',
                    productRow: (productName: string) => `//td[@class="name" and text()="${productName}"]/..`,
                    productCheckBox: (productName: string) => `//td[@class="name" and text()="${productName}"]/..//td//input[@name="check_all"]`,
                    productRowAction: (productName: string) => `//td[@class="name" and text()='${productName}']/..//td[@class="action"]`,
                    editProduct: '//a[.="Edit"]',
                    deleteProduct: '//a[.="Delete"]',

                    quickEdit: {
                        title: 'section.product-edit-content #title',

                        categoryDropdown: '//label[text()="Categories"]/..//div[@class="multiselect__select"]',
                        categoryInput: '//label[text()="Categories"]/..//input[@class="multiselect__input"]',
                        searchedCategory: '//label[text()="Categories"]/..//span[@class="multiselect__option multiselect__option--highlight"]',

                        tagsDropdown: '//label[text()="Tags"]/..//div[@class="multiselect__select"]',
                        tagsInput: '//label[text()="Tags"]/..//input[@class="multiselect__input"]',
                        searchedTags: '//label[text()="Tags"]/..//span[@class="multiselect__option multiselect__option--highlight"]',

                        sku: 'section.product-edit-content #sku',
                        price: 'section.product-edit-content #price',
                        salePrice: 'section.product-edit-content #sale_price',
                        weight: 'section.product-edit-content #weight',
                        visibility: '//label[text()="Visibility"]/..//select', // visible, catalog, search, hidden
                        manageStocks: 'section.product-edit-content #manage_stock',
                        stockQuantity: 'section.product-edit-content #stock_qty',
                        allowBackOrders: '//label[text()="Allow backorders?"]/..//select', // no, notify, yes
                    },

                    cancel: '//footer//button[text()="Cancel"]',
                    update: '//footer//button[text()="Update"]',

                    pagination: 'ul.pagination',

                    productDeleteMessage: '//h2[normalize-space()="Product has been deleted."]',
                },

                // orders
                orders: {
                    ordersText: '//h1[text()="Orders"]',

                    searchOrder: 'div.wepos-search input[name="search"]',
                    bulkAction: 'div.wepos-simple-select select', // delete, edit
                    apply: 'button.bulk-action-btn',

                    filter: 'div.order-date-filter button',
                    filters: {
                        filterByDate: '//input[@placeholder="Date range"]',
                        filterByCustomer: {
                            customerDropdown: 'div.multiselect__select',
                            customerInput: 'input.multiselect__input',
                            searchedCustomer: 'span.multiselect__option--highlight',
                        },
                        filterByStatus: (status: string) => `//ul[@class="order-statuses"]//li//a[contains(text(),"${status}")]`,
                        filterByCustomerDropdown: 'div.category div.multiselect__select',
                        customerInput: 'input.multiselect__input',
                        searchedCustomer: 'span.multiselect__option--highlight',
                        filter: '//button[text()="Filter"]',
                    },

                    orderTable: 'table.wepos-table',
                    numberOfRowsFound: 'table.wepos-table tbody tr',
                    orderRowByCustomer: (customer: string) => `//td[contains(text(),"${customer}")]/..`,
                    orderRowByStatus: (status: string) => `//td[text()[normalize-space()='${status}']]/..`,
                    orderRow: (orderNumber: string) => `//a[contains(text(),'Order ${orderNumber}')]/../..`,
                    orderCheckBox: (orderNumber: string) => `//a[contains(text(),'Order ${orderNumber}')]/../..//td//input[@name="check_all"]`,
                    orderRowAction: (orderNumber: string) => `//a[contains(text(),'Order ${orderNumber}')]/../..//td[@class="action"]//button`,

                    viewOrderDetails: '//a[contains(text(),"View Details")]',
                    refund: '//a[text()="Refund"]',

                    // order details
                    orderDetails: {
                        ordersText: '//h1[text()="Orders"]',

                        sections: {
                            oderDetails: '(//h3[contains(text(),"Order")]/../..)[1]',
                            billingAddress: '//h3[text()="Billing Address"]/../..',
                            shippingAddress: '//h3[text()="Shipping Address"]/../..',
                            generalDetails: '//h3[text()="General Details"]/../..',
                            orderNoteDiv: '//h3[text()="Order Notes"]/../..',
                        },

                        deleteNote: (note: string) => `//p[text()='${note}']/..//button[text()[normalize-space()='Delete Note']]`,
                        orderNoteInput: '//p[text()="Add Note"]/..//textarea', // Customer Note, Admin Note
                        orderNoteType: '//p[text()="Add Note"]/..//select',
                        addNote: '//button[text()[normalize-space()="Add Note"]]',

                        orderNoteCreated: '//h2[text()="Order note created."]',
                        orderNoteDeleted: '//h2[text()="Order note deleted."]',
                    },

                    allRows: '(//table[@class="wepos-table"]//tr//input)[1]',

                    pagination: 'ul.pagination',
                },

                // customers
                customers: {
                    customerText: '//h1[text()[normalize-space()="Customers"]]',
                    addNewCustomer: '//button[text()[normalize-space()="Add New Customer"]]',
                    searchCustomer: 'div.wepos-search input[name="search"]',
                    bulkAction: 'div.wepos-simple-select select', // delete
                    apply: 'button.bulk-action-btn',

                    customerTable: 'table.wepos-table',
                    allRows: '(//table[@class="wepos-table"]//tr//input)[1]',
                    customerRowByEmail: (customerEmail: string) => `//td[@class="email" and text()="${customerEmail}"]/..`,
                    customerCheckBox: (customerEmail: string) => `//td[@class="email" and text()="${customerEmail}"]/..//td//input[@name="check_all"]`,
                    customerRowAction: (customerEmail: string) => `//td[@class="email" and text()='${customerEmail}']/..//td[@class="action"]`,
                    editCustomer: '//a[.="Edit"]',
                    deleteCustomer: '//a[.="Delete"]',

                    pagination: 'ul.pagination',

                    customerAddMessage: '//h2[normalize-space()="New customer added."]',
                    customerUpdateMessage: '//h2[normalize-space()="Customer information updated."]',
                    customerDeleteMessage: '//h2[normalize-space()="Customer has been deleted."]',
                    customerBatchUpdateMessage: '//h2[normalize-space()="Customers have been deleted."]',
                },

                settings: {
                    firstName: '#first_name',
                    lastName: '#last_name',
                    phone: '#phone',
                    address: '#address',
                    update: '//button[text()[normalize-space()="Update"]]',
                },

                //pos sections
                posSections: {
                    productContainer: 'div.content-product',
                    cartContainer: 'div.content-cart',
                },

                // search product
                searchProduct: 'input#product-search',
                searchedProduct: (productName: string) => `//li[@class='product-search-item selected']//a[contains(text(),'${productName}')]`,
                searchType: (type: string) => `//div[@class='search-type']//a[contains(text(),'${type}')]`, // Product, Scan

                // category
                categoryDropdown: 'div.category div.multiselect__select',
                categoryInput: 'input.multiselect__input',
                uncategorized: '//span[text()[normalize-space()="Uncategorized"]]/..',
                searchedCategory: 'span.multiselect__option--highlight',
                selectedCategory: (category: string) => `//a[contains(text(),'${category}')]/../..//li[@class='router-link-exact-active router-link-active']`,

                // view style
                layoutStyle: (style: string) => `.toggle-view .${style}-view`, // list, grid

                // product container
                productContainer: '.items-wrapper',

                // search customer
                searchCustomer: 'input#customer-search',
                searchedCustomer: '//li[@class="customer-search-item selected"]//span[contains(@class,"name")]',

                // add new customer
                addNewCustomer: 'span.add-new-customer',
                customerDetails: {
                    firstName: '//div[@class="wepos-modal"]//input[contains(@placeholder,"First Name")]',
                    lastName: '//div[@class="wepos-modal"]//input[contains(@placeholder,"Last Name")]',
                    email: '//div[@class="wepos-modal"]//input[contains(@placeholder,"Email")] ',
                    address1: ' //div[@class="wepos-modal"]//input[contains(@placeholder,"Address 1")]',
                    address2: ' //div[@class="wepos-modal"]//input[contains(@placeholder,"Address 2")]',
                    countryDropdown: 'div.customer-country div.multiselect__select',
                    countryInput: 'div.customer-country input.multiselect__input',
                    searchedCountry: 'div.customer-country span.multiselect__option--highlight',
                    stateDropdown: 'div.customer-state div.multiselect__select',
                    stateInput: 'div.customer-state input.multiselect__input',
                    searchedState: 'div.customer-state span.multiselect__option--highlight',

                    city: '//div[@class="wepos-modal"]//input[contains(@placeholder,"City")]',
                    zipCode: '//div[@class="wepos-modal"]//input[contains(@placeholder,"Zip/Postal Code")]',
                    phone: '//div[@class="wepos-modal"]//input[contains(@placeholder,"Phone")]',
                    addCustomer: 'button.add-new-customer-btn',
                },

                // more options
                moreOption: 'div.more-options button.wepos-button',
                moreOptions: {
                    emptyCart: '//a[.="Empty Cart"]',
                    help: '//a[.="Help"]',
                    switchCounter: '//a[.="Switch Counter"]',
                    logout: '//a[.="Logout"]',
                },

                shortcutKeys: '//h2[text()="Shortcut Keys"]',

                // cart
                cart: {
                    cart: 'div.content-cart',
                    emptyCart: '//table[@class="cart-table"]//p[text()="Empty Cart"]',
                    cartTitle: 'span.cart-title',
                    cartProduct: (productName: string) => `//tbody//tr//td[text()[normalize-space()='${productName}']]`,
                    cartProductQuantity: (productName: string) => `//tbody//tr//td[text()[normalize-space()='${productName}']]/..//td[@class='qty']`,
                    removeCartProduct: (productName: string) => `//tbody//tr//td[text()[normalize-space()='${productName}']]/..//td[@class='remove']`,
                    editCartProduct: (productName: string) => `//tbody//tr//td[text()[normalize-space()='${productName}']]/..//td[@class='action']`,
                    productQuantityInput: (productName: string) => `//tbody//tr//td[text()[normalize-space()='${productName}']]/..//following-sibling::tr[@class='update-quantity-wrap'][1]//span[@class='qty-number']//input`,

                    // subtotal
                    subtotal: '//table[@class="cart-total-table"]//td[contains(text(), "Subtotal")]',

                    // cart options
                    addDiscount: '//tr[@class="cart-action"]//a[contains(text(),"Add Discount")]',
                    addFee: '//tr[@class="cart-action"]//a[contains(text(),"Add Fee")]',

                    feeDetails: {
                        feeInput: 'div.fee-keypad input',
                        feeType: (type: string) => `//button[@data-action="${type}"]`, //percent, flat
                        feeAmount: (type: string) => `//table[@class='cart-total-table']//td[contains(text(), '${type}')]//span[@class='name']`,
                    },

                    // add note
                    addNote: '//tr[@class="cart-action"]//a[contains(text(),"Add Note")]',
                    noteDetails: {
                        noteInput: 'div.customer-note textarea',
                        addNote: 'button.add-note-btn',
                    },
                    noteText: 'td.note-text',

                    payNow: 'tr.pay-now',
                },

                // sale summary
                saleSummary: {
                    payAmount: 'span.pay-amount',

                    byCash: '//div[@class="payment-gateway"]//input[@value="wepos_cash"]/..',
                    byCard: '//div[@class="payment-gateway"]//input[@value="wepos_card"]/..',

                    cashInput: 'input#input-cash-amount',

                    card: {
                        last4Digit: 'input#card-digits',
                        cardType: 'select#card-type', //visa, master, american_express, diners_club, discover, jcb, unionpay, others
                        invoiceNumber: 'input#card-invoice',
                    },

                    backToSale: 'div.footer a.back-btn',
                    processPayment: 'button.process-checkout-btn',

                    saleCompleted: '//h2[text()="Sale Completed"]',
                    printReceipt: 'button.print-btn',
                    newSale: 'button.new-sale-btn',
                },
            },

            // license
            // React admin (plugin-ui <License>), rendered in an open shadow root: CSS/text engines only, no XPath
            license: {
                licenseText: '#wepos-shadow-mount h1:has-text("License")',
                licenseActivationText: '#wepos-shadow-mount h2:has-text("License Activation")',

                activateSection: {
                    licenseKeyInput: '#wepos-shadow-mount input[name="license_key"]',
                    activateLicense: '#wepos-shadow-mount button:has-text("Activate License")',
                },

                activeBadge: '#wepos-shadow-mount span:text-is("Active")',
                deactivateLicense: '#wepos-shadow-mount button:has-text("Deactivate License")',
                confirmDeactivate: '[role="alertdialog"] button:has-text("Yes, Deactivate")',
                refreshLicense: '#wepos-shadow-mount button:text-is("Refresh")',
                licenseExpiry: '#wepos-shadow-mount div:text-is("License Expiry")',

                // inline error under the key input
                errorMessage: (message: string) => `#wepos-shadow-mount p:has-text("${message}")`,
            },

            confirmAction: 'button.swal2-confirm',
            cancelAction: 'button.swal2-cancel',
        },
    },
};
