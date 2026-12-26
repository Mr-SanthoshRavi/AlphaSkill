# Usage Guide

Once installed in a project, compatible coding agents automatically discover `alphaskill` via its `SKILL.md` frontmatter. You can also invoke AlphaSkill's CLI scripts directly.

## Core CLI Utilities

| Task | Command |
| :--- | :--- |
| Validate skill repo | `node scripts/verification/validate-skill.mjs` |
| Extract multilingual requirements | `node scripts/intent/extract-intent.mjs --text "<prompt>" --format yaml` |
| Profile project (`BOOTSTRAP`/`MAINTAIN`/`AUDIT`) | `node scripts/project-audit/audit.mjs --target . --write` |
| Detect optional integrations | `node scripts/integrations/detect.mjs` |
| Security, PII, vuln & injection scan | `node scripts/security-audit/scan.mjs --target .` |
| Cross-project consistency scan | `node scripts/consistency-audit/check.mjs --target .` |
| Static responsive, UI & contrast scan | `node scripts/responsive-audit/check.mjs --target .` |
| Dependency & local-import audit | `node scripts/dependency-audit/check.mjs --target .` |
| Token compression benchmark | `node scripts/token-benchmark/benchmark.mjs [--file path]` |
| Track task & bounded repairs | `node scripts/verification/task-tracker.mjs init --id <id> --title "<title>" --req "<r1>"` |
| Render final task report | `node scripts/verification/report.mjs --task .alphaskill/tasks/<id> --write` |

## Example Multilingual Prompts

- **Tamil:** `"பயனர் மேலாண்மை அம்சத்தை சேர்த்து API மற்றும் தரவுத்தளத்துடன் இணை"`
- **Tanglish:** `"monthly yearly subscription add pannu, footer pricing-um update pannanum, mobile la break aagakoodadhu"`
- **Hindi:** `"लॉगिन बग ठीक करें और सुरक्षा ऑडिट चलाएं"`
- **Chinese:** `"新增年度订阅方案，同步更新页脚、FAQ和SEO元数据，并修复移动端溢出"`
- **Telugu:** `"పేమెంట్ బగ్ సరిచేయి మరియు రెస్పాన్సివ్ లేఅవుట్ చెక్ చేయి"`
- **Malayalam:** `"ലോഗിൻ പ്രശ്നം ശരിയാക്കുക, സുരക്ഷാ പരിശോധന നടത്തുക"`
- **English:** `"Investigate this unfamiliar repo, check for hardcoded secrets and pricing drift, and report without changing files."`
