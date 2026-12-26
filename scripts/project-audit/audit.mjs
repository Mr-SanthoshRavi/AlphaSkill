import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  exists,
  parseArgs,
  readJsonSafe,
  readTextSafe,
  safeCommandExists,
  walkFiles,
  writeFileAtomic,
  isMainModule
} from '../lib/fs-utils.mjs';

const EXT_TO_LANG = {
  '.js': 'JavaScript',
  '.mjs': 'JavaScript',
  '.cjs': 'JavaScript',
  '.jsx': 'JavaScript (JSX)',
  '.ts': 'TypeScript',
  '.tsx': 'TypeScript (TSX)',
  '.py': 'Python',
  '.rs': 'Rust',
  '.go': 'Go',
  '.java': 'Java',
  '.cs': 'C#',
  '.php': 'PHP',
  '.rb': 'Ruby',
  '.html': 'HTML',
  '.css': 'CSS',
  '.scss': 'SCSS',
  '.sql': 'SQL',
  '.sh': 'Shell',
  '.ps1': 'PowerShell',
  '.md': 'Markdown'
};

function detectGitState(targetDir) {
  if (!safeCommandExists('git')) return { isRepo: false, available: false, dirty: false, uncommittedCount: 0 };
  try {
    const inside = execFileSync('git', ['-C', targetDir, 'rev-parse', '--is-inside-work-tree'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000
    }).trim();
    if (inside !== 'true') return { isRepo: false, available: true, dirty: false, uncommittedCount: 0 };
    const status = execFileSync('git', ['-C', targetDir, 'status', '--porcelain'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000
    });
    const branch = execFileSync('git', ['-C', targetDir, 'rev-parse', '--abbrev-ref', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000
    }).trim();
    const lines = status.split(/\r?\n/).filter(Boolean);
    return {
      isRepo: true,
      available: true,
      branch,
      dirty: lines.length > 0,
      uncommittedCount: lines.length,
      uncommittedSample: lines.slice(0, 10)
    };
  } catch {
    return { isRepo: false, available: true, dirty: false, uncommittedCount: 0 };
  }
}

function detectKnowledgeGraph(targetDir) {
  const current = path.join(targetDir, '.ua', 'knowledge-graph.json');
  const legacy = path.join(targetDir, '.understand-anything', 'knowledge-graph.json');
  const chosen = exists(current) ? current : exists(legacy) ? legacy : null;
  if (!chosen) return { found: false, path: null, format: null, nodeCount: 0 };
  const parsed = readJsonSafe(chosen);
  const nodes = Array.isArray(parsed?.nodes) ? parsed.nodes.length : 0;
  return {
    found: true,
    path: chosen === current ? '.ua/knowledge-graph.json' : '.understand-anything/knowledge-graph.json',
    format: chosen === current ? 'current' : 'legacy',
    nodeCount: nodes
  };
}

