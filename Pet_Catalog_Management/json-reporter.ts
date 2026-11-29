import type { Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import fs from 'fs';
import path from 'path';
const { getPaths } = require('../stlc-config.js');

// Custom reporter: writes a stable JSON results file that does NOT depend on the
// (broken in this local build) JUnit reporter or on outputDir cleanup.
class JsonReporter implements Reporter {
  private results: any[] = [];

  onTestEnd(test: TestCase, result: TestResult) {
    const title = test.title;
    const testId = (title.match(/^(TC-API-\d+)/) || [])[1] || '';
    const reqId = `REQ-${(title.match(/@REQ-(\d+)/) || [])[1] || '??'}`;
    const priority = `P${(title.match(/@P(\d+)/) || [])[1] || '?'}`;

    let status = result.status; // 'passed' | 'failed' | 'timedOut' | 'skipped' | 'interrupted'
    if (status === 'timedOut' || status === 'interrupted') status = 'failed';

    let errorMsg = '';
    for (const e of result.errors || []) {
      errorMsg += (e.message || '') + '\n';
    }

    this.results.push({
      Test_ID: testId,
      Req_ID: reqId,
      Priority: priority,
      Test_Title: title,
      Execution_Status: status === 'passed' ? 'PASS' : status === 'skipped' ? 'SKIPPED' : 'FAIL',
      Error_Details: errorMsg.trim().substring(0, 1000),
      Duration_ms: Math.round(result.duration),
      Execution_Timestamp: new Date().toISOString(),
    });
  }

  onEnd() {
    // Dedupe retries: keep the last attempt per test title (Playwright runs retries
    // as additional onTestEnd calls with the same title).
    const byTitle = new Map<string, any>();
    for (const r of this.results) byTitle.set(r.Test_Title, r);
    const deduped = Array.from(byTitle.values());

    const out = process.env.STLC_RESULTS_PATH || getPaths().resultsJson;
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const tmp = `${out}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(deduped, null, 2));
    fs.renameSync(tmp, out); // atomic replace so teardown never reads a half-written/stale file
    // eslint-disable-next-line no-console
    console.log(`\n[json-reporter] wrote ${deduped.length} results to ${out}`);

    // Generate the Excel report here (not in globalTeardown, which Playwright runs
    // BEFORE onEnd) so a single clean run always produces execution-report.xlsx.
    try {
      const gen = require('./generate-execution-report.js');
      const gp = gen.generateExecutionReport;
      if (typeof gp === 'function') {
        const paths = require('../stlc-config.js').getPaths();
        gp(process.env.STLC_RESULTS_PATH || paths.resultsJson, process.env.STLC_REPORT_PATH || paths.executionReport);
      }
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error(`[json-reporter] report generation failed: ${e?.message || e}`);
    }
  }
}

export default JsonReporter;