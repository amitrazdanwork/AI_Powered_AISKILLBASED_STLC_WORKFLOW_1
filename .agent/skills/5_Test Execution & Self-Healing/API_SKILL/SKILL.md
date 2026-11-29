---
name: stlc-api-test-execution
description: Executes API test suites (Playwright .spec.ts) against REST endpoints, validates responses, records results, and optionally generates HTML/Allure reports.
---

# STLC Phase 5 (Approach 1): API Test Execution via Playwright Test Runner

## Purpose
Run pre-written Playwright API test files (`.spec.ts`) directly against REST endpoints using the Playwright Test runner — validating status codes, response schemas, headers, and business logic — while recording execution outcomes and optionally generating reports for CI/CD.

## Prerequisites & Inputs
1. **Playwright Test Project:** A configured `playwright.config.ts` with `testDir` pointing to API test files.
2. **API Test Files:** `.spec.ts` files using `request` fixture or custom API client (e.g., `petApi.findByStatus()`).
3. **Environment Config:** Base URL, API keys, and headers defined in `.env` or config files.
4. **Test Data:** Pre-seeded or fixture-based test data accessible to tests.

## Step-by-Step Agent Workflow

### Step 1: Discover & Validate Test Suite
1. Locate test files: `glob("**/*.spec.ts")` filtered to API test directories (e.g., `tests/api/**` or naming convention `*API*.spec.ts`).
2. Verify `playwright.config.ts` exists and `testDir` is correct.
3. Check for required dependencies: `@playwright/test`, `typescript`, and any API client modules.
4. Validate environment: `.env` file present with `BASE_URL`, `API_KEY`, etc.

### Step 2: Pre-Flight Environment Check
1. **Health Check:** Send a lightweight request (e.g., `GET /health` or `GET /pets?status=available`) to confirm API is reachable.
2. **Auth Validation:** Verify API key / token works with a known-good endpoint.
3. **Data Readiness:** Confirm test data exists (or run seed script if available).

### Step 3: Execute Test Suite
Run tests with appropriate flags:
```bash
# Run all API tests
npx playwright test tests/api --reporter=line,html

# Run specific test file
npx playwright test tests/findByStatus.spec.ts --reporter=line,html

# Run with specific tags (e.g., @P0 only)
npx playwright test --grep "@P0" --reporter=line,html

# Run with retries for flaky tests
npx playwright test --retries=2 --reporter=line,html
```

**Output Directory Convention:** All test execution artifacts MUST be saved under the user story's `Test_Execution` directory:
```
Pet_Catalog_Management\<user-story-id>\Test_Execution\
├── playwright-report\          # HTML report
├── test-results\               # JUnit XML, traces, screenshots
└── execution-report.xlsx       # Consolidated execution workbook (for Phase 6)
```

Configure Playwright to output to this location via `playwright.config.ts`:
```typescript
export default defineConfig({
  // ... other config
  reporter: [
    ['html', { outputFolder: 'Pet_Catalog_Management/<user-story-id>/Test_Execution/playwright-report' }],
    ['junit', { outputFile: 'Pet_Catalog_Management/<user-story-id>/Test_Execution/test-results/results.xml' }]
  ],
  // ...
});
```

Capture:
- Exit code (0 = all passed)
- Stdout/stderr for debugging
- HTML report path (`Pet_Catalog_Management/<user-story-id>/Test_Execution/playwright-report/index.html`)
- JUnit XML for CI integration (`Pet_Catalog_Management/<user-story-id>/Test_Execution/test-results/results.xml`)
- Consolidated execution workbook (`Pet_Catalog_Management/<user-story-id>/Test_Execution/execution-report.xlsx`)

### Step 4: Parse & Record Results
1. Read JUnit XML or HTML report to extract:
   - Test ID, title, tags (`@REQ-XX`, `@P0`)
   - Status: `PASS`, `FAIL`, `SKIPPED`, `FLAKY`
   - Duration, error message, stack trace (on failure)
   - API response details (status, body) if logged by test
2. Write results to execution report (Excel/JSON/Markdown):
   - `Execution_Status`, `Actual_Result`, `Execution_Timestamp`
   - `Response_Status`, `Response_Body_Snippet`, `Error_Details`
   - `Evidence_Path` (screenshot not applicable; attach response dump instead)

