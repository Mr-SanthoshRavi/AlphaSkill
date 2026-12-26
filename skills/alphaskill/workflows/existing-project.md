# Workflow: Existing Project (`MAINTAIN`)

Use when modifying, extending, or upgrading an established repository.

## Steps

1. **Understand**: Extract requirements and explicit preservation constraints (`preserve_existing_architecture: true`, `preserve_existing_features: true`).
2. **Investigate**:
   - Check `git status` and uncommitted diffs first—**never overwrite or revert unrelated user changes**.
   - Reuse `.ua/knowledge-graph.json` or legacy `.understand-anything/` if present.
   - Run `node scripts/project-audit/audit.mjs --target . --write` and note pre-existing test/build failures before editing.
3. **Plan**: Map impacted files, APIs, DB schemas, shared configs, and duplicated content (pricing, footer, FAQ, SEO, emails). Keep changes minimal and scoped.
4. **Research**: Reuse existing repo components, helpers, styles, and installed packages before considering any new dependency.
5. **Implement**:
   - Follow existing repository naming, formatting, error-handling, and test patterns.
   - Avoid unnecessary refactors or rewriting working modules.
   - Maintain backward compatibility for APIs and schemas (additive migrations over destructive edits).
6. **Verify**: Run targeted tests, regression suites, build, `consistency-audit`, and `security-audit`. Distinguish pre-existing failures from new regressions.
7. **Repair**: Minimal root-cause fixes only; max 3 rounds per unresolved failure.
8. **Complete**: Report modified files, requirement statuses, regressions checked, pre-existing issues observed, and honest final status.
