---
name: stlc-playwright-mcp-live-execution
description: Executes manual test cases directly from a locked Phase 4 Excel sheet in a live browser using Playwright MCP (@playwright/mcp) with zero pre-written .spec.ts code, logs actual results to Excel, and optionally crystallizes passed flows into permanent Playwright scripts.
---

# STLC Phase 5 (Approach 2): Zero-Code Live Browser Execution via Playwright MCP

## Purpose
Execute plain-English test cases directly against a live target web application using Playwright Model Context Protocol (MCP) tools—eliminating the need for pre-written `.spec.ts` scripts—while recording execution outcomes in Excel and optionally generating permanent Playwright Page Objects and `.spec.ts` files from verified runs.

## Prerequisites & Inputs
1. **Playwright MCP Server:** Active `@playwright/mcp` server configured in the agent environment.
2. **Locked Phase 4 Excel File:** `*_testdata_FINAL.xlsx` where `Data_Status = LOCKED FOR EXECUTION`, containing `Test_ID`, `Preconditions`, `Test_Steps`, `Test_Data`, `Expected_Result`, and `Base_URL`.

## Step-by-Step Agent Workflow

### Step 1: Load Locked Test Cases & Pre-Flight Check
1. Read the locked Excel workbook (`*_testdata_FINAL.xlsx`) and filter all rows marked `LOCKED FOR EXECUTION`.
2. Stop immediately if `Data_Status` is not `LOCKED FOR EXECUTION` or if `Base_URL` is missing.
3. Group test cases logically by `Preconditions` or module to minimize redundant login/navigation overhead.

### Step 2: Autonomous Step-by-Step Browser Execution via MCP
For each test case row:
1. **Navigate:** Call `browser_navigate` to open `Base_URL`.
2. **Observe Live DOM:** Call `browser_snapshot` to inspect the live accessibility tree and identify interactive elements (`role`, `name`, `label`, `placeholder`).
3. **Execute Actions:** Translate each plain-English step in `Test_Steps` into real browser interactions (`browser_click`, `browser_type`, `browser_select_option`, `browser_press_key`) using the exact row-level values from `Test_Data`.
4. **Adaptive Element Resolution:** If an element label or layout differs slightly from the written step, resolve it dynamically via the live accessibility tree and log the adaptation.
5. **Validate Expected Result:** Take a final `browser_snapshot` (and `browser_take_screenshot` on any discrepancy) to verify whether the live UI state matches `Expected_Result`.
   - If matched: Record `PASS` and document `Actual_Result`.
   - If mismatched or an application error occurs: Record `FAIL - APP DEFECT`, capture a failure screenshot (`screenshots/<Test_ID>_fail.png`), and log console/network errors (`browser_console_messages`).

### Step 3: Update Excel Execution Report
Save a non-destructive copy named `<original_filename>_executed.xlsx` containing:
- `Execution_Status`: `PASS`, `FAIL - APP DEFECT`, or `BLOCKED - ENV`
- `Actual_Result`: Observed UI behavior from the live browser session
- `Execution_Timestamp`: ISO-8601 timestamp
- `Evidence_Path`: Path to failure screenshot or console log dump
- `Automation_Script_Generated`: `Yes / No`
- Add a summary tab `Execution_Summary` with total counts and pass-rate metrics.

### Step 4: Optional Script Crystallization (MCP-to-Code Bridge)
1. After completing the MCP test run, list all `PASS` test cases and ask the user:
   *"Would you like me to crystallize these verified MCP browser flows into permanent Playwright Page Object (`*.page.ts`) and test (`*.spec.ts`) files for fast CI/CD execution?"*
2. If confirmed, generate clean TypeScript Playwright files using the exact semantic locators observed during the live MCP run (`getByRole`, `getByLabel`, `data-testid`) with zero hardcoded waits.

## Strict Guardrails
- **One Test Isolation:** Reset browser cookies/storage (`browser_navigate` or fresh context) between independent test cases to prevent state leakage.
- **Strict Assertion Integrity:** Never mark a test `PASS` if the `Expected_Result` is not visibly or functionally confirmed in the live browser snapshot.
- **No Production Mutations:** Refuse destructive test steps (delete, purchase, state-mutating writes) if `Target_Env` indicates Production.
