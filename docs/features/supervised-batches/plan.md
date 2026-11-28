---
status: active
created: 2026-11-27
origin: user request; docs/features/supervised-batches/spec.md
depth: lightweight
---

# Supervised batch implementation plan

## Current handoff — 2026-11-28

Shipping preparation now uses an isolated `codex/aw-manage` checkout based on
verified remote `main` at `9faf6565e73834859b62e9f0922cfb22a0ac54cc`.
The required archive source-discovery fix and its negative fixtures pass the full
installer suite. Manage, skills and gate suites also pass. Synthesis inspected
eligible sources and recorded a no-op without ingesting active progress.
Fresh independent exact-commit review and final compliance precede publication;
no real batch is approved. Details and historical exceptions remain in
`docs/features/supervised-batches/pilot-evidence.md`.

### Historical implementation handoff

U1–U5 are implemented locally and remain uncommitted at base
`d22a65857f22fb3b0f03f194456ca7070a7e2508`. The current skill exposes queue,
explicit-ticket and workstream entrypoints; rehearsal is separate test tooling.
U5's final corrected implementation snapshot received independent review with no
remaining scoped findings. See `docs/features/supervised-batches/pilot-evidence.md`
for the snapshot identity, historical checks and current limitations. Documentation
reconciliation follows that implementation snapshot; it does not change code,
defaults or dispatch authority. No real batch or publication is approved.

## Scope and decisions

Add one explicit opt-in skill and a fixed synthetic rehearsal. Keep production
coordination instruction-led; the executable is a fixture replay, never a ticket
runner. No new workflow config key, local backlog, dependencies, tracker API or
default aw-work change. Private `.aw-manager.yml` supplies tracker selectors.
Apply acceptance-first and the coding, traceability and guard-verification standards.
Reuse aw-work progress and review/compliance routing. Preserve unrelated changes.

## Units and acceptance mapping

- U1: `skills/aw-manage/SKILL.md` and explicit-invocation metadata. Covers
  BATCH-001–005. Review concrete approval, source availability, checkout ownership,
  revision handoff, current review evidence and provider permission boundaries.
- U2 (after U1): fixed `test/skills/fixtures/manage-pilot.js`, rehearsal instructions at
  `test/skills/manage-rehearsal.md` and
  `test/skills/manage.spec.ts`. Covers BATCH-001,003–006. Exercise the test fixture
  command with no approval and bad approval; assert no fixture creation. Replay in
  disposable Git worktrees with A blocked, B independent, A accepted then C; verify
  accepted ancestry and frozen main. Negative-test stale approval and review.
- U3 (after U2): README, feature index, installer inventory assertion and rehearsal
  evidence. Cover BATCH-002,006 via scoped document/code review and compliance.
  Compare matched serial fixture workloads with scripted intervention counts,
  verified completions and elapsed time. Report agent behavior as unverified.

## Local filter configuration

U4 — Local queue configuration (BATCH-007): add the schema and setup guidance under
`skills/aw-manage/references/queues.md`, a read-only Ruby validator at
`skills/aw-manage/scripts/read-config.rb`, and intake routing in the skill. Add a
narrow root ignore rule and README usage. Test via
`test/skills/manage-config.spec.ts`: Jira JQL/saved filter, Linear fields/saved view,
explicit/default/sole queue selection, missing/ambiguous queues, invalid YAML and
version, unsupported keys, conflicting selectors, bad limits, tracked/unignored
config and unchanged input files. Tests use disposable local Git fixtures, no
credentials. Review snapshot approval, pagination/unsupported connector behavior,
empty results and no auto-refill manually; live tracker behavior stays unverified.

## Context isolation

U5 — Dedicated context boundaries (BATCH-001–005,007,008): first update the living
spec and this acceptance mapping, then replace lead-side intake and inline writer
fallback in `skills/aw-manage/SKILL.md`. Add a progressively loaded context/return
contract reference and a small stateless bounded-packet validator under the skill.
Keep queue schema/reader behavior, approval snapshots, exact dependency SHAs and
the one aw-work progress coordinator. No production runner, queue store or global
installation. Update README, rehearsal and evidence for the new boundary.

Acceptance-first checks in `test/skills/manage-context.spec.ts`: valid role-specific
returns; wrong role/unit/revision/context; writer/reviewer identity collision;
writer input/base to new candidate output, stale base, exact reviewer candidate
matching and a local Git candidate-identity mismatch rehearsal;
oversized, malformed and extra-field returns; blocked/failed/overflow evidence
remaining visible; source text attempting approval bypass treated only as data.
Cover ten-candidate pages with the existing 100-ticket config limit, cumulative
packet/byte checkpoint thresholds and no automatic user-chat/global-memory writes.
Static skill checks cover dedicated intake/writer/fresh reviewer, no conversation
inheritance, dedicated-only serial mode and blocked hosts. The repeatable manual
rehearsal in `test/skills/manage-rehearsal.md` covers real host context IDs, minimal
handoffs, malicious sources, revision restart and non-ingestion of raw evidence.
Run the new test, existing `manage:test`, Ruby/JS syntax, word budget, reference
existence and whitespace checks; review the scoped candidate diff. Parent coordinates
the progress checkpoint and fresh independent review; no real batch is authorized.

## Verification and limits

Historical checks and exceptions are recorded in the evidence document rather
than implied by this plan. The full manage suite passed before the final narrow
source-hash type fix; the context suite and focused type cases independently
passed afterward. Installer archive discovery and stale synthesis remain reported
push-readiness blockers; broad checks have not been rerun by documentation work.
The unavailable Python/PyYAML skill validator is an explicit historical exception;
repository-native YAML validation is available. Do not claim any skipped check passed.

For a future implementation change, run the applicable manage contracts, syntax,
reference/budget and docs checks; broaden to installer/trace checks when affected.
Run the synthetic rehearsal through its documented test command;
the skill exposes only batch coordination. Dedicated sessions must be supported and
authorized by the host; otherwise record blocked dispatch, never inline execution.
Static/fixture checks do not prove live host isolation or prompt-injection security.
Do not stamp exact-commit candidate evidence for uncommitted product changes.

## Handoff and deferred work

Stop before real dispatch. Next human decision: accept the local implementation
and retained progress record, then separately approve a concrete real batch and
permissions. Concurrent host evaluation and live tracker intake are deferred.
