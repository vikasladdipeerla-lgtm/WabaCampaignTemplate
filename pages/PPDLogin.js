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


  async goto(url) {

    await this.page.goto(url);

  }


  async login(username, password) {

    await expect(
      this.page.locator(this.username)
    ).toBeVisible();

    await this.page.fill(this.username, username);


    await expect(
      this.page.locator(this.password)
    ).toBeVisible();

    await this.page.fill(
      this.password,
      password
    );


    await expect(
      this.page.locator(this.loginBtn)
    ).toBeVisible();

    await this.page.click(
      this.loginBtn
    );


  }
  async logout() {
    await this.page.click(this.profilemenu);
    await this.page.getByText('Sign out').click();
    await this.page.getByText('Yes, Logout').click();
  }


}

module.exports = LoginPage;