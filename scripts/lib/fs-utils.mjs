import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const DEFAULT_IGNORES = new Set([
  'node_modules',
  '.git',
  '.hg',
  '.svn',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  'coverage',
  '.venv',
  'venv',
  '__pycache__',
  'target',
  '.alphaskill/backups'
]);

export function parseArgs(argv) {
  const result = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const eqIdx = token.indexOf('=');
      if (eqIdx !== -1) {
        const key = token.slice(2, eqIdx);
        const val = token.slice(eqIdx + 1);
        appendFlag(result.flags, key, val);
      } else {
        const key = token.slice(2);
        const next = argv[i + 1];
        if (next !== undefined && !next.startsWith('--')) {
          appendFlag(result.flags, key, next);
          i += 1;
        } else {
          appendFlag(result.flags, key, true);
        }
      }
    } else {
      result._.push(token);
    }
  }
  return result;
}

function appendFlag(flags, key, val) {
  if (Object.hasOwn(flags, key)) {
    if (Array.isArray(flags[key])) {
      flags[key].push(val);
    } else {
      flags[key] = [flags[key], val];
    }
  } else {
    flags[key] = val;
  }
}

export function exists(targetPath) {
  try {
    fs.accessSync(targetPath);
    return true;
  } catch {
    return false;
  }
}

export function readTextSafe(filePath, maxBytes = 1024 * 1024) {
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size > maxBytes) return null;
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

export function readJsonSafe(filePath) {
  const text = readTextSafe(filePath);
  if (text === null) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function writeFileAtomic(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

export function toPosix(p) {
  return p.split(path.sep).join('/');
}

export function walkFiles(rootDir, options = {}) {
  const {
    maxFiles = 5000,
    ignoreDirs = DEFAULT_IGNORES,
    includeHidden = false,
    extensions = null
  } = options;
  const resolvedRoot = path.resolve(rootDir);
  const files = [];

  function visit(currentDir) {
    if (files.length >= maxFiles) return;
    let entries;
    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (files.length >= maxFiles) break;
      const fullPath = path.join(currentDir, entry.name);
      const rel = toPosix(path.relative(resolvedRoot, fullPath));
      if (entry.isDirectory()) {
        if (ignoreDirs.has(entry.name) || ignoreDirs.has(rel)) continue;
        if (!includeHidden && entry.name.startsWith('.') && entry.name !== '.github') continue;
        visit(fullPath);
      } else if (entry.isFile()) {
        if (!includeHidden && entry.name.startsWith('.') && entry.name !== '.env.example' && entry.name !== '.gitignore') {
          continue;
        }
        if (extensions && !extensions.has(path.extname(entry.name).toLowerCase())) continue;
        files.push({ fullPath, relPath: rel, name: entry.name });
      }
    }
  }

  if (exists(resolvedRoot)) {
    visit(resolvedRoot);
  }
  return files;
}

export function safeCommandExists(commandName) {
  if (!/^[a-zA-Z0-9._-]+$/.test(commandName)) return null;
  const isWin = process.platform === 'win32';
  const lookup = isWin ? 'where.exe' : 'which';
  try {
    const out = execFileSync(lookup, [commandName], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000
    });
    const first = out.split(/\r?\n/).map((line) => line.trim()).find(Boolean);
    return first || null;
  } catch {
    return null;
  }
}

export function safeExecVersion(binaryPath, args = ['--version']) {
  try {
    const out = execFileSync(binaryPath, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 4000
    });
    return out.split(/\r?\n/).map((s) => s.trim()).find(Boolean) || '';
  } catch {
    return null;
  }
}

export function redactValue(value, kind = 'secret') {
  if (typeof value !== 'string' || value.length === 0) return '[REDACTED]';
  if (kind === 'email' && value.includes('@')) {
    const [, domain] = value.split('@');
    return `***@${domain ? domain.replace(/^[^.]+/, '***') : '***'}`;
  }
  if (kind === 'phone') {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 4 ? `***-***-${digits.slice(-4)}` : '[REDACTED]';
  }
  // Never leak partial characters of short/medium secrets or passwords.
  if (value.length < 20) return '[REDACTED]';
  return `${value.slice(0, 3)}****[len:${value.length}]`;
}

export function isMainModule(metaUrl) {
  if (!process.argv[1]) return false;
  return path.resolve(process.argv[1]) === path.resolve(fileURLToPath(metaUrl));
}

export function estimateTokens(text) {
  if (!text) return 0;
  // Conservative cross-script heuristic: ~4 ASCII chars/token, ~1.5 non-ASCII chars/token
  let ascii = 0;
  let nonAscii = 0;
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) < 128) ascii += 1;
    else nonAscii += 1;
  }
  return Math.ceil(ascii / 4 + nonAscii / 1.5);
}
