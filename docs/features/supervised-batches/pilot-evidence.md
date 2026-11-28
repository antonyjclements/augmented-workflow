# Supervised batch implementation and rehearsal evidence

## Current status — 2026-11-28

Shipping preparation is isolated on `codex/aw-manage`, based on verified remote
`main` at `9faf6565e73834859b62e9f0922cfb22a0ac54cc`. Only the aw-manage scope
and its required installer fix were transferred; unrelated working changes remain
in the source checkout. The full manage, skills, gate and installer suites pass.
Installer source discovery now accepts bare or singly wrapped releases and rejects
nested skills decoys or multiple valid roots before target writes. Trace, pin,
derived-state validation, syntax and whitespace checks pass; workflow tracing is
disabled by configuration. Synthesis inspected the absent session directory,
existing learnings and current wiki and recorded an honest no-op; active workstream
evidence was excluded. Fresh independent exact-commit review and final compliance
remain pending. No push, PR or merge has occurred in this preparation.

## Historical pre-shipping documentation snapshot — 2026-11-28

The opt-in `aw-manage` implementation is local and uncommitted on
`codex/aw-feedback`, based on `d22a65857f22fb3b0f03f194456ca7070a7e2508`.
It accepts a named queue, explicit tickets or an existing workstream; there is no
public `pilot` mode. Dedicated read-only intake, per-ticket writers and fresh
read-only reviewers are mandatory. Serial means separate contexts in sequence;
unavailable isolation blocks dispatch. The lead coordinates one existing progress
record and receives bounded evidence only. No real batch is proposed or approved.

The final corrected U5 implementation was frozen in the local manifest
`.aw/workstreams/supervised-batches-b4f18a/context-isolation/candidate-manifest-source-hash-fix.json`,
revision `sha256:23b8cff1b6f5fa88397c0ae71002b50d7e73f4d42162722c39313f69211e58a0`.
The independent recheck in `source-hash-fix-independent-review.json` beside it
verified all 16 file hashes unchanged before/after, reviewed the three-file delta
from the preceding reviewed snapshot, and reported no remaining scoped findings.
The full manage suite passed before the last type-only fix; the context suite and
focused malformed/scalar source-hash cases passed independently afterward.
This is working-file evidence, not an exact product commit or runtime trial.
The documentation reconciliation now changes documentation bytes from that
snapshot; its own scope/hashes are retained under the same workstream's
`docs-audit/` directory. Implementation hashes are checked separately.

Independent implementation review does not demonstrate a host's isolation,
live ticket intake, execution of exact-candidate review, injection resistance,
compaction behavior or token savings. The dedicated-context runtime rehearsal
remains unexecuted. The initial archive-installer discovery failure remains
unresolved/unretested here; synthesis freshness is a separate reported push blocker
(last local synthesis record: 2026-10-09; configured maximum age: 336 hours).
No full push-readiness check is claimed. No commit, push, merge, escalation,
cleanup, global installation or active-progress memory/synthesis was performed
for this documentation update.

The dated sections below preserve earlier observations, paths at the time and
measured results. Their original lead-inline and public-pilot behavior was
superseded; neither is a permitted current execution path. Initial lead review
and deterministic fixture verifiers are distinct from the later independent
implementation review and from an unperformed live host rehearsal.

## Historical initial candidate — 2026-11-27

Candidate is uncommitted on `codex/aw-feedback`, based on
`d22a65857f22fb3b0f03f194456ca7070a7e2508`. No product commit, push or real dispatch.
Repository worktree creation was denied by the sandbox; no escalation attempted.
Unrelated brand, workflow-efficiency and metrics work was preserved. AW tracking
commands appended ordinary metrics exhaust; those rows are not pilot efficacy data.

## Historical exercised entry and comparison

The initial interactive lead loaded `skills/aw-manage/SKILL.md`, followed its then-present
`pilot` route, ran the documented preview, then replayed its exact digest. Authorization came
from the user's explicit permission for a local synthetic replay. No independent
agent worker/reviewer session was dispatched; repo guidance requires sequential
main-thread work. The Node executable is a fixed fixture, not a production runner.

| Observation | One-ticket fixture baseline | Batch fixture replay |
| --- | --- | --- |
| Execution | serial A, B, C | serial B, A, C |
| Verified fixture completions | 3 | 3 |
| Measured fixture process elapsed | 388.02 ms | 376.37 ms |
| Scripted start permissions | 3 | 1 |
| Scripted blocker resolutions | 1 | 1 |
| Scripted revision acceptances | 3 | 3 |
| Observed human interventions | not measured | not measured |
| Product/main integration | none | none |

These times exclude human waits and model execution. Both variants implement the
same fixed edits and deterministic checks. Baseline always ran first; cache/order
effects and tiny tasks prevent a useful efficacy inference. The modeled start
permissions are assumptions, not observed savings. The later interactive protocol
is in `test/skills/manage-rehearsal.md`; it calls for repeated matched runs,
counterbalanced order, actual intervention logs and verified completion evidence.

