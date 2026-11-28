// Executable fixture contracts; interactive agent behavior remains separate.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const pilot = require('./fixtures/manage-pilot.js');
const entry = path.resolve(__dirname, 'fixtures/manage-pilot.js');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-manage-acceptance-'));

// @spec:BATCH-002 — Static continuity contract, not agent behavior proof.
const skill = fs.readFileSync(path.resolve(__dirname, '../../skills/aw-manage/SKILL.md'), 'utf8');
assert.match(skill, /one lead-owned workstream/);
for (const file of ['progress-tracking.md', 'progress-template.md']) {
  assert(skill.includes(file));
  assert(fs.existsSync(path.resolve(__dirname, '../../skills/aw-work/references', file)));
}
assert.match(fs.readFileSync(path.resolve(__dirname, '../../skills/aw-manage/agents/openai.yaml'), 'utf8'),
  /allow_implicit_invocation: false/);

function invoke(args) {
  return spawnSync(process.execPath, [entry, ...args], { encoding: 'utf8',
    env: { ...process.env, TMPDIR: temp, TMP: temp, TEMP: temp } });
}

// @spec:BATCH-001, BATCH-006 — Public preview/barrier, with no side effects.
const previewRun = invoke(['preview']);
assert.equal(previewRun.status, 0, previewRun.stderr);
const preview = JSON.parse(previewRun.stdout);
assert.equal(preview.dispatched, false);
for (const args of [[], ['replay'], ['replay', '--approve-synthetic', 'wrong']]) {
  const result = invoke(args);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /usage:|approval missing or stale/);
}
assert.deepEqual(fs.readdirSync(temp), []);
const changed = structuredClone(pilot.batch);
changed.tickets[0].value = 'scope changed';
assert.throws(() => pilot.requireApproval(preview.approval_digest, changed), /stale/);

// @spec:BATCH-003, BATCH-004 — Blocked A cannot release C; independent B proceeds.
const accepted = new Map();
const blocked = new Set(['SYN-A']);
assert.equal(pilot.eligible(pilot.batch.tickets[0], accepted, blocked), false);
assert.equal(pilot.eligible(pilot.batch.tickets[1], accepted, blocked), true);
assert.equal(pilot.eligible(pilot.batch.tickets[2], accepted, blocked), false);

// @spec:BATCH-003, BATCH-004, BATCH-005, BATCH-006 — Intended executable entrypoint.
const replay = invoke(['replay', '--approve-synthetic', preview.approval_digest]);
assert.equal(replay.status, 0, replay.stderr);
const report = JSON.parse(replay.stdout);
for (const run of [report.baseline, report.batch]) {
  assert.equal(run.mode, 'serial');
  assert.equal(run.verified_fixture_completions, 3);
  assert.equal(run.main_after, run.base);
  assert.equal(run.observed_human_interventions, null);
  assert(run.elapsed_ms > 0);
  const a = run.results.find(r => r.id === 'SYN-A');
  const c = run.results.find(r => r.id === 'SYN-C');
  assert.equal(c.predecessor, a.candidate);
  assert.equal(c.base, a.candidate);
  const ancestry = spawnSync('git', ['merge-base', '--is-ancestor', a.candidate, c.candidate], { cwd: c.checkout });
  assert.equal(ancestry.status, 0);
  assert.equal(spawnSync('git', ['rev-parse', 'main'], { cwd: c.checkout, encoding: 'utf8' }).stdout.trim(), run.base);
}
assert.deepEqual(report.batch.results.map(r => r.id), ['SYN-B', 'SYN-A', 'SYN-C']);
assert.deepEqual(report.baseline.results.map(r => r.id), ['SYN-A', 'SYN-B', 'SYN-C']);

// @spec:BATCH-004 — Inject stale revision, failed review and dirty candidate.
const candidate = report.batch.results[0];
assert.throws(() => pilot.accept(candidate.checkout, candidate.candidate,
  { ...candidate.evidence, candidate: report.batch.base }), /revision mismatch/);
assert.throws(() => pilot.accept(candidate.checkout, report.batch.base,
  { ...candidate.evidence, candidate: report.batch.base }), /changed after review/);
assert.throws(() => pilot.accept(candidate.checkout, candidate.candidate,
  { ...candidate.evidence, result: 'failed' }), /did not pass/);
fs.writeFileSync(path.join(candidate.checkout, 'unreviewed.txt'), 'extra');
assert.throws(() => pilot.accept(candidate.checkout, candidate.candidate, candidate.evidence), /dirty after review/);
assert(fs.existsSync(path.join(report.fixture, 'evidence.json')));
console.log(`Synthetic acceptance passed; retained evidence: ${report.fixture}/evidence.json`);
