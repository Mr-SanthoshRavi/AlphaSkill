import path from 'node:path';
import { parseArgs, readJsonSafe, writeFileAtomic, isMainModule } from '../lib/fs-utils.mjs';

const CHECK_LABELS = {
  build: 'Build',
  unitTests: 'Unit tests',
  integrationTests: 'Integration tests',
  security: 'Security',
  consistency: 'Consistency',
  responsive: 'Responsive',
  regression: 'Regression'
};

export function renderTaskReport(verification) {
  const lines = [
    'AlphaSkill Task Report',
    '',
    `Task: ${verification.title}`,
    `Mode: ${verification.mode}`,
    '',
    'Requirements:'
  ];

  for (const r of verification.requirements || []) {
    const suffix = r.evidence ? ` (${r.evidence})` : r.repairRounds > 0 ? ` [repairs: ${r.repairRounds}/${verification.maxRepairRounds || 3}]` : '';
    lines.push(`  ${r.status} - ${r.description}${suffix}`);
  }

  lines.push('', 'Verification:');
  for (const [key, label] of Object.entries(CHECK_LABELS)) {
    const entry = verification.checks?.[key];
    if (!entry) continue;
    const detail = entry.summary ? ` — ${entry.summary}` : '';
    lines.push(`  ${label}: ${entry.status}${detail}`);
  }

  lines.push('', `Files modified: ${(verification.filesModified || []).length}`, '', 'Remaining issues:');
  const issues = [...(verification.remainingIssues || []), ...(verification.limitations || [])];
  if (issues.length === 0) {
    lines.push('  None identified in the executed checks.');
  } else {
    for (const issue of issues) lines.push(`  - ${issue}`);
  }

  lines.push('', `Status: ${verification.status}`);
  return lines.join('\n');
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const taskDir = typeof args.flags.task === 'string' ? path.resolve(args.flags.task) : null;
  if (!taskDir) {
    console.error('Usage: node scripts/verification/report.mjs --task .alphaskill/tasks/<task-id> [--write]');
    process.exit(1);
  }
  const v = readJsonSafe(path.join(taskDir, 'verification.json'));
  if (!v) {
    console.error(`verification.json not found in ${taskDir}`);
    process.exit(1);
  }
  const rendered = renderTaskReport(v);
  if (args.flags.write) {
    writeFileAtomic(path.join(taskDir, 'final-report.md'), rendered + '\n');
  }
  console.log(rendered);
}
