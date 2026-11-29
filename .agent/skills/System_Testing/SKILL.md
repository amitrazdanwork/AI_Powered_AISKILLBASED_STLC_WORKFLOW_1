---
name: stlc-system-testing-driver
description: Orchestrates the complete STLC workflow end-to-end by sequentially invoking all phase skills (Requirement Analysis → Test Planning → Test Case & Script Design → Test Environment & Data Management → Test Execution (API/UI) → Defect Reporting & Test Closure) with automatic handoffs between phases.
---

# STLC System Testing Driver Skill

## Purpose
This is the **master orchestrator skill** that drives the entire Software Testing Life Cycle (STLC) from requirement analysis through test closure in a single, cohesive workflow. It sequentially invokes each phase skill with proper artifact handoffs, ensuring traceability and consistency across all STLC phases.

## Phase Sequence & Handoffs

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    COMPLETE STLC WORKFLOW ORCHESTRATION                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PHASE 1: Requirement Analysis (stlc-requirement-analysis)                 │
│  ├─ Input: User stories, PRDs, Jira tickets, OpenAPI/Swagger spec         │
│  ├─ Output: RA.md, Baseline RTM, PO Clarification Checklist               │
│  └─ Handoff: RTM (REQ-IDs) → Phase 2                                       │
│                                                                             │
│  PHASE 2: Test Planning (stlc-test-planning)                              │
│  ├─ Input: RA.md, RTM, System context, Team capacity                      │
│  ├─ Output: MTP.md, Risk Matrix, Test Strategy, Exit Criteria             │
│  └─ Handoff: MTP (scope, priority, coverage) → Phase 3                    │
│                                                                             │
│  PHASE 3: Test Case & Script Design (stlc-test-case-and-script-design)   │
│  ├─ Input: MTP.md, RA.md, RTM                                             │
│  ├─ Output: Coverage Matrix, Manual Suite, Test Data Fixtures,            │
│  │          BDD Feature, Page Objects, Test Specs                          │
│  └─ Handoff: Test Cases + Test Data Fixtures → Phase 4                    │
│                                                                             │
│  PHASE 4: Test Environment & Data Management (stlc-test-environment-and-data)
│  ├─ Input: Test Cases, Test Data Fixtures, Target Environment Confirmation │
│  ├─ Output: Test Cases Excel with populated Test_Data (DRAFT)             │
│  ├─ Gate: Human-in-the-Loop Excel Review Checkpoint                        │
│  └─ Handoff: Locked Excel (LOCKED FOR EXECUTION) → Phase 5                │
│                                                                             │
│  PHASE 5: Test Execution (Choose based on testing type)                   │
│  ├─ API Testing: stlc-api-test-execution (Playwright API .spec.ts)       │
│  ├─ UI Testing:  stlc-playwright-mcp-live-execution (Zero-code MCP)      │
│  ├─ Input: Locked Excel, Playwright Config, Test Specs/Page Objects       │
│  ├─ Output: execution-report.xlsx, results.json, HTML Report, Traces     │
│  └─ Handoff: execution-report.xlsx → Phase 6                              │
│                                                                             │
│  PHASE 6: Defect Reporting & Test Closure (stlc-defect-reporting-test-closure)
│  ├─ Input: execution-report.xlsx, Exit Criteria from MTP                  │
│  ├─ Output: Closure Report, Deduplicated Defect Log, Closed Excel         │
│  └─ Gate: QA Lead & Product Owner Sign-Off                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Execution Workflow

### Step 0: Initialize & Validate Context (CONFIG-DRIVEN)
1. **Read `qa-config.json`** at the project root — the single source of truth. The user's only manual task is to set:
   - `userStoryId`, `epicName`, `storyContent`, `openApiSpec`, `testType` (`api`|`ui`), and `environment` (name, baseUrl, apiKeyEnv, defaultApiKey, buildVersion).
