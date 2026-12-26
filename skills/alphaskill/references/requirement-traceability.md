# Requirement Traceability & Continuous Self-Repair

Every requirement must be traceable from user prompt -> impacted files -> implementation -> concrete verification evidence.

## Explicit Requirement States

| State | Meaning | Allowed in Final "VERIFIED" Status? |
| :--- | :--- | :--- |
| `PENDING` | Not yet started | No |
| `IN_PROGRESS` | Actively being implemented or investigated | No |
| `PASS` | Implemented AND verified with concrete evidence | Yes |
| `FAIL` | Verification executed and failed | No |
| `BLOCKED` | External dependency, credential, permission, or user decision prevents progress | No (disclose explicitly) |
| `NOT_VERIFIED` | Implemented or inspected, but required check could not run (e.g., browser/DB unavailable) | No (disclose explicitly) |

Never mark `BLOCKED` or `NOT_VERIFIED` items as `PASS`.

## Requirement-to-Test Matrix

For each requirement ID (`REQ-001`, ...), record:
- Exact description and tier (`mandatory`, `implied_consistency`, `optional`).
- Target modules/files.
- Verification method (`build`, `unit_test`, `integration_test`, `e2e_browser`, `security_scan`, `consistency_audit`, `responsive_audit`, `manual_review`).
- Command or evidence pointer (path, line, exit code, summary).
- Current state and repair round count.

## Bounded Self-Repair Loop

```text
REQUIREMENTS -> IMPLEMENT -> INSPECT -> COMPARE AGAINST ACCEPTANCE CRITERIA
  ├── ALL PASS -> FINAL AUDIT -> REPORT
  └── ANY FAIL -> IDENTIFY ROOT CAUSE -> MINIMAL REPAIR -> RETEST + REGRESSION -> COMPARE
```

**Strict loop bounds:**
- Default maximum: **3 focused repair rounds** for the same unresolved failure.
- Each round must record: `failure`, `root_cause`, `change_applied`, `retest_result`.
- If round 3 still fails—or an issue requires approval, secrets, destructive action, or unavailable infrastructure—**stop**, keep the state `FAIL` or `BLOCKED`, and escalate clearly to the user.
- Never repeat the exact same failing edit blindly.

## CLI Helper

```bash
node scripts/verification/task-tracker.mjs init --id feat-pricing --title "Pricing update" --req "Monthly plan" --req "Yearly plan"
node scripts/verification/task-tracker.mjs update --task .alphaskill/tasks/feat-pricing --req REQ-001 --status PASS --evidence "npm test passed"
node scripts/verification/task-tracker.mjs repair --task .alphaskill/tasks/feat-pricing --req REQ-002 --cause "Missing validation" --fix "Added zod check" --result FAIL
node scripts/verification/report.mjs --task .alphaskill/tasks/feat-pricing
```
