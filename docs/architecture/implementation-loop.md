# Implementation & Bounded Repair Loop

**Purpose:** Prevent premature completion and unlimited retry loops through tracked requirement states and a 3-round repair cap.

![AlphaSkill bounded repair loop diagram](../../assets/diagrams/repair-loop.svg)

## Commands

```bash
node scripts/verification/task-tracker.mjs init --id demo --title "Demo task" --req "Update API"
node scripts/verification/task-tracker.mjs repair --task .alphaskill/tasks/demo --req REQ-001 --cause "Missing validation" --fix "Added allowlist" --result FAIL
node scripts/verification/report.mjs --task .alphaskill/tasks/demo --write
```

States: `PENDING`, `IN_PROGRESS`, `PASS`, `FAIL`, `BLOCKED`, `NOT_VERIFIED`.

## Related Documentation

- [Verification Engine](verification-engine.md) · [Bug Fixing Guide](../user-guides/bug-fixing.md)
