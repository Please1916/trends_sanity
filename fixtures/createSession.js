require('dotenv').config();
const { chromium } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const path = require('path');
const fs   = require('fs');

const SESSION_FILE = path.resolve(__dirname, 'session.json');

async function createSession() {
  // ─── Skip if session already exists ──────────────────────────────────────
  if (fs.existsSync(SESSION_FILE)) {
    console.log('✅ Session already exists — reusing it');
    console.log('⚠️  Only run this script if your session has expired');
    process.exit(0);
  }

  console.log('⏳ No session found — logging in for the first time...');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page    = await context.newPage();

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(
    process.env.USERNAME,
    process.env.PASSWORD
  );

  // Save session to file
  await context.storageState({ path: SESSION_FILE });
  console.log('✅ Session saved to fixtures/session.json');
  console.log('ℹ️  This session will be reused for all future test runs');

  await browser.close();
}

createSession();