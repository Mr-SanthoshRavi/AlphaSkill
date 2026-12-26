# Workflow: New Project (`BOOTSTRAP`)

Use when starting an empty or greenfield application.

## Steps

1. **Understand**: Extract functional, non-functional, target-platform, and constraint requirements (`references/intent-understanding.md`, `references/multilingual-engineering.md`). Confirm missing business facts (pricing numbers, auth provider, deployment target) only if truly essential.
2. **Investigate**: Verify directory is empty/safe, check available local runtimes and installed tools (`node scripts/project-audit/audit.mjs --target . --write`).
3. **Plan**: Choose the simplest well-supported stack matching the user's request and local toolchain. Design folder structure, API contracts, data model, auth boundary, design tokens, and test plan (`references/architecture-planning.md`). Create `.alphaskill/tasks/<task-id>/` for non-trivial apps.
4. **Research**: Check official docs or existing templates only if unfamiliar APIs or versions are involved. Evaluate dependency licenses and footprint.
5. **Implement**:
   - Establish config, `.env.example`, `.gitignore`, and shared constants/source-of-truth first.
   - Build complete vertical slices: database/schema -> backend API + validation + auth -> frontend UI + states (`loading`, `empty`, `error`, `disabled`) -> responsive layouts (`320px`-`1440px`).
   - Add automated unit/integration tests alongside core logic.
6. **Verify**: Run build, tests, `consistency-audit`, `responsive-audit`, `dependency-audit`, and `security-audit`. If browser tooling is available, verify actual rendered viewports.
7. **Repair**: Fix root causes of any failure; max 3 focused rounds per unresolved failure.
8. **Complete**: Summarize created structure, verified checks, unverified checks (e.g., no live DB/browser), setup steps, and status.
