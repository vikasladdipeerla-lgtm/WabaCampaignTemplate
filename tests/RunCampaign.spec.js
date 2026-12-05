const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/PPDLogin');
const WabaCampaignPage = require('../pages/RunCampaign');
const data = require('../utils/testdata');

test.describe('WABA SSO Test', () => {
    test('Create Campaign', async ({ page }) => {
        test.setTimeout(120000);

        const loginPage = new LoginPage(page);
        const wabaCampaignPage = new WabaCampaignPage(page);

        // LOGIN
        await loginPage.goto('https://stagingvault.smartping.io/login');
        console.log('Successfully launched browser');

        await loginPage.login(data.Wabappd.username, data.Wabappd.password);
        await page.waitForTimeout(1000);
        await page.reload({ waitUntil: 'networkidle' });
        await expect(page.locator('.card.wallet-card').first()).toBeVisible();
        console.log('Refreshed the page');

        // OPEN ACCOUNT & NAVIGATE TO WABA SSO
        await wabaCampaignPage.openAccount('ACPLSPeoI-UW-56');
        console.log('Wallet is selected');

        await wabaCampaignPage.navigateToWaba('T1O2');

        // CREATE & RUN CAMPAIGNS
        const results = await wabaCampaignPage.createAllCampaigns();
        expect(results).toHaveLength(2);
    });
});