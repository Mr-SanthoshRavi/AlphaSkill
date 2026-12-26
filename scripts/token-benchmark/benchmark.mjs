import path from 'node:path';
import { estimateTokens, parseArgs, readTextSafe, safeCommandExists, isMainModule } from '../lib/fs-utils.mjs';

const CRITICAL_LINE_REGEX = /\b(ERROR|FAIL|FAILED|FATAL|CRITICAL|WARN|WARNING|Exception|TypeError|ReferenceError|SyntaxError|AssertionError|EISDIR|ENOENT|EACCES|EPERM|exit code|stack|at\s+\S+\s*\()\b|\berror\s+TS\d+|[a-zA-Z0-9_./\\-]+\.(?:mjs|js|ts|tsx|jsx|py|rs|go|css|html):\d+/i;
const SUMMARY_LINE_REGEX = /^(?:#\s*(?:tests|pass|fail|cancelled|skipped|duration)|Tests:|Passed:|Failed:|Summary:|Total:|Build (?:succeeded|failed)|Status:)/i;
const NOISE_LINE_REGEX = /^(?:PASS\s+\S+|ok\s+\d+\s+-|Downloading\s+|Installing\s+|progress\s*\[|npm http|^\s*$|\.{3,}|=+|-+$)/i;

/**
 * AlphaSkill native zero-dependency bounded output compressor.
 * Deduplicates repetitive lines, strips progress/passing noise, and preserves
 * ALL error lines, warnings, stack traces, file:line references, and summaries.
 */
export function compressLogOutput(rawText, options = {}) {
  const maxLines = options.maxLines ?? 120;
  const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
  const kept = [];
  const seenCount = new Map();
  let suppressedNoise = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const isCritical = CRITICAL_LINE_REGEX.test(line);
    const isSummary = SUMMARY_LINE_REGEX.test(line.trim());

    if (isCritical || isSummary) {
      kept.push(line);
      continue;
    }

    const normalized = line.trim().replace(/\b\d+ms\b/g, '<t>').replace(/\b\d{4}-\d{2}-\d{2}T[\d:.Z]+\b/g, '<ts>');
    if (!normalized || NOISE_LINE_REGEX.test(normalized)) {
      suppressedNoise += 1;
      continue;
    }

    const count = (seenCount.get(normalized) || 0) + 1;
    seenCount.set(normalized, count);
    if (count === 1) {
      kept.push(line);
    } else {
      suppressedNoise += 1;
    }
  }

  let finalLines = kept;
  let truncated = 0;
  if (kept.length > maxLines) {
    // Always preserve every critical/summary line even when bounding non-critical lines
    const mustKeep = kept.filter((l) => CRITICAL_LINE_REGEX.test(l) || SUMMARY_LINE_REGEX.test(l.trim()));
    const optionalKeep = kept.filter((l) => !CRITICAL_LINE_REGEX.test(l) && !SUMMARY_LINE_REGEX.test(l.trim()));
    const remainingBudget = Math.max(0, maxLines - mustKeep.length);
    const headCount = Math.ceil(remainingBudget / 2);
    const tailCount = Math.floor(remainingBudget / 2);
    truncated = Math.max(0, optionalKeep.length - remainingBudget);
    if (truncated > 0) {
      finalLines = [
        ...optionalKeep.slice(0, headCount),
        `... [${truncated} repetitive/non-critical lines omitted] ...`,
        ...mustKeep,
        ...optionalKeep.slice(optionalKeep.length - tailCount)
      ];
    } else {
      finalLines = [...optionalKeep.slice(0, headCount), ...mustKeep, ...optionalKeep.slice(headCount)];
    }
  }

  if (suppressedNoise > 0) {
    finalLines.push(`[alphaskill-compressor: suppressed ${suppressedNoise} blank/noise/duplicate lines]`);
  }

  return finalLines.join('\n');
}

export function extractCriticalSignals(text) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const errors = new Set();
  const fileRefs = new Set();
  const fileRefRegex = /([A-Za-z0-9_./-]+\.(?:mjs|js|ts|tsx|jsx|py|rs|go|css|html):\d+(?::\d+)?)/g;

  for (const line of lines) {
    if (/\b(ERROR|FAIL|FAILED|FATAL|Exception|TypeError|AssertionError)\b/.test(line)) {
      errors.add(line.trim());
    }
    fileRefRegex.lastIndex = 0;
    let m;
    while ((m = fileRefRegex.exec(line)) !== null) {
      fileRefs.add(m[1]);
    }
  }
  return { errors: [...errors], fileRefs: [...fileRefs] };
}

export function benchmarkCompression(rawText, label = 'sample') {
  const raw = String(rawText || '');
  const compressed = compressLogOutput(raw);
  const rawBytes = Buffer.byteLength(raw, 'utf8');
  const compressedBytes = Buffer.byteLength(compressed, 'utf8');
  const rawTokensEst = estimateTokens(raw);
  const compressedTokensEst = estimateTokens(compressed);

  const rawSignals = extractCriticalSignals(raw);
  const compSignals = extractCriticalSignals(compressed);
  const retainedErrors = rawSignals.errors.filter((e) => compressed.includes(e)).length;
  const retainedRefs = rawSignals.fileRefs.filter((r) => compSignals.fileRefs.includes(r)).length;

  const errorRetention = rawSignals.errors.length === 0 ? 1 : retainedErrors / rawSignals.errors.length;
  const refRetention = rawSignals.fileRefs.length === 0 ? 1 : retainedRefs / rawSignals.fileRefs.length;

  const byteSavingsPct = rawBytes === 0 ? 0 : Number((((rawBytes - compressedBytes) / rawBytes) * 100).toFixed(1));
  const tokenSavingsEstPct = rawTokensEst === 0 ? 0 : Number((((rawTokensEst - compressedTokensEst) / rawTokensEst) * 100).toFixed(1));

  return {
    label,
    compressor: 'alphaskill-native-bounded-v1',
    rawBytes,
    compressedBytes,
    byteSavingsPct,
    rawTokensEst,
    compressedTokensEst,
    tokenSavingsEstPct,
    criticalSignals: {
      errorsTotal: rawSignals.errors.length,
      errorsRetained: retainedErrors,
      errorRetentionPct: Number((errorRetention * 100).toFixed(1)),
      fileRefsTotal: rawSignals.fileRefs.length,
      fileRefsRetained: retainedRefs,
      fileRefRetentionPct: Number((refRetention * 100).toFixed(1))
    },
    informationLossDetected: errorRetention < 1 || refRetention < 1,
    compressedPreview: compressed.slice(0, 600)
  };
}

function buildSyntheticSampleLog() {
  const lines = [];
  for (let i = 1; i <= 80; i += 1) {
    lines.push(`PASS src/components/Component${i}.test.mjs (${(i % 9) + 2}ms)`);
  }
  for (let i = 0; i < 25; i += 1) {
    lines.push('Downloading metadata chunk from local cache...');
  }
  lines.push('FAIL src/api/subscriptions.test.mjs');
  lines.push('AssertionError: Expected yearly billing discount to be applied at src/api/subscriptions.mjs:48:12');
  lines.push('ERROR: Missing plan validation in src/routes/billing.mjs:19:5');
  for (let i = 1; i <= 30; i += 1) {
    lines.push(`ok ${i} - helper check #${i}`);
  }
  lines.push('# tests 111');
  lines.push('# pass 110');
  lines.push('# fail 1');
  return lines.join('\n');
}

export function runTokenBenchmark(options = {}) {
  let inputText = null;
  let label = 'synthetic-test-and-build-log';
  if (options.file) {
    inputText = readTextSafe(path.resolve(options.file), 2 * 1024 * 1024);
    label = path.basename(options.file);
  }
  if (inputText === null) {
    inputText = buildSyntheticSampleLog();
  }

  const rtkAvailable = Boolean(safeCommandExists('rtk'));
  const headroomAvailable = Boolean(safeCommandExists('headroom'));
  const nativeResult = benchmarkCompression(inputText, label);

  return {
    schemaVersion: '1.0.0',
    measuredAt: new Date().toISOString(),
    methodology: 'Actual byte measurement + heuristic token estimate (~4 ASCII chars/token, ~1.5 non-ASCII chars/token). No fabricated savings.',
    engines: {
      native: { status: 'MEASURED', result: nativeResult },
      rtk: {
        status: rtkAvailable ? 'AVAILABLE_NOT_AUTO_INVOKED' : 'NOT_INSTALLED',
        note: rtkAvailable ? 'RTK binary detected; run RTK explicitly for side-by-side comparison.' : 'RTK not installed; comparison NOT_VERIFIED.'
      },
      headroom: {
        status: headroomAvailable ? 'AVAILABLE_NOT_AUTO_INVOKED' : 'NOT_INSTALLED',
        note: headroomAvailable ? 'Headroom detected; run with HEADROOM_OFFLINE=1 for side-by-side comparison.' : 'Headroom not installed; comparison NOT_VERIFIED.'
      }
    }
  };
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const file = typeof args.flags.file === 'string' ? args.flags.file : null;
  const report = runTokenBenchmark({ file });
  if (args.flags.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    const r = report.engines.native.result;
    console.log(`AlphaSkill Token Benchmark (${r.label})`);
    console.log(`  Native bytes: ${r.rawBytes} -> ${r.compressedBytes} (${r.byteSavingsPct}% reduction)`);
    console.log(`  Est. tokens:  ${r.rawTokensEst} -> ${r.compressedTokensEst} (${r.tokenSavingsEstPct}% reduction)`);
    console.log(`  Error retention: ${r.criticalSignals.errorsRetained}/${r.criticalSignals.errorsTotal} (${r.criticalSignals.errorRetentionPct}%)`);
    console.log(`  File:line refs:  ${r.criticalSignals.fileRefsRetained}/${r.criticalSignals.fileRefsTotal} (${r.criticalSignals.fileRefRetentionPct}%)`);
    console.log(`  RTK: ${report.engines.rtk.status} | Headroom: ${report.engines.headroom.status}`);
  }
}
