# Third-Party Notices & Attributions

AlphaSkill's original source code, skill playbooks, templates, scripts, installers, SVG artwork, and rendered social-preview banner are licensed under the [MIT License](LICENSE). **That MIT license applies ONLY to AlphaSkill-owned material** — it does **not** relicense third-party code, adapted CC-licensed documents, upstream tools, proprietary decompilers, or external brand assets.

*(Copyright holder in `LICENSE`: `Copyright (c) 2026 Santhosh Ravi`.)*

## No Affiliation or Endorsement

AlphaSkill is an independent open-source project. It is **not** affiliated with, sponsored by, or endorsed by **GitHub**, **Anthropic**, **Google**, **OpenAI**, or any maintainer or vendor of the upstream tools referenced below. Product names and trademarks belong to their respective owners and are used strictly for identification and integration documentation.

---

## 1. Reference-Only & Optional Runtime Integrations (NOT Bundled)

AlphaSkill **does not** vendor, copy, redistribute, download automatically, or bundle source code, binaries, fonts, logos, or copyrighted assets from any of these upstream projects. Users install optional tools directly from their official sources only after reviewing their licenses and granting authorization.

| Project | Official Repository | License (Audited 2026-12-26) | Copyright / Maintainer | Version / Commit Reviewed | AlphaSkill Usage | Bundled? | Notices & Restrictions |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **Understand Anything** | https://github.com/KnowifyLab/Understand-Anything | MIT | `Copyright (c) 2026 Yuxiang Lin`; `Copyright (c) 2026 Infinite Universe, Inc.` | Release tag / commit SHA unpinned (`NOT_VERIFIED`); `releases/latest` docs checked | Reference-only + optional runtime artifact detection (`.ua/knowledge-graph.json`, `.understand-anything/`) | No | Preserve MIT copyright & permission notices if source code is ever copied or redistributed. |
| **REA (Reverse Engineer Anything)** | https://github.com/morluto/rea | MIT (REA-authored code); separate `THIRD_PARTY_NOTICES.md` & `DISCLAIMER.md` | `Copyright (c) 2026 morluto` | `rea-agents` `7.2.0` (npm); commit SHA `NOT_VERIFIED` | Reference-only + optional CLI detection (`rea`, `rea-agents`) | No | **MIT grants NO license, key, or entitlement to commercial tools** (IDA Pro / Hex-Rays, Hopper, JEB). Trials/demos stay bound by vendor terms; cracked copies or bypassing license restrictions are prohibited. Bundled upstream deps (e.g., `jadx-headless-mcp`) retain their own licenses. |
| **Craft Anything** | https://github.com/storytold/craft-anything | Dual **MIT** (`LICENSE-MIT`) OR **Apache-2.0** (`LICENSE-APACHE`) | `ArtCraft Team and the Craft Anything contributors` | Release tag / commit SHA unpinned (`NOT_VERIFIED`) | Reference-only + optional CLI detection (`craft-anything-cli`, `craft-anything`) | No | `NOTICE` and `ATTRIBUTION.md` cover bundled OSS fonts/icons. **Brand restriction:** ArtCraft name, wordmarks, and logos under `docs/brand/` (`docs/brand/LICENSE-brand.txt`) are **NOT open source** and must not be reused as AlphaSkill branding or left in forks/derivatives. |
| **RTK (Rust Token Killer)** | https://github.com/rtk-ai/rtk | **3 distinct editions:**<br>• `rtk` (default): **Apache-2.0 + BUSL-1.1**<br>• `rtk-oss` (`RTK_EDITION=oss`): **Apache-2.0 only**<br>• `rtk-proxy`: **BUSL-1.1** (Change Date `2030-09-09` -> Apache-2.0) | `rtk-ai` / RTK maintainers (exact `LICENSE` header `NOT_VERIFIED`) | `1.4.0`; commit SHA `NOT_VERIFIED` | Reference-only + optional CLI detection (`rtk`) | No | **BUSL-1.1 restriction:** free for internal production use, but **may not** be offered to third parties as a paid/hosted commercial product or service without a commercial license (`contact@rtk-ai.app`). Never bundle restricted RTK binaries. |
| **Headroom** | https://github.com/headroomlabs-ai/headroom | **Apache-2.0** | `Headroom Contributors` (`pyproject.toml`) | `headroom-ai` `0.46.0` (PyPI); commit SHA `NOT_VERIFIED` | Reference-only + optional CLI detection (`headroom`) | No | Upstream `NOTICE` lists third-party components (e.g., Tailwind Labs, Alpine.js, FastAPI, sentence-transformers). Set `HEADROOM_OFFLINE=1` to disable upstream update checks and anonymous usage beacon. |

## 2. Adapted Third-Party Material

| AlphaSkill File | Source | License | Author / Attribution | Notes |
| :--- | :--- | :--- | :--- | :--- |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | [Contributor Covenant v2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct.html) | **CC BY 4.0** ([license text](https://creativecommons.org/licenses/by/4.0/)) | Coraline Ada Ehmke | Adapted with AlphaSkill reporting instructions. Remains under **CC BY 4.0**, **not** AlphaSkill's MIT license. |

## 3. Redistributed Third-Party Material

- **Source code:** None identified.
- **Binaries / installers:** None.
- **Fonts, icons, logos, screenshots:** None (`assets/banners/github-social-preview.png` is rendered locally from original HTML/SVG using system fonts; no font files are redistributed).

## 4. Externally Installed Runtime & Auxiliary Tools

- **Core requirement:** Node.js `>= 18` (zero npm or pip dependencies declared in `package.json`; zero transitive third-party packages bundled).
- **Auxiliary optional tools referenced by name only:** `Gitleaks` and `Playwright` (not bundled, not auto-installed).

## 5. Verification Reminder

Upstream licenses, edition splits, dependencies, and trademark policies can change after **2026-12-26**. Always review the current official upstream `LICENSE`, `NOTICE`, `ATTRIBUTION.md`, and brand-policy files before installing or distributing any third-party component. This document is an engineering provenance summary, not formal legal advice.
