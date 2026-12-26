import path from 'node:path';
import { exists, parseArgs, readJsonSafe, readTextSafe, walkFiles, isMainModule } from '../lib/fs-utils.mjs';

export function auditDependencies(targetDir = process.cwd()) {
  const resolved = path.resolve(targetDir);
  const pkgPath = path.join(resolved, 'package.json');
  const findings = [];
  const pkg = readJsonSafe(pkgPath);

  if (!pkg) {
    return {
      schemaVersion: '1.0.0',
      checkedAt: new Date().toISOString(),
      targetDir: resolved,
      hasPackageJson: false,
      status: 'INFO',
      summary: { totalDependencies: 0, devDependencies: 0, issueCount: 0 },
      findings: [{ id: 'DEP-NO-PKG', severity: 'INFO', title: 'No package.json present at project root' }]
    };
  }

  const deps = pkg.dependencies || {};
  const devDeps = pkg.devDependencies || {};
  const allEntries = [...Object.entries(deps), ...Object.entries(devDeps)];

  const hasLockfile =
    exists(path.join(resolved, 'package-lock.json')) ||
    exists(path.join(resolved, 'pnpm-lock.yaml')) ||
    exists(path.join(resolved, 'yarn.lock')) ||
    exists(path.join(resolved, 'bun.lockb')) ||
    exists(path.join(resolved, 'bun.lock'));

  if (allEntries.length > 0 && !hasLockfile) {
    findings.push({
      id: 'DEP-NO-LOCKFILE',
      severity: 'MEDIUM',
      title: 'Dependencies declared without a committed lockfile (reproducibility/supply-chain risk)'
    });
  }

  if (!pkg.license) {
    findings.push({
      id: 'DEP-NO-LICENSE',
      severity: 'LOW',
      title: 'package.json omits a license field'
    });
  }

  for (const [name, version] of allEntries) {
    const v = String(version || '').trim();
    if (v === '*' || v === 'latest') {
      findings.push({
        id: 'DEP-UNPINNED-WILDCARD',
        severity: 'HIGH',
        title: `Unpinned dependency '${name}': '${v}' (breaks reproducibility and increases supply-chain risk)`
      });
    } else if (/^(?:https?|git(?:\+https|\+ssh)?):\/\//i.test(v)) {
      findings.push({
        id: 'DEP-REMOTE-SPEC',
        severity: 'MEDIUM',
        title: `Dependency '${name}' pulls directly from remote URL '${v}' (verify integrity/pin commit)`
      });
    }
  }

  // Verify local relative JS/MJS imports resolve to existing files
  const codeFiles = walkFiles(resolved, {
    maxFiles: 1000,
    extensions: new Set(['.js', '.mjs', '.cjs'])
  });
  let missingLocalImports = 0;
  for (const f of codeFiles) {
    const text = readTextSafe(f.fullPath, 256 * 1024);
    if (!text) continue;
    const importRegex = /(?:import\s+[\s\S]*?\s+from\s+|require\s*\(\s*)['"](\.\.?\/[^'"]+)['"]/g;
    let m;
    while ((m = importRegex.exec(text)) !== null) {
      const spec = m[1];
      const base = path.resolve(path.dirname(f.fullPath), spec);
      const candidates = [base, `${base}.js`, `${base}.mjs`, `${base}.cjs`, `${base}.json`, path.join(base, 'index.js'), path.join(base, 'index.mjs')];
      if (!candidates.some((c) => exists(c))) {
        missingLocalImports += 1;
        findings.push({
          id: 'DEP-MISSING-LOCAL-IMPORT',
          severity: 'HIGH',
          title: `Unresolved local import '${spec}' in ${f.relPath}`
        });
      }
    }
  }

  const status = findings.some((f) => f.severity === 'HIGH')
    ? 'FAIL'
    : findings.some((f) => f.severity === 'MEDIUM')
      ? 'WARN'
      : 'PASS';

  return {
    schemaVersion: '1.0.0',
    checkedAt: new Date().toISOString(),
    targetDir: resolved,
    hasPackageJson: true,
    hasLockfile,
    license: pkg.license || null,
    status,
    summary: {
      totalDependencies: Object.keys(deps).length,
      devDependencies: Object.keys(devDeps).length,
      missingLocalImports,
      issueCount: findings.length
    },
    findings
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
  const report = auditDependencies(target);
  if (args.flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`AlphaSkill Dependency Audit: ${report.status}`);
    console.log(`Deps: ${report.summary.totalDependencies} runtime, ${report.summary.devDependencies} dev | Lockfile: ${report.hasLockfile ?? 'n/a'}`);
    for (const f of report.findings) {
      console.log(`  [${f.severity}] ${f.id}: ${f.title}`);
    }
  }
}
