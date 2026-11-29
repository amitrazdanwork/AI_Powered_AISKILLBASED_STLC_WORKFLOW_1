#!/usr/bin/env node
/**
 * Generic STLC phase generator. One command for all stories:
 *   node stlc-generate.js excel     -> build DRAFT test-data Excel from manual-test-suite/fixtures
 *   node stlc-generate.js lock      -> lock DRAFT -> FINAL (LOCKED FOR EXECUTION)
 *   node stlc-generate.js closure   -> build Test_Closure/<id>_closed.xlsx from execution-report.xlsx
 * All paths come from qa-config.json via stlc-config.js. No story IDs hardcoded.
 */
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const { getConfig, getPaths } = require('./stlc-config.js');

const cfg = getConfig();
const P = getPaths(cfg);
const ENV_NAME = cfg.environment?.name || 'TEST-ENV';

function buildDraftExcel() {
  const suitePath = path.join(P.testDesignDir, 'manual-test-suite.md');
  if (!fs.existsSync(suitePath)) throw new Error(`manual-test-suite.md not found: ${suitePath}`);
  const rows = parseSuite(suitePath);
  const ref = buildRefSheet();
  const wb = xlsx.utils.book_new();
  const ws = xlsx.utils.json_to_sheet(rows);
  xlsx.utils.book_append_sheet(wb, ws, 'Test_Cases');
  xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(ref), 'Test_Data_Reference');
  fs.mkdirSync(path.dirname(P.draftExcel), { recursive: true });
  xlsx.writeFile(wb, P.draftExcel);
  console.log(`[excel] DRAFT written: ${P.draftExcel} (${rows.length} cases, env=${ENV_NAME})`);
}

function lockExcel() {
  if (!fs.existsSync(P.draftExcel)) throw new Error(`DRAFT Excel not found: ${P.draftExcel}. Run 'excel' first.`);
  const wb = xlsx.readFile(P.draftExcel);
  const sheet = wb.Sheets['Test_Cases'];
  const rows = xlsx.utils.sheet_to_json(sheet, { defval: '' });
  rows.forEach(r => { r.Data_Status = 'LOCKED FOR EXECUTION'; });
  const newSheet = xlsx.utils.json_to_sheet(rows);
  newSheet['!cols'] = sheet['!cols'];
  wb.Sheets['Test_Cases'] = newSheet;
  fs.mkdirSync(path.dirname(P.finalExcel), { recursive: true });
  xlsx.writeFile(wb, P.finalExcel);
  console.log(`[lock] FINAL written: ${P.finalExcel} (${rows.length} rows LOCKED FOR EXECUTION)`);
}

function buildClosure() {
  if (!fs.existsSync(P.executionReport)) throw new Error(`execution-report.xlsx not found: ${P.executionReport}. Run tests first.`);
  const wb = xlsx.readFile(P.executionReport);
  const summary = readSheet(wb, 'Summary');
  const sMap = Object.fromEntries(summary.map(r => [r[0], r[1]]));
  const failed = Number(sMap['Failed'] || 0);
  const p0Rate = parseFloat(String(sMap['P0 Pass Rate %'] || '0'));
  const overall = parseFloat(String(sMap['Pass Rate %'] || '0'));
  const ready = failed === 0 && p0Rate === 100 && overall >= (cfg.execution?.passRateThreshold ?? 95);
  const readiness = [
    ['Field', 'Value'],
    ['User_Story', cfg.userStoryId],
    ['Feature', (cfg.storyContent || '').split('\n')[0] || ''],
    ['Environment', `${ENV_NAME} (${cfg.environment?.baseUrl || ''})`],
    ['Overall_Pass_Rate_%', overall],
    ['P0_Pass_Rate_%', p0Rate],
    ['Open_Defects', failed],
    ['Release_Recommendation', ready ? 'GO' : 'NO-GO'],
    ['QA_Lead_Sign_Off', '[Pending Human Approval]'],
    ['Product_Owner_Sign_Off', '[Pending Human Approval]'],
    ['Closure_Date', new Date().toISOString().slice(0, 10)],
  ];
  xlsx.utils.book_append_sheet(wb, xlsx.utils.aoa_to_sheet(readiness), 'Release_Readiness');
  fs.mkdirSync(P.closureDir, { recursive: true });
  const out = path.join(P.closureDir, `${cfg.userStoryId}_closed.xlsx`);
  xlsx.writeFile(wb, out);
  console.log(`[closure] written: ${out} (recommendation=${ready ? 'GO' : 'NO-GO'})`);
}

// Parse the markdown manual suite table into Excel rows.
function parseSuite(mdPath) {
  const lines = fs.readFileSync(mdPath, 'utf-8').split(/\r?\n/);
  const header = lines.find(l => /^\|\s*Test ID/i.test(l));
  if (!header) throw new Error('No test table header found in manual-test-suite.md');
  const cols = header.split('|').map(s => s.trim()).filter(Boolean);
  const out = [];
  for (const line of lines) {
    if (!line.startsWith('|')) continue;
    if (/^\|\s*Test ID/i.test(line)) continue;
    if (/^\|\s*:?-{2,}/.test(line)) continue;
    const cells = line.split('|').map(s => s.trim());
    cells.shift(); cells.pop(); // drop leading/trailing empties from pipes
    if (cells.length < cols.length) continue;
    const obj = {};
    cols.forEach((c, i) => { obj[c.replace(/\s+/g, '_')] = cells[i]; });
    obj.Target_Env = ENV_NAME;
    obj.Data_Status = 'DRAFT - PENDING USER REVIEW';
    out.push(obj);
  }
  return out;
}

function buildRefSheet() {
  const e = cfg.environment || {};
  return [
    { Category: 'Environment', Key: 'BASE_URL', Value: e.baseUrl || '', Notes: 'From qa-config.json' },
    { Category: 'Environment', Key: 'ENV_NAME', Value: e.name || '', Notes: 'From qa-config.json' },
    { Category: 'API Credentials', Key: 'API_KEY', Value: `\${${e.apiKeyEnv || 'API_KEY'}}`, Notes: e.defaultApiKey ? `Default ${e.defaultApiKey}` : '' },
  ];
}

function readSheet(wb, name) {
  if (!wb.Sheets[name]) return [];
  return xlsx.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: '' });
}

const cmd = process.argv[2];
try {
  if (cmd === 'excel') buildDraftExcel();
  else if (cmd === 'lock') lockExcel();
  else if (cmd === 'closure') buildClosure();
  else {
    console.log('Usage: node stlc-generate.js <excel|lock|closure>');
    process.exit(1);
  }
} catch (err) {
  console.error(`[stlc-generate] ERROR: ${err.message}`);
  process.exit(1);
}