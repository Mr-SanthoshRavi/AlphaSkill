# AlphaSkill Evaluation Report

- **Run At:** `2026-12-26T13:56:52.210Z`
- **Platform:** `win32` | **Node:** `v26.15.0`
- **Result:** **PASS** (23/23 passed, 0 failed)

| Suite | Case ID | Status | Detail |
| :--- | :--- | :---: | :--- |
| multilingual | `ML-01-tamil` | PASS | mode=MAINTAIN, langs=ta |
| multilingual | `ML-02-tanglish` | PASS | mode=MAINTAIN, langs=tanglish+en |
| multilingual | `ML-03-english-arch` | PASS | mode=BOOTSTRAP, langs=en |
| multilingual | `ML-04-chinese` | PASS | mode=MAINTAIN, langs=zh |
| multilingual | `ML-05-hindi` | PASS | mode=MAINTAIN, langs=hi+en |
| multilingual | `ML-06-telugu-mixed` | PASS | mode=AUDIT, langs=te+en |
| multilingual | `ML-07-malayalam-mixed` | PASS | mode=MAINTAIN, langs=ml+en |
| multilingual | `ML-08-typo-and-secret-redaction` | PASS | mode=MAINTAIN, langs=en |
| project-understanding | `PU-01-bootstrap-mode` | PASS | mode=BOOTSTRAP, graph=false |
| project-understanding | `PU-02-existing-mern-with-ua-graph` | PASS | mode=MAINTAIN, graph=true |
| fullstack | `FS-01-consistent-pricing` | PASS | consistency=PASS, issues=0 |
| fullstack | `FS-02-pricing-drift-detected` | PASS | consistency=FAIL, issues=3 |
| fullstack | `FS-03-dependency-and-missing-import` | PASS | deps=FAIL, findings=4 |
| uiux | `UI-01-clean-responsive-fixture` | PASS | status=PASS, runtime=NOT_VERIFIED, findings=0 |
| uiux | `UI-02-broken-responsive-and-contrast` | PASS | status=FAIL, runtime=NOT_VERIFIED, findings=9 |
| security | `SEC-01-clean-mern` | PASS | status=PASS, findings=0, gitleaks=false |
| security | `SEC-02-broken-secrets-pii-vuln-injection` | PASS | status=FAIL, findings=9, gitleaks=false |
| regression | `REG-01-bounded-repair-escalation` | PASS | escalated=true, status=BLOCKED |
| regression | `REG-02-repair-recovers-before-cap` | PASS | status=PARTIAL |
| token-efficiency | `TOK-01-compress-with-zero-error-loss` | PASS | bytes=95%, estTokens=95%, errRet=100%, refRet=100% |
| integration | `INT-01-registry-complete` | PASS | registered=5 |
| integration | `INT-02-ua-graph-detected-on-fixture` | PASS | ua=GRAPH_AVAILABLE |
| integration | `INT-03-honest-fallback-without-external-tools` | PASS | ua=NOT_INSTALLED |

> External optional tools (`rtk`, `headroom`, `rea`, `craft-anything`, `gitleaks`, `playwright`) were tested only for honest detection/fallback; live execution of uninstalled tools is `NOT_VERIFIED`.
