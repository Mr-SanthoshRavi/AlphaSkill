# Compatibility Matrix

**Purpose:** Present verified vs unverified platforms, runtimes, agents, and optional tools transparently.

| Component | Status | Notes |
| :--- | :---: | :--- |
| Windows PowerShell `5.1` + Node `v26.15.0` | Verified | Full tests, evals, installer & space-path checks passed |
| POSIX `sh` via Git Bash (Windows) | Verified | `sh -n`, dry-run, install, update, marker strip, no-`SKILL.md` guard |
| Google Chrome Headless CDP (`320`–`1440px`) | Verified | Static pricing fixtures only (`existing-mern` 0px overflow) |
| PowerShell `7` (`pwsh`) | Not tested | Configured in `.github/workflows/ci.yml` |
| Native Linux / macOS | Not tested | Configured in `.github/workflows/ci.yml` |
| Node.js `18` / `20` / `22` LTS | Not tested | Node `18` & `22` configured in `.github/workflows/ci.yml` |
| Claude Code / Antigravity / Codex live CLIs | Not tested | Layouts & frontmatter verified; CLIs unavailable on build host |
| Understand Anything, REA, Craft Anything, RTK, Headroom, Gitleaks, Playwright | Not tested | Optional; detected dynamically with honest fallbacks |

## Related Documentation

- [Independent Release Audit](../release-audit-v1.0.0.md)
