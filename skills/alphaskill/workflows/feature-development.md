# Workflow: Feature Development

Use when adding or updating a user-facing or backend feature inside an existing project.

## Steps

1. **Understand**: Separate mandatory requirements, implied consistency updates (e.g., pricing -> pricing page + API + DB + footer + FAQ + SEO + emails), and optional nice-to-haves.
2. **Investigate**: Trace existing end-to-end flows for a comparable feature in the repo to match conventions (`references/project-reconnaissance.md`).
3. **Plan**: Create a requirement-to-test matrix and impact map in `.alphaskill/tasks/<task-id>/` (`references/requirement-traceability.md`).
4. **Implement full stack**:
   - Data model / migration (if needed) with safe defaults and constraints.
   - Server-side validation, business logic, auth/RBAC/ownership checks, and safe errors (`references/backend-engineering.md`).
   - UI components matching existing design tokens with `loading`, `empty`, `error`, `disabled`, `hover`, and `focus-visible` states (`references/uiux-engineering.md`).
   - Sync all coupled surfaces from a single source of truth (`references/data-consistency.md`).
   - Add unit/integration tests for happy path, invalid inputs, and unauthorized access.
5. **Verify**: Build, tests, consistency scan, responsive check (if UI changed), security scan, and regression checks.
6. **Repair**: Diagnose root causes and retest; max 3 rounds per unresolved failure.
7. **Complete**: Emit concise AlphaSkill Task Report with exact evidence and any `NOT_VERIFIED` items.
