# Introduction to AlphaSkill

**Purpose:** Explain what AlphaSkill is, how it works with AI coding agents, and what prerequisites apply.

AlphaSkill (`v1.0.0`) is an open-source, Agent Skills-compatible skill package (`SKILL.md` + progressive-disclosure references + workflows + zero-dependency Node.js CLI helpers). It improves how AI coding agents understand requirements, inspect existing projects, plan full-stack changes, protect security and consistency, and verify completed work.

## Prerequisites

- A compatible coding agent (Claude Code, Google Antigravity, OpenAI Codex, or generic Agent Skills host) — or Node.js `>= 18` to run CLI helpers standalone.
- Git (optional, recommended so AlphaSkill can inspect uncommitted changes safely).

## Core Engineering Loop

![AlphaSkill 8-stage task lifecycle diagram](../../assets/diagrams/lifecycle.svg)

## Quick Check

```bash
node --version
node scripts/verification/validate-skill.mjs
```

**Expected output:** Node `v18+` and `AlphaSkill Validation: PASS`.

## Related Documentation

- [Why AlphaSkill?](why-alphaskill.md)
- [First Installation](first-installation.md)
- [Architecture Overview](../architecture/overview.md)
