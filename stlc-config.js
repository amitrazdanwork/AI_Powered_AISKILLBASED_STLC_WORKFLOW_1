const fs = require('fs');
const path = require('path');

// Single source of truth: qa-config.json at the project root (this file's directory).
// Every script and skill derives paths from here — no hardcoded story IDs anywhere.
// Layout: <PROJECT_ROOT>/<epicName>/<userStoryId>/...  (epicName e.g. Pet_Catalog_Management)
const PROJECT_ROOT = __dirname;
const CONFIG_PATH = path.join(__dirname, 'qa-config.json');

function getConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`qa-config.json not found at ${CONFIG_PATH}. Create it before running STLC.`);
  }
  const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  for (const key of ['userStoryId', 'epicName', 'testType', 'environment']) {
    if (!cfg[key]) throw new Error(`qa-config.json missing required field: ${key}`);
  }
  return cfg;
}

// Derived, dynamic paths for the configured story.
function getPaths(cfg = getConfig()) {
  const storyDir = path.join(PROJECT_ROOT, cfg.epicName, cfg.userStoryId);
  return {
    projectRoot: PROJECT_ROOT,
    configPath: CONFIG_PATH,
    storyDir,
    raDir: path.join(storyDir, 'RA'),
    mtpDir: path.join(storyDir, 'MTP'),
    testDesignDir: path.join(storyDir, 'Test_Design'),
    fixturesDir: path.join(storyDir, 'Test_Design', 'test-data-fixtures'),
    bddDir: path.join(storyDir, 'Test_Design', 'bdd'),
    pagesDir: path.join(storyDir, 'Test_Design', 'automation', 'pages'),
    testsDir: path.join(storyDir, 'Test_Design', 'automation', 'tests'),
    testExecutionDir: path.join(storyDir, 'Test_Execution'),
    resultsJson: path.join(storyDir, 'Test_Execution', 'results.json'),
    executionReport: path.join(storyDir, 'Test_Execution', 'execution-report.xlsx'),
    draftExcel: path.join(storyDir, 'Test_Design', 'test-cases-with-testdata.xlsx'),
    finalExcel: path.join(storyDir, 'Test_Design', 'test-cases-with-testdata_FINAL.xlsx'),
    closureDir: path.join(storyDir, 'Test_Closure'),
  };
}

module.exports = { getConfig, getPaths, PROJECT_ROOT, CONFIG_PATH };