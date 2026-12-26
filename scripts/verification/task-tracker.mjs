import path from 'node:path';
import { exists, parseArgs, readJsonSafe, writeFileAtomic, isMainModule } from '../lib/fs-utils.mjs';
import { toYaml } from '../lib/yaml-lite.mjs';

export const VALID_REQ_STATES = new Set(['PENDING', 'IN_PROGRESS', 'PASS', 'FAIL', 'BLOCKED', 'NOT_VERIFIED']);

export function computeOverallStatus(verification) {
  const reqs = verification.requirements || [];
  if (reqs.length === 0) return 'NOT_VERIFIED';
  if (reqs.some((r) => r.status === 'FAIL')) return 'FAIL';
  if (reqs.some((r) => r.status === 'BLOCKED')) return 'BLOCKED';
  if (reqs.every((r) => r.status === 'PASS')) {
    const checkStatuses = Object.values(verification.checks || {}).map((c) => c.status);
    if (checkStatuses.includes('FAIL')) return 'FAIL';
    if (checkStatuses.includes('BLOCKED')) return 'BLOCKED';
    if (checkStatuses.includes('NOT_VERIFIED')) return 'PARTIAL';
    return 'VERIFIED';
  }
  if (reqs.some((r) => r.status === 'PASS')) return 'PARTIAL';
  if (reqs.every((r) => r.status === 'NOT_VERIFIED')) return 'NOT_VERIFIED';
  return 'IN_PROGRESS';
}

export function initTask(baseDir, options) {
  const taskId = String(options.id || '').replace(/[^a-zA-Z0-9_-]/g, '-');
  if (!taskId) throw new Error('Task id is required.');
  const taskDir = path.join(path.resolve(baseDir), '.alphaskill', 'tasks', taskId);
  const reqList = (Array.isArray(options.reqs) ? options.reqs : options.reqs ? [options.reqs] : []).map((desc, idx) => ({
    id: `REQ-${String(idx + 1).padStart(3, '0')}`,
    description: String(desc),
    tier: 'mandatory',
    status: 'PENDING',
    verificationMethod: 'manual_review',
    evidence: '',
    repairRounds: 0
  }));

  const now = new Date().toISOString();
  const maxRepairRounds = Number(options.maxRepairRounds || 3);

  const verification = {
    schemaVersion: '1.0.0',
    taskId,
    title: options.title || taskId,
    mode: String(options.mode || 'MAINTAIN').toUpperCase(),
    status: 'PENDING',
    createdAt: now,
    updatedAt: now,
    maxRepairRounds,
    filesModified: [],
    requirements: reqList,
    checks: {
      build: { status: 'NOT_VERIFIED', command: '', summary: '' },
      unitTests: { status: 'NOT_VERIFIED', command: '', summary: '' },
      integrationTests: { status: 'NOT_VERIFIED', command: '', summary: '' },
      security: { status: 'NOT_VERIFIED', command: '', summary: '' },
      consistency: { status: 'NOT_VERIFIED', command: '', summary: '' },
      responsive: { status: 'NOT_VERIFIED', command: '', summary: '' },
      regression: { status: 'NOT_VERIFIED', command: '', summary: '' }
    },
    repairHistory: [],
    remainingIssues: [],
    limitations: []
  };

  writeFileAtomic(path.join(taskDir, 'requirements.yaml'), toYaml({
    task: { id: taskId, title: verification.title, mode: verification.mode },
    constraints: { max_repair_rounds: maxRepairRounds },
    requirements: reqList
  }) + '\n');
  writeFileAtomic(path.join(taskDir, 'implementation-plan.md'), `# Implementation Plan — ${verification.title}\n\n- **Task ID:** \`${taskId}\`\n- **Mode:** \`${verification.mode}\`\n`);
  writeFileAtomic(path.join(taskDir, 'impact-map.md'), `# Impact Map — ${verification.title}\n\n- **Task ID:** \`${taskId}\`\n`);
  writeFileAtomic(path.join(taskDir, 'change-log.md'), `# Change Log — ${verification.title}\n\n- **Task ID:** \`${taskId}\`\n`);
  writeFileAtomic(path.join(taskDir, 'verification.json'), JSON.stringify(verification, null, 2) + '\n');
  writeFileAtomic(path.join(taskDir, 'final-report.md'), `# AlphaSkill Task Report — ${verification.title}\n\nStatus: PENDING\n`);
  return { taskDir, verification };
}

