# AlphaSkill v1.0.0 — Independent Release Hardening & Audit Report

**Audit Date:** 2026-12-26  
**Host Tested:** Windows 11 (`win32`), Windows PowerShell `5.1.26100.10248`, Node.js `v26.15.0`, Git Bash `sh.exe` (`git 2.56.1`), Google Chrome Headless (local CDP)  
**Overall Release Status:** **`PARTIAL`** *(All locally executable checks, hardened installers, security scans, and unit/eval suites pass; live third-party agent CLIs, native Linux/macOS, PowerShell 7, Node 18/20/22 LTS, Gitleaks, Playwright, and optional external integrations remain `NOT_VERIFIED`.)*

---

## 1. Phase 1 — Independent Repository & Claims Audit

- **File count verified:** `115` files prior to this report (excluding `.git/`): `skills: 45`, `scripts: 14`, `fixtures: 14`, `evals: 12`, `adapters: 8`, `docs: 8`, `installers: 6`, plus 8 root files.
- **Line-count discrepancy found & fixed:** Prior report stated `SKILL.md` had `97` lines (counting trailing newline); actual content is **`96` lines**. `validate-skill.mjs` updated.
- **Defects discovered and repaired in this audit (Phase 9):**
  1. **CRITICAL — `isMainModule()` broken on paths with spaces/Unicode** (`scripts/lib/fs-utils.mjs`): used `new URL(metaUrl).pathname` (URL-encoded `%20`), causing CLI scripts installed under space-containing directories to exit `0` with `0` stdout bytes. Fixed with `fileURLToPath(metaUrl)` + regression test.
  2. **CRITICAL — Uninstall deleted directories missing `SKILL.md`** (`installers/uninstall.ps1`, `installers/uninstall.sh`): checked `SKILL.md` content only if the file existed. Fixed to require `SKILL.md` exists AND matches `name: alphaskill` + regression tests.
  3. **HIGH — Security scanner blind spots & filename bypass** (`scripts/security-audit/scan.mjs`): added `github_pat_`, Slack `xox[baprs]-`, JWT, `exec("..." + input)`, SQL interpolation, `.env.*` presence-only detection (never reading contents), `skippedBinary` and `truncatedFindings` tracking, removed hardcoded fixture-name (`broken`) coupling, and tightened self-exclusions to exact normalized paths (blocking `evil-security-privacy.md` bypasses).
  4. **HIGH — Secret redaction leaked 75% of short passwords** (`scripts/lib/fs-utils.mjs`): `redactValue('Pass1234')` previously printed `Pass****34`. Fixed so secrets `< 20` chars output `[REDACTED]`, longer secrets output `xxx****[len:N]`, emails mask local part + first domain label, and phones mask to `***-***-XXXX`.
  5. **HIGH — `uninstall.sh` did not strip bootstrap markers & `install.sh` skipped marker updates**: added `awk`-based marker replacement/removal in `install.sh`/`uninstall.sh`, `MatchEvaluator` in `install.ps1` (safe against literal `$`), backup rollback on copy errors in both installers, explicit `if/then/fi` under `set -eu` in `uninstall.sh`, and stopped creating `$HOME/.alphaskill/` on `-Global` installs.
  6. **MEDIUM — Token compressor dropped omission marker on truncation** (`scripts/token-benchmark/benchmark.mjs`): fixed off-by-one slice when `truncated > 0` and added `error TS\d+` preservation.
  7. **LOW — Validator scope** (`scripts/verification/validate-skill.mjs`): expanded to verify `update.sh`, `uninstall.sh`, and relative Markdown links across `docs/`, `adapters/`, and `README.md` (`49/49` links verified).
  8. **Honest doc note — `yaml-lite.mjs`**: parses scalars, block scalars (`>-`/`|`), flat/nested maps, and string arrays (sufficient for `SKILL.md` frontmatter), **not** arbitrary YAML arrays of objects.

## 2. Phase 2 — Agent Compatibility Results

