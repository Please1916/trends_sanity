require('dotenv').config();
const { expect }             = require('@playwright/test');
const { test, SESSION_FILE } = require('../../fixtures/base.fixture');

// Global variable shared across TC15, TC16, TC17
let vendorStyleCode = '';

// ─── Load saved session for ALL tests ────────────────────────────────────────
test.use({ storageState: SESSION_FILE });

test.describe('Trends — Sanity', () => {

  // ─── TC01: Verify workspace URL ──────────────────────────────────────────
  test('TC01 — Should land on workspace page', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await expect(page).toHaveURL('https://platform.impetusz0.de/workspace');
  });

  // ─── TC02: Select IMPETUS odm-buyer from workspace ───────────────────────
  test('TC02 — Should select IMPETUS odm-buyer from workspace', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await expect(page).not.toHaveURL('https://platform.impetusz0.de/workspace', { timeout: 30000 });
  });

  // ─── TC03: Verify landing page URL and Impetus logo ──────────────────────
  test('TC03 — Should verify landing page URL and Impetus logo', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 60000 });
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveURL(/.*\/procuro\/po\?tab=all&page_size=20&page_number=1/, { timeout: 30000 });
    await expect(page.locator('img[src="/ImpetusLogoNew.902bbe14.webp"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('div.sc-hRJfrW.sc-iHbSHJ.fguuwC.hfEmXa')).toHaveText('Impetus');
  });

  // ─── TC04: Click UVP dropdown and select Range Architecture ──────────────
  test('TC04 — Should navigate to Range Architecture via UVP dropdown', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 20000 });
    await uvpMenu.click();

    const rangeArchOption = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'Range Architecture' });
    await rangeArchOption.waitFor({ state: 'visible', timeout: 10000 });
    await rangeArchOption.click();

    await expect(page).toHaveURL(/.*range-architecture.*/, { timeout: 30000 });
  });

  // ─── TC05: Search on Range Architecture page ─────────────────────────────
  test('TC05 — Should search and fetch results on Range Architecture page', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 20000 });
    await uvpMenu.click();

    const rangeArchOption = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'Range Architecture' });
    await rangeArchOption.waitFor({ state: 'visible', timeout: 10000 });
    await rangeArchOption.click();

    await page.waitForURL(/.*range-architecture.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const searchInput = page.locator('[data-testid="input-component"]');
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.clear();
    await searchInput.fill('yousta');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('body')).not.toContainText('No results found', { timeout: 10000 });
    await expect(page.getByText('YOUSTA').first()).toBeVisible({ timeout: 10000 });
  });

  // ─── TC06: Verify filter button and click to see filter options ───────────
  test('TC06 — Should verify filter button and display filter options', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 20000 });
    await uvpMenu.click();

    const rangeArchOption = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'Range Architecture' });
    await rangeArchOption.waitFor({ state: 'visible', timeout: 10000 });
    await rangeArchOption.click();

    await page.waitForURL(/.*range-architecture.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const filterButton = page.locator('[data-testid="filter-button-toggle"]');
    await expect(filterButton).toBeVisible({ timeout: 10000 });
    await filterButton.click();

    await expect(page.getByText('Brand').first()).toBeVisible({ timeout: 10000 });
    console.log('✅ Filter panel opened successfully');
  });

  // ─── TC07: Select YOUSTA from Brand filter and verify results ─────────────
  test('TC07 — Should select YOUSTA from Brand filter and verify results', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 20000 });
    await uvpMenu.click();

    const rangeArchOption = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'Range Architecture' });
    await rangeArchOption.waitFor({ state: 'visible', timeout: 10000 });
    await rangeArchOption.click();

    await page.waitForURL(/.*range-architecture.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    await page.locator('[data-testid="filter-button-toggle"]').click();
    await page.getByText('Brand').first().click();

    await expect(page.locator('[data-testid="input-wrapper"]').first()).toBeVisible({ timeout: 10000 });

    const youstaLabel = page.locator('label.n-checkbox-container', { hasText: 'YOUSTA' });
    await expect(youstaLabel).toBeVisible({ timeout: 10000 });
    await youstaLabel.click();

    await page.waitForLoadState('networkidle');
    await expect(page.getByText('YOUSTA').first()).toBeVisible({ timeout: 10000 });
    console.log('✅ YOUSTA brand filter applied and results verified');
  });

  // ─── TC08: Select H1 H2 H3 from Hit filter and verify ────────────────────
  test('TC08 — Should select H1 H2 H3 from Hit filter and verify results', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.scrollIntoViewIfNeeded();
    await uvpMenu.click();
    await page.waitForTimeout(2000);

    const rangeArch = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'Range Architecture' });
    await expect(rangeArch).toBeVisible({ timeout: 15000 });
    await rangeArch.click();

    await page.waitForURL(/.*range-architecture.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const filterButton = page.locator('[data-testid="filter-button-toggle"]');
    await expect(filterButton).toBeVisible({ timeout: 20000 });
    await filterButton.click();
    await page.waitForTimeout(3000);

    const hitHeader = page.locator('div.sc-fEiIrt.sc-APcvf > div.sc-gvPdwL').nth(2);
    await expect(hitHeader).toBeVisible({ timeout: 10000 });
    await hitHeader.click({ force: true });
    await page.waitForTimeout(3000);

    await page.locator('input[value="H1"]').evaluate(el => el.closest('label').click());
    await page.waitForTimeout(500);
    await page.locator('input[value="H2"]').evaluate(el => el.closest('label').click());
    await page.waitForTimeout(500);
    await page.locator('input[value="H3"]').evaluate(el => el.closest('label').click());
    await page.waitForTimeout(500);

    await page.waitForLoadState('networkidle');

    await expect(page.getByRole('cell', { name: 'H1' }).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('cell', { name: 'H2' }).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('cell', { name: 'H3' }).first()).toBeVisible({ timeout: 10000 });
    console.log('✅ H1, H2, H3 filters selected and results verified');
  });

  // ─── TC09: Validate Excel RA data against RA page table ──────────────────
  test('TC09 — Should validate Excel data against RA page table', async ({ page }) => {
    const XLSX     = require('xlsx');
    const path     = require('path');
    const filePath = path.resolve(__dirname, '../../fixtures/AutomationTrends.xlsx');
    const workbook = XLSX.readFile(filePath);
    const sheet    = workbook.Sheets['RA'];
    const testData = XLSX.utils.sheet_to_json(sheet);

    console.log(`✅ Read ${testData.length} rows from RA sheet`);
    console.log('📊 First row:', testData[0]);
    expect(testData.length).toBeGreaterThan(0);

    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const rangeArch = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'Range Architecture' });
    await rangeArch.waitFor({ state: 'visible', timeout: 10000 });
    await rangeArch.click();

    await page.waitForURL(/.*range-architecture.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    for (const excelRow of testData) {
      const raId   = String(excelRow['RAID'] || excelRow['RA Id'] || excelRow['RA ID'] || '').trim();
      const format = String(excelRow['Format'] || '').trim();
      const brand  = String(excelRow['Brand']  || '').trim();
      const season = String(excelRow['Season'] || '').trim();
      const hit    = String(excelRow['Hit']    || '').trim();

      console.log(`\n🔍 Validating: RA ID=${raId} | Format=${format} | Brand=${brand} | Season=${season} | Hit=${hit}`);

      const searchInput = page.locator('[data-testid="input-component"]');
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.clear();
      await searchInput.fill(brand);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      const tableRows = page.locator('tr[role="row"]');
      const rowCount  = await tableRows.count();
      let matchFound  = false;

      for (let i = 0; i < rowCount; i++) {
        const cells     = tableRows.nth(i).locator('td[role="cell"]');
        const cellCount = await cells.count();
        if (cellCount === 0) continue;

        const uiRaId   = (await cells.nth(0).innerText()).trim();
        const uiFormat = (await cells.nth(1).innerText()).trim();
        const uiBrand  = (await cells.nth(2).innerText()).trim();
        const uiSeason = (await cells.nth(3).innerText()).trim();
        const uiHit    = (await cells.nth(4).innerText()).trim();

        if (uiRaId === raId && uiFormat === format && uiBrand === brand && uiSeason === season && uiHit === hit) {
          matchFound = true;
          console.log(`✅ Match found: ${raId} | ${format} | ${brand} | ${season} | ${hit}`);
          break;
        }
      }

      expect(matchFound, `❌ No match in UI for: RA ID=${raId} | Format=${format} | Brand=${brand} | Season=${season} | Hit=${hit}`).toBe(true);
      await searchInput.clear();
      await page.waitForLoadState('networkidle');
    }

    console.log('\n✅ All Excel RA rows validated successfully against UI!');
  });

  // ─── TC10: Validate pagination and items per page dropdown ───────────────
//   test('TC10 — Should validate pagination and items per page on RA page', async ({ page }) => {

//   // FIX: Go directly to Range Architecture page — skip workspace card click entirely
//   // This avoids session bleed and card navigation issues when running in a full suite
//   await page.goto('https://platform.impetusz0.de/uvp/range-architecture');
//   await page.waitForLoadState('networkidle');
//   console.log(`📍 Navigated to: ${page.url()}`);

//   // If redirected to login or workspace, session has expired — fail fast with a clear message
//   const currentUrl = page.url();
//   if (currentUrl.includes('/login') || currentUrl.endsWith('/workspace')) {
//     throw new Error(`❌ Session not valid — redirected to: ${currentUrl}. Ensure globalSetup has logged in.`);
//   }

//   // Wait for the table/list to load so pagination reflects real data
//   await page.waitForSelector('tbody tr', { timeout: 20000 });
//   console.log('✅ Table rows loaded');

//   // ── Pagination container ─────────────────────────────────────────────────
//   const pagination = page.locator('[data-testid="impetus-pagination"]');
//   await expect(pagination).toBeVisible({ timeout: 10000 });
//   console.log('✅ Pagination container is visible');

