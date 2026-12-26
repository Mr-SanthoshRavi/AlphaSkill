# Frequently Asked Questions

**Purpose:** Answer common questions about AlphaSkill honestly and concisely.

### Does AlphaSkill require paid APIs or external tools?
No. Core AlphaSkill has zero runtime dependencies and requires only Node.js `>= 18`. External integrations (Understand Anything, REA, Craft Anything, RTK, Headroom, Gitleaks, Playwright) are strictly optional.

### Does AlphaSkill send telemetry or upload my code?
No. Core scripts make zero network requests and contain no telemetry or beacons.

### Can AlphaSkill run with non-English prompts?
Yes. It supports Tamil, Tanglish, English, Chinese, Hindi, Telugu, Malayalam, and mixed-language prompts while keeping code identifiers and YAML keys machine-readable.

### Is the 95% token reduction guaranteed?
No. `95%` came from **one synthetic repetitive test/build log**. Across 8 realistic corpora, measured byte savings ranged from `0.0%` (short API errors / unique TS warnings) to `90.9%` (repetitive TAP logs), with `100%` error and `file:line` retention.

### Are Claude Code, Antigravity, and Codex live CLIs verified?
Their skill layouts, frontmatter, and installer lifecycles are verified locally. Live CLI execution was **`NOT_VERIFIED`** on the build host because `claude`, `agy`, and `codex` were not installed.

### Can I remove AlphaSkill cleanly later?
Yes. Run `uninstall.ps1` or `uninstall.sh`. It only removes verified `alphaskill` directories and marker-delimited bootstrap blocks, leaving unrelated user content intact.

## Related Documentation

- [Compatibility Matrix](../troubleshooting/compatibility.md)
- [Privacy](../security/privacy.md)
