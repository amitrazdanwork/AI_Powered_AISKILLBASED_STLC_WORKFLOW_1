# AI-Powered STLC — One-Stop Test Automation

This project runs a full **Software Testing Life Cycle (STLC)** for any user story automatically.
You (the user) only edit **one file** — `qa-config.json` — and the system does the rest:
requirement analysis → test planning → test design → test data → execution → closure report.

Think of it as: **"Pick your story in a config file, run one command, get a test report."**

---

## 🪜 The 60-Second Version

1. Open `qa-config.json` and fill in your story details.
2. Tell the assistant: **"Execute .agent\skills\System_Testing\SKILL.md"**.
3. When it asks, review the Excel and reply **Approved**.
4. Done — you get `execution-report.xlsx` and a closure report with a GO / NO-GO decision.

That's it. No story IDs in commands, no manual report generation, no Python.

---

## 📁 What's in the Folder

```
SKILL_BASED/
├── qa-config.json                # ⭐ THE ONLY FILE YOU EDIT — your story lives here
├── stlc-config.js                # Reads qa-config.json, figures out all folder paths
├── stlc-generate.js              # One helper: makes Excel / locks it / writes closure
│
├── Pet_Catalog_Management/       # Where all test artifacts are saved
│   ├── playwright.config.ts      # Test runner config (reads qa-config.json automatically)
│   ├── json-reporter.ts          # Writes results.json after tests run
│   ├── generate-execution-report.js  # Turns results.json into execution-report.xlsx
│   └── <your-story-id>/          # Created automatically per story, e.g. 1214567/
│       ├── RA/                   # Phase 1: Requirement Analysis
│       ├── MTP/                  # Phase 2: Test Plan
│       ├── Test_Design/          # Phase 3: Test cases + automation code
│       ├── Test_Execution/       # Phase 5: Results + execution-report.xlsx
│       └── Test_Closure/         # Phase 6: Closure report + sign-off
│
├── docs/petstore.json            # The API contract (OpenAPI/Swagger spec)
└── .agent/skills/                # The "brains" — one skill per STLC phase
    └── System_Testing/SKILL.md   # The master driver that runs all phases
```

---

## ⚙️ Step 1 — Fill In `qa-config.json` (the only manual step)

```json
{
  "userStoryId": "1214567",
  "epicName": "Pet_Catalog_Management",
  "storyContent": "Summary: Add a new pet... \n\nAcceptance Criteria: ...",
  "openApiSpec": "docs/petstore.json",
  "testType": "api",
  "environment": {
    "name": "LIVE-PETSTORE",
    "baseUrl": "https://petstore.swagger.io/v2",
    "apiKeyEnv": "API_KEY",
    "defaultApiKey": "AMIT_APIKEY101",
    "buildVersion": "N/A"
  },
  "execution": { "retries": 1, "workers": 4, "passRateThreshold": 95 }
}
```

| Field | What it means (plain English) |
| :-- | :-- |
| `userStoryId` | The ID of the story you want to test (e.g. `1214567`). |
| `epicName` | The project/feature folder name. |
| `storyContent` | The actual story text + acceptance criteria. |
| `openApiSpec` | Path to the API description file. Required for API tests. |
| `testType` | `api` or `ui`. |
| `environment` | Where to run: name, URL, and how the API key is supplied. |
| `execution` | How many retries, parallel workers, and the pass-rate needed to pass. |

> **Switching to a new story?** Just change `userStoryId`, `storyContent`, and `openApiSpec`. Every command stays the same — all folders adapt automatically.

---

## 🔄 Step 2 — Run the Whole Thing

Say to the assistant:

> **Execute .agent\skills\System_Testing\SKILL.md**

The driver reads `qa-config.json` and walks through 6 phases automatically:

| Phase | What happens | Where the output goes |
| :-- | :-- | :-- |
| **1. Requirement Analysis** | Reads the story + API spec, lists testable requirements (`REQ-01`…), flags gaps | `RA/<id>-RA.md` |
| **2. Test Planning** | Risk levels (P0–P2), what's in/out of scope, exit criteria | `MTP/<id>-MTP.md` |
| **3. Test Design** | Writes test cases, test data, and Playwright automation code | `Test_Design/` |
| **4. Env & Data** | Builds an Excel of test cases → **you review it** → locks it | `Test_Design/*_FINAL.xlsx` |
| **5. Execution** | Runs the tests, auto-creates the Excel report | `Test_Execution/execution-report.xlsx` |
| **6. Closure** | Groups failures into defects, gives GO / NO-GO | `Test_Closure/` |

### The one place you must click: Phase 4 review
After Phase 4 the assistant stops and says the DRAFT Excel is ready.
Open `Test_Design/test-cases-with-testdata.xlsx`, make any edits, then reply **Approved**.
That locks it and Phase 5 runs.

---

## ▶️ The Only 3 Commands You'll Ever Need

Run these from the `SKILL_BASED` folder (or let the assistant run them for you):

```bash
# 1. Build the test-case Excel (DRAFT) for your review
node stlc-generate.js excel

# 2. After you approve it, lock it
node stlc-generate.js lock

# 3. Run the tests — the report appears automatically (no extra step!)
npx playwright test

# 4. Build the closure report
node stlc-generate.js closure
```

That's the whole toolkit. `npx playwright test` **always** produces
`Test_Execution/execution-report.xlsx` on its own — there is nothing else to run.

---

## 📊 Reading Your Results

After a run, open `Pet_Catalog_Management/<story-id>/Test_Execution/execution-report.xlsx`.
It has 4 sheets:

- **Execution_Results** — every test, PASS/FAIL, and the error if it failed.
- **Summary** — pass rate, P0 pass rate, exit-criteria status.
- **Defect_Log** — one row per failure (ready for Phase 6).
- **Closure_Summary** — the GO / NO-GO recommendation.

Then `Test_Closure/<id>_closed.xlsx` and `<id>_closure_report.md` give the final
release decision with a sign-off block for the QA Lead and Product Owner.

---

## 🧠 How It Works (under the hood, in one breath)

`qa-config.json` → `stlc-config.js` turns it into real folder paths → the Playwright
config + reporter + generator use those paths → tests write `results.json` → the
reporter converts it to `execution-report.xlsx` immediately → `stlc-generate.js closure`
reads that report and writes the closure. No story ID is ever hardcoded anywhere.

---

## 🛡️ Ground Rules

- **Edit only `qa-config.json`.** Everything else is generated.
- **Two human gates are mandatory:** the Phase 4 Excel review and the Phase 6 sign-off.
- **No real secrets or real customer data** — use test API keys and synthetic data.
- **One story at a time** — change the config, re-run the same commands.

---

## 📚 Reference

- Playwright Test — https://playwright.dev/docs/test-intro
- Swagger Petstore API — https://petstore.swagger.io/ (spec in `docs/petstore.json`)

---

*AI-Powered STLC — config-driven, one command, one report.*