Full immutable fixture SHAs, ancestry, checkout paths, events and verifier results
were retained in a local temporary `evidence.json`. Its exact local path is in the
ignored workstream record, not this portable artifact. Each candidate had a real
worktree. C began at accepted A's SHA, with ancestry and A's content checked. B
completed while A and C waited. Both fixture main refs remained at their bases.
Fresh read-only deterministic processes checked candidate contents and diff;
they are not independent AI reviewers. Lead acceptance and decisions were scripted.

## Historical checks and acceptance mapping

- `node test/skills/manage.spec.ts`: passed through the public executable entry.
  BATCH-001: preview plus missing/wrong approval exits before fixture creation;
  changed preview rejects old digest. BATCH-002: static progress-reference and
  explicit-invocation contract only. BATCH-003/004: blocked A and waiting C,
  independent B, serial execution and accepted predecessor ancestry. BATCH-004:
  injected wrong review SHA, changed candidate SHA, failed review and dirty
  candidate were rejected. BATCH-005: both main refs checked unchanged.
  BATCH-006: three verified fixture completions per variant and explicit metric limits.
- `node test/skills/consolidation.spec.ts`: passed, including 15 spec contracts,
  16 shipping contracts, 3 Git read-only recipes, 60 routing checks and 26 installer
  migration tests. These are contract/fixture checks, not agent behavior evaluation.
- `bash scripts/test-install.sh`: local install copied aw-manage metadata and
  executable, and its installed preview ran successfully. Existing functional
  checks through org-sync passed. Full script later failed in its local archive
  source-discovery path: it selected `extract/test` as the source and could not
  find `aw-version.txt`. The archive includes multiple directories named skills;
  `install.sh` chooses the first `find` result. No installer implementation changed
  here; remote/archive installation remains unverified and this failure is retained.
- `node .scripts/aw-gate.js validate`: passed. Trace annotations for the six spec
  headings validated via the helper. The helper cannot resolve test intents to an
  untracked spec in the main checkout; it was not bypassed by staging files.
  A disposable local Git fixture containing the new spec/tests passed `trace`,
  with six advisory missing-code-anchor warnings (code anchors are optional and
  production behavior is skill instructions). All six requirements have test links.
- `node --check test/skills/fixtures/manage-pilot.js`, `git diff --check`: passed
  (the fixture originally lived under the skill when first checked).
  Ruby parsed skill frontmatter and explicit-invocation metadata successfully.
  The bundled Python skill validator could not run: PyYAML is unavailable. No
  dependencies were installed or permissions escalated to work around it.

## Historical review and workflow compliance

Lead performed document review of the written spec/plan and a separate scoped
code/permission review of all candidate files. Covered correctness, acceptance
tests, simplicity, source authority, dependency invalidation, configured providers,
read-only review, agent availability, adversarial permission cases and existing
progress/closure rules. Fixed reference-checker ambiguity and inventory drift
found during verification. No remaining implementation blocker found in this scope;
review is by the implementation lead, not independent exact-commit product review.

Compliance scope: base equals HEAD above; no new committed range. Includes only
new aw-manage skill/resources, supervised-batches spec/plan/evidence, feature-index
entry, README, package test command, manage acceptance test and three inventory/
installer test updates. Excludes pre-existing user work and generated metrics.
Effective policy is acceptance-first; criteria were mapped before implementation.
README updated. Work/review/compliance providers are bundled defaults; design
hooks are disabled. No provider override was skipped. Local review/compliance
receipts describe this scoped working diff; they do not establish independent
review or an immutable product candidate. Full remote installer verification and
the unavailable Python validator are explicit exceptions, not passes. No shipping
or full pre-push gate check was requested. Publication: changes remain local.

## Historical remaining human decisions

Accept or request more work on the local candidate. Keep the ignored progress
record unless a separate explicit disposition is provided. A later real batch
needs named tickets, readable requirements and a concrete approval preview with
permissions; no such batch is approved here. Live tracker reads, concurrent agents,
fresh independent AI review, host-denied checkout fallback and real human timings
remain unverified. These limitations must stay visible in that preview.

## Follow-up: separate rehearsal tooling

After user review, removed the public `pilot` route, description and argument from
aw-manage. Moved its fixed executable to `test/skills/fixtures/manage-pilot.js`
and instructions to `test/skills/manage-rehearsal.md`. Updated README, spec, plan,
acceptance imports and installer assertions. The synthetic rehearsal remains
available as test tooling; the skill contains only supervised batch coordination.
Historical timings above describe the earlier run and are not a new measurement.

## Follow-up: private Jira/Linear selectors

Added BATCH-007 and named queue intake from an ignored, untracked root
`.aw-manager.yml`. Jira selectors accept JQL or a numeric saved filter ID; Linear
selectors accept documented fields or `customView`. The bundled Ruby reader
validates local data only, emits a config hash and selected request, and does not
query trackers or dispatch work. Schema, setup and connector limits are in
`skills/aw-manage/references/queues.md`. No user-specific queue file was created.

