<p align="center">
  <img src="assets/brand/alphaskill-logo.svg" alt="AlphaSkill logo" width="320" />
</p>

<h1 align="center">AI Coding Agents That Understand, Build, Verify and Repair.</h1>

<p align="center">
  AlphaSkill is a modular, zero-dependency open-source Agent Skill that helps AI coding agents understand existing projects, investigate requirements, plan complete implementations, improve code quality, and verify results through evidence-based engineering workflows.
</p>
 
<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-14B8A6?style=flat-square" /></a>
  <a href="package.json"><img alt="Node.js >= 18" src="https://img.shields.io/badge/node-%3E%3D18-6366F1?style=flat-square" /></a>
  <a href="CHANGELOG.md"><img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-1E293B?style=flat-square" /></a>
  <a href=".github/workflows/ci.yml"><img alt="CI workflow configured" src="https://img.shields.io/badge/CI-workflow%20configured-334155?style=flat-square" /></a>
  <a href="docs/index.md"><img alt="Docs hub" src="https://img.shields.io/badge/docs-local%20guides-1E293B?style=flat-square" /></a>
</p>

<p align="center">
  <a href="#quick-installation"><strong>Quick Install</strong></a> ·
  <a href="#quick-usage"><strong>Quick Usage</strong></a> ·
  <a href="docs/index.md"><strong>Documentation</strong></a> ·
  <a href="docs/release-audit-v1.0.0.md"><strong>Audit Report</strong></a> ·
  <a href="CONTRIBUTING.md"><strong>Contributing</strong></a>
</p>

<p align="center">
  <img src="assets/banners/hero.svg" alt="AlphaSkill hero illustration showing 8-stage workflow and verified local specs" width="100%" />
</p>

> **Independent Project Notice:** AlphaSkill is **not** affiliated with, sponsored by, or endorsed by GitHub, Anthropic, Google, OpenAI, or any maintainer of optional upstream integrations. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

## Why AlphaSkill?

A normal coding prompt gives your agent one paragraph of advice. AlphaSkill gives compatible agents a **discoverable skill (`SKILL.md` + 96 lines)**, progressive-disclosure engineering playbooks, and zero-dependency CLI verification helpers that load **only when needed**.

| Without AlphaSkill | With AlphaSkill |
| :--- | :--- |
| Modifies one pricing page and leaves footer/FAQ/SEO stale | Maps coupled surfaces and audits drift via `consistency-audit` |
| Renders UI components while skipping backend validation or auth | Enforces full-stack vertical slices (UI + API + validation + auth + DB) |
| Overwrites unrelated code or uncommitted Git edits | Inspects Git status first and prefers minimal architecture-preserving edits |
| Claims "Done!" without running checks or disclosing gaps | Reports explicit states: `PASS`, `FAIL`, `BLOCKED`, `NOT_VERIFIED` |
| Enters endless retry loops on failing tests | Caps unresolved repairs at **3 focused rounds** before escalating |

AlphaSkill **never** promises 100% correctness or replaces human review. It maximizes verified requirement coverage and reports real limitations honestly.

---

## Core Capabilities

| Capability | Delivery Type | Notes |
| :--- | :---: | :--- |
| Multilingual intent extraction (Tamil, Tanglish, English, Hindi, Chinese, Telugu, Malayalam, mixed) | Native | Playbooks + zero-dep `scripts/intent/extract-intent.mjs` |
| Project reconnaissance (`BOOTSTRAP` / `MAINTAIN` / `AUDIT`) | Native | Git state, stack, APIs, DB, tokens via `scripts/project-audit/audit.mjs` |
| Codebase knowledge-graph reuse | Optional external | Reuses `.ua/knowledge-graph.json` or legacy `.understand-anything/` |
| Reverse-engineering adapter (compiled/Electron/APK) | Optional external | [REA](docs/integrations/rea.md) — falls back cleanly when absent |
| Live website / app reference adapter | Optional external | [Craft Anything](docs/integrations/craft-anything.md) — clean-room default |
| Resource & documentation discovery (10-tier local-first) | Native | Avoids web searches when local code/docs answer the task |
| UI/UX & responsive engineering (`320px`–`1440px`) | Native + Optional | Static HTML/CSS/WCAG AA check native; live browser via Playwright |
| Full-stack implementation & cross-project data consistency | Native | `scripts/consistency-audit/check.mjs` + `dependency-audit` |
| Security, PII, OWASP-pattern & prompt-injection scanning | Native + Optional | Redacted native scan; Git-history entropy via Gitleaks |
| Token-efficiency adapters & measured benchmark | Native + Optional | Native bounded compressor + [RTK](docs/integrations/rtk.md) / [Headroom](docs/integrations/headroom.md) |
| Bounded continuous repair loop & task reporting | Native | `task-tracker.mjs` (max 3 rounds) + `report.mjs` |

