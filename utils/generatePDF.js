require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { chromium } = require('@playwright/test');
const path = require('path');
const fs   = require('fs');

// ── Collect & aggregate test results from allure-results/ ─────────────────────
// specFilter: optional filename string e.g. 'trends.sanity.spec.js'
function collectResults(specFilter) {
  const resultsDir = path.resolve(__dirname, '../allure-results');
  if (!fs.existsSync(resultsDir)) {
    console.error('❌ allure-results/ not found — run tests first');
    process.exit(1);
  }

  const files = fs.readdirSync(resultsDir)
    .filter(f => f.endsWith('-result.json'))
    .map(f => path.join(resultsDir, f));

  // Group runs by historyId (same historyId = retries of the same test)
  const groups = {};
  for (const file of files) {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));

      // Filter by spec file if requested
      if (specFilter) {
        const suiteLabel = (data.labels || []).find(l => l.name === 'suite');
        if (!suiteLabel || !suiteLabel.value.includes(specFilter)) continue;
      }

      const key = data.historyId || data.uuid;
      if (!groups[key]) groups[key] = [];
      groups[key].push({
        name:   data.name   || 'Unknown',
        status: data.status || 'unknown',
        start:  data.start  || 0,
        stop:   data.stop   || 0,
      });
    } catch (_) { /* skip malformed files */ }
  }

  // For each group: sort by start time, latest run = final status; retries = total runs - 1
  const tests = Object.values(groups).map(entries => {
    entries.sort((a, b) => a.start - b.start);
    const latest  = entries[entries.length - 1];
    const retries = entries.length - 1;
    return { name: latest.name, status: latest.status, retries };
  });

  // Sort by test name (TC01, TC02 … TC21 order)
  tests.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
  return tests;
}

// ── Build stats ────────────────────────────────────────────────────────────────
function buildStats(tests) {
  const counts = { passed: 0, failed: 0, broken: 0, skipped: 0, unknown: 0, total: tests.length };
  for (const t of tests) {
    if (counts[t.status] !== undefined) counts[t.status]++;
    else counts.unknown++;
  }
  counts.overallStatus = (counts.failed === 0 && counts.broken === 0) ? 'PASS' : 'FAIL';
  return counts;
}

// ── SVG: Donut chart (status distribution) ────────────────────────────────────
function buildDonutSVG(stats) {
  const cx = 110, cy = 110, R = 88, inner = 54;
  const segments = [
    { count: stats.passed,  color: '#22c55e', label: 'Passed'  },
    { count: stats.failed,  color: '#ef4444', label: 'Failed'  },
    { count: stats.broken,  color: '#f97316', label: 'Broken'  },
    { count: stats.skipped, color: '#a0aec0', label: 'Skipped' },
  ].filter(s => s.count > 0);

  const total = stats.total;
  if (total === 0) return '<svg width="220" height="220"><text x="110" y="115" text-anchor="middle" font-size="13" fill="#94a3b8">No data</text></svg>';

  let paths = '';
  let startAngle = -Math.PI / 2;

  for (const seg of segments) {
    const sweep    = (seg.count / total) * 2 * Math.PI;
    const endAngle = startAngle + sweep;
    const large    = sweep > Math.PI ? 1 : 0;

    const x1 = cx + R * Math.cos(startAngle);
    const y1 = cy + R * Math.sin(startAngle);
    const x2 = cx + R * Math.cos(endAngle);
    const y2 = cy + R * Math.sin(endAngle);
    const x3 = cx + inner * Math.cos(endAngle);
    const y3 = cy + inner * Math.sin(endAngle);
    const x4 = cx + inner * Math.cos(startAngle);
    const y4 = cy + inner * Math.sin(startAngle);

    paths += `<path d="M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L ${x3.toFixed(2)} ${y3.toFixed(2)} A ${inner} ${inner} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z" fill="${seg.color}" stroke="#fff" stroke-width="3"/>`;
    startAngle = endAngle;
  }

  const passRate = Math.round((stats.passed / total) * 100);

  // Legend items below chart
  const legendItems = [
    { color: '#22c55e', label: `Passed (${stats.passed})`  },
    { color: '#ef4444', label: `Failed (${stats.failed})`  },
    { color: '#f97316', label: `Broken (${stats.broken})`  },
    { color: '#a0aec0', label: `Skipped (${stats.skipped})` },
  ];
  const legendY  = 238;
  const legend   = legendItems.map((l, i) => {
    const col = i % 2 === 0 ? 14 : 120;
    const row = Math.floor(i / 2) * 20;
    return `<rect x="${col}" y="${legendY + row}" width="12" height="12" rx="3" fill="${l.color}"/>
            <text x="${col + 17}" y="${legendY + row + 10}" font-size="11" fill="#475569">${l.label}</text>`;
  }).join('');

  return `<svg width="220" height="298" viewBox="0 0 220 298" xmlns="http://www.w3.org/2000/svg">
    ${paths}
    <text x="${cx}" y="${cy - 6}"  text-anchor="middle" font-size="26" font-weight="800" fill="#1e293b">${passRate}%</text>
    <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="11"  fill="#64748b">Pass Rate</text>
    <text x="${cx}" y="${cy + 28}" text-anchor="middle" font-size="10"  fill="#94a3b8">${total} tests</text>
    ${legend}
  </svg>`;
}


