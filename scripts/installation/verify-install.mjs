import path from 'node:path';
import { exists, parseArgs, readTextSafe, isMainModule } from '../lib/fs-utils.mjs';
import { parseFrontmatter } from '../lib/yaml-lite.mjs';

export function verifyInstallation(targetDir, agent = 'all') {
  const resolved = path.resolve(targetDir);
  const errors = [];
  const checkedPaths = [];

  const pathsToCheck = [];
  if (agent === 'antigravity' || agent === 'codex' || agent === 'all') {
    pathsToCheck.push(path.join(resolved, '.agents', 'skills', 'alphaskill'));
  }
  if (agent === 'claude-code' || agent === 'all') {
    pathsToCheck.push(path.join(resolved, '.claude', 'skills', 'alphaskill'));
  }
  if (agent === 'generic') {
    pathsToCheck.push(path.join(resolved, '.alphaskill', 'skill'));
  }

  for (const skillDir of pathsToCheck) {
    const manifest = path.join(skillDir, 'SKILL.md');
    checkedPaths.push(skillDir);
    if (!exists(manifest)) {
      errors.push(`Missing SKILL.md at ${manifest}`);
      continue;
    }
    const { data, error } = parseFrontmatter(readTextSafe(manifest) || '');
    if (error || !data || data.name !== 'alphaskill') {
      errors.push(`Invalid frontmatter in ${manifest}: ${error || 'name mismatch'}`);
    }
    for (const sub of ['references', 'workflows', 'integrations', 'templates', 'scripts']) {
      if (!exists(path.join(skillDir, sub))) {
        errors.push(`Missing installed subdirectory: ${path.join(skillDir, sub)}`);
      }
    }
  }

  const runtimeDir = path.join(resolved, '.alphaskill');
  if (!exists(runtimeDir)) {
    errors.push(`Missing runtime directory: ${runtimeDir}`);
  }

  return {
    targetDir: resolved,
    agent,
    checkedPaths,
    status: errors.length === 0 ? 'PASS' : 'FAIL',
    errors
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
  const agent = typeof args.flags.agent === 'string' ? args.flags.agent : 'all';
  const result = verifyInstallation(target, agent);
  if (args.flags.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`AlphaSkill Install Verification: ${result.status}`);
    for (const p of result.checkedPaths) console.log(`  Checked: ${p}`);
    for (const e of result.errors) console.log(`  [ERROR] ${e}`);
  }
  if (result.status !== 'PASS') process.exit(1);
}