2. All paths are **derived dynamically** via `stlc-config.js` (`getPaths()`): `<epicName>/<userStoryId>/{RA,MTP,Test_Design,Test_Execution,Test_Closure}`. Never hardcode a story ID.
3. Validate `qa-config.json` has required fields; stop and ask the user to complete it if missing.
4. Detect existing artifacts under the derived story dir for resume capability.

**Generic commands (the only ones ever used):**
- Phase 4 data: `node stlc-generate.js excel` → review → `node stlc-generate.js lock`
- Phase 5 run: `npx playwright test` (auto-writes `Test_Execution/execution-report.xlsx`)
- Phase 6 closure: `node stlc-generate.js closure`

### Step 1: Phase 1 - Requirement Analysis
**Invoke:** `stlc-requirement-analysis` skill
- **Input Sources:** `qa-config.json.storyContent` + `qa-config.json.openApiSpec` (mandatory for API)
- **Output:** `<epicName>/<userStoryId>/RA/<userStoryId>-RA.md` (paths from `stlc-config.js`)
- **Key Artifacts Produced:**
  - Baseline RTM with `REQ-XX` IDs
  - Gherkin acceptance criteria
  - PO Clarification questions

### Step 2: Phase 2 - Test Planning
**Invoke:** `stlc-test-planning` skill
- **Input:** Phase 1 RA.md + RTM
- **Output:** `<epicName>/<userStoryId>/MTP/<userStoryId>-MTP.md`
- **Key Artifacts Produced:**
  - Risk Assessment Matrix (P0-P3)
  - Test Strategy (API/UI split, automation %)
  - Entry/Exit Criteria (quantifiable)
  - Effort estimation & schedule

### Step 3: Phase 3 - Test Case & Script Design
**Invoke:** `stlc-test-case-and-script-design` skill
- **Input:** Phase 2 MTP.md + Phase 1 RTM
- **Output Directory:** `<epicName>/<userStoryId>/Test_Design/` (from `stlc-config.js`)
  - `test-coverage-matrix.md`
  - `manual-test-suite.md`
  - `test-data-fixtures/<feature>-test-data.json`
  - `test-data-manual/<feature>-test-data.md`
  - `bdd/<feature>.feature`
  - `automation/pages/<Feature>Page.ts`
  - `automation/tests/<feature>.spec.ts`

### Step 4: Phase 4 - Test Environment & Data Management
**Invoke:** `stlc-test-environment-and-data` skill
- **Target Env:** already provided in `qa-config.json.environment` — confirm with user (no re-typing).
- **Input:** Phase 3 test cases + fixtures
- **Process (generic commands):**
  1. `node stlc-generate.js excel` → `Test_Design/test-cases-with-testdata.xlsx` (DRAFT)
  2. **Human Review Checkpoint** — user reviews/edits the DRAFT Excel
  3. `node stlc-generate.js lock` → `Test_Design/test-cases-with-testdata_FINAL.xlsx` (LOCKED FOR EXECUTION)
  4. Pre-Flight Readiness Checklist
- **Output:** Locked Excel ready for Phase 5

### Step 5: Phase 5 - Test Execution (Branch by `qa-config.json.testType`)

#### For API Testing (`testType: api`):
**Invoke:** `stlc-api-test-execution` skill
- **Input:** Locked Excel, `playwright.config.ts` (config-driven), Page Objects, Test Specs
- **Execution:** `npx playwright test` (reporters: list + json-reporter + HTML; **no JUnit**)
- **Output Directory:** `<epicName>/<userStoryId>/Test_Execution/` (from `stlc-config.js`)
  - `playwright-report/` (HTML)
  - `test-results/` (traces, error contexts)
  - `results.json` (machine-readable, written by json-reporter)
  - `execution-report.xlsx` (**auto-generated** by globalTeardown — the Phase 6 input)

#### For UI Testing (`testType: ui`):
**Invoke:** `stlc-playwright-mcp-live-execution` skill
- **Input:** Locked Excel (`*_testdata_FINAL.xlsx`), Playwright MCP server
- **Execution:** Zero-code browser automation via MCP tools
- **Output:** Same structure as API execution
- **Optional:** Crystallize passed MCP flows → permanent Playwright scripts