---

## How AlphaSkill Works

<p align="center">
  <img src="assets/diagrams/lifecycle.svg" alt="AlphaSkill 8-stage task lifecycle diagram" width="100%" />
</p>

1. **Understand** — Parse user requirements in any supported language without dropping secondary obligations.
2. **Investigate** — Inspect repo structure, uncommitted Git changes, stack, DB, APIs, design tokens, and existing graphs.
3. **Plan** — Map impacted files, coupled content (pricing/footer/FAQ/SEO), security impact, and test methods.
4. **Research** — Search locally first (source -> docs -> user files -> installed skills -> local tools -> deps) before web docs.
5. **Implement** — Ship minimal, architecture-preserving full-stack changes rather than unnecessary rewrites.
6. **Verify** — Execute relevant builds, tests, consistency checks, responsive checks, and redacted security scans.
7. **Repair (≤ 3 rounds)** — Fix root causes, retest, and run regressions; escalate to `BLOCKED` if round 3 still fails.
8. **Complete** — Deliver a concise task report in the user's preferred language with exact statuses.

---

## Architecture

<p align="center">
  <img src="assets/diagrams/architecture.svg" alt="AlphaSkill modular system architecture with optional integrations lane" width="100%" />
</p>

Core scripts are **zero-dependency Node.js ES modules (`>= 18`)**. Optional external integrations are never bundled and are detected dynamically at runtime.

---

## Supported Coding Agents

<p align="center">
  <img src="assets/diagrams/agent-integration.svg" alt="AlphaSkill coding agent integration paths" width="100%" />
</p>

| Agent | Project-Local Path | Install / Link Layout | Live CLI Execution |
| :--- | :--- | :---: | :---: |
| **Google Antigravity** | `.agents/skills/alphaskill/` | Verified | Not tested (`agy` unavailable) |
| **OpenAI Codex** | `.agents/skills/alphaskill/` | Verified | Not tested (`codex` unavailable) |
| **Claude Code** | `.claude/skills/alphaskill/` | Verified (`36/36` links) | Not tested (`claude` unavailable) |
| **Generic Agent Skills host** | `.alphaskill/skill/` | Verified | Not tested |

---

## Quick Installation

Project-local installation is the **default**. No administrator rights are needed, and no external integrations are auto-installed. Global installation (`-Global` / `--global`) is opt-in only.

<p align="center">
  <img src="assets/diagrams/installation-flow.svg" alt="Step-by-step AlphaSkill installation flow" width="100%" />
</p>

### Windows (PowerShell 5.1 / 7+)

```powershell
# 1. Clone AlphaSkill (keep outside or alongside your target project)
git clone https://github.com/Mr-SanthoshRavi/AlphaSkill.git
cd AlphaSkill

# 2. Preview installation without making changes
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent all -DryRun

# 3. Install project-locally with marker-delimited bootstrap snippets
.\installers\install.ps1 -TargetProject "C:\path\to\your-project" -Agent all -Bootstrap

# 4. Verify installed copy explicitly anytime
node scripts/installation/verify-install.mjs --target "C:\path\to\your-project" --agent all
```

*(If PowerShell blocks unsigned scripts, invoke with `powershell -ExecutionPolicy Bypass -File .\installers\install.ps1 ...`.)*

### macOS / Linux (`sh`)

```sh
git clone https://github.com/Mr-SanthoshRavi/AlphaSkill.git
cd AlphaSkill

sh ./installers/install.sh --target /path/to/your-project --agent all --dry-run
sh ./installers/install.sh --target /path/to/your-project --agent all --bootstrap
node scripts/installation/verify-install.mjs --target /path/to/your-project --agent all
```

See [Windows](docs/installation/windows.md), [macOS](docs/installation/macos.md), and [Linux](docs/installation/linux.md) guides for update, uninstall, and global flags.

