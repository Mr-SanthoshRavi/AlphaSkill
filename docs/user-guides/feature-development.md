# Feature Development Guide

**Purpose:** Deliver complete full-stack features with synchronized pricing/content/config surfaces.

## Prerequisites

- Existing repository profiled in `MAINTAIN` mode

## Steps

1. Run `node scripts/intent/extract-intent.mjs --text "<feature request>"` to list mandatory and implied consistency requirements.
2. Create a tracked task: `node scripts/verification/task-tracker.mjs init --id feat-x --title "Feature X" --req "API" --req "UI"`.
3. Implement backend validation/authz/persistence alongside UI loading, empty, error, and disabled states.
4. Run `node scripts/consistency-audit/check.mjs --target .` and `node scripts/security-audit/scan.mjs --target .`.

## Expected Output

No UI-only half-features, consistent shared references, and a rendered `final-report.md`.

## Troubleshooting

If `consistency-audit` reports `CONSIST-PLAN-FOOTER` or `CONSIST-PRICE-MONTHLY`, update from a single source of truth instead of duplicating literals.

## Related Documentation

- [UI/UX Improvement](uiux-improvement.md) · [Verification Engine](../architecture/verification-engine.md)
