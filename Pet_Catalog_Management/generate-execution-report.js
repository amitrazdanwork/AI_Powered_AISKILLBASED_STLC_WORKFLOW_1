const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { getPaths } = require('../stlc-config.js');

// Reads the JSON results emitted by json-reporter.ts and writes execution-report.xlsx.
// Invoked automatically via playwright globalTeardown, so a normal `npx playwright test`
// always produces the Phase 6 input workbook — no Python, no JUnit dependency.
function generateExecutionReport(resultsPath, outputPath) {
  if (!fs.existsSync(resultsPath)) {
    console.error(`[execution-report] results.json not found at ${resultsPath}; skipping.`);
    return;
  }
  const tests = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));

  const wb = xlsx.utils.book_new();
  xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(tests), 'Execution_Results');

  const total = tests.length;
  const passed = tests.filter(t => t.Execution_Status === 'PASS').length;
  const failed = tests.filter(t => t.Execution_Status === 'FAIL').length;
  const skipped = tests.filter(t => t.Execution_Status === 'SKIPPED').length;
  const p0 = tests.filter(t => t.Priority === 'P0');
  const p1 = tests.filter(t => t.Priority === 'P1');
  const p0Passed = p0.filter(t => t.Execution_Status === 'PASS').length;
  const p1Passed = p1.filter(t => t.Execution_Status === 'PASS').length;
  const rate = (a, b) => b ? ((a / b) * 100).toFixed(2) : '0';

  const summary = [
    ['Metric', 'Value'],
    ['Total Tests', total],
    ['Passed', passed],
    ['Failed', failed],
    ['Skipped', skipped],
    ['Pass Rate %', rate(passed, total)],
    ['', ''],
    ['P0 Total', p0.length],
    ['P0 Passed', p0Passed],
    ['P0 Pass Rate %', rate(p0Passed, p0.length)],
    ['', ''],
    ['P1 Total', p1.length],
    ['P1 Passed', p1Passed],
    ['P1 Pass Rate %', rate(p1Passed, p1.length)],
    ['', ''],
    ['Exit Criteria - All P0 Pass', p0Passed === p0.length && p0.length > 0 ? 'MET' : 'NOT MET'],
    ['Exit Criteria - Pass Rate >= 95%', total && passed / total >= 0.95 ? 'MET' : 'NOT MET'],
  ];
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet(summary), 'Summary');

  const failedTests = tests.filter(t => t.Execution_Status === 'FAIL');
  const defectLog = failedTests.map((t, i) => ({
    Defect_ID: `DEF-${String(i + 1).padStart(3, '0')}`,
    Test_ID: t.Test_ID,
    Req_ID: t.Req_ID,
    Priority: t.Priority,
    Summary: t.Test_Title,
    Error_Details: t.Error_Details,
    Status: 'OPEN',
  }));
  xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(defectLog), 'Defect_Log');

  const ready = p0Passed === p0.length && p0.length > 0 && passed / total >= 0.95;
  const closure = [
    ['Field', 'Value'],
    ['Total_Test_Cases', total],
    ['Passed', passed],
    ['Failed', failed],
    ['Overall_Pass_Rate_%', rate(passed, total)],
    ['P0_Pass_Rate_%', rate(p0Passed, p0.length)],
    ['Exit_Criteria_Status', ready ? 'READY FOR RELEASE' : 'NOT READY - DEFECTS EXIST'],
    ['Release_Recommendation', ready ? 'GO' : 'NO-GO'],
    ['Known_Issues', failedTests.map((t, i) => `DEF-${String(i + 1).padStart(3, '0')}: ${t.Test_Title}`).join('; ') || 'None'],
    ['QA Lead Sign-Off', '[Pending Human Approval]'],
    ['Product Owner Sign-Off', '[Pending Human Approval]'],
  ];
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet(closure), 'Closure_Summary');

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  xlsx.writeFile(wb, outputPath);
  console.log(`[execution-report] wrote ${outputPath} (total=${total}, pass=${passed}, fail=${failed}, passRate=${rate(passed, total)}%)`);
}

module.exports = async function globalTeardown() {
  const paths = getPaths();
  const resultsPath = process.env.STLC_RESULTS_PATH || paths.resultsJson;
  const outputPath = process.env.STLC_REPORT_PATH || paths.executionReport;
  // globalTeardown can run before the custom reporter's onEnd flushes results.json.
  // Poll briefly until the file exists and is non-empty/stable.
  const waitForFile = async (file, tries = 20, delayMs = 250) => {
    for (let i = 0; i < tries; i++) {
      try {
        const txt = fs.readFileSync(file, 'utf-8');
        if (txt && txt.trim().length > 0) {
          JSON.parse(txt);
          return true;
        }
      } catch { /* not ready yet */ }
      await new Promise(r => setTimeout(r, delayMs));
    }
    return false;
  };
  const ready = await waitForFile(resultsPath);
  if (!ready) {
    console.error(`[execution-report] results.json not ready at ${resultsPath}; skipping.`);
    return;
  }
  generateExecutionReport(resultsPath, outputPath);
};

module.exports.generateExecutionReport = generateExecutionReport;