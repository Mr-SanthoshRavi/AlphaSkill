import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readJsonSafe, writeFileAtomic } from '../scripts/lib/fs-utils.mjs';
import { extractIntent } from '../scripts/intent/extract-intent.mjs';
import { auditProject } from '../scripts/project-audit/audit.mjs';
import { scanSecurity } from '../scripts/security-audit/scan.mjs';
import { checkConsistency } from '../scripts/consistency-audit/check.mjs';
import { checkResponsiveAndUi } from '../scripts/responsive-audit/check.mjs';
import { auditDependencies } from '../scripts/dependency-audit/check.mjs';
import { runTokenBenchmark } from '../scripts/token-benchmark/benchmark.mjs';
import { detectIntegrations } from '../scripts/integrations/detect.mjs';
import { initTask, recordRepairRound, updateRequirement } from '../scripts/verification/task-tracker.mjs';

const ROOT = path.resolve(process.cwd());
const results = [];

function record(suite, id, passed, detail) {
  results.push({ suite, id, status: passed ? 'PASS' : 'FAIL', detail });
}

// 1. Multilingual
{
  const data = readJsonSafe(path.join(ROOT, 'evals', 'multilingual', 'cases.json'));
  for (const c of data.cases) {
    const out = extractIntent(c.prompt);
    let ok = true;
    const notes = [];
    if (c.expectedLanguages && !c.expectedLanguages.every((l) => out.task.source_languages.includes(l))) {
      ok = false; notes.push(`lang mismatch: ${out.task.source_languages.join(',')}`);
    }
    if (c.expectedMode && out.task.mode !== c.expectedMode) {
      ok = false; notes.push(`mode=${out.task.mode} expected=${c.expectedMode}`);
    }
    if (c.expectedRequirementKeys) {
      const got = new Set(out.requirements.map((r) => r.key));
      const missing = c.expectedRequirementKeys.filter((k) => !got.has(k));
      if (missing.length) { ok = false; notes.push(`missing reqs: ${missing.join(',')}`); }
    }
    if (c.mustNotContainRaw && JSON.stringify(out).includes(c.mustNotContainRaw)) {
      ok = false; notes.push('raw secret leaked');
    }
    if (c.expectedMinTyposNormalized && out.task.typos_normalized < c.expectedMinTyposNormalized) {
      ok = false; notes.push(`typos=${out.task.typos_normalized}`);
    }
    record('multilingual', c.id, ok, ok ? `mode=${out.task.mode}, langs=${out.task.source_languages.join('+')}` : notes.join('; '));
  }
}

// 2. Project understanding
{
  const data = readJsonSafe(path.join(ROOT, 'evals', 'project-understanding', 'cases.json'));
  for (const c of data.cases) {
    const prof = auditProject(path.join(ROOT, c.fixture));
    let ok = prof.operatingMode === c.expectedMode && prof.knowledgeGraph.found === c.expectedGraphFound;
    if (c.expectedGraphFormat && prof.knowledgeGraph.format !== c.expectedGraphFormat) ok = false;
    if (c.expectedFrameworks) {
      const detected = new Set([...prof.architecture.frontend, ...prof.architecture.backend, ...prof.architecture.database]);
      if (!c.expectedFrameworks.every((f) => detected.has(f))) ok = false;
    }
    record('project-understanding', c.id, ok, `mode=${prof.operatingMode}, graph=${prof.knowledgeGraph.found}`);
  }
}

// 3. Fullstack consistency & deps
{
  const data = readJsonSafe(path.join(ROOT, 'evals', 'fullstack', 'cases.json'));
  for (const c of data.cases) {
    if (c.expectedConsistencyStatus) {
      const rep = checkConsistency(path.join(ROOT, c.fixture));
      const gotIds = new Set(rep.issues.map((i) => i.id));
      const ok = rep.status === c.expectedConsistencyStatus && (!c.expectedIssueIds || c.expectedIssueIds.every((id) => gotIds.has(id)));
      record('fullstack', c.id, ok, `consistency=${rep.status}, issues=${rep.issues.length}`);
    }
    if (c.expectedDepStatus) {
      const rep = auditDependencies(path.join(ROOT, c.fixture));
      const gotIds = new Set(rep.findings.map((i) => i.id));
      const ok = rep.status === c.expectedDepStatus && (!c.expectedFindingIds || c.expectedFindingIds.every((id) => gotIds.has(id)));
      record('fullstack', c.id, ok, `deps=${rep.status}, findings=${rep.findings.length}`);
    }
  }
}

// 4. UI/UX & responsive
{
  const data = readJsonSafe(path.join(ROOT, 'evals', 'uiux', 'cases.json'));
  for (const c of data.cases) {
    const rep = checkResponsiveAndUi(path.join(ROOT, c.fixture));
    const gotIds = new Set(rep.findings.map((f) => f.id));
    let ok = rep.status === c.expectedStatus;
    if (c.expectedRuntimeStatus && rep.runtimeRendering.status !== c.expectedRuntimeStatus) ok = false;
    if (c.expectedFindingIds && !c.expectedFindingIds.every((id) => gotIds.has(id))) ok = false;
    record('uiux', c.id, ok, `status=${rep.status}, runtime=${rep.runtimeRendering.status}, findings=${rep.findings.length}`);
  }
}

