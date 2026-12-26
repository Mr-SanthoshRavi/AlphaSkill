# Implementation Plan

- **Task ID:** `<task-id>`
- **Mode:** `BOOTSTRAP | MAINTAIN | AUDIT`
- **Risk Level:** `LOW | MEDIUM | HIGH`

## 1. Objective

Concise statement of what changes and what stays untouched.

## 2. Planned Changes

| Order | File / Module | Action | Requirement ID | Notes |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `path/to/file` | Modify / Create | `REQ-001` | Minimal change rationale |

## 3. Dependency & Migration Notes

- New dependencies required: None (justify any addition with license, version, and footprint).
- Database/schema migration: None / Additive / Requires approval.
- Approvals required: None / List destructive, production, IAM, or global-config changes.

## 4. Requirement-to-Test Matrix

| Requirement ID | Verification Method | Exact Command / Check | Expected Outcome |
| :--- | :--- | :--- | :--- |
| `REQ-001` | `unit_test` | `<command>` | Exit 0, assertion passes |

## 5. Rollback Plan

Describe how to revert safely without disturbing unrelated uncommitted changes.
