const path = require('path');
const { expect } = require('@playwright/test');

class WabaPage {
    constructor(page) {
        this.page = page;
        this.popup = null;
        this.campaignName = null;

        // ACCOUNT
        this.accountCard = (name) =>
            page.locator('.card.wallet-card').filter({ hasText: name });

        this.openBtn = (card) =>
            card.getByRole('button', { name: 'Open' });

        // SERVICES / WABA
        this.servicesMenu = page.locator('[class="bi nav_icon bi-layers"]');
        this.viewDetailsBtn = page.getByRole('button', { name: 'View Details' }).nth(0);
        this.sso = 'button[mattooltip="SSO redirection"]';

        // TEMPLATE CREATION
        this.templatebtn = '[class="nav_icon bi bi-file-richtext-fill"]';
        this.createtemplates = '[class="mat-mdc-tooltip-trigger btn btn-primary"]';
        this.templatename = '[id="templateName"]';
        this.language = '[id="templatelang"]';
        this.selectWabaNumber = '[id="templateWabaNumber"]';

        // CATEGORY & SUBCATEGORY
        this.category = '[id="templateCategory"]';
        this.selectcategory = (category) => `[ng-reflect-ng-item-label="${category}"]`;
        this.subcategory = '[id="tempSubCategory"]';
        this.selectsubcategory1 = '[ng-reflect-ng-item-label="Default"]';
        this.selectsubcategory2 = '[ng-reflect-ng-item-label="Carousel"]';

        // HEADER
        this.header = '[formcontrolname="enabletempHeader"]';
        this.headerType = '[id="templateType"]';
        this.uploadmedia = '[class="upload_image"]';

        // BODY & VARIABLES
        this.body = '.ql-editor';
        this.variablename = '[formcontrolname="variableName"]';

        // BUTTONS
        this.buttonslide = '[formcontrolname="enabletempButtons"]';
        this.buttons = '[formcontrolname="tempButtonsTypes"]';
        this.selectbtn = '[class="d-flex flex-column lh-sm"]';
        this.addbtn = '[class="mat-mdc-tooltip-trigger btn btn-outline-primary"]';
        this.quickreplytext = '[id="btnText0"]';

        // APPROVAL
        this.sendforapproval = '[class="btn btn-gradient"]';

        // WABA OPTIONS (keyed by WABA number)
        this.wabaOptions = {
            '919912341590': 'WABA no. - 919912341590 WABA id - 435711037685804'
        };

        // MARKETING AND UTILITY CONTENT
        this.templateContent = {
            Marketing: {
                body: `Hi {{1}},

Introducing [Product/Service Name] — designed to make [customer problem] easier, faster, {{2}} and more effective.

Why choose us?

Quality you can trust
Solutions tailored to your needs
Affordable pricing and reliable support

Contact us today to know more!`,
                variables: ['var1', 'var2'],
                buttonText: 'Explore Now'
            },
            Utility: {
                body: `Hi , your order {{1}} # has been successfully confirmed.

Order Date:

Thank you {{2}} for shopping with us!`,
                variables: ['var1', 'var2'],
                buttonText: 'View Details'
            }
        };
    }

    async openAccount(accountName) {
        const card = this.accountCard(accountName).first();
        await this.openBtn(card).click();
    }

    async navigateToWaba(rowCode = 'T1O2') {
        await this.servicesMenu.click();
        await this.viewDetailsBtn.click();

        const popupPromise = this.page.waitForEvent('popup');

        await this.page
            .locator('tr')
            .filter({ hasText: rowCode })
            .first()
            .locator(this.sso)
            .click();

        this.popup = await popupPromise;
        await this.popup.waitForLoadState('domcontentloaded');
        console.log('WABA popup opened.');
    }

    async createAndRunCampaign(category = 'Marketing', wabaNumber) {
        if (!this.popup || this.popup.isClosed()) {
            throw new Error('WABA popup is not open.');
        }
        if (!['Marketing', 'Utility'].includes(category)) {
            throw new Error(`Invalid category: ${category}`);
        }
        if (!this.wabaOptions[wabaNumber]) {
            throw new Error(`Invalid WABA number: ${wabaNumber}`);
        }

        const content = this.templateContent[category];
        console.log(`Creating ${category} template for WABA ${wabaNumber}`);

        await this.popup.locator(this.templatebtn).click();

        this.campaignName = `vikas_${category.toLowerCase()}_${wabaNumber}_${Date.now()}`;
        console.log(`Template name: ${this.campaignName}`);

        await this.popup.locator(this.createtemplates).click();
        await this.popup.locator(this.templatename).fill(this.campaignName);

        // LANGUAGE
        await this.popup.locator(this.language).click();
        await this.popup.getByText('English', { exact: true }).click();

        // SELECT WABA NUMBER
        await this.popup.locator(this.selectWabaNumber).click();
        await this.popup
            .getByText(this.wabaOptions[wabaNumber], { exact: true })
            .click();

        // CATEGORY & SUBCATEGORY
        await this.popup.locator(this.category).click();
        await this.popup
            .locator('.ng-option-label', { hasText: new RegExp(`^${category}$`) })
            .click();

        if (category === 'Marketing') {
            await this.popup.locator(this.subcategory).click();
            await this.popup.locator('.ng-option-label', { hasText: /^Default$/ }).click();
        }

        // HEADER & FILE UPLOAD
        await this.popup.locator(this.header).click();
        await this.popup.locator(this.headerType).click();
        await this.popup.locator('.ng-option-label', { hasText: /^Document$/ }).click();

        const mediaPath = path.resolve(__dirname, '../testdata/PDF file.pdf');
        await this.popup.locator('input[type="file"]').setInputFiles(mediaPath);

        // BODY & VARIABLES
        const editor = this.popup.locator(this.body).first();
        await editor.click();
        await editor.fill(content.body);

        const variables = this.popup.locator(this.variablename);
        await variables.nth(0).fill(content.variables[0]);
        await variables.nth(1).fill(content.variables[1]);

        // BUTTONS
        await this.popup.locator(this.buttonslide).click();
        await this.popup.locator(this.buttons).click();
        await this.popup
            .locator('.ng-option-label, [role="option"]')
            .filter({ hasText: /^Quick Reply$/ })
            .first()
            .click();
        await this.popup.locator(this.addbtn).click();
        await this.popup.locator(this.quickreplytext).fill(content.buttonText);

        // SUBMIT
        await this.popup.locator(this.sendforapproval).click();
        console.log(`${category} template submitted for WABA ${wabaNumber}: ${this.campaignName}`);

        return this.campaignName;
    }

    async createFourTemplates() {
        const wabaNumbers = ['919912341590'];
        const categories = ['Marketing', 'Utility'];
        const createdTemplates = [];

        for (const wabaNumber of wabaNumbers) {
            for (const category of categories) {
                const templateName = await this.createAndRunCampaign(category, wabaNumber);
                createdTemplates.push({ wabaNumber, category, templateName });
            }
        }

        console.table(createdTemplates);
        return createdTemplates;
    }
}

module.exports = WabaPage;