### Step 5: Failure Analysis & Self-Healing (Optional)
On test failure:
1. **Classify failure type:**
   - `ASSERTION_ERROR` — test logic or API behavior mismatch
   - `NETWORK_ERROR` — connectivity, timeout, DNS
   - `AUTH_ERROR` — 401/403, token expired
   - `SERVER_ERROR` — 5xx from API
   - `SCHEMA_ERROR` — response doesn't match expected shape
2. **Attempt auto-remediation:**
   - Re-authenticate (refresh token) → retry once
   - Wait + retry for transient 5xx / network errors (max 2 retries)
   - If schema drift detected: log drift details for manual review
3. **Record remediation attempt** in execution report.

### Step 6: Generate Artifacts
1. **HTML Report:** Open `playwright-report/index.html` for visual inspection.
2. **Allure Report (optional):** `npx allure generate test-results/allure-results -o allure-report`
3. **Summary Markdown:** Concise pass/fail counts, top failures, pass rate.
4. **CI Integration:** Exit with non-zero code if any `@P0` tests failed.

### Step 7: Execution Workbook (Auto-Generated — Required for Phase 6)
`execution-report.xlsx` is generated **automatically** on every `npx playwright test` run — no manual script, no Python, no JUnit dependency:
1. `json-reporter.ts` (wired in `playwright.config.ts`) writes `Test_Execution/results.json` after the run (deduped to one entry per test, atomic write).
2. `generate-execution-report.js` (wired as Playwright `globalTeardown`) polls for `results.json` and writes:
   ```
   Pet_Catalog_Management/<user-story-id>/Test_Execution/execution-report.xlsx
   ```
3. Sheets produced:
   - **Execution_Results** — one row per test case (`Test_ID`, `Req_ID`, `Priority`, `Execution_Status`, `Error_Details`, `Duration_ms`, `Execution_Timestamp`)
   - **Summary** — pass rates, P0/P1 metrics, exit-criteria gate status
   - **Defect_Log** — pre-populated for Phase 6 (one row per failure)
   - **Closure_Summary** — release recommendation placeholder
4. This workbook is the **mandatory input** for STLC Phase 6.

> **Do NOT** use `generate_execution_report.py` or parse `test-results/results.xml` — the bundled local Playwright build's JUnit reporter is unreliable and Python is not installed. The JSON-reporter + globalTeardown path is the only supported mechanism.

## Strict Guardrails
- **No Browser Launch:** API tests must not invoke `browser`, `page`, or `context` — use `request` fixture or standalone `fetch`/`axios`.
- **Isolated Test Data:** Each test should create/clean its own data or use unique identifiers to avoid pollution.
- **Idempotent Where Possible:** Prefer `GET`/`PUT` over `POST`/`DELETE` for read-only validations.
- **Secrets Safety:** Never log full API keys or tokens; mask in reports (`sk-***`).
- **Environment Isolation:** Never run destructive tests against Production; enforce via `TEST_ENV !== 'prod'` check.

## Configuration Reference
```typescript
// playwright.config.ts (API profile) — story selected via STORY_ID env (default: 1214567)
export default defineConfig({
  testDir: path.join(storyDir, 'Test_Design/automation/tests'),
  fullyParallel: true,
  retries: process.env.CI ? 2 : 1,
  reporter: [
    ['list'],
    [path.join(__dirname, 'json-reporter.ts')],          // writes results.json
    ['html', { outputFolder: path.join(testExecutionDir, 'playwright-report') }],
  ],
  outputDir: path.join(testExecutionDir, 'test-results'),
  globalTeardown: require.resolve('./generate-execution-report.js'), // writes execution-report.xlsx
  use: {
    baseURL: process.env.BASE_URL || 'https://petstore.swagger.io/v2',
    extraHTTPHeaders: { api_key: process.env.API_KEY || 'AMIT_APIKEY101', 'Content-Type': 'application/json' },
  },
  projects: [{ name: 'api', testMatch: '**/*.spec.ts' }],
});
```

## Example Test Pattern (Matches Your Codebase)
```typescript
// tests/addPet.spec.ts
import { test, expect } from '@playwright/test';
import { PetApiPage } from '../pages/PetApiPage';

const API_KEY = process.env.API_KEY!;
const petApi = new PetApiPage();

test('TC-API-001 @REQ-01 @P0: Add pet with required fields', async ({ request }) => {
  const response = await petApi.addPet({ body: { name: 'qa.dog', photoUrls: ['https://example.test/p.jpg'] }, apiKey: API_KEY });
  PetApiPage.expectStatus(response, 200);
  PetApiPage.expectContentType(response, 'application/json');
});
```