const path = require('path');
const { expect } = require('@playwright/test');

class WabaCampaignPage {
    constructor(page) {
        this.page = page;
        this.popup = null;
        this.campaignName = null;

        // ACCOUNT (same flow as template page)
        this.accountCard = (name) =>
            page.locator('.card.wallet-card').filter({ hasText: name });

        this.openBtn = (card) =>
            card.getByRole('button', { name: 'Open' });

        // SERVICES / WABA SSO (same flow as template page)
        this.servicesMenu = page.locator('[class="bi nav_icon bi-layers"]');
        this.viewDetailsBtn = page.getByRole('button', { name: 'View Details' }).nth(0);
        this.sso = 'button[mattooltip="SSO redirection"]';

        // CAMPAIGN LOCATORS (diverges after SSO)
        this.createtemplates = '[mattooltip="Create new template"]';
        this.createcamp = '[class="guides"]';
        this.campaignname = '[id="campaignName"]';
        this.wabaNumber = '[id="wabaNumber"]';
        this.template_category = '[id="templateCategory"]';
        this.choosetemplate = '[id="chooseTemplate"]';
        this.selecttemplate = '[class="ng-dropdown-panel-items scroll-host"]';
        this.btnclick = '[id="mat-tab-group-1-label-2"]';
        this.urlfromcolumn = '[id="mat-radio-5-input"]';
        this.file = 'input[type="file"][accept=".csv"]';
        this.proceed = '[class="btn btn-primary flex-fill"]';
        this.header = '[placeholder="Select Header"]';
        this.mobile = '[class="ng-option ng-option-marked"]';
        this.selectheader = '[appendto=".csv-select"]';
        this.temp = '[class="ng-option ng-option-selected ng-option-marked"]';
        this.copycode = '[ng-reflect-ng-item-label="CopyCode"]';
        this.send = '[class="btn btn-gradient"]';
        this.runcamp = '[class="btn btn-gradient mt-5 w-50"]';
        this.headerDropdown = '[id="mat-tab-group-1-label-0"]';

        this.campverification = (campaignName) =>
            `[ng-reflect-message="${campaignName}"]`;

        this.wabaNumbers = [
            'WABA no. - 919912341590 WABA id - 435711037685804',
        ];
    }

    async openAccount(accountName) {
        const card = this.accountCard(accountName).first();
        console.log(`Opening account: ${accountName}`);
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

    async createAndRunCampaign(templateType, wabaNumber) {
        if (!this.popup || this.popup.isClosed()) {
            throw new Error('WABA popup is not open.');
        }

        console.log(`Starting ${templateType} campaign for ${wabaNumber}`);
        this.campaignName = `vikas_${templateType}_${Date.now()}`;

        // Setup Campaign
        await this.popup.getByRole('button', { name: 'Setup Campaign' }).click();

        // Campaign Name
        await this.popup.locator(this.campaignname).fill(this.campaignName);

        // Select WABA Number
        await this.popup.locator(this.wabaNumber).click();
        await this.popup.getByText(wabaNumber, { exact: true }).click();
        console.log(`Selected WABA: ${wabaNumber}`);

        // Select Template Category (Marketing / Utility)
        await this.popup.locator(this.template_category).click();
        await this.popup.getByText(templateType, { exact: true }).click();
        console.log(`Selected category: ${templateType}`);

        // Choose Template
        await this.popup.locator(this.choosetemplate).click();
        await this.popup.locator('.ng-option').nth(0).click();

        // Import Recipients
        await this.popup.getByText('Import Recipients', { exact: true }).click();
        const csvPath = path.resolve(__dirname, '../testdata/Copyoffer.csv');
        await this.popup.locator(this.file).setInputFiles(csvPath);
        await this.popup.locator(this.proceed).click();

        // Select Mobile Number Header
        await this.popup.locator(this.header).click();
        await this.popup.locator(this.mobile).click();

        // Continue
        await this.popup.getByText('Click to continue', { exact: true }).click();

        const csvHeaders = this.popup.locator(this.selectheader);

        // Map Var1
        await csvHeaders.nth(0).click();
        const var1Option = this.popup.locator('.ng-option', { hasText: /^Var1$/ }).first();
        await var1Option.waitFor({ state: 'visible' });
        await var1Option.click();

        // Map Var2
        await csvHeaders.nth(1).click();
        const var2Option = this.popup.locator('.ng-option', { hasText: /^Var2$/ }).first();
        await var2Option.waitFor({ state: 'visible' });
        await var2Option.click();

        /*
        if (templateType === 'Marketing') {
            await csvHeaders.nth(2).click();
            await this.popup.locator('[ng-reflect-ng-item-label="CopyCode"]').click();
        }
        */

        // Send & Run Campaign
        await this.popup.locator(this.send).click();
        await this.popup.locator(this.runcamp).click();

        // Verify Campaign
        await expect(
            this.popup.getByText(this.campaignName, { exact: true }).first()
        ).toBeVisible({ timeout: 30000 });

        console.log(
            `${templateType} campaign completed successfully. ` +
            `WABA: ${wabaNumber}. Campaign: ${this.campaignName}`
        );

        return this.campaignName;
    }

    async createAllCampaigns() {
        const categories = ['Marketing', 'Utility'];
        const results = [];

        try {
            await this.popup.getByText('Templates', { exact: true }).first().click();
            await this.popup.getByText('Campaign', { exact: true }).first().click();

            for (const wabaNumber of this.wabaNumbers) {
                console.log(`\nProcessing WABA: ${wabaNumber}`);

                for (const category of categories) {
                    const name = await this.createAndRunCampaign(category, wabaNumber);
                    results.push({ wabaNumber, category, campaignName: name });
                }
            }

            console.table(results);
            console.log('All Marketing and Utility campaigns completed for sapl WABA number.');
            return results;
        } finally {
            if (this.popup && !this.popup.isClosed()) {
                await this.popup.close().catch(() => {});
            }
        }
    }
}

module.exports = WabaCampaignPage;