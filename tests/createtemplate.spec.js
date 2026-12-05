const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/PPDLogin');
const WabaPage = require('../pages/CreateTemplate');
const data = require('../utils/testdata');

test.describe('WABA SSO Test', () => {
    test('Create Marketing and Utility Templates for WABA Number', async ({ page }) => {
        const loginPage = new LoginPage(page);
        const wabaPage = new WabaPage(page);

        await loginPage.goto('https://stagingvault.smartping.io/login');
        await loginPage.login(data.Wabappd.username, data.Wabappd.password);
          await page.waitForTimeout(1000);
          await page.reload({ waitUntil: 'networkidle' });
        await expect(page.locator('.card.wallet-card').first()).toBeVisible();

        await wabaPage.openAccount('ACPLSPeoI-UW-56');
        await wabaPage.navigateToWaba('T1O2');

        const results = await wabaPage.createFourTemplates();
        expect(results).toHaveLength(2);
    });
});