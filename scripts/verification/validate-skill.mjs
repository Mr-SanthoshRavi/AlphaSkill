import fs from 'node:fs';
import path from 'node:path';
import { exists, parseArgs, readJsonSafe, readTextSafe, walkFiles, isMainModule } from '../lib/fs-utils.mjs';
import { parseFrontmatter } from '../lib/yaml-lite.mjs';

export function validateSkillRepo(repoRoot = process.cwd()) {
  const root = path.resolve(repoRoot);
  const errors = [];
  const warnings = [];

  const skillDir = path.join(root, 'skills', 'alphaskill');
  const skillMdPath = path.join(skillDir, 'SKILL.md');

  if (!exists(skillMdPath)) {
    errors.push(`Missing canonical manifest: ${skillMdPath}`);
    return { status: 'FAIL', errors, warnings, checks: {} };
  }

  const skillText = readTextSafe(skillMdPath);
  const { data: fm, body, error: fmError } = parseFrontmatter(skillText);
  if (fmError || !fm) {
    errors.push(`SKILL.md frontmatter error: ${fmError || 'empty frontmatter'}`);
  } else {
    if (!fm.name || typeof fm.name !== 'string') {
      errors.push('SKILL.md frontmatter missing required `name` string.');
    } else if (!/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(fm.name)) {
      errors.push(`SKILL.md frontmatter name '${fm.name}' violates Agent Skills naming rules.`);
    }
    if (!fm.description || typeof fm.description !== 'string') {
      errors.push('SKILL.md frontmatter missing required `description` string.');
    } else if (fm.description.length > 1024) {
      errors.push(`SKILL.md frontmatter description exceeds 1024 chars (${fm.description.length}).`);
    }
  }

  const skillLines = skillText.replace(/\r?\n$/, '').split(/\r?\n/).length;
  if (skillLines > 220) {
    warnings.push(`SKILL.md is ${skillLines} lines; consider moving bulky guidance into references/.`);
  }

  // Verify required directories
  const requiredDirs = ['references', 'workflows', 'integrations', 'templates'];
  for (const dir of requiredDirs) {
    if (!exists(path.join(skillDir, dir))) {
      errors.push(`Missing required skill directory: skills/alphaskill/${dir}`);
    }
  }

  // Verify all relative Markdown links and image paths across repo docs, root policies, adapters, and skills
  const mdFiles = [
    ...walkFiles(skillDir, { maxFiles: 500, extensions: new Set(['.md']) }),
    ...walkFiles(path.join(root, 'docs'), { maxFiles: 200, extensions: new Set(['.md']) }),
    ...walkFiles(path.join(root, 'adapters'), { maxFiles: 100, extensions: new Set(['.md']) })
  ];
  for (const rootMd of ['README.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md', 'SUPPORT.md', 'THIRD_PARTY_NOTICES.md']) {
    const p = path.join(root, rootMd);
    if (exists(p)) mdFiles.push({ fullPath: p, relPath: rootMd, name: rootMd });
  }
  let linkCount = 0;
  for (const f of mdFiles) {
    const content = readTextSafe(f.fullPath) || '';
    const linkRegex = /!?\[[^\]]*\]\(([^)#\s]+)(?:#[^)]*)?\)/g;
    let m;
    while ((m = linkRegex.exec(content)) !== null) {
      const targetRef = m[1];
      if (/^(?:https?:|mailto:|data:)/.test(targetRef)) continue;
      linkCount += 1;
      const target = path.resolve(path.dirname(f.fullPath), targetRef);
      if (!exists(target)) {
        errors.push(`Broken relative link in ${f.relPath}: ${targetRef}`);
      }
    }
    const imgSrcRegex = /<img[^>]+src=["']([^"']+)["']/gi;
    while ((m = imgSrcRegex.exec(content)) !== null) {
      const src = m[1];
      if (/^https?:/.test(src)) continue;
      linkCount += 1;
      const target = path.resolve(path.dirname(f.fullPath), src);
      if (!exists(target)) {
        errors.push(`Broken HTML image path in ${f.relPath}: ${src}`);
      }
    }
  }

  // Validate JSON files across skills/alphaskill/
  const jsonFiles = walkFiles(skillDir, { maxFiles: 200, extensions: new Set(['.json']) });
  for (const f of jsonFiles) {
    const parsed = readJsonSafe(f.fullPath);
    if (parsed === null) {
      errors.push(`Invalid JSON file: ${f.relPath}`);
    }
  }

  // Validate integration registry schema
  const registryPath = path.join(skillDir, 'templates', 'integration-registry.json');
  const registry = readJsonSafe(registryPath);
  if (!registry) {
    errors.push('Missing or invalid templates/integration-registry.json');
  } else {
    const requiredKeys = [
      'id', 'repository', 'purpose', 'supportedPlatforms', 'capabilities',
      'installRequirements', 'versionChecked', 'license',
      'securityConsiderations', 'compatibilityStatus', 'verificationStatus'
    ];
    for (const entry of registry.integrations || []) {
      for (const k of requiredKeys) {
        if (!Object.hasOwn(entry, k)) {
          errors.push(`integration-registry.json entry '${entry.id || '?'}' missing key '${k}'`);
        }
      }
      const adapterJson = path.join(skillDir, 'integrations', entry.id, 'adapter.json');
      if (!exists(adapterJson)) {
        errors.push(`Missing adapter.json for integration '${entry.id}'`);
      }
    }
  }

  // Validate agent adapters & installers exist
  const requiredPaths = [
    'adapters/claude-code/CLAUDE.snippet.md',
    'adapters/antigravity/AGENTS.snippet.md',
    'adapters/codex/AGENTS.snippet.md',
    'adapters/generic-agent/BOOTSTRAP.snippet.md',
    'installers/install.ps1',
    'installers/update.ps1',
    'installers/uninstall.ps1',
    'installers/install.sh',
    'installers/update.sh',
    'installers/uninstall.sh',
    'AGENTS.md',
    'README.md',
    'LICENSE',
    'CHANGELOG.md',
    'SECURITY.md'
  ];
  for (const rel of requiredPaths) {
    if (!exists(path.join(root, rel))) {
      errors.push(`Missing required repository deliverable: ${rel}`);
    }
  }

  return {
    schemaVersion: '1.0.0',
    checkedAt: new Date().toISOString(),
    repoRoot: root,
    status: errors.length === 0 ? 'PASS' : 'FAIL',
    checks: {
      skillName: fm?.name || null,
      skillLines,
      markdownFilesChecked: mdFiles.length,
      relativeLinksChecked: linkCount,
      jsonFilesChecked: jsonFiles.length,
      integrationsRegistered: registry?.integrations?.length || 0,
      referencesCount: fs.existsSync(path.join(skillDir, 'references'))
        ? fs.readdirSync(path.join(skillDir, 'references')).filter((n) => n.endsWith('.md')).length
        : 0,
      workflowsCount: fs.existsSync(path.join(skillDir, 'workflows'))
        ? fs.readdirSync(path.join(skillDir, 'workflows')).filter((n) => n.endsWith('.md')).length
        : 0
    },
    errors,
    warnings
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const root = typeof args.flags.root === 'string' ? args.flags.root : process.cwd();
  const report = validateSkillRepo(root);
  if (args.flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`AlphaSkill Validation: ${report.status}`);
    console.log(`  SKILL.md: ${report.checks.skillName} (${report.checks.skillLines} lines)`);
    console.log(`  References: ${report.checks.referencesCount} | Workflows: ${report.checks.workflowsCount} | Integrations: ${report.checks.integrationsRegistered}`);
    console.log(`  Links verified: ${report.checks.relativeLinksChecked} | JSON verified: ${report.checks.jsonFilesChecked}`);
    for (const w of report.warnings) console.log(`  [WARN] ${w}`);
    for (const e of report.errors) console.log(`  [ERROR] ${e}`);
  }
  if (report.status !== 'PASS') process.exit(1);
}