| Agent | Install Path | Layout / Links / Lifecycle | Live Agent CLI Invocation |
| :--- | :--- | :---: | :---: |
| Google Antigravity | `.agents/skills/alphaskill/` | `PASS` (install, update, backup, uninstall, space path, marker preserve) | `NOT_VERIFIED` (`agy` CLI not installed) |
| OpenAI Codex | `.agents/skills/alphaskill/` | `PASS` (shared `.agents/skills/` path) | `NOT_VERIFIED` (`codex` CLI not installed) |
| Claude Code | `.claude/skills/alphaskill/` | `PASS` (36/36 installed `SKILL.md` links valid, `CLAUDE.md` markers preserved/cleaned) | `NOT_VERIFIED` (`claude` CLI not installed) |
| Generic Agent | `.alphaskill/skill/` | `PASS` (`verify-install.mjs` passed) | `NOT_VERIFIED` |

## 3. Phase 3 — Real Task Execution Benchmark (Disposable Projects)

1. Full-stack notes feature (API/authz/validation/HTML): `secStatus=PASS`, `respStatic=PASS`, task stayed **`PARTIAL`** (did **not** falsely claim `VERIFIED` without Playwright runtime check).
2. Multi-page pricing sync (`$19/mo` -> `$25/mo`, `$190/yr` -> `$250/yr`): before **`FAIL`** (`CONSIST-PRICE-MONTHLY`, `CONSIST-PLAN-FOOTER`) -> after **`PASS`** (`0` issues).
3. Backend bug (`req.body.price` tampering): before **`FAIL`** (`VULN-CLIENT-AUTHZ`) -> after **`PASS`**.
4. DB-backed user management (`node:sqlite` in-memory, parameterized SQL): `2` rows persisted cleanly (`admin`, `member`).
5. Responsive UI repair preserving `:root` tokens: before **`FAIL`** (`5` findings) -> after **`PASS`** (`0` static findings; runtime disclosed as `NOT_VERIFIED` by script).
6. Deliberate secret introduction (`github_pat_`, `xoxb-`, password): **`FAIL`** detected with all 3 redacted (`git****[len:70]`, `xox****[len:52]`, `[REDACTED]`).
7. Broken API local import: before **`FAIL`** -> after **`PASS`**.
8. Read-only `AUDIT` mode: **0** source files modified (stat snapshot identical).

## 4. Phase 4 — Continuous Repair Loop Results

- Recovery on round 2: `PASS` (`repairRounds=2`, `escalated=false`).
- Regression check fails after requirement marked `PASS`: overall status stayed **`FAIL`** (never `VERIFIED`).
- Exhausted cap at round 3: escalated and transitioned to **`BLOCKED`**.
- Attempted round 4: remained **`BLOCKED`**, `repairRounds` stayed capped at **`3`**.

## 5. Phase 5 — Multi-Corpus Token Efficiency Benchmark

Measured byte counts and heuristic token estimates (~4 ASCII chars/token; **actual model tokenizer NOT_VERIFIED** without external tokenizer dependency). RTK and Headroom are **NOT_INSTALLED** (`NOT_VERIFIED`).

| Corpus | Raw Bytes | Compressed Bytes | Byte Savings | Error Ret. | File:Line Ret. | Warnings / TS Errors |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `build-log-vite-style` | 3850 | 3776 | **1.9%** | 100% | 100% | 1/1 warnings |
| `test-output-tap` | 2085 | 190 | **90.9%** | 100% | 100% | n/a |
| `typescript-errors` | 3287 | 3287 | **0.0%** | 100% | 100% | 40/40 warn, 2/2 TS err |
| `git-diff-multi-file` | 8190 | 4694 | **42.7%** | 100% | 100% | deduped (`suppressed 297`) |
| `large-json-response` | 11808 | 2080 | **82.4%** | 100% | 100% | omission marker kept |
| `api-error-response` | 129 | 129 | **0.0%** | 100% | 100% | n/a |
| `security-scan-report` | 4318 | 2823 | **34.6%** | 100% | 100% | n/a |
| `file-search-results` | 5729 | 3880 | **32.3%** | 100% | 100% | omission marker kept |

