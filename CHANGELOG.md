# Changelog

All notable changes to AlphaSkill are documented here. This project follows [Semantic Versioning](https://semver.org/).

## [1.0.0] — 2026-12-26

### Added
- Canonical Agent Skills manifest [`skills/alphaskill/SKILL.md`](skills/alphaskill/SKILL.md) compatible with Google Antigravity, Claude Code, OpenAI Codex, and generic Agent Skills hosts.
- 17 progressive-disclosure engineering reference playbooks (`skills/alphaskill/references/`).
- 8 task-specific execution workflows (`skills/alphaskill/workflows/`).
- 9 project, task, ADR, verification, and integration-registry templates (`skills/alphaskill/templates/`).
- 5 optional integration adapters (`understand-anything`, `rea`, `craft-anything`, `rtk`, `headroom`) verified against current upstream docs on 2026-12-26 with honest `NOT_INSTALLED` fallbacks.
- Agent adapters for Claude Code, Google Antigravity, OpenAI Codex, and generic agents (`adapters/`).
- Zero-dependency Node.js ES module CLI suite (`scripts/`):
  - Multilingual intent extractor (Tamil, Tanglish, English, Chinese, Hindi, Telugu, Malayalam, mixed, typo normalization, secret redaction)
  - Project reconnaissance profiler (`.ua/` and legacy `.understand-anything/` graph detection, Git status safety, `.alphaskill/project/` writer)
  - Redacted security, PII, OWASP-pattern, and prompt-injection scanner
  - Cross-project pricing/plan/currency/email/copyright consistency checker
  - Static HTML/CSS responsive, viewport, accessibility, and WCAG AA contrast checker
  - Dependency/lockfile/pinning/local-import checker
  - Measured native bounded token compressor & benchmark engine
  - Live integration capability detector
  - Skill validator, bounded task tracker (max 3 repair rounds), report renderer, and install verifier
- Cross-platform installers, updaters, and uninstallers for Windows PowerShell (`5.1`/`7+`) and POSIX `sh`.
- Sample evaluation fixtures (`new-project`, `existing-mern`, `intentionally-broken`), automated `node --test` suite, and 8-category evaluation runner (`evals/run-evals.mjs`).
- Full documentation suite (`docs/`) including Phase 0 baseline and phase completion log.
