# GitHub Repository Metadata Proposal

These settings are **proposals** for the repository owner to apply manually after creating the public GitHub repository. None of them have been applied remotely.

## Suggested Repository Metadata

- **Name:** `AlphaSkill`
- **Default Branch:** `main`
- **Visibility:** `PUBLIC`
- **Description (122 chars):**
  > `A modular AI coding agent skill for codebase understanding, full-stack implementation, security, UI/UX and evidence-based verification.`

## Suggested Repository Topics (15 of 20 max, lowercase hyphenated)

1. `ai-agents`
2. `agent-skills`
3. `coding-agents`
4. `ai-coding`
5. `claude-code`
6. `antigravity`
7. `codex`
8. `developer-tools`
9. `codebase-analysis`
10. `software-engineering`
11. `developer-experience`
12. `code-quality`
13. `security-scanning`
14. `token-efficiency`
15. `automated-testing`

## Manual Social Preview Setup

The generated banner lives at [`assets/banners/github-social-preview.png`](../assets/banners/github-social-preview.png) (`1280 × 640` px, PNG, `< 1 MB`). Placing the file in the repository does **not** activate it automatically.

1. Open your GitHub repository -> **Settings** -> **General**.
2. Scroll to **Social preview** -> click **Edit** -> **Upload an image...**
3. Select `assets/banners/github-social-preview.png` and save.

## Post-Publication Security Checklist

1. **Secret scanning & Push protection:** *Settings -> Code security -> Secret scanning* -> confirm **On** (keep personal account Push Protection enabled too).
2. **GitHub Security features:** Enable **Private vulnerability reporting**, **Dependabot alerts**, and **Dependabot security updates** (`.github/dependabot.yml` already tracks `github-actions`).
3. **Branch protection / Ruleset on `main`:** Require the `CI` workflow checks before merging pull requests.
4. **License check:** Confirm GitHub's sidebar detects **MIT license** from `LICENSE` alongside `THIRD_PARTY_NOTICES.md`.
5. **Update `.github/ISSUE_TEMPLATE/config.yml`:** Replace the placeholder `https://github.com/` troubleshooting URL with your published repository's `docs/index.md` URL.