export function auditProject(targetDir = process.cwd(), options = {}) {
  const resolved = path.resolve(targetDir);
  const modeOverride = options.mode ? String(options.mode).toUpperCase() : null;
  const files = walkFiles(resolved, { maxFiles: 3000, includeHidden: false });
  const sourceFiles = files.filter((f) => !f.relPath.startsWith('.alphaskill/'));

  const langCounts = {};
  const apiHints = [];
  const dbHints = [];
  const authHints = [];
  const designTokenHints = [];
  const testFiles = [];

  for (const f of sourceFiles) {
    const ext = path.extname(f.name).toLowerCase();
    const lang = EXT_TO_LANG[ext];
    if (lang) langCounts[lang] = (langCounts[lang] || 0) + 1;

    const lower = f.relPath.toLowerCase();
    if (/(\.test\.|\.spec\.|__tests__|\/tests?\/)/.test(lower)) testFiles.push(f.relPath);
    if (/(routes?|controllers?|api\/|endpoints?|server\.)/.test(lower) && /\.(m?js|cjs|ts|py|go|rs)$/.test(lower)) {
      apiHints.push(f.relPath);
    }
    if (/(models?|schema|migrations?|prisma|seeds?|database|db\.)/.test(lower)) {
      dbHints.push(f.relPath);
    }
    if (/(auth|login|session|rbac|permission|jwt|middleware\/auth)/.test(lower)) {
      authHints.push(f.relPath);
    }
    if (/(tokens?\.css|theme\.(css|js|ts|json)|variables\.css|tailwind\.config)/.test(lower)) {
      designTokenHints.push(f.relPath);
    }
  }

  const pkg = readJsonSafe(path.join(resolved, 'package.json'));
  const allDeps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  const depNames = Object.keys(allDeps);

  const detectFrameworks = (map) =>
    Object.entries(map)
      .filter(([, keys]) => keys.some((k) => depNames.includes(k)))
      .map(([name]) => name);

  const frontend = detectFrameworks({
    React: ['react'],
    'Next.js': ['next'],
    Vue: ['vue'],
    Nuxt: ['nuxt'],
    Svelte: ['svelte', '@sveltejs/kit'],
    Astro: ['astro'],
    TailwindCSS: ['tailwindcss'],
    Vite: ['vite']
  });
  const backend = detectFrameworks({
    Express: ['express'],
    Fastify: ['fastify'],
    Hono: ['hono'],
    NestJS: ['@nestjs/core'],
    Koa: ['koa']
  });
  const database = detectFrameworks({
    MongoDB: ['mongoose', 'mongodb'],
    PostgreSQL: ['pg', 'postgres'],
    Prisma: ['prisma', '@prisma/client'],
    Drizzle: ['drizzle-orm'],
    SQLite: ['better-sqlite3', 'sqlite3'],
    Redis: ['redis', 'ioredis']
  });
  const auth = detectFrameworks({
    JWT: ['jsonwebtoken', 'jose'],
    Passport: ['passport'],
    bcrypt: ['bcrypt', 'bcryptjs'],
    NextAuth: ['next-auth', '@auth/core'],
    Clerk: ['@clerk/nextjs'],
    BetterAuth: ['better-auth']
  });
  const testTools = detectFrameworks({
    Vitest: ['vitest'],
    Jest: ['jest'],
    Mocha: ['mocha'],
    Playwright: ['@playwright/test', 'playwright'],
    Cypress: ['cypress'],
    Supertest: ['supertest']
  });

  // Detect lockfile / build system
  const buildSystems = [];
  if (exists(path.join(resolved, 'pnpm-lock.yaml'))) buildSystems.push('pnpm');
  if (exists(path.join(resolved, 'package-lock.json'))) buildSystems.push('npm');
  if (exists(path.join(resolved, 'yarn.lock'))) buildSystems.push('yarn');
  if (exists(path.join(resolved, 'bun.lockb')) || exists(path.join(resolved, 'bun.lock'))) buildSystems.push('bun');
  if (exists(path.join(resolved, 'pyproject.toml')) || exists(path.join(resolved, 'requirements.txt'))) buildSystems.push('python');
  if (exists(path.join(resolved, 'Cargo.toml'))) buildSystems.push('cargo');
  if (exists(path.join(resolved, 'go.mod'))) buildSystems.push('go');
  if (exists(path.join(resolved, 'Dockerfile'))) buildSystems.push('docker');

  // Inspect CSS custom properties for design tokens
  const cssTokens = [];
  for (const f of sourceFiles.filter((file) => /\.(css|scss)$/.test(file.name.toLowerCase())).slice(0, 15)) {
    const text = readTextSafe(f.fullPath, 200000);
    if (!text) continue;
    const matches = text.match(/--[a-zA-Z0-9_-]+(?=\s*:)/g) || [];
    for (const token of matches) {
      if (!cssTokens.includes(token) && cssTokens.length < 30) cssTokens.push(token);
    }
  }

  // Existing agent instructions and installed skills
  const instructionFiles = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', 'README.md'].filter((f) => exists(path.join(resolved, f)));
  const envExample = exists(path.join(resolved, '.env.example'));
  const hasRealEnv = exists(path.join(resolved, '.env'));

  const codeFileCount = sourceFiles.filter((f) => !['.md', '.txt', '.json'].includes(path.extname(f.name).toLowerCase())).length;
  const operatingMode = modeOverride || (codeFileCount <= 1 && !pkg ? 'BOOTSTRAP' : 'MAINTAIN');
  const knowledgeGraph = detectKnowledgeGraph(resolved);
  const git = detectGitState(resolved);

  const profile = {
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    projectRoot: resolved,
    projectName: pkg?.name || path.basename(resolved),
    operatingMode,
    fileCount: sourceFiles.length,
    languages: langCounts,
    buildSystems,
    packageScripts: pkg?.scripts ? Object.keys(pkg.scripts) : [],
    architecture: {
      frontend: frontend.length ? frontend : sourceFiles.some((f) => f.name.endsWith('.html')) ? ['Static HTML/CSS'] : [],
      backend,
      database,
      auth,
      apiHints: apiHints.slice(0, 20),
      dbHints: dbHints.slice(0, 20),
      authHints: authHints.slice(0, 20)
    },
    designSystem: {
      tokenFiles: designTokenHints.slice(0, 10),
      cssCustomProperties: cssTokens
    },
    testing: {
      frameworks: testTools,
      testFilesCount: testFiles.length,
      testFilesSample: testFiles.slice(0, 15)
    },
    configNotes: {
      hasEnvExample: envExample,
      hasLocalEnvFile: hasRealEnv,
      note: hasRealEnv ? '.env exists locally; values intentionally NOT read or persisted.' : 'No .env file detected.'
    },
    instructionFiles,
    knowledgeGraph,
    git,
    privacyNotice: 'No secrets, credentials, .env values, or personal user data are stored in this profile.'
  };

  if (options.write) {
    const outDir = path.join(resolved, '.alphaskill', 'project');
    writeFileAtomic(path.join(outDir, 'profile.json'), JSON.stringify(profile, null, 2) + '\n');
    const md = [
      '# Project Profile',
      '',
      `- **Project:** \`${profile.projectName}\``,
      `- **Operating Mode:** \`${profile.operatingMode}\``,
      `- **Generated At:** \`${profile.generatedAt}\``,
      `- **Files Scanned:** ${profile.fileCount}`,
      `- **Languages:** ${Object.entries(langCounts).map(([k, v]) => `${k} (${v})`).join(', ') || 'None detected'}`,
      `- **Build Systems:** ${buildSystems.join(', ') || 'None detected'}`,
      `- **Frontend:** ${profile.architecture.frontend.join(', ') || 'None detected'}`,
      `- **Backend:** ${profile.architecture.backend.join(', ') || 'None detected'}`,
      `- **Database:** ${profile.architecture.database.join(', ') || 'None detected'}`,
      `- **Auth:** ${profile.architecture.auth.join(', ') || 'None detected'}`,
      `- **Tests:** ${testTools.join(', ') || 'None'} (${testFiles.length} test files)`,
      `- **Knowledge Graph:** ${knowledgeGraph.found ? `${knowledgeGraph.path} (${knowledgeGraph.format}, ${knowledgeGraph.nodeCount} nodes)` : 'None (using native reconnaissance)'}`,
      `- **Git:** ${git.isRepo ? `branch \`${git.branch}\`, dirty=${git.dirty} (${git.uncommittedCount} uncommitted)` : 'Not a Git repository'}`,
      `- **Instruction Files:** ${instructionFiles.join(', ') || 'None'}`,
      `- **CSS Design Tokens:** ${cssTokens.slice(0, 10).join(', ') || 'None detected'}`,
      '',
      `> ${profile.privacyNotice}`,
      ''
    ].join('\n');
    writeFileAtomic(path.join(outDir, 'profile.md'), md);
  }

  return profile;
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
  const mode = typeof args.flags.mode === 'string' ? args.flags.mode : undefined;
  const write = Boolean(args.flags.write);
  const profile = auditProject(target, { mode, write });
  if (args.flags.json) {
    console.log(JSON.stringify(profile, null, 2));
  } else {
    console.log(`AlphaSkill Project Audit: ${profile.projectName} [${profile.operatingMode}]`);
    console.log(`Files: ${profile.fileCount} | Languages: ${Object.keys(profile.languages).join(', ') || 'none'}`);
    console.log(`Frontend: ${profile.architecture.frontend.join(', ') || 'none'} | Backend: ${profile.architecture.backend.join(', ') || 'none'} | DB: ${profile.architecture.database.join(', ') || 'none'}`);
    console.log(`Knowledge Graph: ${profile.knowledgeGraph.found ? profile.knowledgeGraph.path : 'none'} | Git dirty: ${profile.git.dirty}`);
    if (write) console.log(`Saved profile to ${path.join(path.resolve(target), '.alphaskill', 'project')}`);
  }
}
