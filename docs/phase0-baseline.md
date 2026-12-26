# Phase 0 — Reconnaissance Baseline Report

**Date:** 2026-12-26  
**Workspace:** `<workspace-root>`  
**AlphaSkill Target Version:** `1.0.0`

## 1. Workspace State

- Directory was empty prior to AlphaSkill initialization.
- Not yet a Git repository (`git status` exited with `fatal: not a git repository`). A fresh Git repository is initialized during Phase 1 with a protective `.gitignore`.
- No pre-existing user files were modified or overwritten.

## 2. Local Toolchain Verification

| Tool | Status | Version / Path |
| :--- | :--- | :--- |
| Windows PowerShell | Available | `5.1.26100.10248` (`powershell.exe`) |
| `pwsh` (PowerShell 7+) | Not installed | — |
| Git | Available | `2.56.1.windows.2` |
| Node.js | Available | `v26.15.0` |
| npm | Available via `npm.cmd` | `11.21.3` (`npm.ps1` blocked by ExecutionPolicy) |
| Python | Available | `3.15.3` (`C:\Python315\python.exe`, stdlib only; `pip 26.3`) |
| `winget` | Available | `%LOCALAPPDATA%\Microsoft\WindowsApps\winget.exe` |
| `rtk` | Not installed | Optional integration |
| `headroom` | Not installed | Optional integration |
| `rea` | Not installed | Optional integration (`npx rea-agents`) |
| `craft-anything-cli` | Not installed | Optional integration |
| `gitleaks` | Not installed | Optional security CLI |
| `playwright` | Not installed | Optional browser verification CLI |
| `agy`, `claude`, `codex` CLIs | Not installed | Target agent formats still fully supported |
| `cargo`, `go` | Not installed | Not required for core AlphaSkill |

## 3. Reference Repository Verification (Web Checked 2026-12-26)

| Integration | Repository | License | Version Checked | Native Support / Notes |
| :--- | :--- | :--- | :--- | :--- |
| Understand Anything | `https://github.com/KnowifyLab/Understand-Anything.git` | MIT | Release tag unpinned (viewer distributed via `releases/latest`) | Claude Code plugin, Antigravity native `agy plugin install`, `.ua/knowledge-graph.json` and legacy `.understand-anything/`. Avoid blind `iwr \| iex`; inspect script or use native plugin install. |
| REA (Reverse Engineer Anything) | `https://github.com/morluto/rea.git` | MIT | `rea-agents` `7.2.0` (npm) | Node.js `v22.19+/v24.11+/v26+`, CLI + MCP server, `npx rea-agents@latest setup` / `doctor`, optional Ghidra/Hopper/IDA/Kuna for native binaries. |
| Craft Anything | `https://github.com/storytold/craft-anything.git` | Dual MIT OR Apache-2.0 (brand assets excluded) | Release tag unpinned | Pure Rust engine; 300+ tools exposed as CLI subcommands and MCP (`craft-anything-cli setup`, `commands`, `mcp`, `rebuild`). Clean-room mode default; deep mode optional. |
| RTK (Rust Token Killer) | `https://github.com/rtk-ai/rtk.git` | Default: Apache-2.0 + BUSL-1.1; OSS edition (`RTK_EDITION=oss`): Apache-2.0 | `1.4.0` | Windows `winget install rtk-ai.rtk`; Antigravity `rtk init --agent antigravity` (workspace) or `-g` (global). Do not bundle binaries without license review. |
| Headroom | `https://github.com/headroomlabs-ai/headroom.git` | Apache-2.0 | `headroom-ai` `0.46.0` (PyPI) | Python lib, TS/Node SDK (calls proxy), local loopback HTTP proxy (`:8787`), MCP server (`headroom mcp install`), `headroom wrap <agent>`. `HEADROOM_OFFLINE=1` disables network/beacon. |

## 4. Platform Agent Skills Format Verification

- **Open Agent Skills Standard (`SKILL.md`)**: YAML frontmatter with required `name` (lowercase alphanumeric + hyphens, max 64 chars) and `description` (non-empty, max 1024 chars), optional `license`, `compatibility`, `metadata`, `allowed-tools`.
- **Claude Code**: Project-local `.claude/skills/<name>/SKILL.md` (user-global `~/.claude/skills/`).
- **Google Antigravity**: Project-local `.agents/skills/<name>/SKILL.md` (also `.agent/`, `_agents/`, `_agent/`; global `~/.gemini/config/`). Also discovers `AGENTS.md` / `GEMINI.md` and `.agents/rules/*.md`.
- **OpenAI Codex**: Project-local `.agents/skills/<name>/SKILL.md` (walking up from `$CWD` to `$REPO_ROOT`, global `$HOME/.agents/skills/`). Persistent repo rules live in `AGENTS.md`.

## 5. Architecture & Dependency Decisions

1. **Zero external runtime dependencies for AlphaSkill core.** All CLI utilities, scanners, benchmarks, validation, and evaluation runners use pure **Node.js ES Modules (`.mjs`)** built on Node standard library APIs (Node 18+ compatible; tested on Node `v26.15.0`).
   - Rationale: Avoids `npm install` supply-chain surface, works across Windows/macOS/Linux without PowerShell `npm.ps1` execution-policy failures, offers native Unicode script property regexes (`\p{Script=Tamil}`, `\p{Script=Han}`, `\p{Script=Devanagari}`, `\p{Script=Telugu}`, `\p{Script=Malayalam}`) for multilingual intent extraction, and ships a built-in test runner (`node --test`).
2. **Native shell installers** for Windows (`install.ps1`, `update.ps1`, `uninstall.ps1`, compatible with PowerShell 5.1 & 7+) and POSIX (`install.sh`, `update.sh`, `uninstall.sh`).
3. **All external tools are strictly optional adapters.** Core AlphaSkill operates cleanly with zero external installs, detecting external tools dynamically and honestly reporting `NOT_INSTALLED` / `UNVERIFIED` when absent.
4. **No fabricated benchmark savings or unrun tool outputs.** The token benchmark measures real compression on real fixture outputs using AlphaSkill's native bounded/filtered compressor and delegates to RTK/Headroom only when actually present on the host.
5. **Security-first defaults.** Project-local installation is default; no automatic global agent hook mutations; no secret values printed in scan reports; untrusted external references treated as data only.
