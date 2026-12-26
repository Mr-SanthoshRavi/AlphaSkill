# Workflow: Codebase Understanding (`AUDIT`)

Use when onboarding to an unfamiliar or large repository without making code edits.

## Steps

1. **Check Existing Knowledge Graph**:
   - Inspect `.ua/knowledge-graph.json` (current Understand Anything format) or `.understand-anything/knowledge-graph.json` (legacy).
   - Inspect `.alphaskill/project/profile.json` and check freshness against recent changes.
2. **Choose Analysis Engine**:
   - **Understand Anything installed + graph exists**: reuse and query incrementally (`/understand`, `/understand-diff`, `/understand-chat` in supported hosts) rather than rebuilding blindly.
   - **Understand Anything not installed / no graph**: run AlphaSkill native reconnaissance (`node scripts/project-audit/audit.mjs --target . --write`).
3. **Map Architecture**:
   - Directory layout & entrypoints.
   - Request/data flow across frontend -> API -> business logic -> DB.
   - Auth/permission boundaries, shared configs, external integrations.
   - Build, test, and deployment scripts.
   - Known technical debt, uncommitted changes, and pre-existing risks.
4. **Token Efficiency**: Read targeted entrypoints and key modules rather than dumping every file in the repository.
5. **Deliver**: Produce a concise architecture briefing with exact `file:line` pointers, a Mermaid dependency flow when helpful, and explicit unknowns/areas not inspected.