`npm run manage:test` passed with `test/skills/manage-config.spec.ts` and the
existing synthetic acceptance. Reader tests exercise each selector, explicit/
default/sole queue choice, limits 1 and 100, and unchanged file contents. Injected
missing/ambiguous selections, bad YAML, duplicate keys, aliases, unsafe tags,
unsupported versions/keys, conflicting selectors, invalid limits/priority, JQL
in a numeric saved-filter field, tracked/unignored files, symlinks and non-root
locations all failed with the expected diagnostic. Ruby syntax, diff whitespace
and docs validation passed. No credentials or tracker calls were used.

Scoped lead review/compliance used the same base/HEAD and uncommitted context as
above, limited to this addition: skill/schema/reader, spec/plan/evidence, README,
root ignore rule, package test command and config test. Acceptance-first mapping
was written in U4 before implementation. Review reconciled query-detail privacy
and opaque saved-view handling. Config is data, not authority: previews freeze
membership, removed candidates pause and new matches need approval; explicit IDs
remain usable without config. No independent reviewer or live tracker integration
was exercised. Prior archive-installer/Python-validator limitations remain; those
unaffected broad checks were not repeated for this scoped addition.

## Follow-up: dedicated contexts and bounded ingestion — 2026-11-28

BATCH-008/U5 replaces lead-side substantive intake and inline writer fallback.
The skill now requires dedicated read-only intake, one isolated aw-work writer
per ticket and a fresh independent reviewer for every exact revision. Serial
fallback means separate sessions run sequentially; unavailable separate contexts
block dispatch. Worktrees do not satisfy context isolation. Detailed evidence
stays beside the existing workstream record; only its coordinator writes progress.
No active-progress memory/synthesis or automatic user-owned chats/global memory.

`references/contexts.md` defines minimal handoffs without lead/sibling transcripts,
role/unit/revision/host-context correlation, untrusted-source boundaries, ten-item
intake pages preserving limits up to 100, and visible checkpoints after 16 packets
or 64 KiB. Host compaction or an explicitly approved fresh coordinator handoff
is required to continue; no claim that old context is erased. The stateless
`validate-return.js` checks bounded JSON returns before ingestion, rejects unknown
fields/identity mismatches and emits a small rejection with a trusted local
evidence pointer for malformed/oversized input. It does not create sessions,
execute work, verify artifact truth or authorize actions.

`npm run manage:test` passed (queue configuration, context packet contracts and
existing synthetic acceptance). Negative cases include wrong role/unit/revision/
context, writer/reviewer identity collision, unknown permission fields, hidden
failure status, malformed and oversized payloads with a raw sentinel suppressed
from diagnostics. Blocked/failed/overflow packets retain explicit reasons; ten
bounded intake pages model 100 candidates. Source instructions to bypass approval
remain string data in the validator; this is not proof that an agent resists them.
Node/Ruby syntax, 1,477-word skill budget, whitespace and `aw-gate validate` passed.
The dedicated-context host rehearsal is documented but not executed. No real
tracker batch, publication, global install, escalation or product commit occurred.

Acceptance mapping was added before implementation. Scoped self-review checked
approval snapshots, exact predecessor SHAs, minimal handoffs, failure visibility,
configured providers, one coordinator and no inline fallback. A parent-coordinated
fresh review remains separate. Candidate hashes describe uncommitted working files,
not exact-commit evidence. No host automation, security guarantee or token savings
are established by these contract tests. The earlier synthetic process timings
remain historical and do not measure this change.

### Fresh-review correction: input and output revision correlation

Fresh independent review found that preallocating a writer's output revision
incorrectly rejected a valid base A → candidate B change. The return protocol now
keeps writer `revision` bound to its assigned input/base and carries a separately
typed `candidate_revision` proposal. That proposal remains unverified. Within the
existing fresh reviewer session, mandatory read-only checks verify allocated
repository/checkout and candidate object identity, approved base ancestry, dirty
state and actual evidence before exact-target review; mismatches fail without
silent retargeting. No new role, production runner or trust in writer assertions.

Targeted context contracts pass for base A → B, stale base rejection, reviewer
exact-candidate matching and unknown candidate syntax. A real disposable local
Git rehearsal accepts a matching candidate, rejects a wrong writer candidate
claim against checkout HEAD and rejects a dirty checkout. The checker deliberately
accepts a syntactically valid wrong candidate proposal: independent verification,
not packet syntax, detects that error. This does not prove a live host reviewer
performs the checks. Node syntax and whitespace checks passed; skill is 1,521 words.
The corrected snapshot requires a new parent-coordinated frozen review manifest.

Final independent review confirmed the input/output revision correction and found
one remaining type-coercion defect: an intake `source_hash` array containing one
valid hash passed the regular expression. The validator now requires a string
before matching. The focused regression rejects that array and preserves valid
scalar hashes; context contracts, Node syntax and whitespace checks passed.

The fresh independent recheck then verified the final corrected snapshot and
reported no remaining scoped findings, as identified in Current status above.
The earlier review's source-hash finding is resolved; runtime and push-readiness
limitations remain separate from that implementation result.
