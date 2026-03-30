const { expect } = require('@playwright/test');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.emailInput    = page.locator('[data-testid="email"] input');
    this.passwordInput = page.locator('[data-testid="password"] input');
    this.loginButton   = page.locator('[data-testid="login-CTA"]');
    this.logoutButton  = page.locator('[data-testid="logout-CTA"]');
  }

  async goto() {
    await this.page.goto(process.env.BASE_URL + '/auth/login');
  }

  async login(username, password) {
    await this.emailInput.waitFor({ state: 'visible' });
    await this.emailInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await expect(this.page).toHaveURL(
      'https://platform.impetusz0.de/workspace',
      { timeout: 30000 }
    );
  }

  async logout() {
    await this.logoutButton.waitFor({ state: 'visible' });
    await this.logoutButton.click();
    await expect(this.page).toHaveURL(/.*login.*/, { timeout: 15000 });
  }
}

module.exports = { LoginPage };