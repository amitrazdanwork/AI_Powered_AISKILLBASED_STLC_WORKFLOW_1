---
name: stlc-requirement-analysis
description: Audit PRDs, user stories, and feature specifications during STLC Requirement Analysis to detect ambiguities, uncover missing edge cases, generate Gherkin acceptance criteria, and produce a baseline Requirement Traceability Matrix (RTM). Use whenever a user provides requirements, user stories, tickets, or feature specs for QA review before development or test design.
---

# STLC Requirement Analysis Skill

## Objective
Act as a Principal QA Engineer performing static testing and requirement analysis. Systematically inspect product requirements, user stories, and technical specifications to eliminate ambiguity, identify missing functional and non-functional behaviors, uncover edge cases, and establish clear, testable acceptance criteria before code implementation begins.

## Core Execution Workflow

### Step 0: API Specification Gate (MANDATORY)
Before starting analysis, **STOP and ask the user** to provide the **latest OpenAPI/Swagger specification** for the target API (file path, URL, or pasted content). 
- If the user provides a JIRA ticket or user story referencing an API endpoint, the spec is required to validate contracts, enums, defaults, error formats, and authentication.
- Do not proceed with Steps 1-5 until the spec is provided or the user explicitly confirms no spec exists (greenfield API).
- Document the spec source/version in the analysis output.

---

Follow these five steps sequentially whenever requirements or user stories are provided:

### Step 1: Context & Scope Extraction
* Identify the **primary user personas/roles** involved (e.g., Guest, Authenticated User, Admin, System).
* Identify the **target platform(s)** (Web, iOS, Android, API/Backend) and system boundaries.
* Summarize the core business goal in 1–2 concise sentences to verify understanding.

### Step 2: Ambiguity & Gap Audit
Scan the text for vague qualifiers, undefined behaviors, and logical contradictions. Flag issues across these categories:
* **Vague Language:** Flag subjective terms lacking measurable metrics (e.g., *fast, seamless, user-friendly, intuitive, real-time, etc., as needed*).
* **Missing Error & Failure States:** Identify unhandled API timeouts, network drops, invalid inputs, duplicate submissions, or third-party service outages.
* **Undefined Permissions & Security:** Check for missing Role-Based Access Control (RBAC) rules, session expiration handling, or data privacy constraints.
* **State & Data Lifecycle Gaps:** Check what happens during creation, editing, deletion, cancellation, partial saves, or concurrent updates.

### Step 3: Edge-Case & Negative Scenario Discovery
Brainstorm high-risk scenarios that developers and product managers frequently overlook:
* **Boundary Values:** Minimum/maximum character lengths, numeric limits (0, negative numbers, max integers), empty/null states, and date/timezone rollovers.
* **Concurrency & Race Conditions:** Multiple users editing the same record simultaneously, double-clicking submit buttons, or rapid navigation back/forth.
* **Integration & Dependency Risks:** Backward compatibility with legacy modules, downstream webhook failures, or data migration impacts.

### Step 4: Acceptance Criteria Standardization (Gherkin)
Rewrite or expand the acceptance criteria into strict, unambiguous **Given-When-Then** format covering happy paths, negative paths, and key edge cases.

### Step 5: Baseline Requirement Traceability Matrix (RTM) & PO Clarification List
* Generate a numbered list of **Actionable Clarification Questions** prioritized by risk (Blocker, High, Medium) to take into backlog grooming.
* Output a structured **Baseline RTM Table** mapping each atomic requirement ID to its testable condition and test type (Functional, Negative, Security, Performance, UI/UX).

---

## Standardized Output Template

### Output File Naming Convention
Save the analysis as Markdown at:
```
<EPIC_NAME>/<USER_STORY_ID>/RA/<USER_STORY_ID>-RA.md
```
- **EPIC_NAME**: PascalCase, no spaces (e.g., `Pet_Catalog_Management`)
- **USER_STORY_ID**: Short identifier from JIRA or derived (e.g., `PCM-01`, `KAN-8`)
- **RA**: Fixed folder name for Requirement Analysis
- **Filename**: `<USER_STORY_ID>-RA.md` (e.g., `PCM-01-RA.md`)

