#!/usr/bin/env node
'use strict';

// @spec BATCH-008 — Stateless bounds/correlation check; not host isolation proof.
const fs = require('node:fs');
const MAX_BYTES = 8192;
const roles = ['intake', 'writer', 'reviewer'];
const statuses = ['ok', 'blocked', 'failed', 'overflow'];
const revision = /^(?:[a-f0-9]{40}|sha256:[a-f0-9]{64})$/;
const identity = /^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/;
const identifier = value => typeof value === 'string' && identity.test(value);
const bytes = value => Buffer.byteLength(value, 'utf8');
const short = (value, limit) => typeof value === 'string' && value.trim().length > 0 && bytes(value) <= limit;
const artifact = value => typeof value === 'string' &&
  /^\.aw\/workstreams\/[A-Za-z0-9][A-Za-z0-9_-]*\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(value) &&
  !value.endsWith('/progress.md') && bytes(value) <= 240;
function requireThat(condition, reason) { if (!condition) throw new Error(reason); }
function keys(value, allowed) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === allowed.length && allowed.every(key => Object.hasOwn(value, key));
}
function expectation(value) {
  requireThat(value && roles.includes(value.role) && identifier(value.context_id) &&
    identifier(value.unit_id) && revision.test(value.revision) && artifact(value.evidence) &&
    Array.isArray(value.forbidden_context_ids) && value.forbidden_context_ids.every(id => typeof id === 'string'),
  'invalid trusted expectation');
}
function validate(packet, expected) {
  expectation(expected);
  requireThat(bytes(JSON.stringify(packet)) <= MAX_BYTES, 'return exceeds byte limit');
  const allowed = ['version', 'role', 'context_id', 'unit_id', 'revision', 'status', 'summary', 'failures', 'evidence'];
  if (expected.role === 'intake') allowed.push('candidates');
  if (expected.role === 'writer') allowed.push('candidate_revision');
  requireThat(keys(packet, allowed) && packet.version === 1, 'invalid return shape');
  for (const field of ['role', 'context_id', 'unit_id', 'revision', 'evidence']) {
    requireThat(packet[field] === expected[field], `return ${field} mismatch`);
  }
  requireThat(!expected.forbidden_context_ids.includes(packet.context_id), 'context is not independent');
  requireThat(statuses.includes(packet.status) && short(packet.summary, 1200), 'invalid status or summary');
  requireThat(Array.isArray(packet.failures) && packet.failures.length <= 8 &&
    packet.failures.every(reason => short(reason, 200)), 'invalid failure reasons');
  requireThat(packet.status === 'ok' ? packet.failures.length === 0 : packet.failures.length > 0,
    'failure status/reasons disagree');
  if (expected.role === 'writer') {
    requireThat(typeof packet.candidate_revision === 'string' && revision.test(packet.candidate_revision) ||
      packet.status !== 'ok' && packet.candidate_revision === null, 'invalid candidate revision');
  }
  if (expected.role === 'intake') {
    requireThat(Array.isArray(packet.candidates) && packet.candidates.length <= 10, 'invalid candidate page');
    const ids = new Set();
    for (const candidate of packet.candidates) {
      requireThat(keys(candidate, ['id', 'unit_id', 'source_hash', 'summary', 'blocked']) &&
        short(candidate.id, 128) && identifier(candidate.unit_id) && typeof candidate.source_hash === 'string' &&
        revision.test(candidate.source_hash) &&
        short(candidate.summary, 240) && typeof candidate.blocked === 'boolean' && !ids.has(candidate.id),
      'invalid candidate summary');
      requireThat(packet.status !== 'ok' || !candidate.blocked, 'blocked candidate requires visible failure status');
      ids.add(candidate.id);
    }
  }
  return packet;
}
function rejected(expected, reason) {
  return { accepted: false, status: 'failed', reason, evidence: artifact(expected?.evidence) ? expected.evidence : null };
}
function readBounded(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const buffer = Buffer.alloc(MAX_BYTES + 1);
    const length = fs.readSync(fd, buffer, 0, buffer.length, 0);
    requireThat(length <= MAX_BYTES, 'return exceeds byte limit');
    return JSON.parse(buffer.subarray(0, length).toString('utf8'));
  } finally { fs.closeSync(fd); }
}
if (require.main === module) {
  let expected;
  try {
    requireThat(process.argv.length === 4, 'usage: validate-return.js <packet> <trusted-expectation>');
    expected = readBounded(process.argv[3]);
    expectation(expected);
    const packet = validate(readBounded(process.argv[2]), expected);
    process.stdout.write(`${JSON.stringify({ accepted: true, packet })}\n`);
  } catch (error) {
    // Fixed diagnostics only: never echo parser errors, source paths or payloads.
    const reason = error instanceof SyntaxError ? 'malformed JSON return/expectation' :
      /^(return |invalid |context |failure |blocked |usage:)/.test(error.message) ? error.message : 'cannot read return/expectation';
    process.stdout.write(`${JSON.stringify(rejected(expected, reason))}\n`);
    process.exitCode = 1;
  }
}
module.exports = { validate, MAX_BYTES };
