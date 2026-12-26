# Regression Testing

Every change must protect previously working features as well as prove the new requirement works.

## Testing Pyramid & Scope

1. **Pre-existing baseline**: when practical, note pre-existing failures **before** attributing them to new edits (never silently hide them either).
2. **Targeted verification**: run the smallest test covering the changed code right after editing.
3. **Integration / contract check**: verify frontend <-> API <-> validation <-> database persistence <-> auth boundaries for full-stack changes.
4. **Regression check**: run existing unit/integration/build/lint/typecheck suites across affected modules.
5. **Adversarial / edge cases**: empty inputs, invalid types, unauthorized access, missing records, duplicate submits, mobile viewports (`320px`-`1440px`), special/Unicode characters.
6. **Self-repair verification**: after any repair round, re-run **both** the failing test and affected regression tests.

## Honesty Rules

- Never weaken or delete existing tests just to make a run pass.
- Never claim a test passed unless it actually executed and exited `0` (report the exact command and count).
- Distinguish clearly between:
  - `PASS` (ran and passed),
  - `FAIL` (ran and failed),
  - `BLOCKED` (cannot run due to missing creds/approval/infra),
  - `NOT_VERIFIED` (check skipped or tooling unavailable).