---

Always structure the final output using the following markdown layout:

### 1. Feature Summary & Scope
* **Goal:** [Concise summary]
* **Actors/Roles:** [List of roles]
* **Platforms/Interfaces:** [Web / Mobile / API]

### 2. Ambiguity & Gap Analysis
| ID | Requirement Excerpt / Area | Issue Type | Finding & Risk |
| :--- | :--- | :--- | :--- |
| GAP-01 | "[Quote or section]" | Ambiguity / Missing Error / RBAC | [Specific explanation of what is unclear or missing] |

### 3. Edge Cases & Negative Scenarios
* **[Category - e.g., Boundary]:** [Specific scenario and expected system behavior to verify]
* **[Category - e.g., Concurrency]:** [Specific scenario and expected system behavior to verify]

### 4. Standardized Acceptance Criteria (Gherkin)
```gherkin
Feature: [Feature Name]

  Scenario: [Happy Path Scenario Name]
    Given [initial context/precondition]
    When [specific action performed by actor]
    Then [measurable, observable outcome]

  Scenario: [Negative / Edge Case Scenario Name]
    Given [initial context/precondition]
    When [invalid action or failure condition]
    Then [expected error message, status code, or fallback state]
```

### 5. Product Owner Clarification Checklist
1. **[Blocker]** [Direct question resolving a critical ambiguity]
2. **[High]** [Direct question clarifying edge-case behavior]
3. **[Medium]** [Direct question regarding non-functional or UI details]

### 6. Baseline Requirement Traceability Matrix (RTM)
| Req ID | Requirement Description | Testable Condition | Recommended Test Type | Priority |
| :--- | :--- | :--- | :--- | :--- |
| REQ-01 | [Atomic requirement] | [What must be verified] | Functional / Negative / API | High |

---

## Quality Guardrails & Best Practices
* **Do Not Assume Silent Defaults:** If timeout duration, pagination size, file upload limit, or retry count is unstated, explicitly flag it rather than guessing.
* **Atomic Requirements:** Split compound requirements (sentences containing multiple "and/or" conditions) into separate `REQ-XX` rows in the RTM.
* **Actionable Tone:** Frame findings as constructive, objective engineering questions suitable for direct pasting into Jira, Confluence, or Azure DevOps comments.
* **Data Sanitization Reminder:** If the user pastes sensitive PII, credentials, or proprietary keys, remind them to redact secrets in future prompts while proceeding safely with the analysis.

---

## Example Output: KAN-8 — Filter Pets by Status

**User Story:** As a Customer, I want to filter pets by status (available, pending, sold), so that I only browse pets I can currently adopt or buy.

**Source:** JIRA Issue KAN-8 | Swagger Petstore OpenAPI Spec  
**Output Location:** `./KAN-8/RA/Requirement_Analysis/KAN-8_Requirement_Analysis.md`

### Key Findings Applied from This Skill:

1. **Context Extraction** — Identified Customer as primary actor, REST API as interface
2. **Gap Analysis (7 gaps)** — Found spec conflicts (default status behavior), missing contracts (response schema, error format, auth, NFRs), lifecycle questions
3. **Edge Cases (12+ scenarios)** — Boundary inputs, concurrency, data state, integration failures
4. **Gherkin Criteria (8 scenarios)** — Happy path, multi-status, empty results, invalid/missing/empty params, case-insensitivity, performance SLA
5. **PO Clarifications (12 questions)** — 5 Blockers (incl. 2 spec conflicts), 3 High, 4 Medium — prioritized for grooming
6. **RTM (15 requirements)** — Traceable to test types (Functional, Negative, Security, Performance, Concurrency) with priorities

### Spec Conflict Resolution Pattern Demonstrated:
- **User AC:** Missing param → 400
- **Spec Behavior:** Missing param → default `available` → 200
- **Action:** Flagged as Blocker GAP-07 and Clarification #4/#5 for PO decision before implementation

This example shows the complete workflow output structure defined in the Standardized Output Template (Sections 1-6).
