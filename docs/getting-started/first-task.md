# Your First Task

**Purpose:** Run your first requirement extraction, project audit, and tracked verification workflow.

## Prerequisites

- AlphaSkill installed in your project (or run directly from the AlphaSkill repo root)
- Node.js `>= 18`

## Steps

1. **Extract structured requirements** (works in Tamil, Tanglish, English, Hindi, Chinese, Telugu, Malayalam, or mixed):
   ```bash
   node scripts/intent/extract-intent.mjs --text "Add monthly and yearly subscriptions and update footer pricing"
   ```
2. **Profile your project** without modifying source code:
   ```bash
   node scripts/project-audit/audit.mjs --target . --write
   ```
3. **Run local quality scans:**
   ```bash
   node scripts/security-audit/scan.mjs --target .
   node scripts/consistency-audit/check.mjs --target .
   node scripts/responsive-audit/check.mjs --target .
   ```
4. **Prompt your coding agent** naturally (e.g., ask it to use `alphaskill` to implement the feature, verify tests, and produce a concise task report).

## Expected Output

A structured YAML requirement plan, sanitized `.alphaskill/project/profile.md`, and redacted scan summaries showing `PASS`, `WARN`, `FAIL`, or `NOT_VERIFIED`.

## Troubleshooting

If `extract-intent.mjs` prints ambiguities (e.g., missing pricing amounts or currency), supply those business facts explicitly — AlphaSkill never invents billing prices.

## Related Documentation

- [Existing Project Guide](../user-guides/existing-project.md)
- [Feature Development](../user-guides/feature-development.md)
