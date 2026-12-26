import os from 'node:os';
import path from 'node:path';
import { exists, parseArgs, safeCommandExists, safeExecVersion, isMainModule } from '../lib/fs-utils.mjs';

export function detectIntegrations(targetDir = process.cwd()) {
  const resolved = path.resolve(targetDir);
  const home = os.homedir();

  // Check Understand Anything knowledge graphs & local installs
  const uaCurrent = path.join(resolved, '.ua', 'knowledge-graph.json');
  const uaLegacy = path.join(resolved, '.understand-anything', 'knowledge-graph.json');
  const uaLegacyDir = path.join(resolved, '.understand-anything');
  const uaUserDir = path.join(home, '.understand-anything');
  const uaStatus = {
    id: 'understand-anything',
    installed: exists(uaUserDir),
    hasCurrentGraph: exists(uaCurrent),
    hasLegacyGraph: exists(uaLegacy),
    hasLegacyDir: exists(uaLegacyDir),
    graphPath: exists(uaCurrent) ? '.ua/knowledge-graph.json' : exists(uaLegacy) ? '.understand-anything/knowledge-graph.json' : null,
    status: exists(uaCurrent) || exists(uaLegacy) ? 'GRAPH_AVAILABLE' : exists(uaUserDir) ? 'INSTALLED_NO_GRAPH' : 'NOT_INSTALLED',
    fallback: 'scripts/project-audit/audit.mjs'
  };

  // CLI tools
  const cliProbe = (id, binaries, extra = {}) => {
    let foundPath = null;
    let foundBinary = null;
    for (const bin of binaries) {
      const p = safeCommandExists(bin);
      if (p) {
        foundPath = p;
        foundBinary = bin;
        break;
      }
    }
    const version = foundPath ? safeExecVersion(foundPath) : null;
    return {
      id,
      installed: Boolean(foundPath),
      binary: foundBinary,
      path: foundPath,
      version,
      status: foundPath ? 'AVAILABLE' : 'NOT_INSTALLED',
      ...extra
    };
  };

  const nodeMajor = Number(process.versions.node.split('.')[0]);
  const integrations = [
    uaStatus,
    cliProbe('rea', ['rea', 'rea-agents'], {
      nodeCompatible: nodeMajor >= 22,
      minNodeMajor: 22,
      note: nodeMajor >= 22 ? 'Node runtime satisfies REA requirement (v22+/v24+/v26+).' : `Node ${process.versions.node} is older than REA minimum v22.`,
      fallback: 'Native source inspection; report binary analysis as NOT_VERIFIED'
    }),
    cliProbe('craft-anything', ['craft-anything-cli', 'craft-anything'], {
      defaultMode: 'clean-room',
      fallback: 'Browser inspection or static scripts/responsive-audit/check.mjs'
    }),
    cliProbe('rtk', ['rtk'], {
      licenseNotice: '3 editions — rtk (default): Apache-2.0 + BUSL-1.1; rtk-oss (RTK_EDITION=oss): Apache-2.0; rtk-proxy: BUSL-1.1 (Change Date 2030-09-09)',
      fallback: 'Native bounded compressor in scripts/token-benchmark/benchmark.mjs'
    }),
    cliProbe('headroom', ['headroom'], {
      licenseNotice: 'Apache-2.0',
      privacyNote: 'Set HEADROOM_OFFLINE=1 to block update checks and anonymous usage beacon.',
      fallback: 'Native bounded compressor in scripts/token-benchmark/benchmark.mjs'
    }),
    cliProbe('gitleaks', ['gitleaks'], {
      fallback: 'Native redacted scanner in scripts/security-audit/scan.mjs'
    }),
    cliProbe('playwright', ['playwright'], {
      fallback: 'Static HTML/CSS/contrast audit in scripts/responsive-audit/check.mjs (runtime rendering NOT_VERIFIED)'
    })
  ];

  const hostAgents = {
    claude: Boolean(safeCommandExists('claude')),
    codex: Boolean(safeCommandExists('codex')),
    agy: Boolean(safeCommandExists('agy')),
    localClaudeSkills: exists(path.join(resolved, '.claude', 'skills')),
    localAgentsSkills: exists(path.join(resolved, '.agents', 'skills'))
  };

  return {
    checkedAt: new Date().toISOString(),
    targetDir: resolved,
    platform: process.platform,
    nodeVersion: process.versions.node,
    gitAvailable: Boolean(safeCommandExists('git')),
    pythonAvailable: Boolean(safeCommandExists('python') || safeCommandExists('python3')),
    hostAgents,
    integrations
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
  const report = detectIntegrations(target);
  if (args.flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`AlphaSkill Integration Detection (${report.platform}, Node ${report.nodeVersion})`);
    console.log(`Target: ${report.targetDir}`);
    for (const item of report.integrations) {
      const detail = item.version ? ` (${item.version})` : item.graphPath ? ` (${item.graphPath})` : '';
      console.log(`  [${item.status}] ${item.id}${detail} -> fallback: ${item.fallback || 'none'}`);
    }
  }
}
