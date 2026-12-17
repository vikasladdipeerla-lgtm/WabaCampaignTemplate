const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/PPDLogin');
const WabaPage = require('../pages/CreateTemplate');
const data = require('../utils/testdata');

test.describe('WABA SSO Test', () => {
  test('Create Marketing and Utility Templates for WABA Numbers', async ({ page }) => {
    test.setTimeout(200000);

    const loginPage = new LoginPage(page);
    const wabaPage = new WabaPage(page);

    await loginPage.goto('https://stagingvault.smartping.io/login');
    await loginPage.login(data.Wabappd.username, data.Wabappd.password);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('.card.wallet-card').first()).toBeVisible({ timeout: 20000 });

    await wabaPage.openAccount('ACPLSPeoI-UW-56');
    await wabaPage.navigateToWaba('T1O2');

    const results = await wabaPage.createFourTemplates();
    expect(results).toHaveLength(4);
  });
});