// ── HTML template ──────────────────────────────────────────────────────────────
function buildHTML(tests, stats, specName) {
  const baseUrl = process.env.BASE_URL || 'N/A';
  const env     = process.env.ENV || process.env.NODE_ENV || 'SIT';
  const now     = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const suite   = specName || 'All Tests';

  const statusBadge = (s) => {
    const map = {
      passed:  { bg: '#22c55e', label: 'PASS'    },
      failed:  { bg: '#ef4444', label: 'FAIL'    },
      broken:  { bg: '#f97316', label: 'BROKEN'  },
      skipped: { bg: '#a0aec0', label: 'SKIPPED' },
      unknown: { bg: '#94a3b8', label: 'UNKNOWN' },
    };
    const { bg, label } = map[s] || map.unknown;
    return `<span class="badge" style="background:${bg}">${label}</span>`;
  };

  const rows = tests.map((t, i) => `
    <tr class="${i % 2 === 0 ? 'even' : 'odd'}">
      <td class="idx">${i + 1}</td>
      <td class="tc-name">${escHtml(t.name)}</td>
      <td class="center">${t.retries}</td>
      <td class="center">${statusBadge(t.status)}</td>
    </tr>`).join('');

  const summaryOverallColor = stats.overallStatus === 'PASS' ? '#22c55e' : '#ef4444';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 12px; color: #1e293b; background: #fff; }

  /* ── Header ── */
  .header { background: linear-gradient(135deg, #1e40af 0%, #1d4ed8 100%); color: #fff; padding: 24px 32px; }
  .header h1 { font-size: 22px; font-weight: 700; letter-spacing: 0.5px; }
  .header .subtitle { font-size: 12px; opacity: 0.85; margin-top: 4px; }
  .meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 18px; }
  .meta-card { background: rgba(255,255,255,0.15); border-radius: 8px; padding: 10px 14px; }
  .meta-card .label { font-size: 10px; opacity: 0.75; text-transform: uppercase; letter-spacing: 0.5px; }
  .meta-card .value { font-size: 13px; font-weight: 600; margin-top: 2px; word-break: break-all; }

  /* ── Summary cards ── */
  .section { padding: 20px 32px; }
  .section-title { font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.6px; color: #475569; margin-bottom: 12px; border-left: 3px solid #1d4ed8; padding-left: 8px; }
  .stats-row { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 6px; }
  .stat-card { flex: 1; min-width: 90px; border-radius: 8px; padding: 12px 16px; text-align: center; }
  .stat-card .num  { font-size: 26px; font-weight: 800; }
  .stat-card .lbl  { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 2px; }
  .card-total   { background: #eff6ff; color: #1e40af; }
  .card-pass    { background: #f0fdf4; color: #15803d; }
  .card-fail    { background: #fef2f2; color: #b91c1c; }
  .card-broken  { background: #fff7ed; color: #c2410c; }
  .card-skipped { background: #f8fafc; color: #475569; }

  .overall-banner { border-radius: 8px; padding: 14px 20px; display: flex; align-items: center; gap: 12px; margin-top: 10px; }
  .overall-banner .ob-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; opacity: 0.8; }
  .overall-banner .ob-val   { font-size: 20px; font-weight: 800; }

  /* ── Table ── */
  table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
  thead tr { background: #1e40af; color: #fff; }
  thead th { padding: 10px 12px; text-align: left; font-weight: 600; letter-spacing: 0.3px; }
  th.center, td.center { text-align: center; }
  th.idx, td.idx { width: 40px; text-align: center; }
  tr.even { background: #f8fafc; }
  tr.odd  { background: #fff; }
  td { padding: 9px 12px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
  td.tc-name { font-weight: 500; }

  .badge { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 10px; font-weight: 700; color: #fff; letter-spacing: 0.4px; }

  /* ── Page 2 chart ── */
  .page2 { page-break-before: always; min-height: 100vh; display: flex; flex-direction: column; }
  .page2-body { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 32px; }
  .page2-title { font-size: 16px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 32px; border-left: 3px solid #1d4ed8; padding-left: 10px; align-self: flex-start; }

  /* ── Footer ── */
  .footer { background: #f1f5f9; padding: 14px 32px; font-size: 10px; color: #64748b; display: flex; justify-content: space-between; margin-top: 8px; }
</style>
</head>
<body>

<!-- Header -->
<div class="header">
  <h1>Trends Automation — Test Execution Report</h1>
  <div class="subtitle">Playwright + Allure | ${escHtml(suite)}</div>
  <div class="meta-grid">
    <div class="meta-card">
      <div class="label">Application URL</div>
      <div class="value">${escHtml(baseUrl)}</div>
    </div>
    <div class="meta-card">
      <div class="label">Environment</div>
      <div class="value">${escHtml(env)}</div>
    </div>
    <div class="meta-card">
      <div class="label">Report Generated</div>
      <div class="value">${escHtml(now)} IST</div>
    </div>
  </div>
</div>

<!-- Summary -->
<div class="section">
  <div class="section-title">Execution Summary</div>
  <div class="stats-row">
    <div class="stat-card card-total">
      <div class="num">${stats.total}</div>
      <div class="lbl">Total</div>
    </div>
    <div class="stat-card card-pass">
      <div class="num">${stats.passed}</div>
      <div class="lbl">Passed</div>
    </div>
    <div class="stat-card card-fail">
      <div class="num">${stats.failed}</div>
      <div class="lbl">Failed</div>
    </div>
    <div class="stat-card card-broken">
      <div class="num">${stats.broken}</div>
      <div class="lbl">Broken</div>
    </div>
    <div class="stat-card card-skipped">
      <div class="num">${stats.skipped}</div>
      <div class="lbl">Skipped</div>
    </div>
  </div>

  <div class="overall-banner" style="background:${summaryOverallColor}15; border: 2px solid ${summaryOverallColor};">
    <div>
      <div class="ob-label">Overall Result</div>
      <div class="ob-val" style="color:${summaryOverallColor}">${stats.overallStatus}</div>
    </div>
    <div style="margin-left:auto; font-size:11px; color:#475569;">
      Pass Rate: <strong>${stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}%</strong>
      &nbsp;|&nbsp; Total Retries Across Suite: <strong>${tests.reduce((s, t) => s + t.retries, 0)}</strong>
    </div>
  </div>
</div>

<!-- Test Results Table -->
<div class="section" style="padding-top:4px;">
  <div class="section-title">Test Case Results</div>
  <table>
    <thead>
      <tr>
        <th class="idx">#</th>
        <th>Test Case Name</th>
        <th class="center" style="width:90px;">Retries</th>
        <th class="center" style="width:100px;">Status</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
</div>

<!-- Footer page 1 -->
<div class="footer">
  <span>Trends Automation Suite &nbsp;|&nbsp; ${escHtml(baseUrl)}</span>
  <span>Environment: ${escHtml(env)}</span>
</div>

<!-- Page 2 — Status Distribution chart -->
<div class="page2">
  <div class="header">
    <h1>Trends Automation — Status Distribution</h1>
    <div class="subtitle">Playwright + Allure | ${escHtml(suite)}</div>
  </div>

  <div class="page2-body">
    <div class="page2-title">Status Distribution</div>
    ${buildDonutSVG(stats)}
  </div>

  <div class="footer">
    <span>Trends Automation Suite &nbsp;|&nbsp; ${escHtml(baseUrl)}</span>
    <span>Environment: ${escHtml(env)}</span>
  </div>
</div>

</body>
</html>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── Main ───────────────────────────────────────────────────────────────────────
async function generatePDF() {
  // Optional: node utils/generatePDF.js trends.sanity.spec.js
  const specFilter = process.argv[2] || null;
  const specName   = specFilter || 'All Tests';

  console.log(`📊 Reading allure-results${specFilter ? ` (filter: ${specFilter})` : ''}...`);
  const tests = collectResults(specFilter);
  const stats = buildStats(tests);

  if (tests.length === 0) {
    console.error(`❌ No results found${specFilter ? ` for "${specFilter}"` : ''}. Check the spec name and allure-results/.`);
    process.exit(1);
  }

  console.log(`   Found ${tests.length} unique test(s) | Passed: ${stats.passed} | Failed: ${stats.failed} | Broken: ${stats.broken} | Skipped: ${stats.skipped}`);

  // Name output file after the spec, e.g. report-trends.sanity.spec.pdf
  const pdfName = specFilter ? `report-${specFilter.replace(/[^a-z0-9.]/gi, '_')}.pdf` : 'report.pdf';
  const html    = buildHTML(tests, stats, specName);
  const tmpHtml = path.resolve(__dirname, '../allure-report/_report_tmp.html');
  const pdfPath = path.resolve(__dirname, `../allure-report/${pdfName}`);

  // Ensure allure-report/ exists
  fs.mkdirSync(path.dirname(tmpHtml), { recursive: true });
  fs.writeFileSync(tmpHtml, html, 'utf8');

  console.log('⏳ Generating PDF...');
  const browser = await chromium.launch();
  const page    = await browser.newPage();

  await page.goto(`file://${tmpHtml}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  await page.pdf({
    path:            pdfPath,
    format:          'A4',
    printBackground: true,
    margin:          { top: '0px', bottom: '0px', left: '0px', right: '0px' },
  });

  await browser.close();
  fs.unlinkSync(tmpHtml); // clean up temp file

  console.log(`✅ PDF generated: ${pdfPath}`);
  console.log(`   Overall: ${stats.overallStatus} | Pass rate: ${stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0}%`);
}

generatePDF().catch(err => { console.error(err); process.exit(1); });
