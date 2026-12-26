import path from 'node:path';
import { parseArgs, readTextSafe, safeCommandExists, walkFiles, isMainModule } from '../lib/fs-utils.mjs';

const REQUIRED_VIEWPORTS = [320, 375, 430, 768, 1024, 1440];
const WEB_EXTS = new Set(['.html', '.htm', '.css', '.scss', '.jsx', '.tsx', '.vue', '.svelte']);

function parseHexColor(raw) {
  const clean = raw.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16)
    ];
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }
  return null;
}

function relativeLuminance([r, g, b]) {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function contrastRatio(hexA, hexB) {
  const rgbA = parseHexColor(hexA);
  const rgbB = parseHexColor(hexB);
  if (!rgbA || !rgbB) return null;
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

function lineNumberAt(text, idx) {
  let line = 1;
  for (let i = 0; i < idx; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

export function checkResponsiveAndUi(targetDir = process.cwd()) {
  const resolved = path.resolve(targetDir);
  const files = walkFiles(resolved, { maxFiles: 2000, extensions: WEB_EXTS });
  const findings = [];
  const breakpointsFound = new Set();
  let hasMediaQueries = false;
  let hasReducedMotion = false;

  for (const f of files) {
    const text = readTextSafe(f.fullPath, 512 * 1024);
    if (!text) continue;
    const ext = path.extname(f.name).toLowerCase();

    if (ext === '.html' || ext === '.htm') {
      if (!/<meta[^>]+name=["']viewport["']/i.test(text)) {
        findings.push({
          id: 'RESP-NO-VIEWPORT',
          severity: 'HIGH',
          file: f.relPath,
          line: 1,
          title: 'Missing responsive <meta name="viewport"> tag'
        });
      }
      if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:\.0)?\b/i.test(text)) {
        findings.push({
          id: 'A11Y-ZOOM-DISABLED',
          severity: 'MEDIUM',
          file: f.relPath,
          line: 1,
          title: 'Viewport meta disables pinch-zoom accessibility'
        });
      }
      const imgRegex = /<img\b[^>]*>/gi;
      let m;
      while ((m = imgRegex.exec(text)) !== null) {
        if (!/\balt\s*=/i.test(m[0])) {
          findings.push({
            id: 'A11Y-IMG-ALT',
            severity: 'MEDIUM',
            file: f.relPath,
            line: lineNumberAt(text, m.index),
            title: '<img> element missing alt attribute'
          });
        }
      }
      if (!/<main\b/i.test(text)) {
        findings.push({
          id: 'A11Y-NO-MAIN',
          severity: 'LOW',
          file: f.relPath,
          line: 1,
          title: 'HTML document lacks <main> landmark'
        });
      }
    }

    // Inline or stylesheet CSS rules
    if (ext === '.css' || ext === '.scss' || /<style\b/i.test(text)) {
      const bpRegex = /@media[^{]*(?:min|max)-width\s*:\s*(\d{3,4})px/gi;
      let m;
      while ((m = bpRegex.exec(text)) !== null) {
        hasMediaQueries = true;
        breakpointsFound.add(Number(m[1]));
      }
      if (/prefers-reduced-motion/i.test(text)) {
        hasReducedMotion = true;
      }

      // Fixed wide widths prone to horizontal overflow on 320px/375px (ignore max-width/min-width/@media queries)
      const wideRegex = /(?<!max-|min-)\bwidth\s*:\s*(\d{3,4})px/gi;
      while ((m = wideRegex.exec(text)) !== null) {
        const px = Number(m[1]);
        if (px > 430) {
          findings.push({
            id: 'RESP-FIXED-WIDTH',
            severity: px >= 900 ? 'HIGH' : 'MEDIUM',
            file: f.relPath,
            line: lineNumberAt(text, m.index),
            title: `Fixed width: ${px}px may overflow mobile viewports (prefer max-width / fluid units)`
          });
        }
      }

      // 100vh trap check
      const vhRegex = /\bheight\s*:\s*100vh\b/gi;
      while ((m = vhRegex.exec(text)) !== null) {
        const before = text.slice(Math.max(0, m.index - 4), m.index);
        if (before !== 'min-') {
          findings.push({
            id: 'RESP-100VH',
            severity: 'LOW',
            file: f.relPath,
            line: lineNumberAt(text, m.index),
            title: 'Fixed height: 100vh may clip content on mobile browsers (prefer min-height: 100dvh)'
          });
        }
      }

      // Transparent / invisible text check
      const invisibleRegex = /\bcolor\s*:\s*(?:transparent|rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*0(?:\.0+)?\s*\))/gi;
      while ((m = invisibleRegex.exec(text)) !== null) {
        findings.push({
          id: 'UI-INVISIBLE-TEXT',
          severity: 'HIGH',
          file: f.relPath,
          line: lineNumberAt(text, m.index),
          title: 'Potentially invisible/transparent text color declaration'
        });
      }

      // Static block-level color vs background hex contrast check
      const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;
      while ((m = ruleRegex.exec(text)) !== null) {
        const selector = m[1].trim().split('\n').pop().trim();
        const body = m[2];
        const fgMatch = body.match(/(?:^|;|\s)color\s*:\s*(#[0-9a-fA-F]{3,6})\b/);
        const bgMatch = body.match(/background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,6})\b/);
        if (fgMatch && bgMatch) {
          const ratio = contrastRatio(fgMatch[1], bgMatch[1]);
          if (ratio !== null && ratio < 4.5) {
            findings.push({
              id: 'A11Y-LOW-CONTRAST',
              severity: ratio < 3.0 ? 'HIGH' : 'MEDIUM',
              file: f.relPath,
              line: lineNumberAt(text, m.index),
              title: `Low contrast (${ratio}:1 < 4.5:1) on '${selector}' (${fgMatch[1]} on ${bgMatch[1]})`
            });
          }
        }
      }
    }
  }

  const playwrightAvailable = Boolean(safeCommandExists('playwright'));
  const hasAnyWebFiles = files.length > 0;
  const status = !hasAnyWebFiles
    ? 'NOT_VERIFIED'
    : findings.some((f) => f.severity === 'HIGH')
      ? 'FAIL'
      : findings.length > 0
        ? 'WARN'
        : 'PASS';

  return {
    schemaVersion: '1.0.0',
    checkedAt: new Date().toISOString(),
    targetDir: resolved,
    filesScanned: files.length,
    status,
    requiredViewports: REQUIRED_VIEWPORTS,
    breakpointsFound: [...breakpointsFound].sort((a, b) => a - b),
    hasMediaQueries,
    hasReducedMotion,
    runtimeRendering: {
      status: playwrightAvailable ? 'TOOL_AVAILABLE_NOT_AUTO_RUN' : 'NOT_VERIFIED',
      playwrightAvailable,
      note: playwrightAvailable
        ? 'Playwright CLI detected. Execute browser viewport tests (320/375/430/768/1024/1440px) for full visual verification.'
        : 'Playwright not installed; static HTML/CSS/contrast audit completed, live browser rendering NOT_VERIFIED.'
    },
    findings
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
  const report = checkResponsiveAndUi(target);
  if (args.flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`AlphaSkill Responsive & UI Audit: ${report.status} (${report.filesScanned} web files)`);
    console.log(`Breakpoints found: ${report.breakpointsFound.join('px, ') || 'none'} | Runtime rendering: ${report.runtimeRendering.status}`);
    for (const f of report.findings) {
      console.log(`  [${f.severity}] ${f.id} ${f.file}:${f.line} — ${f.title}`);
    }
  }
}
