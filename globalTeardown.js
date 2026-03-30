require('dotenv').config();
const { chromium } = require('@playwright/test');
const path = require('path');
const fs   = require('fs');

const SESSION_FILE = path.resolve(__dirname, 'fixtures/session.json');

module.exports = async function globalTeardown() {
  // Skip if session file doesn't exist
  if (!fs.existsSync(SESSION_FILE)) {
    console.log('⚠️  No session file found — skipping logout');
    return;
  }

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    storageState: SESSION_FILE,
    viewport: { width: 1920, height: 1080 },
  });
  const page = await context.newPage();

  // Go to workspace where logout button is accessible
  await page.goto('https://platform.impetusz0.de/workspace');
  await page.waitForLoadState('networkidle');

  // Open profile menu if logout is hidden inside it
  const profileMenu = page.locator('[data-testid="change-company-CTA"]');
  if (await profileMenu.isVisible()) {
    await profileMenu.click();
  }

  // Click logout
  const logoutBtn = page.locator('[data-testid="logout-CTA"]');
  await logoutBtn.waitFor({ state: 'visible', timeout: 10000 });
  await logoutBtn.click();
  console.log('✅ Logged out successfully');

  // Delete session file after logout
  if (fs.existsSync(SESSION_FILE)) {
    fs.unlinkSync(SESSION_FILE);
    console.log('🗑️  session.json deleted — run createSession.js before next run');
  }

  await browser.close();
};