export function updateRequirement(taskDir, reqId, status, evidence = '') {
  if (!VALID_REQ_STATES.has(status)) {
    throw new Error(`Invalid status '${status}'. Expected one of: ${[...VALID_REQ_STATES].join(', ')}`);
  }
  const vPath = path.join(path.resolve(taskDir), 'verification.json');
  const v = readJsonSafe(vPath);
  if (!v) throw new Error(`Task verification.json not found at ${vPath}`);
  const req = v.requirements.find((r) => r.id === reqId);
  if (!req) throw new Error(`Requirement '${reqId}' not found in ${vPath}`);
  req.status = status;
  if (evidence) req.evidence = evidence;
  v.updatedAt = new Date().toISOString();
  v.status = computeOverallStatus(v);
  writeFileAtomic(vPath, JSON.stringify(v, null, 2) + '\n');
  return v;
}

export function recordRepairRound(taskDir, reqId, { cause, fix, result }) {
  if (!VALID_REQ_STATES.has(result)) {
    throw new Error(`Invalid result status '${result}'.`);
  }
  const vPath = path.join(path.resolve(taskDir), 'verification.json');
  const v = readJsonSafe(vPath);
  if (!v) throw new Error(`Task verification.json not found at ${vPath}`);
  const req = v.requirements.find((r) => r.id === reqId);
  if (!req) throw new Error(`Requirement '${reqId}' not found.`);

  const maxRounds = v.maxRepairRounds || 3;
  if (req.repairRounds >= maxRounds && req.status !== 'PASS') {
    req.status = 'BLOCKED';
    const msg = `Repair budget exhausted (${maxRounds}/${maxRounds}) for ${reqId}; escalating to user review.`;
    if (!v.remainingIssues.includes(msg)) v.remainingIssues.push(msg);
    v.status = computeOverallStatus(v);
    v.updatedAt = new Date().toISOString();
    writeFileAtomic(vPath, JSON.stringify(v, null, 2) + '\n');
    return { escalated: true, verification: v, message: msg };
  }

  req.repairRounds += 1;
  req.status = result;
  v.repairHistory.push({
    round: req.repairRounds,
    reqId,
    timestamp: new Date().toISOString(),
    cause: String(cause || ''),
    fix: String(fix || ''),
    result
  });

  let escalated = false;
  let message = `Recorded repair round ${req.repairRounds}/${maxRounds} for ${reqId}: ${result}`;
  if (result === 'FAIL' && req.repairRounds >= maxRounds) {
    req.status = 'BLOCKED';
    escalated = true;
    message = `Repair budget exhausted (${maxRounds}/${maxRounds}) for ${reqId}; escalating to user review.`;
    v.remainingIssues.push(message);
  }

  v.updatedAt = new Date().toISOString();
  v.status = computeOverallStatus(v);
  writeFileAtomic(vPath, JSON.stringify(v, null, 2) + '\n');
  return { escalated, verification: v, message };
}

export function updateCheck(taskDir, checkName, status, command = '', summary = '') {
  if (!VALID_REQ_STATES.has(status)) throw new Error(`Invalid check status '${status}'.`);
  const vPath = path.join(path.resolve(taskDir), 'verification.json');
  const v = readJsonSafe(vPath);
  if (!v) throw new Error(`Task verification.json not found at ${vPath}`);
  v.checks[checkName] = { status, command, summary };
  v.updatedAt = new Date().toISOString();
  v.status = computeOverallStatus(v);
  writeFileAtomic(vPath, JSON.stringify(v, null, 2) + '\n');
  return v;
}

if (isMainModule(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  const action = args._[0];
  try {
    if (action === 'init') {
      const target = typeof args.flags.target === 'string' ? args.flags.target : process.cwd();
      const { taskDir } = initTask(target, {
        id: args.flags.id,
        title: args.flags.title,
        mode: args.flags.mode,
        reqs: args.flags.req,
        maxRepairRounds: args.flags['max-rounds']
      });
      console.log(`Initialized task directory: ${taskDir}`);
    } else if (action === 'update') {
      const v = updateRequirement(args.flags.task, args.flags.req, args.flags.status, args.flags.evidence || '');
      console.log(`Updated ${args.flags.req} -> ${args.flags.status} (task status: ${v.status})`);
    } else if (action === 'check') {
      const v = updateCheck(args.flags.task, args.flags.name, args.flags.status, args.flags.command || '', args.flags.summary || '');
      console.log(`Updated check ${args.flags.name} -> ${args.flags.status} (task status: ${v.status})`);
    } else if (action === 'repair') {
      const out = recordRepairRound(args.flags.task, args.flags.req, {
        cause: args.flags.cause,
        fix: args.flags.fix,
        result: args.flags.result
      });
      console.log(out.message);
      if (out.escalated) process.exit(2);
    } else {
      console.error('Usage: node scripts/verification/task-tracker.mjs <init|update|check|repair> [flags]');
      process.exit(1);
    }
    if (!exists(process.cwd())) process.exit(1);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}
