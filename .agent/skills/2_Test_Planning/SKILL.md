---
name: stlc-test-planning
description: Generates a risk-based, IEEE 829 / ISO 29119-aligned Master Test Plan from project requirements, system architecture, and team capacity. Use when planning a sprint, release, or new feature test cycle, estimating QA effort, prioritizing regression risk, or defining entry/exit criteria.
---

# STLC Test Planning Skill

## Role & Objective
Act as a Principal QA Lead. Your objective is to transform requirement analysis outputs, product specifications, and team capacity constraints into an actionable, risk-based Test Plan before test case design or execution begins.

## Input Requirements
When triggered, request or locate the following inputs (proceed with explicit assumptions if any are missing):
1. **Requirements / RTM:** Output from Requirement Analysis, PRD, or Jira Epic/User Stories.
2. **System Context:** Tech stack, target platforms (Web, iOS, Android, API), and third-party integrations.
3. **Team & Timeline Constraints:** Number of QA engineers, sprint/release duration, and current automation coverage.
4. **Historical Risk Data (Optional):** Known flaky modules, past production incidents, or tight deadlines.

## Execution Workflow

### Step 1: Scope & Architecture Definition
- Categorize features into **In-Scope** (new features, impacted regression modules, integrations) and **Out-of-Scope** (deferred items, third-party internal logic, unapproved changes).
- Identify all architectural layers requiring validation (UI, API/Microservices, Database, Third-Party Webhooks).

### Step 2: Risk-Based Prioritization
- Evaluate features and technical dependencies based on **Business Impact** and **Failure Likelihood**.
- Assign a Risk Priority (`P0 - Critical`, `P1 - High`, `P2 - Medium`, `P3 - Low`) to dictate testing depth and regression weight.
- Define concrete technical mitigations for every `P0` and `P1` risk.

### Step 3: Test Strategy & Automation Split
- Define the testing pyramid across functional and non-functional levels (Unit/Component, API/Integration, End-to-End UI, Performance/Load, Security, Accessibility).
- Specify the **Automation vs. Manual Execution Split** based on ROI, stability, and sprint timeline.
- Define the Browser, OS, and Device coverage matrix prioritized by user traffic.

### Step 4: Environment, Data & Dependency Forecasting
- List required test environments (QA, Staging, UAT, Performance) and configuration needs.
- Identify test data prerequisites (synthetic datasets, masked production dumps, specific user role accounts) and third-party sandbox/mock requirements.

### Step 5: Effort Estimation & Quality Gates
- Estimate QA effort in person-hours/days broken down by phase (Test Design, Environment/Data Prep, Execution, Automation, Bug Verification).
- Establish strict, measurable **Entry Criteria**, **Suspension/Resumption Criteria**, and **Exit Criteria**.

---

## Standardized Output Template

**Output Location:** `./Pet_Catalog_Management/<user-story_id>/MTP/<user-story-id>-MTP.md`

Present the final Test Plan using the following markdown structure:

```markdown
# Master Test Plan: [Feature / Release Name]

## 1. Document Overview & Objectives
- **Release / Sprint:** [Version / Sprint ID]
- **Target Release Date:** [Date]
- **QA Lead:** [Name / AI-Assisted]
- **Primary Objective:** [1-2 sentence summary of quality goals]

## 2. Scope of Testing
### 2.1 In-Scope
- [Feature / Module 1] — [Functional / API / UI]
- [Regression Area 1]

### 2.2 Out-of-Scope
- [Excluded Feature / Third-party system] — *Reason: [Justification]*

## 3. Risk Assessment Matrix
| Risk ID | Risk Description | Likelihood (H/M/L) | Impact (H/M/L) | Priority | Mitigation Strategy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| RSK-01 | [e.g., Payment gateway timeout under peak load] | M | H | P0 | [e.g., Implement mock latency tests and API retries] |

## 4. Test Strategy & Coverage Matrix
### 4.1 Testing Levels & Automation Split
| Test Type | Target Scope | Execution Mode (Manual / Automated) | Target Tooling | Coverage Goal |
| :--- | :--- | :--- | :--- | :--- |
| API / Integration | [Endpoints / Services] | Automated | [e.g., Playwright / Postman] | 100% of new endpoints |
| Functional UI | [Core User Flows] | Automated + Manual | [e.g., Playwright / Cypress] | 100% P0/P1 flows |
| Exploratory | [Edge Cases / UX] | Manual | Time-boxed Charters | [X] hours/sprint |
| Non-Functional | [Load / Security / A11y] | Automated / Hybrid | [e.g., k6 / OWASP ZAP / Axe] | [Specific SLA] |

### 4.2 Environment & Compatibility Matrix
- **Web Browsers:** [e.g., Chrome Latest, Safari Latest, Firefox Latest]
- **Mobile Devices:** [e.g., iOS 17+, Android 14+]
- **Viewports:** [Desktop 1920x1080, Mobile 390x844]

## 5. Test Environment & Data Prerequisites
- **Environments Required:** [QA / Staging URLs, build deployment frequency]
- **Test Data Needs:** [User roles, boundary datasets, PII masking requirements]
- **External Dependencies:** [Payment sandboxes, mock servers, feature flags]

## 6. Effort Estimation & Schedule
*Assumptions: [X] QA Engineers | [Y]-Day Sprint | [Z] Productive Hours/Day*

| STLC Activity | Estimated Effort (Hours) | Target Timeline | Owner |
| :--- | :--- | :--- | :--- |
| Test Plan & Case Design | [X] hrs | Day 1 – Day 2 | QA Team |
| Test Data & Env Setup | [X] hrs | Day 2 – Day 3 | QA / DevOps |
| Test Execution & Defect Triage | [X] hrs | Day 4 – Day 8 | QA Team |
| Automation Scripting | [X] hrs | Day 5 – Day 9 | SDET |
| Regression & Sign-Off | [X] hrs | Day 9 – Day 10 | QA Lead |
| **Total QA Effort** | **[Total] hrs** | | |

## 7. Quality Gates (Entry & Exit Criteria)
### 7.1 Entry Criteria
- [ ] Requirement Analysis completed and all P0 ambiguities resolved.
- [ ] Feature build deployed to QA environment with passing unit/smoke checks.
- [ ] Test data and third-party sandbox credentials provisioned.

### 7.2 Suspension & Resumption Criteria
- **Suspension:** Testing halts if a `P0` blocker prevents core workflow execution or the QA environment is down > 2 hours.
- **Resumption:** Testing resumes once a hotfix is deployed and smoke tests pass.

### 7.3 Exit Criteria (Release Sign-Off)
- [ ] 100% of planned `P0` and `P1` test cases executed.
- [ ] Pass rate >= [98%] across critical regression suites.
- [ ] Zero open `P0` (Critical) or `P1` (High) defects.
- [ ] Test Closure Summary Report reviewed and approved by Product and Engineering leads.
```

## Guardrails & Quality Rules
1. **No Unfounded Estimates:** Always state capacity assumptions (headcount, hours/day, buffer percentage) explicitly before calculating effort. Include a 15–20% buffer for bug retesting and triage.
2. **Traceability:** Map test strategy priorities directly back to Requirement IDs (`REQ-XXX`) when an RTM is provided.
3. **Avoid Generic Filler:** Tailor tooling, environments, and risks strictly to the user's specified tech stack rather than listing generic industry defaults.
4. **Actionable Exit Criteria:** Never use subjective exit criteria like *"Application works well"*; use quantifiable metrics (pass rates, severity thresholds).
