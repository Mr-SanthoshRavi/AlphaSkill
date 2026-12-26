import path from 'node:path';
import { parseArgs, readTextSafe, walkFiles, isMainModule } from '../lib/fs-utils.mjs';

const TARGET_EXTS = new Set(['.html', '.htm', '.js', '.mjs', '.jsx', '.ts', '.tsx', '.json', '.md', '.yml', '.yaml', '.css']);

function classifySurface(relPath) {
  const lower = relPath.toLowerCase();
  if (/pricing|plans?|billing|subscription/.test(lower)) return 'pricing';
  if (/footer/.test(lower)) return 'footer';
  if (/faq|help|support/.test(lower)) return 'faq';
  if (/seo|meta|head|sitemap/.test(lower)) return 'seo';
  if (/email|mail|invoice|receipt/.test(lower)) return 'email';
  if (/api|server|route|controller|model|config|constants/.test(lower)) return 'backend_or_config';
  if (/readme|docs?\//.test(lower)) return 'docs';
  return 'general';
}

function lineNumberAt(text, idx) {
  let line = 1;
  for (let i = 0; i < idx; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

export function checkConsistency(targetDir = process.cwd()) {
  const resolved = path.resolve(targetDir);
  const files = walkFiles(resolved, { maxFiles: 2000, extensions: TARGET_EXTS });

  const priceMentions = [];
  const emails = [];
  const phones = [];
  const copyrightYears = [];
  const planTerms = new Map(); // surface -> Set(monthly/yearly/free/pro/enterprise)

  const priceRegex = /(?:([$₹€£])\s?(\d{1,5}(?:\.\d{1,2})?))\s*(?:\/|\s*per\s*)?\s*(mo(?:nth)?|yr|year(?:ly)?|annual)?/gi;
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  const phoneRegex = /(?<![\w/.-])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}(?![\w/.-])/g;
  const copyrightRegex = /(?:©|&copy;|copyright)\s*(\d{4})/gi;

  for (const f of files) {
    const text = readTextSafe(f.fullPath, 256 * 1024);
    if (!text) continue;
    const surface = classifySurface(f.relPath);

    priceRegex.lastIndex = 0;
    let m;
    while ((m = priceRegex.exec(text)) !== null) {
      const symbol = m[1];
      const amount = Number(m[2]);
      const rawPeriod = (m[3] || '').toLowerCase();
      const period = rawPeriod.startsWith('mo') ? 'monthly' : rawPeriod.startsWith('y') || rawPeriod === 'annual' ? 'yearly' : 'unspecified';
      priceMentions.push({
        file: f.relPath,
        line: lineNumberAt(text, m.index),
        surface,
        symbol,
        amount,
        period,
        raw: m[0].trim()
      });
    }

    emailRegex.lastIndex = 0;
    while ((m = emailRegex.exec(text)) !== null) {
      emails.push({ file: f.relPath, line: lineNumberAt(text, m.index), surface, value: m[0].toLowerCase() });
    }

    phoneRegex.lastIndex = 0;
    while ((m = phoneRegex.exec(text)) !== null) {
      phones.push({ file: f.relPath, line: lineNumberAt(text, m.index), surface, value: m[0].replace(/\s+/g, ' ') });
    }

    copyrightRegex.lastIndex = 0;
    while ((m = copyrightRegex.exec(text)) !== null) {
      copyrightYears.push({ file: f.relPath, line: lineNumberAt(text, m.index), surface, year: Number(m[1]) });
    }

    const foundTerms = new Set();
    if (/\bmonthly\b|\/mo(?:nth)?\b|\bper\s+month\b/i.test(text)) foundTerms.add('monthly');
    if (/\byearly|annual\b|\/yr\b|\/year\b|\bper\s+year\b/i.test(text)) foundTerms.add('yearly');
    if (foundTerms.size > 0) {
      const existing = planTerms.get(surface) || new Set();
      for (const t of foundTerms) existing.add(t);
      planTerms.set(surface, existing);
    }
  }

  const issues = [];

  // 1. Check conflicting monthly/yearly prices across files/surfaces
  for (const period of ['monthly', 'yearly']) {
    const bucket = priceMentions.filter((p) => p.period === period);
    const uniqueValues = [...new Set(bucket.map((p) => `${p.symbol}${p.amount}`))];
    if (uniqueValues.length > 1) {
      // Only flag drift if multiple surfaces disagree (not just Starter vs Pro in same file)
      const bySurface = new Map();
      for (const item of bucket) {
        if (!bySurface.has(item.surface)) bySurface.set(item.surface, new Set());
        bySurface.get(item.surface).add(`${item.symbol}${item.amount}`);
      }
      const surfaces = [...bySurface.entries()];
      if (surfaces.length > 1) {
        const unionCheck = surfaces.some(([surf, vals]) => {
          const otherVals = new Set(surfaces.filter(([s]) => s !== surf).flatMap(([, v]) => [...v]));
          return [...vals].some((v) => !otherVals.has(v));
        });
        if (unionCheck) {
          issues.push({
            id: `CONSIST-PRICE-${period.toUpperCase()}`,
            severity: 'HIGH',
            title: `Inconsistent ${period} pricing detected across project surfaces`,
            details: surfaces.map(([s, v]) => `${s}: [${[...v].join(', ')}]`),
            references: bucket.map((b) => `${b.file}:${b.line} (${b.raw})`)
          });
        }
      }
    }
  }

  // 2. Check currency symbol drift
  const uniqueCurrencies = [...new Set(priceMentions.map((p) => p.symbol))];
  if (uniqueCurrencies.length > 1) {
    issues.push({
      id: 'CONSIST-CURRENCY',
      severity: 'MEDIUM',
      title: 'Multiple currency symbols detected across project files',
      details: uniqueCurrencies,
      references: priceMentions.slice(0, 15).map((b) => `${b.file}:${b.line} (${b.raw})`)
    });
  }

  // 3. Check yearly plan advertised on pricing page/config but omitted on footer/FAQ
  const hasYearlySomewhere = [...planTerms.values()].some((s) => s.has('yearly'));
  if (hasYearlySomewhere) {
    for (const surface of ['footer', 'faq', 'pricing', 'backend_or_config']) {
      if (planTerms.has(surface) && planTerms.get(surface).has('monthly') && !planTerms.get(surface).has('yearly')) {
        issues.push({
          id: `CONSIST-PLAN-${surface.toUpperCase()}`,
          severity: 'MEDIUM',
          title: `Surface '${surface}' mentions monthly billing without yearly option`,
          details: [`Observed terms on ${surface}: [${[...planTerms.get(surface)].join(', ')}]`],
          references: files.filter((f) => classifySurface(f.relPath) === surface).map((f) => f.relPath)
        });
      }
    }
  }

  // 4. Check conflicting support emails
  const uniqueEmails = [...new Set(emails.map((e) => e.value))];
  if (uniqueEmails.length > 1) {
    issues.push({
      id: 'CONSIST-EMAIL',
      severity: 'LOW',
      title: 'Multiple email addresses found — confirm whether intentional or stale',
      details: uniqueEmails,
      references: emails.map((e) => `${e.file}:${e.line}`)
    });
  }

  // 5. Check conflicting copyright years
  const uniqueYears = [...new Set(copyrightYears.map((c) => c.year))];
  if (uniqueYears.length > 1) {
    issues.push({
      id: 'CONSIST-COPYRIGHT-YEAR',
      severity: 'LOW',
      title: 'Multiple copyright years found across files',
      details: uniqueYears.map(String),
      references: copyrightYears.map((c) => `${c.file}:${c.line} (${c.year})`)
    });
  }

  return {
    schemaVersion: '1.0.0',
    checkedAt: new Date().toISOString(),
    targetDir: resolved,
    filesScanned: files.length,
    status: issues.some((i) => i.severity === 'HIGH') ? 'FAIL' : issues.length > 0 ? 'WARN' : 'PASS',
    summary: {
      priceMentions: priceMentions.length,
      emailMentions: emails.length,
      phoneMentions: phones.length,
      copyrightMentions: copyrightYears.length,
      issueCount: issues.length
    },
    issues
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
  const report = checkConsistency(target);
  if (args.flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`AlphaSkill Consistency Audit: ${report.status} (${report.filesScanned} files scanned, ${report.summary.issueCount} issues)`);
    for (const issue of report.issues) {
      console.log(`  [${issue.severity}] ${issue.id}: ${issue.title}`);
      console.log(`      ${issue.details.join(' | ')}`);
    }
  }
}
