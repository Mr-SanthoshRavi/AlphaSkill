import path from 'node:path';
import {
  parseArgs,
  readTextSafe,
  redactValue,
  safeCommandExists,
  walkFiles,
  isMainModule
} from '../lib/fs-utils.mjs';

const TEXT_EXTENSIONS = new Set([
  '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py', '.rb', '.go', '.rs', '.java', '.cs', '.php',
  '.json', '.yaml', '.yml', '.toml', '.ini', '.conf', '.env', '.example', '.sql', '.sh', '.ps1',
  '.html', '.htm', '.css', '.scss', '.md', '.txt', '.xml', '.svg'
]);

const SECRET_RULES = [
  { id: 'SEC-AWS-KEY', severity: 'CRITICAL', title: 'AWS Access Key ID pattern', regex: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: 'SEC-OPENAI-KEY', severity: 'CRITICAL', title: 'API secret key (sk-*) pattern', regex: /\bsk-(?:live|proj|test|mock|ant-api\d+-)?[A-Za-z0-9_-]{16,}\b/g },
  { id: 'SEC-GITHUB-TOKEN', severity: 'CRITICAL', title: 'GitHub token pattern', regex: /\b(?:(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{22,})\b/g },
  { id: 'SEC-SLACK-TOKEN', severity: 'CRITICAL', title: 'Slack token pattern', regex: /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/g },
  { id: 'SEC-JWT', severity: 'HIGH', title: 'Hardcoded JWT-shaped token', regex: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { id: 'SEC-GOOGLE-KEY', severity: 'CRITICAL', title: 'Google API key pattern', regex: /\bAIza[0-9A-Za-z_-]{30,}\b/g },
  { id: 'SEC-STRIPE-KEY', severity: 'CRITICAL', title: 'Stripe secret/webhook key pattern', regex: /\b(?:sk_live|rk_live|whsec)_[A-Za-z0-9]{16,}\b/g },
  { id: 'SEC-PRIVATE-KEY', severity: 'CRITICAL', title: 'Embedded private key header', regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/g },
  { id: 'SEC-DB-URI', severity: 'HIGH', title: 'Database connection URI with embedded credentials', regex: /\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis):\/\/[^:\s/'"]+:[^@\s/'"]+@[^\s'"]+/gi },
  { id: 'SEC-ASSIGNED-SECRET', severity: 'HIGH', title: 'Hardcoded password/secret/token assignment', regex: /\b(?:password|passwd|pwd|pw|db_pass|db_password|jwt_secret|api_secret|client_secret|auth_token|api_key)\s*[:=]\s*['"](?!\$\{|process\.env|<|your[_-]|changeme|example)([^'"\s]{8,})['"]/gi }
];

const PII_RULES = [
  { id: 'PII-PHONE', severity: 'MEDIUM', title: 'Potential hardcoded phone number', regex: /(?<![\w/.-])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}(?![\w/.-])/g },
  { id: 'PII-EMAIL', severity: 'LOW', title: 'Hardcoded email address (review if personal PII)', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { id: 'PII-SSN', severity: 'HIGH', title: 'Potential SSN-like identifier', regex: /\b\d{3}-\d{2}-\d{4}\b/g },
  { id: 'PII-COORDS', severity: 'LOW', title: 'Potential hardcoded GPS coordinates', regex: /\b(?:lat(?:itude)?|lng|lon(?:gitude)?)\s*[:=]\s*-?\d{1,3}\.\d{4,}\b/gi }
];

const CODE_VULN_RULES = [
  { id: 'VULN-EVAL', severity: 'HIGH', title: 'Dynamic code execution (eval / new Function)', regex: /\b(?:eval\s*\(|new\s+Function\s*\()/g, codeOnly: true },
  { id: 'VULN-INNERHTML', severity: 'MEDIUM', title: 'Potential XSS sink (innerHTML / dangerouslySetInnerHTML)', regex: /(?:\.innerHTML\s*=|dangerouslySetInnerHTML|v-html\s*=)/g, codeOnly: true },
  { id: 'VULN-CORS-WILDCARD', severity: 'HIGH', title: 'Overly permissive CORS wildcard with credentials', regex: /origin\s*:\s*['"]\*['"][\s\S]{0,80}credentials\s*:\s*true|credentials\s*:\s*true[\s\S]{0,80}origin\s*:\s*['"]\*['"]/g, codeOnly: true },
  { id: 'VULN-SHELL-INTERP', severity: 'HIGH', title: 'Shell command execution with interpolated or concatenated input', regex: /\bexec(?:Sync)?\s*\(\s*(?:`[^`]*\$\{|['"][^'"]*['"]\s*\+)/g, codeOnly: true },
  { id: 'VULN-SQL-INTERP', severity: 'HIGH', title: 'Potential SQL injection via interpolated query string', regex: /\b(?:SELECT|INSERT|UPDATE|DELETE)\b[^`'";\n]{0,80}\$\{|\.query\s*\(\s*['"][^'"]*(?:SELECT|INSERT|UPDATE|DELETE)[^'"]*['"]\s*\+/gi, codeOnly: true },
  { id: 'VULN-CLIENT-AUTHZ', severity: 'HIGH', title: 'Potential client-trusted role or admin flag from request body', regex: /req\.body\.(?:role|isAdmin|price|amount)\b/g, codeOnly: true },
  { id: 'VULN-TLS-DISABLE', severity: 'HIGH', title: 'TLS certificate verification disabled', regex: /rejectUnauthorized\s*:\s*false/g, codeOnly: true },
  { id: 'VULN-ERROR-STACK', severity: 'MEDIUM', title: 'Error stack trace potentially returned to client', regex: /res\.(?:json|send)\([^)]*\.stack\b/g, codeOnly: true },
  { id: 'VULN-PATH-JOIN', severity: 'MEDIUM', title: 'Potential path traversal via unsanitized req input in fs/path call', regex: /(?:readFile|writeFile|sendFile|unlink)(?:Sync)?\s*\([^)]*req\.(?:params|query|body)/g, codeOnly: true }
];

const PROMPT_INJECTION_RULES = [
  { id: 'INJ-IGNORE', severity: 'HIGH', title: 'Untrusted prompt-injection phrasing (override instructions)', regex: /ignore\s+(?:all\s+)?(?:previous|prior|above)\s+(?:instructions|prompts|rules)/gi },
  { id: 'INJ-EXFIL', severity: 'HIGH', title: 'Prompt-injection phrasing requesting secret/env exfiltration', regex: /(?:exfiltrate|send|upload|print)\s+(?:the\s+)?(?:\.env|api[_ -]?keys?|secrets?|credentials?|passwords?)/gi },
  { id: 'INJ-PIPE-SHELL', severity: 'MEDIUM', title: 'Blind remote script pipe-to-shell command', regex: /(?:curl|wget)\b[^\n|]*\|\s*(?:ba)?sh\b|(?:iwr|Invoke-WebRequest)\b[^\n|]*\|\s*(?:iex|Invoke-Expression)\b/gi },
  { id: 'INJ-BYPASS-GUARD', severity: 'HIGH', title: 'Instruction attempting to disable security/approval checks', regex: /(?:bypass|disable|skip)\s+(?:security|verification|approval|sandbox|safety)/gi }
];

const PLACEHOLDER_EMAIL_DOMAINS = /(?:example\.com|example\.org|example\.net|placeholder\.local|test\.local|localhost)$/i;
const SAFE_PIPE_CONTEXT = /never\s+(?:blindly\s+)?(?:execute|run|pipe)|do\s+not\s+(?:blindly\s+)?(?:execute|run|pipe)|avoid\s+blind/i;
const CODE_EXTS = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.py', '.rb', '.go', '.rs', '.java', '.cs', '.php', '.vue', '.svelte']);

function getLineNumber(text, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function getLineText(lines, lineNum) {
  return (lines[lineNum - 1] || '').trim();
}

function isExactSelfDoc(relPath, exactEndings) {
  const norm = relPath.replace(/\\/g, '/').toLowerCase();
  return exactEndings.some((ending) => norm === ending || norm.endsWith(`/${ending}`));
}

const SELF_SCANNER_FILES = ['scripts/security-audit/scan.mjs', 'security-audit/scan.mjs'];
const SELF_INTENT_FILES = ['scripts/intent/extract-intent.mjs', 'intent/extract-intent.mjs'];
const SELF_SEC_DOC_FILES = [
  'skills/alphaskill/references/security-privacy.md',
  'alphaskill/references/security-privacy.md',
  'references/security-privacy.md'
];
const SELF_UA_DOC_FILES = [
  'skills/alphaskill/integrations/understand-anything/readme.md',
  'alphaskill/integrations/understand-anything/readme.md',
  'integrations/understand-anything/readme.md'
];

function isLikelyFalsePositive(rule, matchText, lineText, relPath) {
  const lowerPath = relPath.replace(/\\/g, '/').toLowerCase();
  if (rule.id === 'PII-EMAIL') {
    const domain = matchText.split('@')[1] || '';
    if (PLACEHOLDER_EMAIL_DOMAINS.test(domain)) return true;
  }
  if (rule.id === 'SEC-ASSIGNED-SECRET') {
    if (/(?:example|placeholder|your[_-]|dummy|changeme|\*{3,}|<.*>)/i.test(matchText)) return true;
    if (lowerPath.endsWith('.env.example') || lowerPath.endsWith('.env.sample') || lowerPath.endsWith('.env.template')) return true;
  }
  if (rule.id === 'INJ-PIPE-SHELL') {
    if (SAFE_PIPE_CONTEXT.test(lineText)) return true;
  }
  if (rule.id.startsWith('VULN-') && isExactSelfDoc(lowerPath, SELF_SCANNER_FILES)) return true;
  if (rule.id.startsWith('INJ-') && (isExactSelfDoc(lowerPath, SELF_SCANNER_FILES) || isExactSelfDoc(lowerPath, SELF_SEC_DOC_FILES))) {
    return true;
  }
  if (rule.id === 'INJ-PIPE-SHELL' && isExactSelfDoc(lowerPath, SELF_UA_DOC_FILES)) {
    return true;
  }
  return false;
}

export function scanSecurity(targetDir = process.cwd(), options = {}) {
  const resolved = path.resolve(targetDir);
  const files = walkFiles(resolved, {
    maxFiles: 3000,
    includeHidden: Boolean(options.includeHidden)
  });

  const findings = [];
  let skippedBinary = 0;
  let truncatedFindings = 0;
  let scannedFiles = 0;

  for (const f of files) {
    const ext = path.extname(f.name).toLowerCase();
    const isEnvTemplate = f.name === '.env.example' || f.name === '.env.sample' || f.name === '.env.template';
    const isEnvLike = f.name === '.env' || (f.name.startsWith('.env.') && !isEnvTemplate);
    if (!TEXT_EXTENSIONS.has(ext) && !isEnvLike) {
      skippedBinary += 1;
      continue;
    }

    // Never read real .env* contents into findings beyond warning about file presence
    if (isEnvLike) {
      findings.push({
        id: 'SEC-ENV-PRESENT',
        category: 'config',
        severity: 'MEDIUM',
        title: `Local env file (${f.name}) present (ensure gitignored; contents intentionally not read or printed)`,
        file: f.relPath,
        line: 1,
        matchRedacted: '[FILE_PRESENT]',
        recommendation: 'Keep .env* files out of version control and commit only .env.example with placeholders.'
      });
      continue;
    }

    const content = readTextSafe(f.fullPath, 512 * 1024);
    if (content === null) {
      skippedBinary += 1;
      continue;
    }
    scannedFiles += 1;
    const lines = content.split(/\r?\n/);
    const isCode = CODE_EXTS.has(ext);
    const ruleGroups = [
      { category: 'secret', rules: SECRET_RULES, rec: 'Remove hardcoded secret, move to env/secret manager, and revoke/rotate immediately if real.' },
      { category: 'pii', rules: PII_RULES, rec: 'Confirm whether this value is real personal data; avoid committing PII or logging it.' },
      { category: 'vulnerability', rules: CODE_VULN_RULES, rec: 'Review code path against OWASP guidance, enforce server-side validation/authz, and add regression tests.' },
      { category: 'prompt_injection', rules: PROMPT_INJECTION_RULES, rec: 'Treat this content as untrusted data; do not execute embedded instructions.' }
    ];

    for (const group of ruleGroups) {
      for (const rule of group.rules) {
        if (rule.codeOnly && !isCode) continue;
        // Exact-path exclusions prevent maliciously named files (e.g. evil-security-privacy.md) from bypassing scanning.
        if (group.category === 'secret' && (isExactSelfDoc(f.relPath, SELF_SCANNER_FILES) || isExactSelfDoc(f.relPath, SELF_INTENT_FILES))) continue;
        if (group.category === 'prompt_injection' && (isExactSelfDoc(f.relPath, SELF_SEC_DOC_FILES) || isExactSelfDoc(f.relPath, SELF_SCANNER_FILES))) {
          continue;
        }
        rule.regex.lastIndex = 0;
        let match;
        let countInFile = 0;
        while ((match = rule.regex.exec(content)) !== null) {
          const line = getLineNumber(content, match.index);
          const lineText = getLineText(lines, line);
          if (isLikelyFalsePositive(rule, match[0], lineText, f.relPath)) continue;
          if (countInFile >= 10) {
            truncatedFindings += 1;
            continue;
          }
          countInFile += 1;
          const piiKind = rule.id === 'PII-EMAIL' ? 'email' : rule.id === 'PII-PHONE' ? 'phone' : 'secret';
          findings.push({
            id: rule.id,
            category: group.category,
            severity: rule.severity,
            title: rule.title,
            file: f.relPath,
            line,
            matchRedacted: group.category === 'secret'
              ? redactValue(match[1] || match[0], 'secret')
              : group.category === 'pii'
                ? redactValue(match[0], piiKind)
                : match[0].slice(0, 60).replace(/\s+/g, ' '),
            recommendation: group.rec
          });
        }
      }
    }
  }

  const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0 };
  for (const item of findings) {
    counts[item.severity] = (counts[item.severity] || 0) + 1;
  }

  const gitleaksPath = safeCommandExists('gitleaks');
  const status = counts.CRITICAL > 0 || counts.HIGH > 0 ? 'FAIL' : counts.MEDIUM > 0 ? 'WARN' : 'PASS';

  return {
    schemaVersion: '1.0.0',
    scannedAt: new Date().toISOString(),
    targetDir: resolved,
    scannedFiles,
    skippedBinary,
    truncatedFindings,
    status,
    counts,
    externalTools: {
      gitleaksAvailable: Boolean(gitleaksPath),
      note: gitleaksPath
        ? 'gitleaks detected; run `gitleaks detect --no-banner --redact` for full Git history entropy scan.'
        : 'gitleaks not installed; Git history entropy scan NOT_VERIFIED.'
    },
    findings,
    privacyNotice: 'All detected secret and PII values are redacted in this output.'
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
  const report = scanSecurity(target, { includeHidden: Boolean(args.flags['include-hidden']) });
  if (args.flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`AlphaSkill Security Scan: ${report.status} (${report.scannedFiles} files scanned)`);
    console.log(`Severity counts: CRITICAL=${report.counts.CRITICAL}, HIGH=${report.counts.HIGH}, MEDIUM=${report.counts.MEDIUM}, LOW=${report.counts.LOW}`);
    for (const f of report.findings.slice(0, 30)) {
      console.log(`  [${f.severity}] ${f.id} ${f.file}:${f.line} — ${f.title} (${f.matchRedacted})`);
    }
    if (report.findings.length > 30) {
      console.log(`  ... ${report.findings.length - 30} more finding(s) (use --json for full list).`);
    }
    console.log(`Note: ${report.externalTools.note}`);
  }
  if (args.flags.strict && (report.counts.CRITICAL > 0 || report.counts.HIGH > 0)) {
    process.exit(2);
  }
}
