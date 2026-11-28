#!/usr/bin/env node
'use strict';

// Test tooling only: fixed fixture replay, no real agent dispatch or cleanup.
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

const batch = {
  name: 'aw-manage-synthetic-v1',
  source: 'fixed fixture; no live tickets',
  mode: 'serial; scripted writer and fresh deterministic reviewer process',
  tickets: [
    { id: 'SYN-A', file: 'greeting.txt', value: 'Hello from A\n', depends: [] },
    { id: 'SYN-B', file: 'colour.txt', value: 'Blue from B\n', depends: [] },
    { id: 'SYN-C', file: 'summary.txt', value: 'Hello from A\nSummary from C\n', depends: ['SYN-A'] },
  ],
  actions: ['create a temporary fixture repository', 'local fixture commits',
    'fixture worktrees', 'read-only revision checks', 'retain fixture evidence'],
  excluded: ['real dispatch', 'trackers', 'network', 'background launches',
    'escalation', 'push', 'merge', 'release', 'cleanup'],
  evidence: ['exact base/candidate SHA', 'dependency ancestry', 'fresh process content/diff check',
    'frozen main', 'scripted decision counts', 'fixture elapsed milliseconds'],
};

function digest(value) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

function requireApproval(token, preview = batch) {
  assert.equal(token, digest(preview), 'synthetic approval missing or stale; preview again');
}

function eligible(ticket, accepted, blocked) {
  return !blocked.has(ticket.id) && ticket.depends.every(id => accepted.has(id));
}

function git(cwd, ...args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8',
    env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: os.devNull,
      GIT_TERMINAL_PROMPT: '0' } });
  assert.equal(result.status, 0, result.stderr || `git ${args[0]} failed`);
  return result.stdout.trim();
}

// This verifier deliberately runs in a new process and reads immutable Git data.
// It is a deterministic fixture oracle, NOT an independent AI review.
function review(cwd, base, candidate, ticket) {
  const code = `
    const assert = require('node:assert/strict');
    const { execFileSync } = require('node:child_process');
    const [base, sha, file, value] = process.argv.slice(1);
    const git = (...args) => execFileSync('git', args, {encoding:'utf8'});
    assert.equal(git('rev-parse','HEAD').trim(), sha);
    assert.equal(git('status','--porcelain').trim(), '');
    assert.equal(git('show', sha + ':' + file), value);
    assert.deepEqual(git('diff','--name-only',base,sha).trim().split('\\n'), [file]);
    process.stdout.write(JSON.stringify({candidate:sha,base,result:'pass',
      reviewer:'fresh deterministic process; agent reviewer simulated'}));
  `;
  const result = spawnSync(process.execPath, ['-e', code, base, candidate, ticket.file, ticket.value],
    { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

function accept(cwd, candidate, evidence) {
  assert.equal(evidence.result, 'pass', 'review did not pass');
  assert.equal(evidence.candidate, candidate, 'review revision mismatch');
  assert.equal(git(cwd, 'rev-parse', 'HEAD'), candidate, 'candidate changed after review');
  assert.equal(git(cwd, 'status', '--porcelain'), '', 'candidate dirty after review');
}

function replay(root, variant) {
  const start = performance.now();
  const repo = path.join(root, variant);
  fs.mkdirSync(repo);
  git(repo, 'init', '-b', 'main');
  git(repo, 'config', 'user.name', 'Synthetic Pilot');
  git(repo, 'config', 'user.email', 'pilot@example.invalid');
  git(repo, 'config', 'core.hooksPath', os.devNull);
  git(repo, 'config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(repo, 'fixture.txt'), 'Disposable AW pilot\n');
  git(repo, 'add', 'fixture.txt');
  git(repo, 'commit', '-m', 'fixture base');
  const base = git(repo, 'rev-parse', 'HEAD');
  const accepted = new Map();
  const blocked = new Set(['SYN-A']);
  const events = [];
  const results = [];
  const [a, b, c] = batch.tickets;
  assert.equal(eligible(a, accepted, blocked), false);
  assert.equal(eligible(c, accepted, blocked), false);
  events.push('SYN-A blocked: scripted wording decision; SYN-C waiting');

  function run(ticket) {
    assert(eligible(ticket, accepted, blocked), `${ticket.id} must wait`);
    const predecessor = ticket.depends.length ? accepted.get('SYN-A') : null;
    const from = predecessor || base;
    const checkout = path.join(root, `${variant}-${ticket.id}`);
    git(repo, 'worktree', 'add', '-b', `pilot/${ticket.id}`, checkout, from);
    if (predecessor) git(checkout, 'merge-base', '--is-ancestor', predecessor, 'HEAD');
    events.push(`${ticket.id} writer started at ${from}`);
    if (ticket.id === 'SYN-C') {
      assert.equal(fs.readFileSync(path.join(checkout, a.file), 'utf8'), a.value);
    }
    fs.writeFileSync(path.join(checkout, ticket.file), ticket.value);
    git(checkout, 'add', ticket.file);
    git(checkout, 'commit', '-m', ticket.id);
    const candidate = git(checkout, 'rev-parse', 'HEAD');
    const evidence = review(checkout, from, candidate, ticket);
    accept(checkout, candidate, evidence);
    accepted.set(ticket.id, candidate); // Scripted lead acceptance, not human acceptance.
    results.push({ id: ticket.id, checkout, base: from, candidate,
      predecessor, evidence, implementation: 'complete', verification: 'fixture oracle passed' });
    events.push(`${ticket.id} accepted by scripted lead`);
  }

  if (variant === 'batch') {
    run(b); // Independent progress while A's decision remains unresolved.
    assert.equal(accepted.has('SYN-A'), false);
    assert.equal(eligible(c, accepted, blocked), false);
  }
  events.push('scripted human resolves SYN-A wording');
  blocked.delete(a.id);
  run(a);
  if (variant === 'baseline') run(b);
  run(c);
  assert.equal(git(repo, 'rev-parse', 'main'), base, 'no auto-merge');
  assert.equal(git(repo, 'status', '--porcelain'), '');
  return { variant, mode: 'serial', base, main_after: base, events, results,
    verified_fixture_completions: results.length,
    observed_human_interventions: null,
    scripted_decision_model: { start_permissions: variant === 'batch' ? 1 : 3,
      blocker_resolutions: 1, revision_acceptances: 3 },
    elapsed_ms: Math.round((performance.now() - start) * 100) / 100 };
}

function main(args) {
  if (args.length === 1 && args[0] === 'preview') {
    console.log(JSON.stringify({ batch, approval_digest: digest(batch), dispatched: false }, null, 2));
    return;
  }
  assert(args.length === 3 && args[0] === 'replay' && args[1] === '--approve-synthetic',
    'usage: pilot.js preview | replay --approve-synthetic <preview-digest>');
  requireApproval(args[2]); // Must happen BEFORE mkdir, Git or any writer.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-manage-pilot-'));
  const report = { kind: 'synthetic replay; no real batch approval', approval_digest: args[2],
    fixture: root, baseline: replay(root, 'baseline'), batch: replay(root, 'batch'),
    limits: ['Roles and human decisions scripted; not interactive agent evidence',
      'Elapsed time measures fixture processes, not human or agent throughput',
      'Fresh oracle processes are not independent AI reviewers',
      'No parallel agent or live tracker exercised; no efficacy claim',
      'Fixture retained; no automatic cleanup or real dispatch'] };
  fs.writeFileSync(path.join(root, 'evidence.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
}

if (require.main === module) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { batch, digest, requireApproval, eligible, accept };
