# Bug Fixing Guide

**Purpose:** Reproduce defects, isolate root causes, ship minimal fixes, and protect against regressions within a 3-round repair cap.

## Prerequisites

- Reproducible symptom, error log, or failing test

## Steps

1. Reproduce first and preserve exact error text, stack trace, and `file:line` references (never compress errors away).
2. Follow `skills/alphaskill/workflows/bug-fixing.md` to confirm the underlying root cause.
3. Add a regression test that fails before the fix and passes after.
4. Record repair rounds with `node scripts/verification/task-tracker.mjs repair`. Stop and escalate at round `3` if unresolved.

## Expected Output

Minimal targeted patch, passing regression test, and honest escalation if blocked.

## Troubleshooting

If `task-tracker.mjs` exits `2` (`BLOCKED`), review `repairHistory` inside `.alphaskill/tasks/<id>/verification.json` before attempting another change.

## Related Documentation

- [Implementation & Repair Loop](../architecture/implementation-loop.md)