---

## Quick Usage

Invoke `alphaskill` inside your coding agent (or run the standalone CLI helpers directly):

```text
Add monthly and yearly subscriptions.
Update every affected pricing reference (pricing page, footer, FAQ, SEO).
Implement frontend, backend and database logic.
Verify responsiveness and existing functionality.
```

| Use Case | Example Prompt |
| :--- | :--- |
| **New project** | `"Create a new notes app from scratch with Express API, input validation, auth, and responsive UI."` |
| **Existing project** | `"Add role-based admin filtering to our existing user table without breaking uncommitted changes."` |
| **Bug fix** | `"Checkout total ignores discount codes when switching to yearly billing. Find root cause and add a regression test."` |
| **Security audit** | `"Run a read-only security, PII, secret, and prompt-injection audit without modifying source files."` |
| **UI/UX polish** | `"Improve mobile layout at 320px-430px and fix contrast failures while preserving existing CSS design tokens."` |
| **Tanglish** | `"monthly yearly subscription add pannu, footer pricing-um update pannanum, mobile la break aagakoodadhu"` |
| **Tamil** | `"பயனர் உள்நுழைவு பிழையை சரி செய்து பாதுகாப்பு சோதனை நடத்து"` |
| **Hindi** | `"pricing page में वार्षिक प्लान जोड़ें और फुटर अपडेट करें"` |
| **Chinese** | `"添加年度订阅计划，同步更新页脚和常见问题，并检查移动端响应式布局"` |

---

## Optional Integrations

None of these are required for AlphaSkill core. Install only what your workflow actually needs:

- **[Understand Anything](docs/integrations/understand-anything.md)** (MIT) — Codebase knowledge graph & incremental diff impact (`.ua/` or `.understand-anything/`).
- **[REA](docs/integrations/rea.md)** (MIT) — Reverse engineering for compiled apps, Electron/JS bundles, APKs, and native binaries (CLI/MCP).
- **[Craft Anything](docs/integrations/craft-anything.md)** (MIT OR Apache-2.0; brand assets excluded) — Clean-room live website/app/game inspection and comparison.
- **[RTK](docs/integrations/rtk.md)** (Default: Apache-2.0 + BUSL-1.1; `rtk-oss`: Apache-2.0; `rtk-proxy`: BUSL-1.1) — CLI terminal output filtering/compression.
- **[Headroom](docs/integrations/headroom.md)** (Apache-2.0) — Tool-output/JSON/RAG context compression (`HEADROOM_OFFLINE=1` for strict offline mode).
- **Gitleaks** & **Playwright** — Auxiliary optional tools for Git-history secret scanning and live browser viewport checks.

---

## Token Efficiency (Measured Honestly)

- **Native core:** progressive disclosure keeps `SKILL.md` at `96` lines; `scripts/token-benchmark/benchmark.mjs` deduplicates repetitive logs while retaining `100%` of errors, warnings, TS diagnostics, and `file:line` references.
- **RTK vs Headroom:** RTK focuses on terminal command outputs; Headroom targets broader tool/JSON/RAG context (library, loopback proxy `:8787`, wrapper, MCP). Neither tool is installed or required by default.
- **Honest benchmark results** (bytes + heuristic token estimate, *not* a model tokenizer; full table in [release-audit-v1.0.0.md](docs/release-audit-v1.0.0.md)):
  - Single synthetic repetitive test/build log (`scripts/token-benchmark/benchmark.mjs` default): `95%` reduction (`5894` -> `295` bytes) — **not** a general guaranteed rate.
  - Broader 8-corpus benchmark: **`0.0%`** (short API error / unique TS warnings), **`1.9%`** (unique Vite-style build log), **`32.3%–42.7%`** (file search / security JSON / Git diff), **`82.4%–90.9%`** (repetitive JSON / TAP logs) — all with `100%` error and `file:line` retention.

---

## Security & Privacy

- **Zero network requests & zero telemetry** in AlphaSkill core scripts and installers.
- **Strict redaction:** secrets `< 20` chars print `[REDACTED]`; longer secrets print `xxx****[len:N]`; `.env*` presence is flagged without reading file contents.
- **Explicit approval boundaries:** no unattended remote-script piping, no auto-installed external tools, no silent global config edits.
- AlphaSkill helps surface common issues but **does not** guarantee any repository is vulnerability-free. See [SECURITY.md](SECURITY.md) and [Security Model](docs/security/security-model.md).

