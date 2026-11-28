// @spec:BATCH-007 — Exercise the shipped reader without tracker credentials.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '../..');
const reader = path.join(root, 'skills/aw-manage/scripts/read-config.rb');
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-manager-config-'));
const file = path.join(fixture, '.aw-manager.yml');
function git(...args) {
  const result = spawnSync('git', args, { cwd: fixture, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
git('init', '-q');
const ignore = '/.aw-manager.yml\n';
assert(fs.readFileSync(path.join(root, '.gitignore'), 'utf8').split('\n').includes(ignore.trim()));
fs.writeFileSync(path.join(fixture, '.gitignore'), ignore);
function invoke(queue) {
  return spawnSync('ruby', [reader, '--repo', fixture, ...(queue ? ['--queue', queue] : [])], { encoding: 'utf8' });
}
function invalid(source, message, queue) {
  fs.writeFileSync(file, source);
  const result = invoke(queue);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, message);
  assert.equal(result.stdout, '');
  assert.equal(fs.readFileSync(file, 'utf8'), source);
}
assert.match(invoke().stderr, /missing .aw-manager.yml/);
const config = {
  version: 1, default_queue: 'ready', queues: {
    ready: { provider: 'linear', filter: { team: 'AW', label: 'aw-ready', assignee: 'me', priority: 0 } },
    view: { provider: 'linear', filter: { customView: 'https://linear.app/example/view/ready-123', state: 'Todo' } },
    jira: { provider: 'jira', filter: { jql: 'project = AW AND labels = "aw-ready" ORDER BY Rank ASC' } },
    saved: { provider: 'jira', filter: { saved_filter: '10001' }, max_tickets: 3 },
  },
};
const raw = JSON.stringify(config); // JSON is also safe YAML; exercise YAML below.
fs.writeFileSync(file, raw);
for (const name of Object.keys(config.queues)) {
  const result = invoke(name);
  assert.equal(result.status, 0, result.stderr);
  const selected = JSON.parse(result.stdout);
  assert.equal(selected.queue, name);
  assert.equal(selected.config_sha256, createHash('sha256').update(raw).digest('hex'));
  assert.equal(selected.max_tickets, name === 'saved' ? 3 : 10);
  assert.deepEqual(selected.request, name === 'saved' ? { jql: 'filter = 10001' } : config.queues[name].filter);
}
assert.equal(JSON.parse(invoke().stdout).queue, 'ready');
assert.equal(fs.readFileSync(file, 'utf8'), raw);
for (const limit of [1, 100]) {
  const boundary = structuredClone(config);
  boundary.queues.ready.max_tickets = limit;
  fs.writeFileSync(file, JSON.stringify(boundary));
  assert.equal(JSON.parse(invoke().stdout).max_tickets, limit);
}
fs.writeFileSync(file, raw);
assert.equal(git('ls-files', '--', '.aw-manager.yml'), '');
assert.equal(git('status', '--porcelain'), '?? .gitignore\n');
const sole = 'version: 1\nqueues:\n  only:\n    provider: jira\n    filter:\n      jql: "project = AW"\n';
fs.writeFileSync(file, sole);
assert.equal(JSON.parse(invoke().stdout).queue, 'only');
invalid(raw, /unknown queue/, 'absent');
const ambiguous = structuredClone(config); delete ambiguous.default_queue;
invalid(JSON.stringify(ambiguous), /multiple queues/);
invalid('version: [', /invalid YAML/);
invalid('version: 1\nversion: 2\n', /duplicate YAML keys/);
invalid('queues: &q {}\ncopy: *q', /invalid YAML/);
invalid('--- !ruby/object:Object {}', /invalid YAML/);
for (const [change, error] of [
  [c => c.version = 2, /unsupported configuration version/],
  [c => c.default_queue = 'absent', /unknown default_queue/],
  [c => c.run = 'anything', /unsupported configuration keys/],
  [c => c.queues.ready.filter.labels = ['aw-ready'], /unsupported Linear filter keys/],
  [c => c.queues.ready.filter.priority = 5, /invalid Linear priority/],
  [c => c.queues.ready.filter = {}, /must not be empty/],
  [c => c.queues.ready.max_tickets = 0, /max_tickets/],
  [c => c.queues.ready.max_tickets = 101, /max_tickets/],
  [c => c.queues.ready.provider = 'other', /provider must be/],
  [c => c.queues.jira.filter.saved_filter = 10001, /exactly one selector/],
  [c => c.queues.saved.filter.saved_filter = '10001 OR project = OTHER', /positive numeric ID/],
]) {
  const changed = structuredClone(config); change(changed);
  invalid(JSON.stringify(changed), error);
}
invalid('version: 1.0\nqueues: {}', /unsupported configuration version/);
const nested = path.join(fixture, 'nested');
fs.mkdirSync(nested);
fs.writeFileSync(path.join(nested, '.aw-manager.yml'), raw);
const nonroot = spawnSync('ruby', [reader, '--repo', nested], { encoding: 'utf8' });
assert.notEqual(nonroot.status, 0);
assert.match(nonroot.stderr, /repository root/);
fs.writeFileSync(file, raw);
fs.writeFileSync(path.join(fixture, '.gitignore'), '');
assert.match(invoke().stderr, /must be ignored/);
fs.writeFileSync(path.join(fixture, '.gitignore'), ignore);
git('add', '-f', '.aw-manager.yml');
assert.match(invoke().stderr, /configuration is tracked/);
const symlinkFixture = fs.mkdtempSync(path.join(os.tmpdir(), 'aw-manager-symlink-'));
fs.symlinkSync(file, path.join(symlinkFixture, '.aw-manager.yml'));
const symlink = spawnSync('ruby', [reader, '--repo', symlinkFixture], { encoding: 'utf8' });
assert.notEqual(symlink.status, 0);
assert.match(symlink.stderr, /non-symlink/);
console.log(`Queue config acceptance passed; retained local fixture: ${fixture}`);
