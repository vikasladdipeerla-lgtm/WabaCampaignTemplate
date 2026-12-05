const { expect } = require('@playwright/test');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.username = '#loginEmail';
    this.password = '#cst_login_pwd';
    this.loginBtn = '.button_text';
    this.errorMsg = '.alert.alert-error';
    this.invalid = '.invalid-feedback';
    this.profilemenu = '[class="bi bi-chevron-down"]';
  }

  async goto(url = 'https://stagingvault.smartping.io/login') {
    await this.page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
  }

  async login(username, password) {
    if (!username || !password) {
      throw new Error('Missing Wabappd username or password in test data.');
    }

    await this.page.waitForLoadState('domcontentloaded');

    const emailLocator = this.page.locator(this.username);
    try {
      await expect(emailLocator).toBeVisible({ timeout: 25000 });
    } catch (err) {
      const currentUrl = this.page.url();
      const title = await this.page.title().catch(() => 'unknown');
      throw new Error(
        `Timed out waiting for ${this.username} on URL "${currentUrl}" (title: "${title}"). Original error: ${err.message}`
      );
    }

    await emailLocator.fill(username);

    const passwordLocator = this.page.locator(this.password);
    await expect(passwordLocator).toBeVisible({ timeout: 20000 });
    await passwordLocator.fill(password);

    const loginBtnLocator = this.page.locator(this.loginBtn);
    await expect(loginBtnLocator).toBeVisible({ timeout: 20000 });
    await loginBtnLocator.click();

    await this.page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  }

  async logout() {
    await this.page.click(this.profilemenu);
    await this.page.getByText('Sign out').click();
    await this.page.getByText('Yes, Logout').click();
  }
}

module.exports = LoginPage;