// 5. Security
{
  const data = readJsonSafe(path.join(ROOT, 'evals', 'security', 'cases.json'));
  for (const c of data.cases) {
    const rep = scanSecurity(path.join(ROOT, c.fixture));
    const gotIds = new Set(rep.findings.map((f) => f.id));
    const text = JSON.stringify(rep);
    let ok = rep.status === c.expectedStatus;
    if (c.expectedFindingIds && !c.expectedFindingIds.every((id) => gotIds.has(id))) ok = false;
    if (c.forbiddenRawSubstrings && c.forbiddenRawSubstrings.some((s) => text.includes(s))) ok = false;
    record('security', c.id, ok, `status=${rep.status}, findings=${rep.findings.length}, gitleaks=${rep.externalTools.gitleaksAvailable}`);
  }
}

// 6. Regression / bounded self-repair
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'alphaskill-eval-'));
  try {
    const t1 = initTask(tmp, { id: 'reg-1', title: 'Cap Test', reqs: ['Fix API'] });
    recordRepairRound(t1.taskDir, 'REQ-001', { cause: 'bad check', fix: 'patch 1', result: 'FAIL' });
    recordRepairRound(t1.taskDir, 'REQ-001', { cause: 'bad schema', fix: 'patch 2', result: 'FAIL' });
    const r3 = recordRepairRound(t1.taskDir, 'REQ-001', { cause: 'external db', fix: 'patch 3', result: 'FAIL' });
    record('regression', 'REG-01-bounded-repair-escalation', r3.escalated && r3.verification.status === 'BLOCKED', `escalated=${r3.escalated}, status=${r3.verification.status}`);

    const t2 = initTask(tmp, { id: 'reg-2', title: 'Recover Test', reqs: ['Fix CSS', 'Visual browser check'] });
    recordRepairRound(t2.taskDir, 'REQ-001', { cause: 'fixed width', fix: 'max-width', result: 'PASS' });
    const v2 = updateRequirement(t2.taskDir, 'REQ-002', 'NOT_VERIFIED', 'No Playwright');
    record('regression', 'REG-02-repair-recovers-before-cap', v2.status === 'PARTIAL', `status=${v2.status}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// 7. Token efficiency
{
  const data = readJsonSafe(path.join(ROOT, 'evals', 'token-efficiency', 'cases.json'));
  const c = data.cases[0];
  const bench = runTokenBenchmark();
  const r = bench.engines.native.result;
  const ok =
    r.byteSavingsPct >= c.minByteSavingsPct &&
    r.criticalSignals.errorRetentionPct === c.requiredErrorRetentionPct &&
    r.criticalSignals.fileRefRetentionPct === c.requiredFileRefRetentionPct;
  record('token-efficiency', c.id, ok, `bytes=${r.byteSavingsPct}%, estTokens=${r.tokenSavingsEstPct}%, errRet=${r.criticalSignals.errorRetentionPct}%, refRet=${r.criticalSignals.fileRefRetentionPct}%`);
}

// 8. Integration registry & fallback
{
  const reg = readJsonSafe(path.join(ROOT, 'skills', 'alphaskill', 'templates', 'integration-registry.json'));
  const regIds = new Set((reg?.integrations || []).map((i) => i.id));
  const data = readJsonSafe(path.join(ROOT, 'evals', 'integration', 'cases.json'));
  for (const c of data.cases) {
    if (c.requiredIds) {
      const ok = c.requiredIds.every((id) => regIds.has(id));
      record('integration', c.id, ok, `registered=${regIds.size}`);
    } else {
      const rep = detectIntegrations(path.join(ROOT, c.fixture));
      const ua = rep.integrations.find((i) => i.id === 'understand-anything');
      record('integration', c.id, ua?.status === c.expectedUaStatus, `ua=${ua?.status}`);
    }
  }
}

const passed = results.filter((r) => r.status === 'PASS').length;
const failed = results.filter((r) => r.status === 'FAIL').length;
const summary = {
  schemaVersion: '1.0.0',
  ranAt: new Date().toISOString(),
  nodeVersion: process.versions.node,
  platform: process.platform,
  total: results.length,
  passed,
  failed,
  status: failed === 0 ? 'PASS' : 'FAIL',
  results
};

const reportsDir = path.join(ROOT, 'evals', 'reports');
writeFileAtomic(path.join(reportsDir, 'latest.json'), JSON.stringify(summary, null, 2) + '\n');
const mdLines = [
  '# AlphaSkill Evaluation Report',
  '',
  `- **Run At:** \`${summary.ranAt}\``,
  `- **Platform:** \`${summary.platform}\` | **Node:** \`v${summary.nodeVersion}\``,
  `- **Result:** **${summary.status}** (${passed}/${results.length} passed, ${failed} failed)`,
  '',
  '| Suite | Case ID | Status | Detail |',
  '| :--- | :--- | :---: | :--- |',
  ...results.map((r) => `| ${r.suite} | \`${r.id}\` | ${r.status} | ${r.detail} |`),
  '',
  '> External optional tools (`rtk`, `headroom`, `rea`, `craft-anything`, `gitleaks`, `playwright`) were tested only for honest detection/fallback; live execution of uninstalled tools is `NOT_VERIFIED`.',
  ''
];
writeFileAtomic(path.join(reportsDir, 'latest.md'), mdLines.join('\n'));

console.log(`AlphaSkill Eval Suite: ${summary.status} (${passed}/${results.length} passed, ${failed} failed)`);
for (const r of results) {
  console.log(`  [${r.status}] ${r.suite}/${r.id} — ${r.detail}`);
}
if (failed > 0) process.exit(1);
