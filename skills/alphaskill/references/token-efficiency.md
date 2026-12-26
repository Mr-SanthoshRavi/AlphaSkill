# Token Efficiency Engineering

Minimize unnecessary context consumption **without** sacrificing engineering accuracy, safety, or evidence fidelity.

## Core Native Habits (Zero Dependencies)

1. **Progressive disclosure**: load only `SKILL.md` + the active workflow + 1–3 relevant references, never the whole skill library.
2. **Targeted retrieval**: search for symbols/paths first, then read specific line ranges instead of dumping entire large files repeatedly.
3. **Avoid re-reading unchanged files**: reuse `.alphaskill/project/profile.json`, `.ua/knowledge-graph.json`, and concise task summaries with exact `file:line` pointers.
4. **Bound command outputs**: suppress noisy progress bars/lockfile dumps/repeated `PASS` chatter while preserving complete error lines, stack frames, file paths, line numbers, and summary counts.
5. **Batch independent tool calls** to avoid re-sending full conversation history unnecessarily.

## Never Compress / Never Drop

- Original user requirements and constraints
- Acceptance criteria
- Security-critical configs, auth rules, and findings
- Exact error messages, failing test names, and assertion diffs
- Exact file paths and line numbers referenced as evidence
- Source code sections being actively modified

## Optional Tool Selection: RTK vs Headroom

| Dimension | RTK (`rtk-ai/rtk`) | Headroom (`headroomlabs-ai/headroom`) |
| :--- | :--- | :--- |
| Primary strength | Filtering/compressing CLI terminal outputs (`git`, builds, tests, logs) | Broader tool-output, JSON, log, file & RAG compression (library, local proxy `:8787`, wrapper, MCP) |
| Runtime | Native Rust binary | Python (`headroom-ai`), optional TS/Node SDK talking to proxy |
| License | Default: Apache-2.0 + BUSL-1.1; OSS (`RTK_EDITION=oss`): Apache-2.0 | Apache-2.0 |
| Config impact | `rtk init --agent antigravity` (workspace or `-g`) | `headroom wrap <agent>` (session proxy) or `headroom mcp install` |
| Privacy | Local CLI filtering | Local-first; set `HEADROOM_OFFLINE=1` to disable beacon/network |

- Neither tool is required together or by default.
- Do **not** install global agent hooks automatically.
- Benchmark on real project outputs before adopting:
  ```bash
  node scripts/token-benchmark/benchmark.mjs --target .
  ```
- Report **measured** byte/token-estimate reductions and information-retention scores; never invent percentage savings.
