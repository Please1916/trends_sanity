require('dotenv').config();
const { test, expect, request: playwrightRequest } = require('@playwright/test');

const API_URL = 'https://api.impetusz0.de/service/application/odm/v1.0/uvp/dp/create';

// ─── 10 fresh style codes ─────────────────────────────────────────────────────
const STYLE_CODES = [
  'DFF25ZSMNSE2160',
  'DFF25ZSWNSE2161',
  'DFF25ZSMNSE2162',
  'DFF25ZSWNSE2164',
];

test('TC01 — Should create DP for 10 styles concurrently', async () => {

  // ─── Create request context with SSL bypass ───────────────────────────────
  const context = await playwrightRequest.newContext({
    ignoreHTTPSErrors: true,
  });

  console.log(`\n⏳ Firing 10 DP creation requests simultaneously...`);

  // ─── Fire all 10 requests at exact same time ──────────────────────────────
  const promises = STYLE_CODES.map(styleCode =>
    context.post(API_URL, {
      headers: {
        'Content-Type': 'application/json',
        'Cookie':       process.env.COOKIE,
        'x-user-data':  process.env.X_USER_DATA,
      },
      data: { styleCode },
    }).then(async res => {
      const body = await res.json();
      return {
        styleCode,
        status:  res.status(),
        dpId:    body?.dp_id || body?.data?.dp_id || 'N/A',
        success: [200, 201].includes(res.status()),
        body,
      };
    })
  );

  // ─── Wait for all 10 to finish ──────────────────────────────────────────
  const results = await Promise.all(promises);

  // ─── Print results ──────────────────────────────────────────────────────
  console.log('\n📊 Results:');
  results.forEach(r => {
    console.log(
      `${r.success ? '✅' : '❌'} ${r.styleCode} → Status: ${r.status} | DP ID: ${r.dpId}`
    );
  });

  // ─── Summary ────────────────────────────────────────────────────────────
  const successful = results.filter(r => r.success);
  const failed     = results.filter(r => !r.success);
  const dpIds      = successful.map(r => r.dpId).filter(id => id !== 'N/A');
  const uniqueDpIds = [...new Set(dpIds)];

  console.log(`\n📈 Summary:`);
  console.log(`Total:      ${STYLE_CODES.length}`);
  console.log(`Successful: ${successful.length}`);
  console.log(`Failed:     ${failed.length}`);
  console.log(`Unique DPs: ${uniqueDpIds.length}`);
  console.log(`Duplicates: ${dpIds.length - uniqueDpIds.length}`);

  if (failed.length > 0) {
    console.log('\n❌ Failed styles:');
    failed.forEach(r => console.log(`  ${r.styleCode}: ${JSON.stringify(r.body)}`));
  }

  // ─── Assertions ─────────────────────────────────────────────────────────
  expect(
    failed.length,
    `${failed.length} DPs failed: ${failed.map(r => r.styleCode).join(', ')}`
  ).toBe(0);

  expect(
    uniqueDpIds.length,
    `Duplicate DP IDs found!`
  ).toBe(dpIds.length);

  // ─── Cleanup ─────────────────────────────────────────────────────────────
  await context.dispose();
});