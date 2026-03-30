const { test: base } = require('@playwright/test');
const { LoginPage }  = require('../pages/LoginPage');
const path = require('path');

const SESSION_FILE = path.resolve(__dirname, 'session.json');

const test = base.extend({
  // Provides LoginPage instance to any test that needs it
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
});

module.exports = { test, SESSION_FILE };