# Workflow: Bug Fixing

Use when investigating and fixing defects, crashes, failing tests, or regressions.

## Steps

1. **Understand**: Capture the exact symptom, reproduction steps, expected vs actual behavior, and affected environment/language context (including Tanglish/multilingual reports like `"login work aagala"`).
2. **Investigate**:
   - Reproduce the failure first with the smallest reliable command/test.
   - Inspect exact error output, stack trace, file paths, and line numbers (never compress away error evidence!).
   - Check recent `git diff` / `git log` if it is a regression.
3. **Root-Cause Analysis**: Confirm the true underlying cause (not merely the downstream symptom) before editing. Check whether sibling code paths share the same bug.
4. **Plan**: Design the minimal targeted fix plus a regression test that fails before the fix and passes after.
5. **Implement**: Edit only the responsible code/config. Do **not** mask bugs with swallowed errors, broad `try/catch`, disabled lint rules, or weakened tests.
6. **Verify**:
   - Confirm the regression test passes.
   - Run related test suites to ensure no collateral regressions.
   - Run `security-audit` if the bug touched auth, input parsing, files, or data exposure.
7. **Repair**: If the fix fails or reveals another cause, re-investigate (max 3 rounds before escalating with concrete diagnostics).
8. **Complete**: Summarize root cause, minimal fix, verification evidence, and remaining risks.
