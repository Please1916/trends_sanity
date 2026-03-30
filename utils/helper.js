const { expect } = require('@playwright/test');

async function waitForToast(page, message, timeout = 30000) {
  await expect(page.getByText(message)).toBeVisible({ timeout });
}

async function retryAction(action, retries = 1, delayMs = 5000) {
  for (let i = 0; i <= retries; i++) {
    try {
      await action();
      return;
    } catch (err) {
      if (i === retries) throw err;
      await new Promise(res => setTimeout(res, delayMs));
    }
  }
}

module.exports = { waitForToast, retryAction };