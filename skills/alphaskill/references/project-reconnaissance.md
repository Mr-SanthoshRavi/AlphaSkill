# Project Reconnaissance

Never modify a codebase before inspecting its real structure, conventions, and current Git state.

## Discovery Order (Local First)

1. **Workspace & Git safety**: directory layout, `git status`, active branch, uncommitted changes (never overwrite or revert unrelated edits).
2. **Existing intelligence caches**:
   - Understand Anything knowledge graph: `.ua/knowledge-graph.json` (current) or `.understand-anything/knowledge-graph.json` (legacy).
   - AlphaSkill project profile: `.alphaskill/project/profile.json` and `profile.md` (check freshness against modified files/timestamps before trusting).
3. **Manifests & toolchain**: `package.json`, lockfiles, `pyproject.toml`, `requirements.txt`, `Cargo.toml`, `go.mod`, `Dockerfile`, CI workflows, `.env.example` (never read/persist real secret values from `.env`).
4. **Architecture layers**:
   - Frontend: framework, router, state, styling, design tokens, component primitives.
   - Backend: server entry, routes/controllers, middleware, validation, error handling, background jobs.
   - Database: ORM/driver, schema/models, migrations, seed scripts, indexes.
   - Auth & permissions: session/JWT/OAuth setup, RBAC/ownership checks, protected routes.
   - Tests & quality: unit, integration, e2e (Playwright/Cypress), lint, typecheck scripts.
5. **Project rules & local skills**: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agents/skills/`, `.claude/skills/`, user-supplied docs/assets, installed local tools.

## Resource Discovery Priority

Search strictly in this order to avoid wasted tokens and hallucinated libraries:

1. Existing project source code
2. Project documentation
3. User-provided folders and files
4. Existing installed skills
5. Available local tools
6. Installed libraries and dependencies
7. User-supplied live website or app reference
8. Official online documentation
9. Maintained open-source GitHub repositories
10. Models/datasets/pretrained assets (only when explicitly required)

Do **not** search the web when local resources already answer the question.

## Incremental Refresh

- If `.ua/knowledge-graph.json` or `.alphaskill/project/profile.json` exists, compare git status / modified file mtimes instead of rebuilding everything blindly.
- Never persist secrets, tokens, emails, phone numbers, or personal data inside `.alphaskill/project/`.

## Native Reconnaissance Script

```bash
node scripts/project-audit/audit.mjs --target . --write
```
