require('dotenv').config();
const { chromium } = require('@playwright/test');
const path = require('path');
const fs   = require('fs');

const SESSION_FILE = path.resolve(__dirname, 'fixtures/session.json');

module.exports = async function globalSetup() {
  // Ensure fixtures folder exists
  const fixturesDir = path.resolve(__dirname, 'fixtures');
  if (!fs.existsSync(fixturesDir)) {
    fs.mkdirSync(fixturesDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page    = await context.newPage();

  // Navigate to login page
  await page.goto(process.env.BASE_URL + '/auth/login');
  await page.waitForLoadState('networkidle');

  // Fill email — matches placeholder "abc@example.com/9045637465"
  const emailInput = page.locator('input[placeholder*="abc@example.com"]');
  await emailInput.waitFor({ state: 'visible', timeout: 15000 });
  await emailInput.fill(process.env.USERNAME);

  // Fill password — matches placeholder "Enter password"
  const passwordInput = page.locator('input[placeholder="Enter password"]');
  await passwordInput.waitFor({ state: 'visible', timeout: 10000 });
  await passwordInput.fill(process.env.PASSWORD);

  // Click Login button — use data-testid to avoid matching any other button with "Login" text
  const loginBtn = page.locator('[data-testid="login-CTA"]');
  await loginBtn.waitFor({ state: 'visible', timeout: 10000 });
  await loginBtn.click();

  // Wait until redirected to workspace — regex handles trailing slash / query params
  await page.waitForURL(/\/workspace/, { timeout: 30000 });
  await page.waitForLoadState('networkidle');
  console.log(`✅ GlobalSetup: Logged in. URL: ${page.url()}`);

  // Save session to fixtures/session.json
  await context.storageState({ path: SESSION_FILE });
  console.log(`✅ GlobalSetup: Session saved to ${SESSION_FILE}`);

  await browser.close();
};