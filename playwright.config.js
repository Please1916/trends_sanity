require('dotenv').config();
const { defineConfig, devices } = require('@playwright/test');
const path = require('path');

const SESSION_FILE = path.resolve(__dirname, 'fixtures/session.json');

module.exports = defineConfig({
  globalSetup:    require.resolve('./globalSetup'),
  globalTeardown: require.resolve('./globalTeardown'),
  testDir: './tests',
  timeout: 60000,
  expect: { timeout: 15000 },
  retries: 1,
  workers: 2,
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ['allure-playwright', {
      detail: true,
      outputFolder: 'allure-results',
      suiteTitle: true,
    }],
  ],
  use: {
    baseURL:      process.env.BASE_URL,
    storageState: SESSION_FILE,
    headless: false,
    viewport: { width: 1920, height: 1080 },
    screenshot:  'only-on-failure',
    video:       'retain-on-failure',
    trace:       'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});