**Takeaway:** Real-world native compression varies from **0%** (short errors / unique diagnostics) and **1.9%** (unique module Vite log) to **32–43%** (diffs, search lists, JSON reports) and **82–91%** (repetitive JSON / TAP test logs). Never quote the synthetic `95%` figure as a general expectation.

## 6. Phase 6 — Browser & Responsive Verification

Executed locally with **Google Chrome Headless via CDP** (zero external packages) across all 6 required viewports (`320`, `375`, `430`, `768`, `1024`, `1440`):

- **`fixtures/existing-mern/public/pricing.html`**: **0px overflow** across all 6 viewports, `hasViewportMeta: true`, computed `bg=rgb(15, 23, 42)` / `fg=rgb(248, 250, 252)`, `h1Visible: true` -> **`PASS`**.
- **`fixtures/intentionally-broken/public/pricing.html`**: Missing viewport meta forced zoomed-out `innerWidth: 1208` at `320/375/430px`; horizontal overflow **`440px` at `768px`** and **`184px` at `1024px`** (confirmed real defect detection).
- **Playwright CLI** and interactive JS states (button clicks, nav drawers, empty/loading states on live apps): **`NOT_VERIFIED`**.

## 7. Phase 7 — Independent Security Verification

- Self-scans after hardening: `skills/` (`45` files), `scripts/` (`14` files), `installers/` (`6` files) -> **ALL `PASS` (`0` CRITICAL/HIGH/MEDIUM/LOW)**.
- Adversarial edge tests (`shortPasswordRedactSample="[REDACTED]"`, `envProductionValueLeaked=false`, `bypassFilenameDetected=true`, `execConcatDetected=true`, `sqlInterpDetected=true`): **`PASS`**.
- Gitleaks Git-history entropy scan: **`NOT_VERIFIED`** (`gitleaks` not installed).

## 8. Phase 8 — Cross-Platform Validation Matrix

| Environment | Status | Notes |
| :--- | :---: | :--- |
| Windows PowerShell `5.1` + Node `v26.15.0` | **`PASS`** | Full install/update/backup/marker/no-manifest/space-path/uninstall suite passed (`15/15` unit tests, `23/23` evals) |
| POSIX `sh` via Git Bash (`as-sh-hardened test`) | **`PASS`** | `sh -n`, `--dry-run`, `--bootstrap`, `update.sh`, marker stripping, no-`SKILL.md` refusal, and space path all exited `0` |
| PowerShell `7` (`pwsh`) | **`NOT_VERIFIED`** | Not installed on host |
| Node `18` / `20` / `22` LTS | **`NOT_VERIFIED`** | Only Node `v26.15.0` installed on host |
| Native Linux / macOS | **`NOT_VERIFIED`** | Windows host only (recommended: add GitHub Actions matrix for ubuntu/macos/windows + Node 18/22 + pwsh) |

## 9. Remaining Limitations & Release Recommendation

- **Verified Ready:** Core skill package, zero-dependency CLI scripts, hardened Windows & POSIX installers, security redaction, bounded repair loop, and eval suites.
- **Unverified Locally:** Live `agy`/`claude`/`codex` CLI invocations, native Linux/macOS, PowerShell 7, Node 18/20/22 LTS, actual LLM tokenizer counts, Gitleaks history scanning, Playwright interactive testing, and optional external tools (`Understand Anything`, `REA`, `Craft Anything`, `RTK`, `Headroom`).
- **Release Recommendation:** **`PARTIAL` — Suitable for beta / internal adoption with zero-dependency local use; complete a CI matrix (Linux/macOS/Windows, Node 18/22, `pwsh`) and live agent CLI smoke checks before tagging a GA production release.**
