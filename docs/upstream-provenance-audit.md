# Upstream Repository, Third-Party License & Code Provenance Audit

**Audit Date:** 2026-12-26  
**Audited Repository:** AlphaSkill `v1.0.0` (MIT License for AlphaSkill-owned material only)  
**Scope:** All tracked, untracked, generated, binary, SVG, installer, script, and documentation files (excluding `.git/` and gitignored `_site/`).  
**Disclaimer:** This report records factual technical and licensing observations verified from official upstream repositories/docs on 2026-12-26. It is **not** formal legal advice or a guarantee of legal clearance.

---

## 1. Upstream Repository Inventory (Phase 1)

| # | Upstream Repository | Official Files / Sources Checked | Exact License / Edition Terms | Copyright / Maintainer | Version / Commit Reviewed | Status |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | [KnowifyLab/Understand-Anything](https://github.com/KnowifyLab/Understand-Anything) | `LICENSE`, `package.json`, `README.md` | **MIT** | `Copyright (c) 2026 Yuxiang Lin`; `Copyright (c) 2026 Infinite Universe, Inc.` | Release tag / commit SHA unpinned (`NOT_VERIFIED`); `releases/latest` docs reviewed | `PASS` |
| 2 | [morluto/rea](https://github.com/morluto/rea) | `LICENSE`, `THIRD_PARTY_NOTICES.md`, `DISCLAIMER.md`, npm metadata | **MIT** (REA-authored code). Bundled deps (e.g., `jadx-headless-mcp`) retain own licenses. **NO rights granted to commercial engines** (IDA Pro / Hex-Rays, Hopper, JEB). | `Copyright (c) 2026 morluto` | `rea-agents` `7.2.0` (npm); commit SHA `NOT_VERIFIED` | `PASS` |
| 3 | [storytold/craft-anything](https://github.com/storytold/craft-anything) | `LICENSE-MIT`, `LICENSE-APACHE`, `NOTICE`, `ATTRIBUTION.md`, `docs/brand/LICENSE-brand.txt` | Dual **MIT OR Apache-2.0** (code). **Brand assets (`docs/brand/`) are NOT open source** and must be removed in forks/derivatives. | `ArtCraft Team and the Craft Anything contributors` | Release tag / commit SHA unpinned (`NOT_VERIFIED`) | `PASS` |
| 4 | [rtk-ai/rtk](https://github.com/rtk-ai/rtk) | `LICENSE`, BUSL-1.1 grant/change date, edition docs (`rtk`, `rtk-oss`, `rtk-proxy`) | **3 editions:** `rtk` (default): **Apache-2.0 + BUSL-1.1**; `rtk-oss` (`RTK_EDITION=oss`): **Apache-2.0 only**; `rtk-proxy`: **BUSL-1.1** (Change Date **`2030-09-09`** -> Apache-2.0). Free for internal production use; **cannot** be offered as a paid/hosted third-party commercial service (`contact@rtk-ai.app`). | `rtk-ai` maintainers (exact `LICENSE` copyright header line `NOT_VERIFIED`) | `1.4.0`; commit SHA `NOT_VERIFIED` | `PASS` |
| 5 | [headroomlabs-ai/headroom](https://github.com/headroomlabs-ai/headroom) | `LICENSE`, `NOTICE`, `pyproject.toml` | **Apache-2.0**. Upstream `NOTICE` tracks third-party components (Tailwind Labs, Alpine.js, FastAPI, sentence-transformers, etc.). | `Headroom Contributors` | `headroom-ai` `0.46.0` (PyPI); commit SHA `NOT_VERIFIED` | `PASS` |
| 6 | [Contributor Covenant v2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct.html) | Official text & license | **CC BY 4.0** (adapted in `CODE_OF_CONDUCT.md`) | Coraline Ada Ehmke | Version `2.1` | `PASS` |

*(Auxiliary optional tools referenced by name only, not bundled or integrated beyond `which`/`where.exe` probing: **Gitleaks**, **Playwright**.)*

---

## 2. Usage Classification & License Compatibility (Phases 2 & 3)

| AlphaSkill Path(s) | Upstream | Usage Category | Redistributed? | MIT Compatibility | Action / Status |
| :--- | :--- | :--- | :---: | :--- | :---: |
| `skills/alphaskill/integrations/understand-anything/*`, `docs/integrations/understand-anything.md`, `scripts/integrations/detect.mjs`, `scripts/project-audit/audit.mjs`, `fixtures/existing-mern/.ua/knowledge-graph.json` | Understand Anything | **A. Reference-only** + **B. Integration-only** (checks for `.ua/knowledge-graph.json` / `.understand-anything/`) | No | Compatible (no code copied/bundled) | `PASS` |
| `skills/alphaskill/integrations/rea/*`, `docs/integrations/rea.md`, `scripts/integrations/detect.mjs` | REA | **A. Reference-only** + **B. Integration-only** (CLI availability probe) | No | Compatible; commercial-decompiler disclaimer added | `PASS` |
| `skills/alphaskill/integrations/craft-anything/*`, `docs/integrations/craft-anything.md`, `scripts/integrations/detect.mjs` | Craft Anything | **A. Reference-only** + **B. Integration-only** (CLI availability probe) | No | Compatible; ArtCraft restricted brand assets NOT used | `PASS` |
| `skills/alphaskill/integrations/rtk/*`, `docs/integrations/rtk.md`, `scripts/integrations/detect.mjs`, `skills/alphaskill/references/token-efficiency.md` | RTK | **A. Reference-only** + **B. Integration-only** (CLI availability probe) | No | Compatible **because nothing is bundled**; 3-edition BUSL-1.1 commercial restriction & Change Date `2030-09-09` documented | `PASS` |
| `skills/alphaskill/integrations/headroom/*`, `docs/integrations/headroom.md`, `scripts/integrations/detect.mjs`, `skills/alphaskill/references/token-efficiency.md` | Headroom | **A. Reference-only** + **B. Integration-only** (CLI availability probe) | No | Compatible (no code or deps bundled); `HEADROOM_OFFLINE=1` documented | `PASS` |
| `CODE_OF_CONDUCT.md` | Contributor Covenant v2.1 | **C. Adapted material** | Yes (adapted text) | Separate **CC BY 4.0** (NOT relicensed under MIT); full attribution added | `PASS` |
| `LICENSE` | AlphaSkill original work | Original work | Yes | MIT (`Copyright (c) 2026 AlphaSkill Contributors`) | `NEEDS_USER_REVIEW` *(owner must confirm copyright holder name before public push)* |

---

## 3. Source Code, Asset & Binary Provenance (Phase 4)

- **Git history:** `0` commits locally (`main` unborn); no imported upstream history.
- **External dependencies:** `package.json` declares **zero** runtime or dev dependencies (`0` transitive packages, `0` lockfiles needed).
- **Binary & font scan across entire repo (excluding `.git/` and gitignored `_site/`):**
  - Found **exactly 1 binary file:** `assets/banners/github-social-preview.png` (`346,227` bytes, `1280 × 640` px), rendered locally via headless Chrome from AlphaSkill's own original `assets/banners/github-social-preview.html` using OS system fonts (no font files redistributed).
  - **Zero** `.exe`, `.dll`, `.so`, `.dylib`, `.wasm`, `.zip`, `.tgz`, `.woff`, `.woff2`, `.ttf`, `.otf`, third-party screenshots, or upstream logos.
- **SVG artwork (`assets/brand/*.svg`, `assets/banners/hero.svg`, `assets/diagrams/*.svg`):** Original geometric vector artwork authored specifically for AlphaSkill. No ArtCraft, Anthropic, Google, OpenAI, or GitHub logos copied.
- **Scripts & installers (`scripts/**/*.mjs`, `installers/*.{ps1,sh}`):** Zero copied upstream source blocks identified; zero network downloads, zero unattended remote-script piping to shells, zero bundled upstream installers.
- **Code-similarity tooling note:** Automated cross-GitHub AST/code-similarity scanning was **not** executed (`NOT_VERIFIED`); provenance review relied on full-repo inspection, git state, reference grep, binary/font inventory, and file-by-file authorship knowledge.

---

## 4. Issues Found & Repaired (Phase 8)

1. **`CODE_OF_CONDUCT.md` missing full CC BY 4.0 attribution:** Added original author (**Coraline Ada Ehmke**), exact v2.1 URL, CC BY 4.0 license link, and explicit statement that it remains under CC BY 4.0 (not MIT). Added section 2 in `THIRD_PARTY_NOTICES.md`.
2. **RTK `rtk-proxy` (BUSL-1.1) edition, commercial restriction & Change Date omitted:** Updated `THIRD_PARTY_NOTICES.md`, `skills/alphaskill/integrations/rtk/README.md`, `docs/integrations/rtk.md`, `skills/alphaskill/templates/integration-registry.json`, and `scripts/integrations/detect.mjs` to document all 3 editions (`rtk`, `rtk-oss`, `rtk-proxy`), internal-use vs hosted-commercial restriction, Change Date `2030-09-09`, and commercial contact `contact@rtk-ai.app`.
3. **REA commercial-decompiler disclaimer missing from adapter docs:** Added explicit disclaimer across `THIRD_PARTY_NOTICES.md`, `skills/alphaskill/integrations/rea/README.md`, `docs/integrations/rea.md`, and `integration-registry.json` stating REA's MIT license grants no rights/keys to IDA Pro / Hex-Rays, Hopper, or JEB.
4. **Upstream copyright holders & notice files refined:** Recorded exact verified copyright holders for Understand Anything, REA, Craft Anything, and Headroom, and marked unpinned upstream commit SHAs / RTK's exact `LICENSE` header line honestly as `NOT_VERIFIED`.

---

## 5. Redistribution & Installation Safety (Phase 7)

- AlphaSkill installers **never** install external repositories, download third-party binaries, run remote scripts, bundle optional tools, download pretrained models, or copy external reference assets.
- All optional upstream integrations are documented with official sources, license/edition notices, commercial restrictions, and user-approval requirements.

---

## 6. Remaining Uncertainties & Final Gate

| Item | Status | Notes |
| :--- | :---: | :--- |
| Upstream repositories referenced cleanly (no bundled/copied code or restricted branding) | `PASS` | Verified across all files + binary/font scan |
| `CODE_OF_CONDUCT.md` CC BY 4.0 attribution | `PASS` | Repaired & separated from MIT |
| RTK 3-edition / BUSL-1.1 & REA commercial disclaimers | `PASS` | Repaired across notices, adapters, registry, detector |
| Exact upstream commit SHAs & RTK exact `LICENSE` copyright holder header | `NOT_VERIFIED` | Checked official docs/metadata on 2026-12-26; no upstream clones retained |
| Automated cross-web similarity scan | `NOT_VERIFIED` | Not installed/available locally |
| AlphaSkill root `LICENSE` copyright holder (`AlphaSkill Contributors`) | `NEEDS_USER_REVIEW` | Confirm or update with owner's preferred legal name prior to public push |
| Formal legal clearance | `NOT_VERIFIED` | Engineering provenance audit only, not legal counsel |

**Overall Provenance Gate:** **`NEEDS_USER_REVIEW`** *(zero `FAIL` or `BLOCKED` unauthorized/incompatible third-party material found; confirm `LICENSE` copyright line before pushing publicly).*
