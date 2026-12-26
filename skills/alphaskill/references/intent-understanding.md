# Intent Understanding

Convert raw user prompts into complete, unambiguous, machine-readable engineering requirements before planning or editing code.

## Extraction Procedure

1. **Identify task type**: `new_project`, `feature_add`, `feature_update`, `bug_fix`, `uiux_improvement`, `refactor`, `security_audit`, `codebase_understanding`, `reference_recreation`, or `documentation`.
2. **Select operating mode**:
   - `BOOTSTRAP`: empty or greenfield project.
   - `MAINTAIN`: existing repository with code to preserve.
   - `AUDIT`: read-only investigation, verification, or review.
3. **Separate requirement tiers**:
   - **Mandatory**: explicitly requested or required for the feature to actually function end-to-end.
   - **Implied consistency**: linked surfaces affected by the change (e.g., pricing change -> pricing page, API, DB model, checkout, footer, FAQ, SEO metadata). Flag clearly rather than silently skipping.
   - **Optional**: nice-to-haves; do not build unrequested scope.
4. **Extract constraints**: preserve existing architecture, features, uncommitted Git changes, API contracts, design system, security boundaries, and user-chosen language.
5. **Derive acceptance criteria**: every requirement must map to a concrete verification check (build, unit/integration test, visual/responsive check, security scan, or manual blocker note).
6. **Surface ambiguities**: ask **only** essential questions that cannot safely be inferred from the repo and would risk breaking behavior, legal/billing terms, or destructive changes. Proceed directly on reversible engineering defaults.

## Anti-Patterns

- Guessing legal, billing, pricing amounts, tax rules, or real contact info.
- Dropping secondary requirements (e.g., building UI cards while ignoring backend persistence or footer updates).
- Inventing unrequested rewrites, new frameworks, or extra dashboards.
- Asking trivial questions whose answers are already visible in `package.json`, routes, or schemas.

## Output Schema

Serialize extracted intent using [`../templates/requirements.yaml`](../templates/requirements.yaml) or run:

```bash
node scripts/intent/extract-intent.mjs --text "<user prompt>"
```