### Step 6: Phase 6 - Defect Reporting & Test Closure
**Invoke:** `stlc-defect-reporting-test-closure` skill
- **Input:** `execution-report.xlsx` + Exit Criteria from MTP
- **Process:**
  1. Parse execution metrics & traceability
  2. Deduplicate failures by root cause
  3. Generate developer-ready bug tickets
  4. Audit self-healed locators (Pending PR Review)
  5. Evaluate Exit Criteria → GO / CONDITIONAL GO / NO-GO
  6. **Sign-Off Gate:** QA Lead & Product Owner approval
- **Output Directory:** `<epicName>/<userStoryId>/Test_Closure/` (from `stlc-config.js`)
  - `<userStoryId>_closure_report.md`
  - `<userStoryId>_closed.xlsx` (via `node stlc-generate.js closure`)

## Artifact Traceability Chain

| Phase | Primary Input | Primary Output | Traceability Key |
|-------|--------------|----------------|------------------|
| 1. Requirement Analysis | storyContent + OpenAPI Spec | RA.md + RTM | `REQ-XX` |
| 2. Test Planning | RA.md + RTM | MTP.md | `RSK-XX`, `REQ-XX` |
| 3. Test Design | MTP.md + RTM | Test Cases + Fixtures | `TC-XX` ↔ `REQ-XX` |
| 4. Env & Data | Test Cases | Locked Excel | `TC-XX` + `Test_Data` |
| 5. Execution | Locked Excel + Specs | execution-report.xlsx | `TC-XX` + `Execution_Status` |
| 6. Closure | execution-report.xlsx | Closure Report | `BUG-XX` ↔ `TC-XX` ↔ `REQ-XX` |

## Usage (CONFIG-DRIVEN — no story IDs in commands)

The user edits **only** `qa-config.json` (userStoryId, storyContent, testType, environment). Then:

### Full STLC Run (All Phases)
```
1. Edit qa-config.json
2. (Phases 1-3) Generate RA / MTP / Test_Design artifacts
3. node stlc-generate.js excel   -> review Excel -> node stlc-generate.js lock
4. npx playwright test           -> auto-creates Test_Execution/execution-report.xlsx
5. node stlc-generate.js closure -> Test_Closure/<id>_closed.xlsx
```

### Switching to a New Story
```
Edit qa-config.json.userStoryId (+ storyContent, openApiSpec, environment) -> re-run the same commands.
No command ever changes; all paths/folders adapt automatically.
```

## Quality Gates (Enforced at Each Handoff)

| Gate | Criteria | Blocking |
|------|----------|----------|
| Phase 1→2 | OpenAPI spec provided, RTM has ≥1 REQ | Yes |
| Phase 2→3 | MTP signed off, Exit Criteria quantified | Yes |
| Phase 3→4 | Coverage Matrix ≥90% reqs mapped, Fixtures complete | Yes |
| Phase 4→5 | Target Env confirmed, Excel LOCKED, Pre-Flight PASS | Yes |
| Phase 5→6 | results.json written, execution-report.xlsx auto-generated & complete | Yes |
| Phase 6→Done | QA Lead + PO Sign-Off recorded | Yes |

## Error Handling & Recovery

1. **Phase Failure:** Stop workflow, report exact failure point, allow retry from failed phase
2. **Missing Artifacts:** Auto-detect and re-run prerequisite phase if outputs missing
3. **Environment Issues:** Pre-flight check in Phase 4/5 catches URL/auth/data problems early
4. **Flaky Tests:** Phase 5 auto-retries (API: 2 retries; MCP: manual re-run option)

## Guardrails

- **No Phase Skipping:** Each phase must complete successfully before next begins
- **Traceability Enforcement:** Every test case must map to REQ-ID; every defect to TC-ID
- **Zero Hardcoded Secrets:** All credentials via `${ENV_VAR}` placeholders
- **Immutable Closure:** Test_Closure directory is write-once; no modifications after sign-off
- **Human Gates Mandatory:** Phase 4 Excel review & Phase 6 sign-off cannot be automated