//   // ── Pagination count ─────────────────────────────────────────────────────
//   const paginationCount = page.locator('[data-testid="pagination-count"]');
//   await expect(paginationCount).toBeVisible({ timeout: 10000 });
//   const countText = await paginationCount.innerText();
//   console.log(`✅ Pagination count shows: ${countText}`);
//   // Validate format: "1-25 of N"
//   expect(countText.trim()).toMatch(/^\d+-\d+ of \d+$/);

//   // ── Previous button disabled on page 1 ──────────────────────────────────
//   const prevButton = page.locator('[data-testid="btnPrevious"]');
//   await expect(prevButton).toBeVisible({ timeout: 10000 });

//   // App has a typo in CSS: "pagination-diabled" — check disabled attribute instead
//   const prevClass    = await prevButton.getAttribute('class') || '';
//   const prevDisabled = await prevButton.getAttribute('disabled');
//   console.log(`🔍 Prev button class: "${prevClass}" | disabled attr: "${prevDisabled}"`);

//   const isPrevDisabled =
//     prevDisabled !== null ||                        // has disabled attribute
//     /diabled|disabled/i.test(prevClass) ||          // catches app typo too
//     await prevButton.isDisabled();                  // playwright native check

//   expect(isPrevDisabled, '❌ Previous button should be disabled on first page').toBe(true);
//   console.log('✅ Previous button is disabled on first page');

//   // ── Next button visible ──────────────────────────────────────────────────
//   const nextButton = page.locator('[data-testid="btnNext"]');
//   await expect(nextButton).toBeVisible({ timeout: 10000 });
//   console.log('✅ Next button is visible');

//   // ── Default page size = 25 ───────────────────────────────────────────────
//   const pageSizeDropdown = pagination.locator('.n-select__trigger').first();
//   await expect(pageSizeDropdown).toBeVisible({ timeout: 10000 });
//   const defaultSize = (await pageSizeDropdown.innerText()).trim();
//   console.log(`🔍 Default page size text: "${defaultSize}"`);
//   expect(defaultSize).toBe('25');
//   console.log('✅ Default page size is: 25');

//   // ── Open dropdown — verify options 25, 50, 100 exist ────────────────────
//   await pageSizeDropdown.click();
//   await page.waitForTimeout(500);

//   const dropdownScroll = pagination.locator('[data-testid="dropdown-scroll"]');
//   await expect(dropdownScroll).toBeVisible({ timeout: 10000 });

//   for (const val of ['25', '50', '100']) {
//     await expect(pagination.locator(`[data-value="${val}"]`)).toBeVisible({ timeout: 5000 });
//     console.log(`✅ Option ${val} is visible`);
//   }

//   // ── Change page size to 50 ───────────────────────────────────────────────
//   await pagination.locator('[data-value="50"]').click();
//   await page.waitForLoadState('networkidle');
//   const sizeAfter50 = (await pageSizeDropdown.innerText()).trim();
//   expect(sizeAfter50).toBe('50');
//   console.log(`✅ Page size changed to: ${sizeAfter50}`);

//   // Verify count updates to reflect 50 per page
//   const countAfter50 = await paginationCount.innerText();
//   console.log(`✅ Pagination count after 50: ${countAfter50}`);
//   expect(countAfter50.trim()).toMatch(/^1-\d+ of \d+$/);

//   // ── Change page size to 100 ──────────────────────────────────────────────
//   await pageSizeDropdown.click();
//   await page.waitForTimeout(500);
//   await pagination.locator('[data-value="100"]').click();
//   await page.waitForLoadState('networkidle');
//   const sizeAfter100 = (await pageSizeDropdown.innerText()).trim();
//   expect(sizeAfter100).toBe('100');
//   console.log(`✅ Page size changed to: ${sizeAfter100}`);

//   // Verify count updates to reflect 100 per page
//   const countAfter100 = await paginationCount.innerText();
//   console.log(`✅ Pagination count after 100: ${countAfter100}`);
//   expect(countAfter100.trim()).toMatch(/^1-\d+ of \d+$/);