---

## Documentation Navigation

| Section | Guide |
| :--- | :--- |
| Hub | [Documentation Index](docs/index.md) |
| Getting Started | [Introduction](docs/getting-started/introduction.md) · [Why AlphaSkill](docs/getting-started/why-alphaskill.md) · [First Installation](docs/getting-started/first-installation.md) · [First Task](docs/getting-started/first-task.md) · [FAQ](docs/getting-started/faq.md) |
| Installation | [Windows](docs/installation/windows.md) · [macOS](docs/installation/macos.md) · [Linux](docs/installation/linux.md) · [Claude Code](docs/installation/claude-code.md) · [Antigravity](docs/installation/antigravity.md) · [Codex](docs/installation/codex.md) |
| User Guides | [New Project](docs/user-guides/new-project.md) · [Existing Project](docs/user-guides/existing-project.md) · [Feature Dev](docs/user-guides/feature-development.md) · [Bug Fixing](docs/user-guides/bug-fixing.md) · [UI/UX](docs/user-guides/uiux-improvement.md) · [Security Audit](docs/user-guides/security-audit.md) |
| Architecture | [Overview](docs/architecture/overview.md) · [Project Intelligence](docs/architecture/project-intelligence.md) · [Resource Intelligence](docs/architecture/resource-intelligence.md) · [Implementation Loop](docs/architecture/implementation-loop.md) · [Verification Engine](docs/architecture/verification-engine.md) |
| Integrations | [Understand Anything](docs/integrations/understand-anything.md) · [REA](docs/integrations/rea.md) · [Craft Anything](docs/integrations/craft-anything.md) · [RTK](docs/integrations/rtk.md) · [Headroom](docs/integrations/headroom.md) |
| Security & Ops | [Security Model](docs/security/security-model.md) · [Privacy](docs/security/privacy.md) · [Safe Installation](docs/security/safe-installation.md) · [Troubleshooting](docs/troubleshooting/common-errors.md) |
| Compliance & Audits | [Release Audit](docs/release-audit-v1.0.0.md) · [Public Compliance](docs/release-compliance-public.md) · [Upstream Provenance](docs/upstream-provenance-audit.md) · [Visual Verification](docs/visual-verification-report.md) · [Repo Metadata](docs/repository-metadata.md) |

---

## Verified Test & Evaluation Results

Recorded on `win32` / PowerShell `5.1` / Node `v26.15.0` (2026-12-26):

- `node scripts/verification/validate-skill.mjs` — **`PASS`** (`SKILL.md` `96` lines, `17` references, `8` workflows, `5` integrations, `7/7` JSON)
- `node --test evals/tests/*.test.mjs` — **`15/15 PASS`**
- `node evals/run-evals.mjs` — **`23/23 PASS`** ([latest.md](evals/reports/latest.md))
- Strict self-security scans (`skills/`, `scripts/`, `docs/`, `adapters/`, `installers/`) — **`PASS` (`0` findings)**
- Windows PowerShell `5.1` & Git Bash `sh` installer lifecycle (including space paths) — **`PASS`**
- Headless Chrome CDP (`320`–`1440px` static pricing fixtures) — **`PASS`**
- **Not verified locally:** live `agy`/`claude`/`codex` CLIs, native Linux/macOS, `pwsh` 7, Node `18`/`22` LTS, Gitleaks history scan, Playwright interactive UI, and live optional external tools.

---

## Contributing & Community

Contributions, bug reports, and documentation fixes are welcome — start with [CONTRIBUTING.md](CONTRIBUTING.md), [SUPPORT.md](SUPPORT.md), and our [Code of Conduct](CODE_OF_CONDUCT.md).

## License, Attribution & Support

- **License:** [MIT License](LICENSE) *(applies to original AlphaSkill-owned files only; Copyright (c) 2026 Santhosh Ravi). [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) is adapted under CC BY 4.0.*
- **Third-Party Notices:** [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)
- **Security Policy:** [SECURITY.md](SECURITY.md)
- **Support:** [SUPPORT.md](SUPPORT.md) · [Issue Tracker](https://github.com/Mr-SanthoshRavi/AlphaSkill/issues)
