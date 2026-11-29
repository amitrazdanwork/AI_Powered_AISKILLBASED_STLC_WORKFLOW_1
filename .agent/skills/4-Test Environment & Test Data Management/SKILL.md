---
name: stlc-test-environment-and-data
description: Executes STLC Phase 4 (Test Environment & Test Data Management) with a mandatory target test environment confirmation gate, non-destructive Test Case Excel (.xlsx) synthetic data population, and an interactive human-in-the-loop review pause before locking test data for execution.
version: 1.1.0
---

# STLC Phase 4: Test Environment & Test Data Management

## Purpose
This skill governs **Test Environment Readiness** and **Test Data Management (TDM)**. It ensures that before any test execution begins:
1. The user explicitly specifies and confirms the **Target Test Environment**.
2. Privacy-compliant, scenario-aligned test data is mapped directly into the project's **Test Case Excel (`.xlsx`)** workbook.
3. The user gets a mandatory **Human-in-the-Loop review checkpoint** to inspect, customize, or override test data values in Excel before the dataset is locked for Phase 5 execution.

## Test Plan Reference
The generated Master Test Plan (MTP) for each user story is saved at:
```
Pet_Catalog_Management\<user-story-id>\MTP\<user-story-id>-MTP.md
```
**Always read this test plan first** to understand:
- Target environment configuration from Phase 2
- Test scope, coverage, and risk assessments
- Test data requirements derived from Phase 3 test case design
- Execution strategy and dependencies

---

## Mandatory Workflow & Interactive Gates

### Step 1: Target Test Environment Gate (STOP & ASK)
- Inspect the user prompt and workspace context for the **Target Test Environment**.
- If the target environment is missing or incomplete, **STOP immediately** and ask the user to provide:
  1. **Environment Name:** (e.g., `DEV`, `QA`, `STAGING`, `UAT`, `SANDBOX`, `LOCAL-DOCKER`)
  2. **Target Base URL / Endpoint:** (e.g., `https://qa-app.example.com`)
  3. **Build / Release Version:** (if applicable)
  4. **Environment Constraints / Dependencies:** (e.g., third-party sandbox availability, mocked services, database reset rules, or specific test user roles required)
- **Production Guardrail:** If the user specifies `PROD` or `Production`, warn them about data mutation risks and require explicit confirmation that only **read-only / non-destructive** test data and smoke checks will be generated.
- **Do not generate test data or environment scripts until the user confirms the target environment.**

### Step 2: Test Case Excel Ingestion & Schema Analysis
- Locate the user's Test Case Excel file (`.xlsx`) or ask the user to provide/upload it.
- Inspect the workbook sheets and columns (such as `Test_ID`, `Req_ID`, `Scenario`, `Preconditions`, `Test_Steps`, `Test_Data`, `Expected_Result`, `Priority`).
- Map every test case to its data requirements:
  - **Positive / Happy Path inputs**
  - **Boundary Value Analysis (BVA) inputs** (min, min-1, max, max+1)
  - **Negative / Invalid inputs** (nulls, malformed formats, unauthorized roles)
  - **Security / Sanitization payloads** (safe non-destructive XSS/SQLi strings where applicable)

### Step 3: Populate Synthetic Test Data into Excel (Non-Destructive)
- Generate realistic, **100% PII-free synthetic test data** tailored to the confirmed `Target_Env` and business validation rules.
- Update the Excel workbook non-destructively and save it as `<original_filename>_with_testdata.xlsx`:
  - Populate or update the `Test_Data` column for every `Test_ID` with clean, structured key-value or JSON-formatted inputs.
  - Add or update a `Target_Env` column matching the confirmed environment.
  - Add or update a `Data_Status` column set to `DRAFT - PENDING USER REVIEW`.
  - Add a dedicated `Test_Data_Reference` tab summarizing reusable credentials/roles (using environment variable placeholders like `${QA_ADMIN_USER}`), seed records, and boundary values.
- Preserve all existing sheets, formatting, formulas, and `Test_ID` / `Req_ID` mappings.

### Step 4: Human-in-the-Loop Excel Review Checkpoint (STOP & PAUSE)
- Present a concise summary table of the generated test data in the chat response and provide the updated `<original_filename>_with_testdata.xlsx` file.
- **Explicitly pause execution** and invite the user to:
  1. Download and open `<original_filename>_with_testdata.xlsx` in Excel.
  2. Manually update, override, or add environment-specific test data values (such as specific account IDs, promo codes, or custom payloads).
  3. Re-upload the edited Excel file (or reply `"Approved"`) once satisfied.

### Step 5: Baseline Lock & Pre-Flight Environment Readiness Check
- Once the user confirms or uploads their edited Excel workbook:
  1. Validate that no `Test_ID` is missing required `Test_Data` and verify there are no accidental formatting breaks or raw secrets.
  2. Update `Data_Status` to `LOCKED FOR EXECUTION` and save the final baseline as `<original_filename>_testdata_FINAL.xlsx`.
  3. Output a **Pre-Flight Environment Readiness Checklist** (covering URL reachability, authentication tokens, mock service states, and seed data prerequisites) ready for **STLC Phase 5: Test Execution**.

---

## Strict QA & Security Guardrails
1. **Zero Real PII:** Never use real customer names, emails, phone numbers, SSNs, or production database dumps. Use synthetic/masked data (e.g., `qa.user01@example.test`).
2. **No Hardcoded Secrets:** Never write real passwords, API keys, or bearer tokens into Excel cells. Always use environment variable placeholders (e.g., `{{QA_USER_PASSWORD}}`).
3. **Never Overwrite Source Files:** Always write outputs to versioned files (`_with_testdata.xlsx` and `_testdata_FINAL.xlsx`) so the original test case matrix remains intact.
4. **Respect Both Pauses:** Never skip the **Target Environment Gate (Step 1)** or the **User Excel Review Checkpoint (Step 4)**.