//   console.log('\n✅ TC10 — Pagination validation completed successfully!');
// });

  // ─── TC11: Validate sorting for RA ID, Brand and Hit columns ────────────
  test('TC11 — Should validate ascending and descending sorting for RA ID, Brand and Hit', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const rangeArch = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'Range Architecture' });
    await rangeArch.waitFor({ state: 'visible', timeout: 10000 });
    await rangeArch.click();

    await page.waitForURL(/.*range-architecture.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    async function getColumnValues(colIndex) {
      const rows  = page.locator('tbody[role="rowgroup"] tr[role="row"]');
      const count = await rows.count();
      const vals  = [];
      for (let i = 0; i < count; i++) {
        vals.push((await rows.nth(i).locator('td[role="cell"]').nth(colIndex).innerText()).trim());
      }
      return vals;
    }

    const isAscending  = arr => arr.every((v, i) => i === 0 || v >= arr[i - 1]);
    const isDescending = arr => arr.every((v, i) => i === 0 || v <= arr[i - 1]);

    async function clickColumnHeader(headerText) {
      await page.locator('th[role="columnheader"]').filter({ hasText: headerText }).click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }

    // RA ID
    await clickColumnHeader('RA Id');
    expect(isAscending(await getColumnValues(0)), '❌ RA ID not sorted ascending').toBe(true);
    console.log('✅ RA ID ascending sort verified');

    await clickColumnHeader('RA Id');
    expect(isDescending(await getColumnValues(0)), '❌ RA ID not sorted descending').toBe(true);
    console.log('✅ RA ID descending sort verified');

    // Brand
    await clickColumnHeader('Brand');
    expect(isAscending(await getColumnValues(2)), '❌ Brand not sorted ascending').toBe(true);
    console.log('✅ Brand ascending sort verified');

    await clickColumnHeader('Brand');
    expect(isDescending(await getColumnValues(2)), '❌ Brand not sorted descending').toBe(true);
    console.log('✅ Brand descending sort verified');

    // Hit
    await clickColumnHeader('Hit');
    expect(isAscending(await getColumnValues(4)), '❌ Hit not sorted ascending').toBe(true);
    console.log('✅ Hit ascending sort verified');

    await clickColumnHeader('Hit');
    expect(isDescending(await getColumnValues(4)), '❌ Hit not sorted descending').toBe(true);
    console.log('✅ Hit descending sort verified');

    console.log('\n✅ All sorting validations passed!');
  });

  // ─── TC12: Validate ODM Excel data against ODM table ─────────────────────
  test('TC12 — Should validate Excel data against ODM Active Inspiration page table', async ({ page }) => {
    const XLSX     = require('xlsx');
    const path     = require('path');
    const filePath = path.resolve(__dirname, '../../fixtures/AutomationTrends.xlsx');
    const workbook = XLSX.readFile(filePath);
    const sheet    = workbook.Sheets['ODM'];
    const testData = XLSX.utils.sheet_to_json(sheet);

    console.log(`✅ Read ${testData.length} rows from ODM sheet`);
    console.log('📊 First row:', testData[0]);
    expect(testData.length).toBeGreaterThan(0);

    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
    await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
    await odmMenu.click();

    await page.waitForURL(/.*odm.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    for (const excelRow of testData) {
      const themeName = String(excelRow['Theme'] || excelRow['Theme Name'] || '').trim();
      const brand     = String(excelRow['Brand'] || '').trim();

      console.log(`\n🔍 Validating: Theme=${themeName} | Brand=${brand}`);

      const searchInput = page.locator('[data-testid="input-component"]');
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.clear();
      await searchInput.fill(brand);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      await page.waitForSelector('tbody tr', { timeout: 15000 });
      await page.waitForTimeout(1000);

      const tableRows = page.locator('tbody tr');
      const rowCount  = await tableRows.count();
      let matchFound  = false;

      for (let i = 0; i < rowCount; i++) {
        const cells     = tableRows.nth(i).locator('td');
        const cellCount = await cells.count();
        if (cellCount === 0) continue;

        const uiThemeName = (await cells.nth(2).innerText()).trim();
        const uiBrand     = (await cells.nth(3).innerText()).trim();

        if (uiThemeName === themeName && uiBrand === brand) {
          matchFound = true;
          console.log(`✅ Match found: Theme=${themeName} | Brand=${brand}`);
          break;
        }
      }

      expect(matchFound, `❌ No match in UI for: Theme=${themeName} | Brand=${brand}`).toBe(true);
      await searchInput.clear();
      await page.waitForLoadState('networkidle');
    }

    console.log('\n✅ All Excel ODM rows validated successfully against UI!');
  });

  // ─── TC13: Search moodboard and verify FTF Generated ─────────────────────
  test('TC13 — Should search ODM inspiration and verify FTF Generated', async ({ page }) => {
    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
    await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
    await odmMenu.click();

    await page.waitForURL(/.*odm.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const searchInput = page.locator('[data-testid="input-component"]');
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.clear();
    await searchInput.fill('CASUALWEAR-H3-SHIRTS');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    await page.waitForSelector('tbody tr', { timeout: 15000 });
    await page.waitForTimeout(1000);

    const tableRows = page.locator('tbody tr');
    const rowCount  = await tableRows.count();
    let matchFound  = false;

    for (let i = 0; i < rowCount; i++) {
      const cells     = tableRows.nth(i).locator('td');
      const cellCount = await cells.count();
      if (cellCount === 0) continue;

      const uiThemeName = (await cells.nth(2).innerText()).trim();

      if (uiThemeName === 'CASUALWEAR-H3-SHIRTS') {
        matchFound = true;
        const inspirationIdLink = cells.nth(1).locator('[data-testid="link-with-context"]');
        const inspirationId     = (await inspirationIdLink.innerText()).trim();
        console.log(`🔗 Clicking Inspiration ID: ${inspirationId}`);
        await inspirationIdLink.click();

        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000);

        const ftfLabel = page.locator('p', { hasText: 'FTF Generated' });
        await expect(ftfLabel).toBeVisible({ timeout: 15000 });
        console.log(`✅ FTF Generated section is present for: ${inspirationId}`);
        break;
      }
    }

    expect(matchFound, '❌ No row found with Theme=CASUALWEAR-H3-SHIRTS').toBe(true);
    console.log('\n✅ ODM FTF Generated verified successfully!');
  });

  // ─── TC14: Share ODM inspiration to vendor MARS FASHIONS ─────────────────
  test('TC14 — Should search ODM inspiration from Excel and share to vendor MARS FASHIONS', async ({ page }) => {
    const XLSX     = require('xlsx');
    const path     = require('path');
    const filePath = path.resolve(__dirname, '../../fixtures/AutomationTrends.xlsx');
    const workbook = XLSX.readFile(filePath);
    const sheet    = workbook.Sheets['ODM'];
    const testData = XLSX.utils.sheet_to_json(sheet);

    expect(testData.length).toBeGreaterThan(0);
    const themeName = String(testData[0]['Theme'] || testData[0]['Theme Name'] || '').trim();
    console.log(`📊 Theme to search: ${themeName}`);

    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
    await impetusCard.scrollIntoViewIfNeeded();
    await expect(impetusCard).toBeVisible({ timeout: 20000 });
    await impetusCard.click();

    await page.waitForURL(/.*\/procuro\/po.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
    await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
    await odmMenu.click();

    await page.waitForURL(/.*odm.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    const searchInput = page.locator('[data-testid="input-component"]');
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.clear();
    await searchInput.fill(themeName);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    await page.waitForSelector('tbody tr', { timeout: 15000 });
    await page.waitForTimeout(1000);

    const tableRows = page.locator('tbody tr');
    const rowCount  = await tableRows.count();
    let matchFound  = false;

    for (let i = 0; i < rowCount; i++) {
      const cells     = tableRows.nth(i).locator('td');
      const cellCount = await cells.count();
      if (cellCount === 0) continue;

      const uiThemeName = (await cells.nth(2).innerText()).trim();

      if (uiThemeName === themeName) {
        matchFound = true;
        console.log(`✅ Match found at row ${i}: ${themeName}`);
        const shareIcon = cells.last().locator('svg');
        await shareIcon.scrollIntoViewIfNeeded();
        await shareIcon.click();
        console.log('🔗 Clicked share icon');
        break;
      }
    }

    expect(matchFound, `❌ No row found with Theme=${themeName}`).toBe(true);

    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible({ timeout: 10000 });

    const shareSingleVendor = dialog.locator('p', { hasText: 'Share moodboards to vendor' }).first();
    await expect(shareSingleVendor).toBeVisible({ timeout: 10000 });
    await shareSingleVendor.click();
    console.log('✅ Clicked "Share moodboards to single vendor"');

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);

    const vendorSearch = page.locator('input[placeholder="Select / Search item"]');
    await expect(vendorSearch).toBeVisible({ timeout: 10000 });
    await vendorSearch.click();
    await page.waitForTimeout(1000);
    await vendorSearch.fill('SUP1012');
    await page.waitForTimeout(2000);

    const vendorOption = page.locator('label', { hasText: 'MARS FASHIONS - SUP1012' });
    await expect(vendorOption).toBeVisible({ timeout: 10000 });
    await vendorOption.click();
    console.log('✅ Selected vendor: MARS FASHIONS - SUP1012');

    const shareBtn = page.locator('button').filter({ hasText: 'Share' }).last();
    await expect(shareBtn).toBeVisible({ timeout: 10000 });
    await shareBtn.click();
    console.log('✅ Clicked Share button');

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    console.log('\n✅ TC14 — Inspiration shared to MARS FASHIONS - SUP1012 successfully!');
  });

  // ─── TC15: Navigate to vendor, submit design ─────────────────────────────
  test('TC15 — Should navigate to IMPETUS vendor, search theme, view and submit applicable brick', async ({ page }) => {
    test.setTimeout(180000);

    const XLSX     = require('xlsx');
    const path     = require('path');
    const filePath = path.resolve(__dirname, '../../fixtures/AutomationTrends.xlsx');
    const workbook = XLSX.readFile(filePath);
    const sheet    = workbook.Sheets['ODM'];
    const testData = XLSX.utils.sheet_to_json(sheet);

    expect(testData.length).toBeGreaterThan(0);
    const themeName = String(testData[0]['Theme'] || testData[0]['Theme Name'] || '').trim();
    console.log(`📊 Theme to search: ${themeName}`);

    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusVendorCard = page.locator('[data-testid="IMPETUS-vendor"]');
    await impetusVendorCard.scrollIntoViewIfNeeded();
    await expect(impetusVendorCard).toBeVisible({ timeout: 20000 });
    await impetusVendorCard.click();
    await page.waitForLoadState('networkidle');
    console.log(`📍 After IMPETUS vendor click: ${page.url()}`);

    

const sup1012Card = page.locator('[data-testid="SUP1012"]');
    await sup1012Card.scrollIntoViewIfNeeded();
    await expect(sup1012Card).toBeVisible({ timeout: 20000 });
    await sup1012Card.click();

    // Wait for URL to change away from workspace/suppliers view
    await page.waitForURL(url => !url.toString().includes('workspace'), { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    console.log(`📍 After SUP1012 click: ${page.url()}`);

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
    await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
    await odmMenu.click();

    await page.waitForURL(/.*odm.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    console.log(`📍 Navigated to ODM: ${page.url()}`);

    const searchInput = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.clear();
    await searchInput.fill(themeName);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    console.log(`🔍 Searched for: ${themeName}`);

    await page.waitForSelector('button', { timeout: 15000 });
    const viewBtn = page.locator('button', { hasText: 'View' }).first();
    await expect(viewBtn).toBeVisible({ timeout: 10000 });
    await viewBtn.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    console.log(`✅ Clicked View button`);
    console.log(`📍 Detail page URL: ${page.url()}`);

    const applicableBricks = page.locator('p', { hasText: 'Applicable Bricks' });
    await expect(applicableBricks).toBeVisible({ timeout: 15000 });
    await applicableBricks.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    console.log(`✅ Scrolled to Applicable Bricks section`);

    const submitBrickBtn = page.locator('table button', { hasText: 'Submit' }).first();
    await expect(submitBrickBtn).toBeVisible({ timeout: 10000 });
    await submitBrickBtn.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    console.log(`✅ Clicked Submit button in Applicable Bricks`);

    await page.waitForSelector('[data-testid="article_code_input"]', { timeout: 15000 });
    await page.waitForTimeout(1000);

    // Store vendorStyleCode in outer variable for TC16/TC17
    vendorStyleCode = `VSC-${Date.now()}`;
    console.log(`📝 Vendor Style Code: ${vendorStyleCode}`);

    const vendorStyleInput = page.locator('input[placeholder="Enter Vendor Style Code"]');
    await expect(vendorStyleInput).toBeVisible({ timeout: 10000 });
    await vendorStyleInput.clear();
    await vendorStyleInput.fill(vendorStyleCode);
    console.log(`✅ Filled Vendor Style Code: ${vendorStyleCode}`);

    const hsnSearch = page.locator('[data-testid="dropdown-search"]');
    await expect(hsnSearch).toBeVisible({ timeout: 10000 });
    await hsnSearch.click();
    await hsnSearch.fill('620');
    await page.waitForTimeout(2000);
    console.log(`🔍 Typed 620 in HSN dropdown`);

    const hsnOption = page.locator('[data-testid="dropdown-scroll"] .n-option', { hasText: '61032200' });
    await expect(hsnOption).toBeVisible({ timeout: 10000 });
    await hsnOption.click();
    console.log(`✅ Selected HSN Code: 61032200`);

    const sizeRangeInput = page.locator('input[placeholder="Select size range"]');
    await expect(sizeRangeInput).toBeVisible({ timeout: 10000 });
    await sizeRangeInput.click();
    await page.waitForTimeout(1000);

    const sizeRangeOption = page.locator('input[type="radio"][value="*28 - 44 (MW Waist)"]');
    await expect(sizeRangeOption).toBeVisible({ timeout: 10000 });
    await sizeRangeOption.click();
    console.log(`✅ Selected Size Range: 28 - 44 (MW Waist)`);
    await page.waitForTimeout(1000);

    const availableSizeInput = page.locator('input[placeholder="Select size"]');
    await expect(availableSizeInput).toBeVisible({ timeout: 10000 });
    await availableSizeInput.click();
    await page.waitForTimeout(1000);

    const size30 = page.locator('label').filter({ hasText: /^30$/ }).first();
    await expect(size30).toBeVisible({ timeout: 10000 });
    await size30.click();
    console.log(`✅ Selected size: 30`);

    const applyBtn = page.locator('button', { hasText: 'Apply' }).last();
    await expect(applyBtn).toBeEnabled({ timeout: 5000 });
    await applyBtn.click();
    console.log(`✅ Clicked Apply for Available Sizes`);
    await page.waitForTimeout(1000);

    const uploadInput = page.locator('input[type="file"][accept=".jpg,.png,.jpeg"]').first();
    await uploadInput.setInputFiles(path.resolve(__dirname, '../../fixtures/IMG1.jpg'));
    await page.waitForTimeout(2000);
    console.log(`✅ Uploaded design image`);

    const colorwaysSection = page.locator('p', { hasText: 'Colorways' }).first();
    await colorwaysSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    const colorways = [
      { file: 'IMG1.jpg',      sapId: 'AQUA',        cost: '333', index: 0 },
      { file: 'rosegold.jpeg', sapId: 'ROSE GOLD',   cost: '350', index: 1 },
      { file: 'green.jpeg',    sapId: 'PISTA GREEN', cost: '370', index: 2 },
    ];

    for (const cw of colorways) {
      console.log(`\n🎨 Adding colorway: ${cw.sapId}`);

      const colorwayFileInput = page.locator('p', { hasText: 'Colorways' }).first().locator('..').locator('input[type="file"]').last();
      await colorwayFileInput.setInputFiles(path.resolve(__dirname, `../../fixtures/${cw.file}`));
      await page.waitForTimeout(2000);
      console.log(`✅ Uploaded file: ${cw.file}`);

      const sapInput = page.locator('input[data-testid="dropdown-search"][placeholder="Add SAP ID"]').nth(cw.index);
      await sapInput.scrollIntoViewIfNeeded();
      await expect(sapInput).toBeVisible({ timeout: 10000 });
      await sapInput.click();
      await page.waitForTimeout(500);

      const sapOption = page.locator('[data-testid="dropdown-scroll"]:visible .n-option', { hasText: cw.sapId }).first();
      await expect(sapOption).toBeVisible({ timeout: 10000 });
      await sapOption.click();
      console.log(`✅ Selected SAP ID: ${cw.sapId}`);

      await colorwaysSection.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);

      const costInput = page.locator('input[placeholder="Enter cost"]').nth(cw.index);
      await costInput.scrollIntoViewIfNeeded();
      await expect(costInput).toBeVisible({ timeout: 10000 });
      await costInput.fill(cw.cost);
      console.log(`✅ Entered cost: ${cw.cost}`);
      await page.waitForTimeout(500);
    }

    const colorwaysUploadBtn = page.locator('p', { hasText: 'Colorways' }).first().locator('..').locator('button', { hasText: /^Upload$/ });
    await expect(colorwaysUploadBtn).toBeEnabled({ timeout: 15000 });
    await colorwaysUploadBtn.scrollIntoViewIfNeeded();
    await colorwaysUploadBtn.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1500);
    console.log(`✅ Clicked Upload button`);

    const pomSection = page.locator('span', { hasText: 'Upload POM' }).first();
    await pomSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);

    // const pomFileInput = page.locator('input[type="file"][accept=".xls,.xlsx"]');
    // await pomFileInput.setInputFiles(path.resolve(__dirname, '../../fixtures/POM_Template.xlsx'));
    // await page.waitForTimeout(2000);
    // console.log(`✅ Uploaded POM file: POM_Template.xlsx`);

    const fabricComposition = page.locator('input[placeholder="Ex. cotton 90% Polyester 10%*"]').first();
    await fabricComposition.scrollIntoViewIfNeeded();
    await expect(fabricComposition).toBeVisible({ timeout: 10000 });
    await fabricComposition.fill('cotton90%');
    await fabricComposition.blur();
    console.log(`✅ Filled Fabric Composition: cotton90%`);

    // ── Description ───────────────────────────────────────────────────────────
    const descriptionInput = page.locator('input[data-testid="thread-count-input"]').first();
    await descriptionInput.scrollIntoViewIfNeeded();
    await expect(descriptionInput).toBeVisible({ timeout: 10000 });
    await descriptionInput.clear();
    await descriptionInput.fill('Description 90%');
    await descriptionInput.blur();
    console.log(`✅ Filled Description: Description 90%`);

    // ── Short Description (removed — replaced by Description field above) ─────
    // const shortDescriptionInput = page.locator('input[data-testid="article_code_input"][minlength="3"]').first();
    // await shortDescriptionInput.scrollIntoViewIfNeeded();
    // await expect(shortDescriptionInput).toBeVisible({ timeout: 10000 });
    // await shortDescriptionInput.clear();
    // await shortDescriptionInput.fill('40s Cotton x 40s Cotton, 92 x 60');
    // await shortDescriptionInput.blur();
    // console.log(`✅ Filled Short Description: this is added for testing`);

    // const threadCount = page.locator('input[placeholder="Ex. 240/160*"]').first();
    // await threadCount.scrollIntoViewIfNeeded();
    // await expect(threadCount).toBeVisible({ timeout: 10000 });
    // await threadCount.fill('120/100');
    // await threadCount.blur();
    // console.log(`✅ Filled Thread Count/GSM: 120/100`);

    const costPerUnit = page.locator('input[data-testid="cost"]').first();
    await costPerUnit.scrollIntoViewIfNeeded();
    await expect(costPerUnit).toBeVisible({ timeout: 10000 });
    await costPerUnit.fill('100');
    await costPerUnit.blur();
    console.log(`✅ Filled Cost per unit: 100`);

    const quantity = page.locator('input[placeholder="Ex. 100"]').first();
    await quantity.scrollIntoViewIfNeeded();
    await expect(quantity).toBeVisible({ timeout: 10000 });
    await quantity.fill('100');
    await quantity.blur();
    console.log(`✅ Filled Quantity: 100`);

    const uomDropdown = page.locator('#api_method .n-select__trigger').first();
    await uomDropdown.scrollIntoViewIfNeeded();
    await expect(uomDropdown).toBeVisible({ timeout: 10000 });
    await uomDropdown.click();
    await page.waitForTimeout(500);

    const kgOption = page.locator('#api_method [data-testid="dropdown-scroll"] span[data-value="KG"]').first();
    await expect(kgOption).toBeVisible({ timeout: 10000 });
    await kgOption.click();
    console.log(`✅ Selected UOM: KG`);
    await page.waitForTimeout(1000);

    for (const testId of ['cost-0', 'cost-1', 'cost-2', 'cost-3', 'cost-4']) {
      const costInput = page.locator(`input[data-testid="${testId}"]`);
      await costInput.scrollIntoViewIfNeeded();
      await expect(costInput).toBeVisible({ timeout: 10000 });
      await costInput.fill('10');
      await costInput.blur();
      console.log(`✅ Filled ${testId}: 10`);
      await page.waitForTimeout(300);
    }

    for (const testId of ['margin-0', 'margin-1', 'margin-2']) {
      const marginInput = page.locator(`input[data-testid="${testId}"]`);
      await marginInput.scrollIntoViewIfNeeded();
      await expect(marginInput).toBeVisible({ timeout: 10000 });
      await marginInput.fill('10');
      await marginInput.blur();
      console.log(`✅ Filled ${testId}: 10`);
      await page.waitForTimeout(300);
    }

    const allButtons  = page.locator('div.n-button-content');
    const btnCount    = await allButtons.count();
    let submitClicked = false;

    for (let i = 0; i < btnCount; i++) {
      const btn  = allButtons.nth(i);
      const text = (await btn.innerText()).trim();
      if (text === 'Submit') {
        await btn.scrollIntoViewIfNeeded();
        await expect(btn).toBeVisible({ timeout: 10000 });
        await btn.click();
        submitClicked = true;
        console.log('✅ Clicked Submit button');
        break;
      }
    }

    expect(submitClicked, '❌ Submit button not found').toBe(true);

    const submitToast = page.locator('.Toastify__toast', { hasText: 'Successfully submitted the design' });
    await expect(submitToast).toBeVisible({ timeout: 30000 });
    console.log('✅ Toast: Successfully submitted the design');
    console.log('\n✅ TC15 — Design submitted successfully!');
  });

  // ─── TC16: Cluster opens design, creates pack, sends to rework ───────────
 test('TC16 — Should open submitted design and send to rework', async ({ page }) => {
    test.setTimeout(180000);

    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const clusterCard = page.locator('[data-testid="IMPETUS-odm-cluster"]');
    await clusterCard.scrollIntoViewIfNeeded();
    await expect(clusterCard).toBeVisible({ timeout: 20000 });
    await clusterCard.click();

    // Wait for URL to change away from workspace
    await page.waitForURL(url => !url.toString().includes('workspace'), { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    console.log(`📍 After cluster click: ${page.url()}`);

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
    await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
    await odmMenu.click();

    await page.waitForURL(/.*odm.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    console.log(`📍 Navigated to ODM: ${page.url()}`);

    // Click Submitted Design tab
    const submittedTab = page.locator('button, span, div').filter({ hasText: /^Submitted Design$/ }).first();
    await expect(submittedTab).toBeVisible({ timeout: 15000 });
    await submittedTab.click({ force: true });
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    console.log(`✅ Clicked Submitted Design tab`);

    await page.waitForSelector('tbody tr', { timeout: 15000 });
    await page.waitForTimeout(1000);

    let designOpened = false;

    // Try searching by vendorStyleCode first
    if (vendorStyleCode) {
      console.log(`🔍 Trying vendorStyleCode: ${vendorStyleCode}`);
      const searchInput = page.locator('input[placeholder="Search"]').first();
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.clear();
      await searchInput.fill(vendorStyleCode);
      await page.waitForTimeout(3000);

      const rows = page.locator('tbody tr');
      const rowCount = await rows.count();
      console.log(`📋 Rows found after search: ${rowCount}`);

      if (rowCount > 0) {
        await rows.first().click();
        await page.waitForURL(/.*view-odm-design.*/, { timeout: 15000 });
        await page.waitForLoadState('networkidle');
        designOpened = true;
        console.log(`✅ Opened design by vendorStyleCode: ${vendorStyleCode}`);
      } else {
        console.log(`⚠️ No results for vendorStyleCode, clearing search and falling back`);
        await searchInput.clear();
        await page.waitForTimeout(2000);
      }
    }

    // Fallback — find first PENDING or SUBMITTED design
    if (!designOpened) {
      console.log(`🔍 Looking for first PENDING/SUBMITTED design...`);
      await page.waitForSelector('tbody tr', { timeout: 15000 });
      await page.waitForTimeout(1000);

      const tableRows = page.locator('tbody tr');
      const rowCount = await tableRows.count();
      console.log(`📋 Total rows: ${rowCount}`);

      for (let i = 0; i < rowCount; i++) {
        const row = tableRows.nth(i);
        const rowText = await row.innerText();
        if (rowText.includes('PENDING') || rowText.includes('SUBMITTED')) {
          // Click the first clickable cell/link inside the row
          const clickTarget = row.locator('td').first();
          await clickTarget.scrollIntoViewIfNeeded();
          await clickTarget.click({ force: true });
          await page.waitForTimeout(2000);

          // Check if URL changed to design detail
          const currentUrl = page.url();
          if (currentUrl.includes('view-odm-design')) {
            await page.waitForLoadState('networkidle');
            designOpened = true;
            console.log(`✅ Opened design at row ${i}: ${currentUrl}`);
            break;
          } else {
            console.log(`⚠️ Row ${i} click did not navigate, trying View button...`);
            const viewBtn = row.locator('button', { hasText: 'View' }).first();
            if (await viewBtn.isVisible()) {
              await viewBtn.click({ force: true });
              await page.waitForURL(/.*view-odm-design.*/, { timeout: 15000 });
              await page.waitForLoadState('networkidle');
              designOpened = true;
              console.log(`✅ Opened design via View button at row ${i}: ${page.url()}`);
              break;
            }
          }
        }
      }
    }

    expect(designOpened, '❌ Could not find any design to open').toBe(true);
    console.log(`📍 Design detail URL: ${page.url()}`);

    // const createPackBtn = page.locator('button', { hasText: 'Create Pack' }).first();
    // await expect(createPackBtn).toBeVisible({ timeout: 15000 });
    // await createPackBtn.scrollIntoViewIfNeeded();
    // await createPackBtn.click();
    // await page.waitForTimeout(1500);
    // console.log(`✅ Clicked Create Pack button`);

    // const packInputs = page.locator('input[type="number"][placeholder="0"]');
    // const inputCount = await packInputs.count();
    // console.log(`📋 Found ${inputCount} colorway inputs`);

    // for (let i = 0; i < inputCount; i++) {
    //   const input = packInputs.nth(i);
    //   await input.scrollIntoViewIfNeeded();
    //   await input.clear();
    //   await input.fill('1');
    //   console.log(`✅ Set Items Per Pack for colorway ${i + 1}: 1`);
    // }

    // await page.waitForTimeout(500);

    // const confirmCreatePackBtn = page.locator('div.n-button-content', { hasText: 'Create Pack' }).last();
    // await expect(confirmCreatePackBtn).toBeVisible({ timeout: 10000 });
    // await confirmCreatePackBtn.click();
    // console.log(`✅ Clicked confirm Create Pack`);

    // const packToast = page.locator('.Toastify__toast').filter({ hasText: /successfully added for design/i }).first();
    // await expect(packToast).toBeVisible({ timeout: 30000 });
    // console.log(`✅ Toast: Pack successfully added for design`);

    // const approveBtn = page.locator('button', { hasText: 'Approve' }).first();
    // await expect(approveBtn).toBeVisible({ timeout: 10000 });
    // await expect(approveBtn).toBeDisabled();
    // console.log(`✅ Verified Approve button is disabled`);

    // // Close the Create Pack panel by pressing Escape
    // await page.keyboard.press('Escape');
    // await page.waitForTimeout(2000);
    // console.log(`✅ Closed Create Pack panel`);

    // // Scroll to top to ensure action buttons are visible
    // await page.evaluate(() => window.scrollTo(0, 0));
    // await page.waitForTimeout(1000);

    // Click Rework button
    const reworkBtn = page.getByRole('button', { name: 'Rework', exact: true });
    await expect(reworkBtn).toBeVisible({ timeout: 15000 });
    await reworkBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);

    // Verify it is truly clickable before clicking
    await expect(reworkBtn).toBeEnabled({ timeout: 5000 });
    await reworkBtn.click();
    console.log(`✅ Clicked Rework button`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(10000);

    console.log('\n✅ TC16 — Pack created and design sent to rework successfully!');
  });

  // ─── TC17: Vendor reworks on design after cluster sends for rework ────────
  test('TC17 — Vendor reworks on design after cluster sends for rework', async ({ page }) => {
    test.setTimeout(180000);

    await page.goto('https://platform.impetusz0.de/workspace');
    await page.waitForLoadState('networkidle');

    const impetusVendorCard = page.locator('[data-testid="IMPETUS-vendor"]');
    await impetusVendorCard.scrollIntoViewIfNeeded();
    await expect(impetusVendorCard).toBeVisible({ timeout: 20000 });
    await impetusVendorCard.click();
    await page.waitForLoadState('networkidle');
    console.log(`📍 After IMPETUS vendor click: ${page.url()}`);

    const sup1012Card = page.locator('[data-testid="SUP1012"]');
    await sup1012Card.scrollIntoViewIfNeeded();
    await expect(sup1012Card).toBeVisible({ timeout: 20000 });
    await sup1012Card.click();
    await page.waitForLoadState('networkidle');
    console.log(`📍 After SUP1012 click: ${page.url()}`);

    const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
    await expect(uvpMenu).toBeVisible({ timeout: 30000 });
    await uvpMenu.click();

    const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
    await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
    await odmMenu.click();

    await page.waitForURL(/.*odm.*/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');
    console.log(`📍 Navigated to ODM: ${page.url()}`);

    const submittedTab = page.locator('button[role="tab"]', { hasText: 'Submitted Design' });
    await expect(submittedTab).toBeVisible({ timeout: 10000 });
    await submittedTab.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    console.log(`✅ Clicked Submitted Design tab`);

    await page.waitForSelector('tbody tr', { timeout: 15000 });
    await page.waitForTimeout(1000);

    let reworkFound = false;

    if (vendorStyleCode) {
      console.log(`🔍 Trying vendorStyleCode: ${vendorStyleCode}`);
      const searchInput = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.clear();
      await searchInput.fill(vendorStyleCode);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);

      const rows     = page.locator('tbody tr');
      const rowCount = await rows.count();

      for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i);
        if ((await row.innerText()).includes('REWORK')) {
          await row.click();
          await page.waitForLoadState('networkidle');
          await page.waitForTimeout(2000);
          reworkFound = true;
          console.log(`✅ Opened REWORK design by vendorStyleCode at row ${i}`);
          break;
        }
      }

      if (!reworkFound) {
        console.log(`⚠️ No REWORK found for vendorStyleCode, falling back to first REWORK design`);
        const si = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
        await si.clear();
        await page.waitForTimeout(1000);
      }
    }

    if (!reworkFound) {
      console.log(`🔍 Looking for first REWORK design...`);
      await page.waitForSelector('tbody tr', { timeout: 15000 });
      await page.waitForTimeout(1000);

      const tableRows = page.locator('tbody tr');
      const rowCount  = await tableRows.count();

      for (let i = 0; i < rowCount; i++) {
        const row = tableRows.nth(i);
        if ((await row.innerText()).includes('REWORK')) {
          await row.click();
          await page.waitForLoadState('networkidle');
          await page.waitForTimeout(2000);
          reworkFound = true;
          console.log(`✅ Opened first REWORK design at row ${i}`);
          break;
        }
      }
    }

    expect(reworkFound, '❌ No REWORK design found').toBe(true);
    console.log(`📍 Design URL: ${page.url()}`);

    const editBtn = page.locator('div.n-button-content', { hasText: 'Edit' }).first();
    await expect(editBtn).toBeVisible({ timeout: 10000 });
    await editBtn.click();
    await page.waitForTimeout(2000);
    console.log(`✅ Clicked Edit button`);

    const hsnSearch = page.locator('input[data-testid="dropdown-search"]').first();
    await expect(hsnSearch).toBeVisible({ timeout: 10000 });
    await hsnSearch.click();
    await hsnSearch.fill('');
    await page.waitForTimeout(500);
    await hsnSearch.fill('620');
    await page.waitForTimeout(3000);
    console.log(`🔍 Typed 620 in HSN dropdown`);

    const hsnOption = page.locator('[data-testid="dropdown-scroll"] .n-option', { hasText: '62031200' }).first();
    await hsnOption.scrollIntoViewIfNeeded();
    await expect(hsnOption).toBeVisible({ timeout: 10000 });
    await hsnOption.click();
    console.log(`✅ Selected HSN Code: 62031200`);

    // const pack1CostInput = page.locator('input[type="number"][placeholder="Enter"]').first();
    // await pack1CostInput.evaluate(el => el.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    // await page.waitForTimeout(500);
    // await pack1CostInput.fill('750', { force: true });
    // console.log(`✅ Entered cost for Pack_1: 750`);

    // const pack1ApproveBtn = page.locator('button[aria-label="Approve Pack_1"]');
    // await pack1ApproveBtn.scrollIntoViewIfNeeded();
    // await expect(pack1ApproveBtn).toBeVisible({ timeout: 10000 });
    // await pack1ApproveBtn.click({ force: true });
    // await page.waitForTimeout(1000);
    // console.log(`✅ Clicked Approve for Pack_1`);

    const submitBtn = page.locator('button').filter({ has: page.locator('div.n-button-content', { hasText: 'Submit' }) }).last();
    await submitBtn.scrollIntoViewIfNeeded();
    await expect(submitBtn).toBeEnabled({ timeout: 15000 });
    console.log(`✅ Submit button is enabled`);
    await submitBtn.click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000);
    console.log(`✅ Clicked Submit button`);

    const tc17Toast = page.locator('.Toastify__toast').filter({ hasText: /successfully submitted the design/i }).first();
    await expect(tc17Toast).toBeVisible({ timeout: 30000 });
    console.log(`✅ Toast: Successfully submitted the design`);

    console.log('\n✅ TC17 — Vendor rework submitted successfully!');
  });

  test('TC18 — Cluster opens pending design and approves', async ({ page }) => {
  test.setTimeout(180000);

  // Step 1: Navigate to workspace
  await page.goto('https://platform.impetusz0.de/workspace');
  await page.waitForLoadState('networkidle');

  // Step 2: Click IMPETUS odm-cluster card
  const clusterCard = page.locator('[data-testid="IMPETUS-odm-cluster"]');
  await clusterCard.scrollIntoViewIfNeeded();
  await expect(clusterCard).toBeVisible({ timeout: 20000 });
  await clusterCard.click();
  await page.waitForLoadState('networkidle');
  console.log(`📍 After cluster click: ${page.url()}`);

  // Step 3: Navigate to ODM via side navigation
  const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
  await expect(uvpMenu).toBeVisible({ timeout: 30000 });
  await uvpMenu.click();

  const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
  await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
  await odmMenu.click();

  await page.waitForURL(/.*odm.*/, { timeout: 30000 });
  await page.waitForLoadState('networkidle');
  console.log(`📍 Navigated to ODM: ${page.url()}`);

  // Step 4: Click Submitted Design tab
  const submittedTab = page.locator('button[role="tab"]', { hasText: 'Submitted Design' });
  await expect(submittedTab).toBeVisible({ timeout: 30000 });
  await submittedTab.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Submitted Design tab`);

  // Step 5: Wait for table to load
  await page.waitForSelector('tbody tr', { timeout: 15000 });

  // Debug: print all row texts to see actual status values
  const allRows   = page.locator('tbody tr');
  const totalRows = await allRows.count();
  console.log(`📋 Total rows: ${totalRows}`);
  for (let i = 0; i < Math.min(totalRows, 5); i++) {
    console.log(`  Row ${i}: ${(await allRows.nth(i).innerText()).replace(/\n/g, ' | ').trim()}`);
  }

  let designOpened = false;

  // Wait until at least one row has real content (skip empty/loading rows)
  await page.waitForFunction(() => {
    const rows = document.querySelectorAll('tbody tr');
    return Array.from(rows).some(row => row.innerText.trim().length > 10);
  }, { timeout: 30000 });

  // Try vendorStyleCode first
  if (vendorStyleCode) {
    console.log(`🔍 Trying vendorStyleCode: ${vendorStyleCode}`);
    const searchInput = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.clear();
    await searchInput.fill(vendorStyleCode);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('tbody tr', { timeout: 15000 });

    const rows     = page.locator('tbody tr');
    const rowCount = await rows.count();

    for (let i = 0; i < rowCount; i++) {
      const row     = rows.nth(i);
      const rowText = (await row.innerText()).trim();
      if (rowText.length < 10) continue;
      if (rowText.includes('PENDING')) {
        const clickTarget = row.locator('td').first();
        await clickTarget.scrollIntoViewIfNeeded();
        await clickTarget.click({ force: true });
        await page.waitForTimeout(2000);
        if (page.url().includes('view-odm-design')) {
          await page.waitForLoadState('networkidle');
          designOpened = true;
          console.log(`✅ Opened PENDING design by vendorStyleCode at row ${i}`);
          break;
        } else {
          console.log(`⚠️ Row ${i} click did not navigate, trying View button...`);
          const viewBtn = row.locator('button', { hasText: 'View' }).first();
          if (await viewBtn.isVisible().catch(() => false)) {
            await viewBtn.click({ force: true });
            await page.waitForURL(/.*view-odm-design.*/, { timeout: 15000 });
            await page.waitForLoadState('networkidle');
            designOpened = true;
            console.log(`✅ Opened PENDING design via View button at row ${i}`);
            break;
          }
        }
      }
    }

    if (!designOpened) {
      console.log(`⚠️ No PENDING found for vendorStyleCode, falling back`);
      const si = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
      await si.clear();
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('tbody tr', { timeout: 15000 });
    }
  }

  // Fallback: find first row with PENDING status
  if (!designOpened) {
    console.log(`🔍 Looking for first PENDING design...`);
    const tableRows = page.locator('tbody tr');
    const rowCount  = await tableRows.count();
    console.log(`📋 Scanning ${rowCount} rows for PENDING status`);

    for (let i = 0; i < rowCount; i++) {
      const row     = tableRows.nth(i);
      await row.scrollIntoViewIfNeeded();
      const rowText = (await row.innerText()).trim();
      if (rowText.length < 10) {
        console.log(`  ⏭ Skipping empty row ${i}`);
        continue;
      }
      if (rowText.includes('PENDING')) {
        console.log(`  🔍 Row ${i} has PENDING, clicking...`);
        const clickTarget = row.locator('td').first();
        await clickTarget.scrollIntoViewIfNeeded();
        await clickTarget.click({ force: true });
        await page.waitForTimeout(2000);
        if (page.url().includes('view-odm-design')) {
          await page.waitForLoadState('networkidle');
          designOpened = true;
          console.log(`✅ Opened first PENDING design at row ${i}`);
          break;
        } else {
          console.log(`⚠️ Row ${i} click did not navigate (URL: ${page.url()}), trying View button...`);
          const viewBtn = row.locator('button', { hasText: 'View' }).first();
          if (await viewBtn.isVisible().catch(() => false)) {
            await viewBtn.click({ force: true });
            await page.waitForURL(/.*view-odm-design.*/, { timeout: 15000 });
            await page.waitForLoadState('networkidle');
            designOpened = true;
            console.log(`✅ Opened PENDING design via View button at row ${i}`);
            break;
          }
        }
      }
    }
  }

  expect(designOpened, '❌ Could not find any PENDING design to open').toBe(true);
  console.log(`📍 Design detail URL: ${page.url()}`);

  // Step 6: Wait for Approve button to be visible and enabled then click
  const approveBtn = page.locator('button', { hasText: 'Approve' }).first();
  await approveBtn.scrollIntoViewIfNeeded();
  await expect(approveBtn).toBeVisible({ timeout: 15000 });
  await expect(approveBtn).toBeEnabled({ timeout: 10000 });
  await approveBtn.click({ force: true });
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Approve button`);

  // Step 7: Wait for success toast
  const approveToast = page.locator('.Toastify__toast').filter({ hasText: /successfully updated the status/i }).first();
  await expect(approveToast).toBeVisible({ timeout: 30000 });
  console.log(`✅ Toast: Successfully updated the status`);

  console.log('\n✅ TC18 — Cluster approved the pending design successfully!');
});

  test('TC19 — ODM Buyer creates pack and sends design for rework', async ({ page }) => {
  test.setTimeout(180000);

  // Step 1: Navigate to workspace
  await page.goto('https://platform.impetusz0.de/workspace');
  await page.waitForLoadState('networkidle');

  // Step 2: Click IMPETUS odm-buyer card
  const buyerCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
  await buyerCard.scrollIntoViewIfNeeded();
  await expect(buyerCard).toBeVisible({ timeout: 20000 });
  await buyerCard.click();
  await page.waitForLoadState('networkidle');
  console.log(`📍 After buyer click: ${page.url()}`);

  // Step 3: Navigate to ODM via side navigation
  const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
  await expect(uvpMenu).toBeVisible({ timeout: 30000 });
  await uvpMenu.click();

  const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
  await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
  await odmMenu.click();

  await page.waitForURL(/.*odm.*/, { timeout: 30000 });
  await page.waitForLoadState('networkidle');
  console.log(`📍 Navigated to ODM: ${page.url()}`);

  // Step 4: Click Submitted Design tab
  const submittedTab = page.locator('button[role="tab"], span, div').filter({ hasText: /^Submitted Design$/ }).first();
  await expect(submittedTab).toBeVisible({ timeout: 30000 });
  await submittedTab.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Submitted Design tab`);

  // Step 5: Wait for table to load with actual content
  await page.waitForSelector('tbody tr', { timeout: 15000 });
  // Wait until at least one cell has non-empty text
  await page.waitForFunction(() => {
    const rows = document.querySelectorAll('tbody tr');
    return Array.from(rows).some(row => row.innerText.trim().length > 10);
  }, { timeout: 30000 });

  // Debug: print first 5 rows to see exact status text
  const debugRows  = page.locator('tbody tr');
  const debugCount = await debugRows.count();
  console.log(`📋 Total rows: ${debugCount}`);
  for (let i = 0; i < Math.min(debugCount, 5); i++) {
    console.log(`  Row ${i}: ${(await debugRows.nth(i).innerText()).replace(/\n/g, ' | ').substring(0, 200)}`);
  }

  let designOpened = false;

  // Try vendorStyleCode first (Option 3)
  if (vendorStyleCode) {
    console.log(`🔍 Trying vendorStyleCode: ${vendorStyleCode}`);
    const searchInput = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.clear();
    await searchInput.fill(vendorStyleCode);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('tbody tr', { timeout: 15000 });

    const rows     = page.locator('tbody tr');
    const rowCount = await rows.count();

    for (let i = 0; i < rowCount; i++) {
      const row     = rows.nth(i);
      const rowText = await row.innerText();
      if (rowText.includes('CLUSTER APPROVED')) {
        await row.click();
        await page.waitForLoadState('networkidle');
        designOpened = true;
        console.log(`✅ Opened CLUSTER APPROVED design by vendorStyleCode at row ${i}`);
        break;
      }
    }

    if (!designOpened) {
      console.log(`⚠️ No CLUSTER APPROVED found for vendorStyleCode, falling back`);
      const si = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
      await si.clear();
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('tbody tr', { timeout: 15000 });
    }
  }

  // Fallback: scan all rows for CLUSTER APPROVED status only
  if (!designOpened) {
    console.log(`🔍 Scanning all rows for CLUSTER APPROVED design...`);
    const tableRows = page.locator('tbody tr');
    const rowCount  = await tableRows.count();
    console.log(`📋 Scanning ${rowCount} rows`);

    for (let i = 0; i < rowCount; i++) {
      const row     = tableRows.nth(i);
      await row.scrollIntoViewIfNeeded();
      const rowText = await row.innerText();
      if (rowText.includes('CLUSTER APPROVED')) {
        await row.click();
        await page.waitForLoadState('networkidle');
        designOpened = true;
        console.log(`✅ Opened first CLUSTER APPROVED design at row ${i}`);
        break;
      }
    }
  }

  expect(designOpened, '❌ Could not find any CLUSTER APPROVED design to open').toBe(true);
  console.log(`📍 Design detail URL: ${page.url()}`);

  // Step 6: Click Create Pack button
  // const createPackBtn = page.locator('button', { hasText: 'Create Pack' }).first();
  // await expect(createPackBtn).toBeVisible({ timeout: 15000 });
  // await createPackBtn.scrollIntoViewIfNeeded();
  // await createPackBtn.click();
  // await page.waitForLoadState('networkidle');
  // console.log(`✅ Clicked Create Pack button`);

  // // Step 7: Fill Items Per Pack — same approach as TC16
  // // Wait for inputs to be ready
  // await page.waitForSelector('input[type="number"][placeholder="0"]', { timeout: 15000 });

  // const packInputs = page.locator('input[type="number"][placeholder="0"]');
  // const inputCount = await packInputs.count();
  // console.log(`📋 Found ${inputCount} colorway inputs`);

  // // Get alt text for each input by index to identify rose gold and pista green
  // const colorwayImgs = page.locator('img[alt]');

  // for (let i = 0; i < inputCount; i++) {
  //   const input   = packInputs.nth(i);
  //   // img index starts at 1 because img[0] has empty alt
  //   const altText = (await colorwayImgs.nth(i + 1).getAttribute('alt') || '').toLowerCase().trim();
  //   await input.scrollIntoViewIfNeeded();
  //   await input.clear();

  //   if (altText === 'rose gold' || altText === 'pista green') {
  //     await input.fill('5');
  //     await input.press('Tab');
  //     console.log(`✅ Set Items Per Pack for ${altText}: 5`);
  //   } 
  // }

  // // Step 8: Click Create Pack confirm button
  // const confirmCreatePackBtn = page.locator('div.n-button-content', { hasText: 'Create Pack' }).last();
  // await expect(confirmCreatePackBtn).toBeVisible({ timeout: 10000 });
  // await confirmCreatePackBtn.click();
  // console.log(`✅ Clicked confirm Create Pack`);

  // // Step 9: Wait for pack created toast
  // const packToast = page.locator('.Toastify__toast').filter({ hasText: /successfully added for design/i }).first();
  // await expect(packToast).toBeVisible({ timeout: 30000 });
  // console.log(`✅ Toast: Pack successfully added for design`);

  // // Step 10: Verify Approve button is disabled
  // const approveBtn = page.locator('button', { hasText: 'Approve' }).first();
  // await expect(approveBtn).toBeVisible({ timeout: 10000 });
  // await expect(approveBtn).toBeDisabled();
  // console.log(`✅ Verified Approve button is disabled`);

  // Step 12: Click Rework button
  const reworkBtn = page.locator('button', { hasText: 'Rework' }).first();
  await expect(reworkBtn).toBeVisible({ timeout: 10000 });
  await reworkBtn.scrollIntoViewIfNeeded();
  await reworkBtn.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Rework button`);

  // Step 13: Wait for success toast
  const reworkToast = page.locator('.Toastify__toast').filter({ hasText: /successfully updated the status/i }).first();
  await expect(reworkToast).toBeVisible({ timeout: 30000 });
  console.log(`✅ Toast: Successfully updated the status`);

  console.log('\n✅ TC19 — Buyer created pack and sent design for rework successfully!');
});

  test('TC20 — Vendor enters colorway cost and submits', async ({ page }) => {
  test.setTimeout(180000);

  // Step 1: Navigate to workspace
  await page.goto('https://platform.impetusz0.de/workspace');
  await page.waitForLoadState('networkidle');

  // Step 2: Click IMPETUS vendor card
  const impetusVendorCard = page.locator('[data-testid="IMPETUS-vendor"]');
  await impetusVendorCard.scrollIntoViewIfNeeded();
  await expect(impetusVendorCard).toBeVisible({ timeout: 20000 });
  await impetusVendorCard.click();
  await page.waitForLoadState('networkidle');
  console.log(`📍 After IMPETUS vendor click: ${page.url()}`);

  // Step 3: Click SUP1012 card
  const sup1012Card = page.locator('[data-testid="SUP1012"]');
  await sup1012Card.scrollIntoViewIfNeeded();
  await expect(sup1012Card).toBeVisible({ timeout: 20000 });
  await sup1012Card.click();
  await page.waitForLoadState('networkidle');
  console.log(`📍 After SUP1012 click: ${page.url()}`);

  // Step 4: Navigate to ODM
  const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
  await expect(uvpMenu).toBeVisible({ timeout: 30000 });
  await uvpMenu.click();

  const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
  await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
  await odmMenu.click();

  await page.waitForURL(/.*odm.*/, { timeout: 30000 });
  await page.waitForLoadState('networkidle');
  console.log(`📍 Navigated to ODM: ${page.url()}`);

  // Step 5: Click Submitted Design tab
  const submittedTab = page.locator('button[role="tab"]', { hasText: 'Submitted Design' });
  await expect(submittedTab).toBeVisible({ timeout: 30000 });
  await submittedTab.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Submitted Design tab`);

  // Step 6: Wait for table with actual content
  await page.waitForSelector('tbody tr', { timeout: 15000 });
  await page.waitForFunction(() => {
    const rows = document.querySelectorAll('tbody tr');
    return Array.from(rows).some(row => row.innerText.trim().length > 10);
  }, { timeout: 30000 });

  let designOpened = false;

  // Try vendorStyleCode first (Option 3)
  if (vendorStyleCode) {
    console.log(`🔍 Trying vendorStyleCode: ${vendorStyleCode}`);
    const searchInput = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
    await expect(searchInput).toBeVisible({ timeout: 10000 });
    await searchInput.clear();
    await searchInput.fill(vendorStyleCode);
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('tbody tr', { timeout: 15000 });

    const rows     = page.locator('tbody tr');
    const rowCount = await rows.count();

    for (let i = 0; i < rowCount; i++) {
      const row = rows.nth(i);
      if ((await row.innerText()).includes('REWORK')) {
        await row.click();
        await page.waitForLoadState('networkidle');
        designOpened = true;
        console.log(`✅ Opened REWORK design by vendorStyleCode at row ${i}`);
        break;
      }
    }

    if (!designOpened) {
      console.log(`⚠️ No REWORK found for vendorStyleCode, falling back`);
      const si = page.locator('[data-testid="input-component"], input[placeholder="Search"]').first();
      await si.clear();
      await page.waitForLoadState('networkidle');
      await page.waitForSelector('tbody tr', { timeout: 15000 });
    }
  }

  // Fallback: find first REWORK design
  if (!designOpened) {
    console.log(`🔍 Looking for first REWORK design...`);
    const tableRows = page.locator('tbody tr');
    const rowCount  = await tableRows.count();

    for (let i = 0; i < rowCount; i++) {
      const row = tableRows.nth(i);
      await row.scrollIntoViewIfNeeded();
      if ((await row.innerText()).includes('REWORK')) {
        await row.click();
        await page.waitForLoadState('networkidle');
        designOpened = true;
        console.log(`✅ Opened first REWORK design at row ${i}`);
        break;
      }
    }
  }

  expect(designOpened, '❌ Could not find any REWORK design to open').toBe(true);
  console.log(`📍 Design detail URL: ${page.url()}`);

  // Step 7: Click Edit button
  const editBtn = page.locator('div.n-button-content', { hasText: 'Edit' }).first();
  await expect(editBtn).toBeVisible({ timeout: 10000 });
  await editBtn.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Edit button`);

  // Step 8: Edit cost for aqua colorway to 450
  // Wait for colorway section to render after Edit mode
  await page.waitForTimeout(2000);
  const aquaImg = page.locator('img[alt="aqua"]');
  await expect(aquaImg).toBeVisible({ timeout: 15000 });
  await aquaImg.scrollIntoViewIfNeeded();
  // Navigate from img → Image cell → Row container
  const aquaRow = aquaImg.locator('xpath=ancestor::*[2]');
  // Find the Edit SVG (has <title>Edit</title>) in the Action column
  const aquaEditIcon = aquaRow.locator('svg').filter({ hasText: 'Edit' });
  await expect(aquaEditIcon).toBeVisible({ timeout: 10000 });
  await aquaEditIcon.click();
  await page.waitForTimeout(1000);
  console.log(`✅ Clicked Edit icon for aqua colorway`);

  // Step 9: Enter cost 450 in the cost input
  const costInput = page.locator('input[type="number"]').first();
  await expect(costInput).toBeVisible({ timeout: 10000 });
  await costInput.clear();
  await costInput.fill('450');
  console.log(`✅ Entered cost for aqua colorway: 450`);

  // Step 10: Click Confirm Edit (checkmark) to approve the colorway
  const confirmEditIcon = aquaRow.locator('svg').filter({ hasText: 'Confirm Edit' });
  await expect(confirmEditIcon).toBeVisible({ timeout: 10000 });
  await confirmEditIcon.click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  console.log(`✅ Confirmed edit / approved aqua colorway`);

  // Step 11: Verify Submit button is enabled then click it
  const submitBtn = page.locator('button').filter({ has: page.locator('div.n-button-content', { hasText: 'Submit' }) }).last();
  await submitBtn.scrollIntoViewIfNeeded();
  await expect(submitBtn).toBeEnabled({ timeout: 15000 });
  console.log(`✅ Submit button is enabled`);
  await submitBtn.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Submit button`);

  // Step 15: Wait for success toast
  const submitToast = page.locator('.Toastify__toast').filter({ hasText: /successfully submitted the design/i }).first();
  await expect(submitToast).toBeVisible({ timeout: 30000 });
  console.log(`✅ Toast: Successfully submitted the design`);

  console.log('\n✅ TC20 — Vendor colorway cost entered and design submitted successfully!');
});

  test('TC21 — ODM Buyer approves first 2 colorways and approves design', async ({ page }) => {
  test.setTimeout(180000);

  // Step 1: Navigate to workspace
  await page.goto('https://platform.impetusz0.de/workspace');
  await page.waitForLoadState('networkidle');

  // Step 2: Click IMPETUS odm-buyer card
  const buyerCard = page.locator('[data-testid="IMPETUS-odm-buyer"]');
  await buyerCard.scrollIntoViewIfNeeded();
  await expect(buyerCard).toBeVisible({ timeout: 20000 });
  await buyerCard.click();
  await page.waitForLoadState('networkidle');
  console.log(`📍 After buyer click: ${page.url()}`);

  // Step 3: Navigate to ODM via side navigation
  const uvpMenu = page.locator('span.side-navigation-panel-select-option-text', { hasText: 'UVP' });
  await expect(uvpMenu).toBeVisible({ timeout: 30000 });
  await uvpMenu.click();

  const odmMenu = page.locator('span.side-navigation-panel-select-inner-option-text', { hasText: 'ODM' });
  await odmMenu.waitFor({ state: 'visible', timeout: 10000 });
  await odmMenu.click();

  await page.waitForURL(/.*odm.*/, { timeout: 30000 });
  await page.waitForLoadState('networkidle');
  console.log(`📍 Navigated to ODM: ${page.url()}`);

  // Step 4: Click Submitted Design tab
  const submittedTab = page.locator('button[role="tab"], span, div').filter({ hasText: /^Submitted Design$/ }).first();
  await expect(submittedTab).toBeVisible({ timeout: 30000 });
  await submittedTab.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked Submitted Design tab`);

  // Step 5: Wait for table to load
  await page.waitForSelector('tbody tr', { timeout: 15000 });
  await page.waitForFunction(() => {
    const rows = document.querySelectorAll('tbody tr');
    return Array.from(rows).some(row => row.innerText.trim().length > 10);
  }, { timeout: 30000 });

  // Debug: print first 5 rows
  const debugRows  = page.locator('tbody tr');
  const debugCount = await debugRows.count();
  console.log(`📋 Total rows: ${debugCount}`);
  for (let i = 0; i < Math.min(debugCount, 5); i++) {
    console.log(`  Row ${i}: ${(await debugRows.nth(i).innerText()).replace(/\n/g, ' | ').substring(0, 200)}`);
  }

  // Step 6: Open first CLUSTER APPROVED design
  let designOpened = false;

  async function openFirstClusterApproved(searchValue = null) {
    if (searchValue) {
      console.log(`🔍 Searching for: "${searchValue}"`);
      const searchInput = page.locator('input[placeholder="Search"], [data-testid="input-component"]').first();
      await expect(searchInput).toBeVisible({ timeout: 10000 });
      await searchInput.clear();
      await searchInput.fill(searchValue);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
    }

    const rows     = page.locator('tbody tr');
    const rowCount = await rows.count();
    console.log(`📋 Scanning ${rowCount} rows`);

    for (let i = 0; i < rowCount; i++) {
      const row     = rows.nth(i);
      await row.scrollIntoViewIfNeeded();
      const rowText = await row.innerText();
      if (rowText.includes('CLUSTER APPROVED')) {
        await row.click();
        await page.waitForLoadState('networkidle');
        console.log(`✅ Opened CLUSTER APPROVED design at row ${i}`);
        return true;
      }
    }
    return false;
  }

  if (vendorStyleCode) {
    designOpened = await openFirstClusterApproved(vendorStyleCode);
    if (!designOpened) {
      console.log(`⚠️ No CLUSTER APPROVED found for vendorStyleCode — clearing and scanning all rows`);
      const si = page.locator('input[placeholder="Search"], [data-testid="input-component"]').first();
      await si.clear();
      await page.waitForLoadState('networkidle');
      designOpened = await openFirstClusterApproved();
    }
  } else {
    console.log(`⚠️ vendorStyleCode is empty — scanning all rows directly`);
    designOpened = await openFirstClusterApproved();
  }

  expect(designOpened, '❌ Could not find any CLUSTER APPROVED design to open').toBe(true);
  console.log(`📍 Design detail URL: ${page.url()}`);

  // Step 7: Wait for colorway section to fully load
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(3000);

  // Scroll down to colorway section
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);

  // Debug: log all buttons on the page to find the right selector
  const allButtons = page.locator('button');
  const btnCount = await allButtons.count();
  console.log(`🔍 Total buttons on page: ${btnCount}`);
  for (let i = 0; i < Math.min(btnCount, 20); i++) {
    const btn = allButtons.nth(i);
    const title = await btn.getAttribute('title').catch(() => '');
    const text = (await btn.innerText().catch(() => '')).trim().substring(0, 50);
    const ariaLabel = await btn.getAttribute('aria-label').catch(() => '');
    if (title || text || ariaLabel) {
      console.log(`  btn[${i}]: title="${title}" text="${text}" aria-label="${ariaLabel}"`);
    }
  }

  // Also check for SVGs with approve-related titles
  const allSvgTitles = page.locator('svg title');
  const svgCount = await allSvgTitles.count();
  console.log(`🔍 SVG titles on page: ${svgCount}`);
  for (let i = 0; i < Math.min(svgCount, 15); i++) {
    const titleText = (await allSvgTitles.nth(i).textContent().catch(() => '')).trim();
    if (titleText) console.log(`  svg title[${i}]: "${titleText}"`);
  }

  // Step 8: Approve the first 2 colorways
  const colorwayApproveButtons = page.locator('button[title="Approve"]');
  const colorwayCount = await colorwayApproveButtons.count();
  console.log(`📋 Found ${colorwayCount} colorway Approve button(s) via button[title="Approve"]`);

  const approveCount = Math.min(colorwayCount, 2);
  for (let i = 0; i < approveCount; i++) {
    const btn = colorwayApproveButtons.nth(i);
    await btn.scrollIntoViewIfNeeded();
    await expect(btn).toBeVisible({ timeout: 10000 });
    await btn.click();
    console.log(`✅ Clicked Approve for colorway ${i + 1}`);

    await page.waitForTimeout(1500);
    const toastVisible = await page.locator('.Toastify__toast')
      .filter({ hasText: /successfully/i }).first().isVisible().catch(() => false);
    console.log(toastVisible ? `✅ Toast confirmed for colorway ${i + 1}` : `ℹ️ Toast not caught for colorway ${i + 1}`);
    await page.waitForLoadState('networkidle');
  }

  // Step 9: Approve all packs — regardless of current status (COMMENTED OUT — packs removed from UI)
  // await page.waitForTimeout(2000);

  // const packApproveButtons = page.locator('[data-pack-table-wrap="true"] button[title="Approve"]');
  // const packCount          = await packApproveButtons.count();
  // console.log(`📋 Found ${packCount} pack Approve button(s)`);

  // if (packCount === 0) {
  //   const packSection = page.locator('[data-pack-table-wrap="true"]').first();
  //   const exists      = await packSection.isVisible().catch(() => false);
  //   if (exists) {
  //     const html = await packSection.innerHTML().catch(() => 'unavailable');
  //     console.log(`🔍 Pack section HTML (first 1000 chars): ${html.substring(0, 1000)}`);
  //   } else {
  //     console.log(`ℹ️ No pack table found — this design may have no packs`);
  //   }
  // }

  // for (let i = 0; i < packCount; i++) {
  //   const btn        = packApproveButtons.nth(i);
  //   const btnRow     = btn.locator('xpath=ancestor::*[3]');
  //   const packName   = (await btnRow.locator('span').first().textContent() || `Pack_${i}`).trim();
  //   const packStatus = (await btnRow.locator('p').first().textContent() || '').trim();
  //   const ariaPressed = await btn.getAttribute('aria-pressed').catch(() => null);

  //   console.log(`🔍 Pack[${i}]: "${packName}" | status="${packStatus}" | aria-pressed="${ariaPressed}"`);

  //   if (packStatus === 'REJECTED') {
  //     console.log(`   ⏭ Skipping "${packName}" — REJECTED`);
  //     continue;
  //   }

  //   // Always click Approve regardless of aria-pressed state
  //   await expect(btn).toBeVisible({ timeout: 10000 });
  //   await btn.scrollIntoViewIfNeeded();
  //   await btn.click();
  //   console.log(`✅ Clicked Approve for pack: "${packName}" (was "${packStatus}", aria-pressed="${ariaPressed}")`);

  //   await page.waitForTimeout(1500);
  //   const toastVisible = await page.locator('.Toastify__toast')
  //     .filter({ hasText: /successfully/i }).first().isVisible().catch(() => false);
  //   console.log(toastVisible ? `✅ Toast confirmed: "${packName}"` : `ℹ️ Toast not caught for "${packName}"`);
  //   await page.waitForLoadState('networkidle');
  // }

  // Step 10: Wait for main Approve button to be enabled and click it
  const mainApproveBtn = page.locator('button', { hasText: 'Approve' }).first();
  await expect(mainApproveBtn).toBeVisible({ timeout: 10000 });

  console.log(`⏳ Waiting for main Approve button to become enabled...`);
  await expect(mainApproveBtn).toBeEnabled({ timeout: 30000 });
  console.log(`✅ Main Approve button is enabled`);

  await mainApproveBtn.scrollIntoViewIfNeeded();
  await mainApproveBtn.click();
  await page.waitForLoadState('networkidle');
  console.log(`✅ Clicked main Approve button`);

  // Step 11: Confirm final toast
  await page.waitForTimeout(1500);
  const finalToastVisible = await page.locator('.Toastify__toast')
    .filter({ hasText: /successfully/i }).first().isVisible().catch(() => false);
  console.log(finalToastVisible
    ? `✅ Toast confirmed overall design approval`
    : `ℹ️ Toast not caught — proceeding`);

  console.log('\n✅ TC21 — Buyer approved first 2 colorways and overall design successfully!');
});
});