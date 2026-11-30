# Augmented Workflow

Augmented Workflow is a lightweight repo-native operating model for teams using coding agents on real, long-lived codebases. It keeps product intent, standards, decisions, corrections, and session memory versioned with the code, so agents and humans can pick up work without losing context.

This repo installs the same operating model into any codebase:

- living specs for product intent
- indexed standards for how the team works
- immutable decisions for why choices were made
- retrospective learnings so agent corrections compound over time

The goal is not to adopt a framework. The goal is to make your repo the source of truth that agents read from and write back to.

## When to use this

The workflow pays back most on mature, multi-quarter, multi-contributor codebases. The discipline cost is front-loaded; the value is back-loaded. On a brand-new project there is nothing to synthesize yet.

That said, some parts of the system pay back from the start:

- **Decisions and session logs** are worth capturing immediately — even on a new project, the cost of reconstructing "why did we choose X?" is real and arrives sooner than expected.
- **Learnings and synthesis** start paying back after 4–8 sessions, once patterns emerge across sessions and `aw-synthesize-memory` has material to work with.
- **Context wiki and standards** earn their keep around the two-month mark or when a second contributor joins and shared context becomes a bottleneck.

Install the workflow on any project. Start with decisions and session logs. Let the rest earn its place as the project matures.

For work spanning sessions, `aw-work` keeps a local progress record at
`.aw/workstreams/<workstream-id>/progress.md`, with stable unit IDs, next action
and evidence. Resume with its ID or exact path; the agent reconciles live context
before continuing. Every repository install adds `/.aw/workstreams/` to
`.gitignore`, independently of optional gates. These records have no Git backup
and require an explicit handoff between worktrees. Closure asks for acceptance
and a separate keep/export/remove choice; completion alone retains the file.
See [local workstream guidance](docs/workflow/README.md#local-workstream-progress).

For an explicitly requested batch, use `aw-manage queue <name>` with Jira/Linear
filters in an ignored, untracked root `.aw-manager.yml`, or pass ticket IDs/links.
Resume an approved snapshot with `aw-manage <workstream-id-or-path>`.
It previews dependencies, allowed actions and evidence, then waits for approval
before dispatching through `aw-work`. Dedicated read-only intake, one isolated
writer per ticket and a fresh independent reviewer keep substantive work out of
the lead session. The lead uses only validated result packets with local evidence
pointers to advance the batch. If the host also delivers native completion
messages, they are notifications only, not evidence or approval. The lead
handles approval, scheduling and compact progress in the same local record.
Serial fallback runs dedicated sessions sequentially. Without separate context
capability, dispatch is blocked; a worktree alone does not isolate context. `aw-ready`
indicates eligibility; it does not authorize work. No queue patch or Herdr is needed.
The file supports named queues using Jira JQL/saved filter IDs or Linear filter
fields/saved views. See the [schema and examples](skills/aw-manage/references/queues.md).
Filter results become a named snapshot for approval; later matches are not
automatically authorized. No user-specific filter file is installed or committed.
See the [context and return contract](skills/aw-manage/references/contexts.md) for
minimal handoffs, bounded intake pages and cumulative context checkpoints. These
procedures and packet checks do not prove live host isolation or token savings.
Approval freezes membership and exact permissions; there is no automatic refill,
tracker write, integration or publication. Local commits and dependency
materialization need explicit batch permission. Writers propose a candidate
separately from their assigned base; fresh reviewers verify its checkout/object,
ancestry, dirty state and evidence before reviewing that exact target. Ordinary
one-ticket work still uses `aw-work`, with the existing workflow providers, test
policy and gates. No new required workflow key or default is introduced.

Load [the candidate skill](skills/aw-manage/SKILL.md) directly from this checkout
until installed. A separate credential-free test fixture is available for rehearsal:

```sh
node test/skills/fixtures/manage-pilot.js preview
# After synthetic replay approval, use the printed digest:
node test/skills/fixtures/manage-pilot.js replay --approve-synthetic <digest>
```

The replay uses three harmless tasks in a temporary Git repository and retains
its evidence. Agent roles and human decisions are scripted; it does not establish
independent agent review or approve any real batch. See
[rehearsal and comparison instructions](test/skills/manage-rehearsal.md).
The local implementation and contract checks remain separate from a live tracker
or dedicated-context runtime trial; see [current evidence and limitations](docs/features/supervised-batches/pilot-evidence.md).

## Field Guide

- [Field Guide](https://antonyjclements.github.io/augmented-workflow/) — installation, workflow choices, skills, and the theory behind preserving context between people and agents.
- [Workflow concepts](https://antonyjclements.github.io/augmented-workflow/?page=concepts) — living specs, decisions, learnings, verification, and local workstreams.
- [Brand style guide](docs/brand/style-guide.md) — marketing positioning, logo usage, color, typography, voice, and approved AW reference asset.

## Quick Start

Use the `aw-init` skill to install the workflow into a target repo:

```text
Use aw-init to install augmented-workflow into /path/to/target/repo.
```

From a clone of this repo, the same installer is available inside the skill:

```bash
skills/aw-init/scripts/install.sh --repo /path/to/target/repo
```

This repository self-hosts its own install for dogfooding: root `AGENTS.md`, `CLAUDE.md`, and the `docs/workflow/` files are committed install output. `skills/aw-init/artifacts/` remains the source of truth for install output and defaults, including `artifacts/config.yml` for fresh workflow configs; `scripts/test-install.sh` fails if derived files or a test-installed config drift. There is still no root `scripts/install.sh`; `aw-init` owns installer behavior.

The installer:

- installs all skills globally to `~/.agents/skills`
- can fetch the latest workflow source from GitHub when run with `--remote` or `--source-url`
- removes deprecated bundled skills such as `lfg`; user-owned `aw-*` skills beside the workflow bundle are preserved, including on older installs that predate the workflow-owned skills manifest
- symlinks runtime skill directories to `~/.agents/skills` when safe:
  - `~/.claude/skills`
  - `~/.codeium/skills`
  - `~/.windsurf/skills`
- copies `AGENTS.md` into the target repo
- copies `CLAUDE.md` into the target repo as a Claude Code shim containing `@AGENTS.md`
- writes `.augmented-workflow-version`
- creates repo-local indexes if missing:
  - `docs/product/prds/index.yml`
  - `docs/features/index.yml`
  - `docs/standards/index.yml`
  - `docs/decisions/index.yml`
  - `docs/learnings/index.yml`
- installs a Claude Code Stop hook for automatic session logging (a convenience only — hooks are disabled in many environments, and the workflow does not depend on them):
  - `.claude/hooks/log-session.sh`
  - `.claude/settings.json` (Stop hook entry merged in)
- creates repo-local PRD template if missing:
  - `docs/product/prds/template.md`
- creates repo-local workflow config if missing:
  - `docs/workflow/config.yml`
- creates repo-local workflow config documentation if missing:
  - `docs/workflow/README.md`
  - `docs/workflow/gates.md`
- installs default standards if missing:
  - `docs/standards/coding-approach.md`
  - `docs/standards/traceability.md`
- creates global learning storage at `~/.agents/learnings/index.yml`

Existing repo files are preserved unless you pass `--force`.

Existing non-symlink skill directories are preserved. If a runtime already has its own real `skills` directory, the installer will not replace it.

The repository root `aw-version.txt` is the single version source for installer-owned version markers. Installed `AGENTS.md` carries the same version stamp.

## Upgrade Existing Installs

**Consolidation migration prerequisite:** execute the new installer from a separately
obtained, reviewed checkout/archive. Do not launch a pre-consolidation (including
0.15.0) global `install.sh --remote` or `upgrade.sh --refresh-skills --remote`:
that already-running old script retains its unsafe copy/delete functions even
when it downloads new source, and can overwrite a custom `aw-spec` or `aw-ship`. Updating the
archive cannot retroactively fix that old bootstrap program.

Obtain the approved candidate/release separately, then run its installer:

```sh
git clone https://github.com/antonyjclements/augmented-workflow.git /tmp/aw-reviewed-upgrade
git -C /tmp/aw-reviewed-upgrade checkout <approved-consolidation-commit-or-tag>
bash /tmp/aw-reviewed-upgrade/skills/aw-init/scripts/install.sh --repo /path/to/target/repo --dry-run
# Review ownership, collisions, preserved routing and backups before applying.
bash /tmp/aw-reviewed-upgrade/skills/aw-init/scripts/install.sh --repo /path/to/target/repo
```

Use a fresh destination instead of overwriting an existing checkout. The ref must
contain this reviewed migration; no consolidation release ref is selected yet. Preserve
customized configuration and use the same skills-directory override throughout.
The remaining upgrade/remote examples assume this new bootstrap prerequisite.

Upgrade via the bundled script rather than an agent skill:

```bash
skills/aw-init/scripts/upgrade.sh --repo /path/to/target/repo --dry-run
skills/aw-init/scripts/upgrade.sh --repo /path/to/target/repo --apply
```

Pass `--refresh-skills --remote` to also refresh global skills and repo-local agent instructions:

```bash
skills/aw-init/scripts/upgrade.sh --repo /path/to/target/repo --apply --refresh-skills --remote
```

Applying the migration creates a timestamped backup beside the original config and writes the current `.augmented-workflow-version`.

See [CHANGELOG.md](CHANGELOG.md) for what changed between versions (new config keys, installer flags, behavior changes, and migrations). The version tracks `aw-version.txt`; `scripts/test-install.sh` fails if a version bump lacks a changelog entry.

The config migrator preserves unknown fields, adds missing current defaults such as disabled `trace.*` settings, and moves old skill selector fields into `workflow.steps` or `workflow.auxiliary`:

- `ticket_creation.skill` → `workflow.steps.create_tickets.skill`
- `git.commit.skill` → `workflow.steps.commit.skill`
- `research.slack.skill` → `workflow.auxiliary.research_slack.skill`
- custom `post_pr.ci_monitor.skill` → `workflow.steps.monitor_pipeline.skill` and `post_pr.ci_monitor.provider: github-actions` when no provider was set
- `post_pr.ci_monitor.skill: aw-monitor-circleci` → `post_pr.ci_monitor.provider: circleci`

## Cross-Agent Skill Install

The canonical skill install location is:

```text
~/.agents/skills
```

The installer then exposes that same directory to other agents by creating symlinks:

```text
~/.claude/skills -> ~/.agents/skills
~/.codeium/skills -> ~/.agents/skills
~/.windsurf/skills -> ~/.agents/skills
```

This means `docs/workflow/config.yml` should use skill names, not filesystem paths. Each runtime still has to support loading skills from its configured skills directory.

To skip symlink creation:

```bash
skills/aw-init/scripts/install.sh --skip-skill-links --repo /path/to/repo
```

## Mental Model

### Durable context

Five artifact types compound over time and live permanently in the repo:

- **PRDs** preserve external product input or authored product requirements as source artifacts.
- **Specs** describe what a feature is now.
- **Standards** describe how work should be done here.
- **Decisions** record why a choice was made.
- **Learnings** capture corrections that should change future agent behavior.

### Transient and synthesized context

Two additional artifact types form the memory synthesis loop:

- **Session logs** (`docs/sessions/`) are transient synthesis input — raw material written by
  `aw-capture session` and consumed by `aw-synthesize-memory`. They are not durable project
  knowledge; they decay once their signal has been promoted to learnings.
- **The context wiki** (`docs/context/wiki.md`) is a generated artifact, never a source artifact.
  Regenerated in full on each synthesis run, it gives agents a compact project briefing at
  session start. Never edit it manually. It carries a `generated` date stamp; agents treat a
  wiki older than 30 days (or behind several unprocessed session logs) as stale and verify
  against specs, decisions, and learnings directly.

### The rule

When in doubt, prefer a session log over a durable artifact. Durable artifacts represent
knowledge worth rediscovering months from now, not facts learned during implementation. The
synthesis loop exists so transient knowledge can earn durability through repetition, not
assumption.

- If it describes intent, keep it alive.
- If it is an imported PRD, preserve it as historical input. If authored in-repo, treat it as product input for specs.
- If it describes a plan, let it expire.
- If it describes a decision, log it immutably.
- If it is a processed session log, let it decay once its signal has been promoted to learnings.
- If it is the context wiki, regenerate it; never treat it as a source artifact.

## Repo Structure

After installation, a repo should have:

```text
AGENTS.md
CLAUDE.md
.augmented-workflow-version
docs/
  product/
    prds/
      index.yml
      template.md   # optional repo-defined template for authored PRDs
  brainstorms/        # transient ideation artifacts, self-describing; no index
  features/
    index.yml
    <feature>/
      spec.md
      plan.md
  standards/
    index.yml
  decisions/
    index.yml
  learnings/
    index.yml
  sessions/           # transient session logs, one self-describing file each; no index
  solutions/          # reusable solved-problem docs by category, self-describing; no index
    README.md
  context/
    wiki.md          # generated by aw-synthesize-memory; do not edit manually
  metrics/
    README.md        # telemetry schema; events.jsonl appears here when telemetry is on
  workflow/
    README.md
    config.yml
    field-guide.md
    gates.md         # gates/telemetry/org/trace/workflow-trace/pin how-to
    org-knowledge.md # org knowledge governance guide
.scripts/
  aw-gate.js         # optional; installed with aw-init --with-gates; check/trace/workflow/pin helper
```

`AGENTS.md` is the routing file agents read first. If a repo also uses `CLAUDE.md`, keep it aligned with `AGENTS.md`.

## How To Use It

For a quick reference on which skills to run and when — by task type and team size — see [docs/workflow/field-guide.md](docs/workflow/field-guide.md). If you're not sure which skill fits your situation, use `aw-help` for an interactive recommendation.

### 1. Start with PRD intake, discovery, or a spec

When you have a PRD from pasted content, a local file, markdown, or a document link, or when you want to author a PRD from ideas or notes, use `aw-prd`. It routes internally between import and create modes.

Example prompts:

```text
Use aw-prd to import this PRD from this Google Doc.
```

```text
Use aw-prd to draft a PRD from these notes.
```

Imported and authored PRDs are stored as source artifacts:

```text
docs/product/prds/<date>-<slug>.md
```

Then pass the PRD path to `aw-spec` when you want durable feature intent. It uses the direct route for clear requirements and discovery for consequential ambiguity. A request to save or author a PRD stays with `aw-prd`; exploratory-only requests do not silently become accepted specs.

```text
Use aw-spec with docs/product/prds/2026-05-24-checkout-redesign.md.
```

For a raw idea that should become a living spec, start with `aw-spec` directly:

```text
Use aw-spec to explore account recovery and create the living spec.
```

For existing behavior or already-clear requirements, `aw-spec` can still be used directly:

```text
Analyze the checkout flow and create a spec for how it works today.
```

When the intended human experience is uncertain, brainstorming can include a
small disposable prototype. For example: “These metrics should make it easy to
see how AW works and feel rewarding to explore.” The agent explains its
interpretation of the goal and any visual references, suggests what a prototype
would clarify, and waits for agreement before creating it. An explicit request
to create a prototype already authorizes that scope. You then react to the
experience, and useful learning goes into the living spec. If you decline, the
agent continues authorized work with the uncertainty visible. Passing functional
checks alone does not establish experiential fit. This loop needs no design hook
or new configuration; configured discovery hooks retain their existing timing.

Specs are stored by feature:

```text
docs/features/<feature>/spec.md
```

They are indexed by `docs/features/index.yml`. To generate or refresh that index:

```text
Use aw-refresh features to generate docs/features/index.yml.
```

`aw-prd create` uses `docs/product/prds/template.md` when a repo provides one, otherwise it falls back to its bundled template.

PRD lifecycle statuses are:

- `imported`: external PRD preserved as source input
- `draft`: authored PRD still being shaped
- `ready-for-spec`: stable enough to promote into a living spec
- `promoted`: a living spec has been created from the PRD
- `superseded`: replaced before promotion by newer product input
- `archived`: safe to remove from the working tree with `aw-refresh cleanup`

When a spec is created from a PRD, the agent marks the PRD `promoted` and links `promoted_to` to the spec. The PRD body stays unchanged. To remove old artifacts, mark them `archived` and run `aw-refresh cleanup`; git history is the long-term archive.

### 2. Discover or enforce standards

If a repo has repeated conventions, ask the agent to use `aw-discover-standards`.

Example prompts:

```text
Use aw-discover-standards to document our API handler conventions.
```

```text
Before implementing this, read the relevant docs/standards entries and follow them.
```

Standards are stored as small markdown files in `docs/standards/` and indexed in `docs/standards/index.yml`.

### 3. Plan from the spec

For multi-step work, ask for a plan after the spec exists.

Example prompt:

```text
Use aw-plan to plan the implementation from docs/features/mfa/spec.md.
```

Plans are execution scaffolding. They live at `docs/features/<feature>/plan.md` and should be removed when they are no longer active.

After a plan is created, run `aw-review plan` before human review, ticket creation, or implementation. It catches plan coherence, feasibility, scope, and role-specific issues while the plan is still cheap to change.

```text
Use aw-review on docs/features/mfa/plan.md before we create tickets.
```

### 4. Implement the work

If the plan should become work items, ask the agent to use `aw-create-tickets` before implementation.

Example prompts:

```text
Use aw-create-tickets to turn docs/features/mfa/plan.md into stories.
```

```text
Create Jira tickets from this plan, using the configured ticket creation skill.
```

Workflow step overrides, implementation test policy, design hooks, and related behavior are configured in `docs/workflow/config.yml`. Most repos should leave skill overrides blank; blank values use the bundled defaults.

Minimal example:

```yaml
workflow:
  implementation:
    test_policy: acceptance-first
  steps:
    create_tickets:
      skill: ""
    work:
      skill: ""
    check_workflow_compliance:
      skill: ""
    monitor_pipeline:
      skill: ""
  auxiliary:
    research_slack:
      skill: ""
  design:
    enabled: false
    reference_paths:
      - docs/standards
    hooks:
      prd_review:
        skill: ""
      discovery:
        skill: ""
      spec_review:
        skill: ""
      plan_review:
        skill: ""
      ticket_review:
        skill: ""
      implementation_review:
        skill: ""
      pre_pr:
        skill: ""
pull_request:
  template:
    title: ""
    body: ""
git:
  commit:
    format: conventional
    scope_required: false
    template: "<type>(<scope>): <description>"
    allowed_types:
      - feat
      - fix
      - docs
      - chore
      - refactor
      - test
      - ci
      - build
      - perf
      - style
    examples:
      - "docs(readme): update usage guide"
post_pr:
  ci_monitor:
    provider: manual
human_review:
  spec:
    reviewers:
      - product-github-user
  plan:
    reviewers:
      - engineering-github-user
```

Schema:

| Path | Type | Default | Description |
| --- | --- | --- | --- |
| `workflow.implementation.test_policy` | string | `acceptance-first` | How implementation work should map acceptance criteria to tests or checks. |
| `workflow.steps.<step>.skill` | string | `""` | Optional replacement skill for a named workflow lifecycle step. Blank means use the bundled default. |
| `workflow.auxiliary.<key>.skill` | string | `""` | Optional replacement skill for a helper capability used by one or more workflow steps. Blank means use the bundled default. |
| `workflow.design.enabled` | boolean | `false` | Master switch for additive design-team hooks. |
| `workflow.design.reference_paths` | string list | `["docs/standards"]` | Repo-relative files or directories containing design reference material. |
| `workflow.design.hooks.<hook>.skill` | string | `""` | Optional design skill for a design hook. Blank skips that hook. |
| `e2e.enabled` | boolean | `false` | Master switch for end-to-end test authoring. |
| `e2e.trigger_paths` | string list | `[]` | Git pathspecs for the user-facing surface whose changes warrant e2e coverage. Empty means unscoped. |
| `e2e.test_paths` | string list | `[]` | Git pathspecs for files that count as e2e specs. Empty uses the project's own convention and skips the `trace` coverage check. |
| `e2e.run_scope` | string | `affected` | Local run breadth: `affected`, `full`, or `none` (CI owns the run). |
| `pull_request.template.title` | string | `""` | Optional path or URL for a PR title template. Blank means generate the title normally. |
| `pull_request.template.body` | string | `""` | Optional path or URL for a PR body template. Blank means generate the body normally. |
| `git.commit.format` | string | `conventional` | Commit message convention used by bundled commit skills. |
| `git.commit.scope_required` | boolean | `false` | Whether configured commit messages must include a non-empty scope. |
| `git.commit.template` | string | `"<type>(<scope>): <description>"` | Commit subject template used by bundled commit skills. |
| `git.commit.allowed_types` | string list | conventional types | Allowed commit types for bundled commit skills. |
| `git.commit.examples` | string list | example docs commit | Example commit messages used as style guidance. |
| `post_pr.ci_monitor.provider` | string | `manual` | Post-PR monitor provider. `manual` disables automated monitoring. |
| `human_review.spec.reviewers` | string list | `[]` | GitHub usernames requested on spec review PRs. |
| `human_review.plan.reviewers` | string list | `[]` | GitHub usernames requested on plan review PRs. |

The config customizes how named workflow routes execute. It does not decide whether a trivial fix, small bug, feature, or high-risk change should use the full workflow; that task-size routing belongs in `AGENTS.md`.

Set `workflow.steps.<step>.skill` to replace a bundled workflow step with a custom skill. Blank values use the bundled default. The full default step map is documented in the installed `docs/workflow/README.md`.

Set `workflow.auxiliary.<key>.skill` to replace helper skills that can be invoked by multiple workflow steps.

Set `workflow.design.enabled: true` to add design-team checkpoints around the core workflow without replacing it. Hook skills live under `workflow.design.hooks`: `prd_review` after PRD intake, `discovery` after brainstorming, `spec_review` after spec creation, `plan_review` after planning, `ticket_review` after tickets are drafted or created, `implementation_review` after implementation, and `pre_pr` before PR creation. Leave a hook skill blank to skip it.

Design reference material is repo-local. Put enforceable design principles, accessibility rules, content style, and interaction conventions in `docs/standards/` and index them in `docs/standards/index.yml`; keep feature-specific UX requirements in `docs/features/<feature>/spec.md`, durable tradeoffs in `docs/decisions/`, and corrections in `docs/learnings/`. Design hook skills should read `workflow.design.reference_paths` before reviewing artifacts or diffs.

Set `e2e.enabled: true` and `workflow.auxiliary.e2e_tests.skill` to have agents author end-to-end tests during implementation. There is no bundled e2e skill — frameworks are stack-specific, so the workflow owns the slot and the contract while your repo supplies a Playwright, Cypress, XCUITest, or in-house skill. `aw-work` invokes it after acceptance criteria are mapped and before implementation edits, then runs the authored specs per `e2e.run_scope`; `aw-check-workflow-compliance` flags in-scope changes that ship without e2e coverage or a stated exception.

```yaml
workflow:
  auxiliary:
    e2e_tests:
      skill: my-playwright-skill
e2e:
  enabled: true
  trigger_paths:
    - src/app
    - src/components
  test_paths: [e2e]
  run_scope: affected
```

`e2e.trigger_paths` uses git pathspec semantics like `trace.*_paths`. The list is a positive allowlist, so paths matching nothing in it are already excluded; `:(exclude)` entries are only needed to carve holes inside a broader pattern such as `"."`. A list of nothing but exclusions matches the whole repository — for `e2e.test_paths` that would let any test satisfy any `[e2e]` marker, so `trace` rejects it with `e2e-paths-exclude-only`. Framework conventions — selectors, fixtures, wait policy, auth-state reuse — belong in `docs/standards/`, and skills that onboard tests into an external test-management platform such as Jira Xray own that integration themselves. Full details are in the installed `docs/workflow/README.md`.

Default workflow step keys:

```text
prd -> aw-prd
brainstorm -> aw-spec
create_spec -> aw-spec
request_human_review -> aw-request-human-review
plan -> aw-plan
review -> aw-review
create_tickets -> aw-create-tickets
work -> aw-work
check_workflow_compliance -> aw-check-workflow-compliance
commit -> aw-ship local-commit
commit_push_pr -> aw-ship full-pr
monitor_pipeline -> (no bundled skill; set workflow.steps.monitor_pipeline.skill)
```

Auxiliary skill keys:

```text
refresh -> aw-refresh
debug -> aw-debug
create_worktree -> aw-create-worktree
capture -> aw-capture
discover_standards -> aw-discover-standards
pin_behavior -> aw-pin-behavior
resolve_pr_feedback -> aw-resolve-pr-feedback
synthesize_memory -> aw-synthesize-memory
```

`aw-research` is a shared research helper for repository, web, and organizational evidence, usable directly or during brainstorming and planning. It loads Slack-specific instructions only when Slack is selected. For example: `/aw-research Why was the import rollout paused? Search Slack in the release channel for the last month.`

`e2e_tests` and `research_slack` are config-only keys with no separate bundled skills. E2E frameworks are stack-specific, so the repo supplies the skill. `aw-research` uses `workflow.auxiliary.research_slack.skill` for enterprise Slack routing. Session logging is now `aw-capture session`. Post-PR CI monitoring requires a custom skill via `workflow.steps.monitor_pipeline.skill`. Archived artifact cleanup is now `aw-refresh cleanup`.

Old step-specific skill selector fields such as `ticket_creation.skill`, `git.commit.skill`, and `post_pr.ci_monitor.skill` are replaced by `workflow.steps`. Old step keys `import_prd`, `create_prd`, `review_spec`, `review_plan`, `review_code` are now `prd` and `review`; old auxiliary keys `index_features`, `simplify_code`, `log_decision`, `record_retrospective`, `capture_solution`, `refresh_solutions`, `refresh_decisions`, `clean_artifacts`, and `log_session` are now `refresh` and `capture`. Migrate old values to the matching current keys.

Valid `workflow.implementation.test_policy` values:

| Value | Meaning |
| --- | --- |
| `acceptance-first` | Start from acceptance criteria, then choose the lightest automated or manual verification that proves them. |
| `tdd` | Write failing tests before implementation, then make them pass. |
| `bdd` | Express expected behavior in scenario-style tests or checks before implementation where practical. |
| `characterization-first` | Capture current behavior with tests before changing legacy or poorly understood code. |
| `test-after` | Implement first, then add targeted tests/checks before shipping. |
| `manual-verification` | Use explicit manual checks when automation is unavailable or disproportionate. |
| `none` | No test policy is enforced by workflow config. Use only for intentionally unverified work. |

Blank or missing policy values default to `acceptance-first`.

Set `workflow.steps.create_tickets.skill` to a Linear, Jira, or custom ticketing step when external tickets should be created. Leave it blank to use the bundled `aw-create-tickets` drafting step, which reports the proposed ticket split without creating external tickets.

Set `workflow.auxiliary.research_slack.skill` when Slack access should route through an enterprise-specific Slack skill. When not set, `aw-research` uses available Slack tools (including MCP) directly. The override is checked only on the Slack path; no new research config key is needed. Research returns cited findings and limitations without posting messages or automatically changing specs. See [the Slack reference](skills/aw-research/references/slack.md) for the handoff contract.

Set `pull_request.template.title` and `pull_request.template.body` when PR title/body text should follow organization templates. Each value should point to a markdown file by GitHub URL, raw GitHub URL, `file://` URL, absolute path, or repo-relative path. Leave either blank to use the default generated title or body for that part.

Set `workflow.steps.commit.skill` or `workflow.steps.commit_push_pr.skill` when commits or commit/push/PR should route through an enterprise-specific step. The bundled commit flow follows `git.commit.template`, `scope_required`, `allowed_types`, and `examples` when present, then falls back to repo instructions and recent commit history.

Set `workflow.steps.monitor_pipeline.skill` to a custom skill that handles post-PR CI monitoring for your provider (GitHub Actions, CircleCI, Jenkins, etc.). There is no bundled pipeline monitor — agents invoke the configured skill directly after PR creation, or skip cleanly when `post_pr.ci_monitor.provider` is `manual` or missing. Retry limits and polling cadence belong to the provider skill, not the base workflow config.

To enable monitoring, set `workflow.steps.monitor_pipeline.skill` to a skill that handles your CI provider. Set `post_pr.ci_monitor.provider` to a non-`manual` value to signal that monitoring is expected. Leave `post_pr.ci_monitor.provider: manual` (or omit it) to skip post-PR monitoring entirely.

Set `human_review.spec.reviewers` and `human_review.plan.reviewers` to GitHub usernames that should be requested on spec and plan sign-off PRs. Leave the lists empty to create review PRs without automatic reviewer assignment.

### Human review gates

Human review is opt-in ceremony, not a default interrupt. After a spec or plan is created or updated, the agent offers a sign-off PR only when `human_review.spec.reviewers` / `human_review.plan.reviewers` is configured in `docs/workflow/config.yml`, the change is high-risk, or you asked for review. Otherwise it proceeds without asking — solo and pair repos typically skip this gate entirely (see the field guide).

When review is wanted, it runs:

```text
aw-request-human-review spec docs/features/<feature>/spec.md
aw-request-human-review plan docs/features/<feature>/plan.md
```

That skill commits the artifact set, opens a GitHub PR, and requests configured reviewers from `docs/workflow/config.yml`.

### 5. Pick up a ticket

Ask the agent to execute with `aw-work`, or make a direct implementation request.

A ticket can also be the first thing a later agent sees after checking out the repo. That is expected. The agent should read `AGENTS.md`, load `docs/workflow/config.yml`, fetch the ticket through the configured ticket tool when available, then follow ticket links back to the source spec, plan, decisions, standards, acceptance criteria, and tests.

If the ticket does not link back to source artifacts, the agent should search `docs/features/`, `docs/decisions/`, and `docs/standards/` for the likely feature area before editing. If the ticket conflicts with the living spec or decisions, it should stop and surface the mismatch instead of guessing.

During implementation, the agent should:

- read relevant specs
- read relevant standards
- follow existing code patterns
- surface ambiguities instead of hiding assumptions
- update `README.md` when setup, commands, configuration, architecture, or workflow behavior changes
- log durable decisions when choices are made
- proactively prompt to capture decisions, learnings, or reusable solutions at natural pauses

### 6. Log decisions as they happen

When ambiguity is resolved, ask the agent to use `aw-capture decision`.

Example prompts:

```text
Use aw-capture decision to record that MFA recovery codes are single-use.
```

```text
Log the decision that mobile offline sync is eventually consistent.
```

Decision records live in `docs/decisions/` and are indexed in `docs/decisions/index.yml`.

Do not edit old decision records to change history. Create a new decision that supersedes the old one.

When the decision folder gets large or the index looks stale, use `aw-refresh decisions`.

```text
Use aw-refresh decisions to rebuild the decision index and create summaries for large areas.
```

That skill preserves immutable decision files, refreshes `docs/decisions/index.yml`, flags metadata gaps, follows supersession chains, and creates derived summaries under `docs/decisions/summaries/` when useful.

### 7. Review before shipping

Before opening a PR, ask the agent to use `aw-review`. It routes by target: code diff → code review; spec → spec drift check; doc/plan → document review; "simplify" → simplification pass.

Example prompts:

```text
Use aw-review to check this branch for spec drift and code issues.
```

```text
Before PR, verify changed behavior is reflected in docs/features.
```

The review should catch:

- code that no longer matches the spec
- specs that need updating because behavior changed
- decisions that were made but not logged
- standards that were not followed

### 8. Capture corrections as learnings

When you correct an agent and the correction should matter in the future, the agent should use `aw-capture learning`.

Example prompts:

```text
Use aw-capture learning to save that for this repo.
```

```text
Remember globally that I prefer replacing existing AGENTS.md files during setup.
```

Repo-specific learnings live in `docs/learnings/`.

Global learnings live in `~/.agents/learnings/`.

The agent should ask before promoting an ambiguous learning to global scope.

### 9. Let agents prompt for capture

You should not have to remember every capture command. Agents are expected to run a lightweight checkpoint after non-trivial work and before PRs:

```text
Capture checkpoint:
- any decisions to log?
- any correction-driven learnings to save?
- any solved problem worth compounding?
```

If the answer is obvious and repo-local, the agent can write the record. If scope is ambiguous, it should ask one concise question.

### 10. Monitor CI after PR creation

When committing, `aw-ship` first checks `docs/workflow/config.yml`. If `workflow.steps.commit.skill` is configured, they delegate commit message generation or commit creation to that enterprise step. Otherwise, they use the configured template and examples when present.

For repos that require scoped conventional commits:

```yaml
git:
  commit:
    scope_required: true
    template: "<type>(<scope>): <description>"
    examples:
      - "docs(readme): update usage guide"
```

When creating a PR, `aw-ship full-pr` checks `pull_request.template`. If configured, it loads the referenced markdown title/body templates and fills known placeholders before creating the PR with the built-in GitHub CLI flow. If blank, it uses the normal generated title and body.

Example:

```yaml
pull_request:
  template:
    title: "https://github.com/acme/engineering-standards/blob/main/pr-title.md"
    body: "file:///Users/me/templates/pr-body.md"
```

Useful template placeholders include `{default_title}`, `{default_body}`, `{summary}`, `{what_changed}`, `{validation}`, `{risks}`, `{ticket}`, `{spec}`, `{decisions}`, and `{badge}`.

For non-trivial changes, `aw-ship full-pr` runs the configured compliance check on scoped local changes before pushing the branch and creating the PR. A push, upstream, or remote connection is not required for the audit; publication status is reported separately. Required local test and review evidence still applies. If `workflow.steps.check_workflow_compliance.skill` is blank, it uses `aw-check-workflow-compliance`.

If post-PR monitoring is configured, the PR creation flow should invoke the configured monitor step after creating or updating the PR.

The configured monitor should:

- watch the PR pipeline
- inspect failing jobs/logs
- fix branch-caused failures
- push fixes
- repeat until success, the monitor skill's retry limit, or a real external blocker

Example config:

```yaml
post_pr:
  ci_monitor:
    provider: circleci
```

### Enforcement gates, telemetry, org knowledge, traceability, workflow trace, and behavior pins (optional)

> Full how-to with CLI reference, modes, hook/CI wiring, and troubleshooting: [docs/workflow/gates.md](docs/workflow/gates.md).

Six opt-in capabilities harden the workflow for larger teams. All are disabled by default and powered by one dependency-free helper, `.scripts/aw-gate.js`, installed with `aw-init --with-gates` (re-run the installer with that flag to add it to an existing install). None require an agent to run in CI — enforcement is fully deterministic.

**Freshness gates.** The review, compliance, capture, and memory-synthesis skills are LLM-driven and cannot block a merge on their own. Instead they stamp a freshness marker after a successful run, and a deterministic checker enforces staleness windows:

```yaml
gates:
  enabled: true
  checks:
    review:
      max_age_hours: 24
    capture:
      max_age_hours: 168
    check_workflow_compliance:
      max_age_hours: 24
    synthesize:
      mode: age
      max_age_hours: 336
```

After a successful run, `aw-review`, `aw-capture`, and `aw-check-workflow-compliance` write a proof-of-work receipt (`node .scripts/aw-gate.js receipt <gate> --summary "..."`) and then call `node .scripts/aw-gate.js record <gate>`, writing the timestamp to the git-ignored `.aw-gate-state.json`. `aw-synthesize-memory` records `synthesize` every time it is invoked, including no-op runs, so repos can enforce a periodic memory-synthesis gate. When `gates.require_receipt` is on (the installer's default), `record` refuses to stamp without a fresh, single-use receipt — so an agent cannot clear a blocked push by running `record` without actually running the skill (`--no-receipt` bypasses it for bootstrap only). You wire the check wherever you want it to block:

```sh
node .scripts/aw-gate.js check   # exit 1 if any configured gate is missing or stale; exit 0 when gates.enabled is false
```

Put that in a Git `pre-push` hook or a required CI job. The workflow ships the script and the contract; you choose the enforcement point.

Each gate picks a `mode`. The default `age` mode above is time-based. For change-triggered checks like review or spec drift, `commit` mode is more precise — the gate stays fresh until the code it covers actually changes, instead of expiring on a clock:

```yaml
gates:
  enabled: true
  checks:
    review:
      mode: commit          # fresh until scoped paths change since the recorded commit
      paths:
        - "src"
        - ":(exclude)docs"
    check_workflow_compliance:
      mode: age             # re-run weekly regardless of code changes
      max_age_hours: 168
```

`commit` mode records the commit at `record` time and compares it to `HEAD` at `check` time (use `--against worktree` in a `pre-commit` hook for staged/unstaged edits). It needs the recorded commit to still be reachable, so fetch full history in CI (`fetch-depth: 0`); a rebase or squash that drops it fails the gate and asks you to re-run. `commit-and-age` requires both.

The workflow does not install a hook — you wire `check` into whatever enforcement point you prefer. A minimal `.git/hooks/pre-push` (make it executable) is one option:

```sh
#!/bin/sh
# Block a push when a required workflow gate is stale.
node .scripts/aw-gate.js check || {
  echo "Push blocked: a workflow gate is stale. Re-run the skill (e.g. aw-review), then push." >&2
  exit 1
}
```

The same one-liner works as a CI step; in CI, check out full history (`fetch-depth: 0`) so `commit`-mode gates can resolve their recorded commit.

**Telemetry.** With `telemetry.enabled: true`, the same `record` call also appends a no-PII event (`ts`, `event`, `detail`, `source`) to a git-tracked JSONL log so an engineering-effectiveness team can see whether the capture/review/synthesis flywheel is turning. Schema and aggregation notes live in `docs/metrics/README.md`.

```yaml
telemetry:
  enabled: true
  path: docs/metrics/events.jsonl
  rotation: monthly        # shard per month (events-YYYY-MM.jsonl); "none" for a single file
  retention_months: 12     # prune-telemetry drops older shards; git history is the archive
```

The log is append-only and git-tracked, so monthly rotation bounds each file and `aw-init --with-gates` registers `docs/metrics/events*.jsonl merge=union` in `.gitattributes` so concurrent appends merge without conflict. `node .scripts/aw-gate.js prune-telemetry` (run by `aw-synthesize-memory`) trims shards past the retention window.

**Org-shared knowledge.** Point `org_knowledge.source` at a git repo of shared learnings and standards to add an org-wide tier alongside the repo-local ones — replacing the per-machine `~/.agents/learnings/` fallback as the second tier:

```yaml
org_knowledge:
  source: "https://github.com/acme/engineering-knowledge.git"
  ref: main
  cache_dir: .aw-org-cache
  paths:
    learnings: learnings
    standards: standards
```

`node .scripts/aw-gate.js org-sync` shallow-clones or updates that repo into the git-ignored cache. `aw-capture`, `aw-synthesize-memory`, and `aw-discover-standards` read the org tier (repo-local first, then org-shared) so a repo-local entry does not duplicate an org-wide one.

The org base is **governed content**: one accountable owner (a senior lead or distinguished engineer), PR-reviewed changes, self-describing entries, advisory-by-default with repo-local precedence, and a human-gated promotion path. The full governance model and templates are in [docs/workflow/org-knowledge.md](docs/workflow/org-knowledge.md).

**Spec traceability.** With `trace.enabled: true`, `node .scripts/aw-gate.js trace` checks that `@spec` anchors in tests and code point to living spec requirements, every requirement has a test anchor, and changed anchored tests are coupled to changed specs when run with `--base`. Skills write annotations through `trace-annotate`; batch files live under `.aw/tmp/` and are cleaned when tracing is disabled or on successful enabled runs. Repos adopting the `[e2e]` marker on an existing suite can run `trace --suggest-e2e` to print the markers their own e2e anchors already justify, without editing anything.

**Workflow trace.** With `workflow_trace.enabled: true`, skills can leave deterministic process breadcrumbs through `workflow-record`, and `record <gate>` automatically appends gate events. `workflow-check` can then verify facts such as "a tier was chosen" and "review/compliance gates ran" instead of relying on a final agent summary.

**Behavior pins.** With `pin.enabled: true`, `node .scripts/aw-gate.js pin run` checks that a committed characterization harness passes on both the manifest's old `base` and the current checkout. `mode: reference-repo` supports migration pins by checking out a pinned old repo/ref and passing its path to the current-tree harness through `AW_PIN_REFERENCE_ROOT`; golden fixture metadata can record cache provenance without replacing live reference runs. Manifest commands are limited to empty values or `node <repo-relative .js path>`. `pin check` enforces that oracle/support files and the judged subject are not changed in the same commit unless a manifest-scoped `Pin-Override:` trailer explains why. A green pin proves equivalence, not correctness.

Full schema for all seven is in [docs/workflow/README.md](docs/workflow/README.md).

### 11. Keep README.md current

`README.md` is part of the workflow, not an afterthought. Agents should update it automatically whenever a change affects:

- setup or installation
- repo structure
- workflow commands or skill names
- configuration fields
- human review, ticketing, CI, or shipping behavior

Before commit or PR, the agent should explicitly check whether the diff changes anything a future user needs to know. If it does, `README.md` should be updated in the same change. If it does not, the final summary or PR body should say no README update was needed.

## Common Workflows

### New Feature

```text
Use aw-prd to persist the pasted/file/link PRD.
Use aw-spec with the imported PRD path to clarify requirements and create/update the feature spec.
Use aw-plan with the feature spec path to plan implementation.
Use aw-create-tickets with the plan path to turn the plan into stories.
Have an agent pick up the first ticket ID/URL with aw-work.
Use aw-capture decision for any choices we make during build.
Use aw-review before opening the PR (spec drift + code review in one step).
Run the capture checkpoint.
Update README.md if setup, commands, config, or workflow behavior changed.
Use aw-ship full-pr to commit locally, run workflow compliance, push, and create the PR.
If `workflow.steps.monitor_pipeline.skill` is configured, invoke it with the PR URL to watch CI and fix failures until green.
```

### Ticket-First Implementation

```text
Use aw-work with ENG-123.
Read AGENTS.md and docs/workflow/config.yml.
Fetch the ticket with the configured ticket skill/tool.
Load linked source artifacts: spec, plan, decisions, standards, and acceptance criteria.
Implement only the ticket scope.
Verify the ticket acceptance criteria and update README.md if user-facing workflow behavior changed.
Summarize the ticket, source spec, decisions, and checks run.
```

### Existing Feature Discovery

```text
Analyze the current billing flow and use aw-spec to document how it works today.
Use aw-discover-standards to capture any repeated billing conventions you find.
```

### Correction During a Session

```text
Actually, that behavior should be parent-controlled, not child-controlled.
Use aw-capture learning if this should affect future agent behavior, and aw-capture decision if it changes the product contract.
```

### Session Memory

For Claude Code with hooks enabled, session logging is automatic: the Stop hook installed by `aw-init` fires when each session ends and writes a log to `docs/sessions/` without any manual step.

Do not rely on the hook. Hooks are disabled or unsupported in many environments (enterprise policy, CI, sandboxed harnesses) and other agents (Codex, Codeium, Windsurf) have no equivalent lifecycle hook. Agents are expected to offer `aw-capture session` at the end of meaningful sessions regardless, so the loop works without hooks. The session log format is cross-agent — all logs land in `docs/sessions/` and are processed identically.

Session logs are self-describing: each file carries its `status` in frontmatter and there is no `docs/sessions/index.yml` to maintain, so parallel branches never conflict over a shared index. Commit them separately from feature work — `chore(session): log <slug>` per log, one batched `chore(memory): synthesize N sessions` for synthesis output.

```text
# manual invocation (any agent)
Use aw-capture session to record what was attempted, what worked, any corrections, and dead ends.

# synthesis (any agent, run periodically)
After a sprint or when several unprocessed session logs have accumulated, use aw-synthesize-memory to distill logs into learnings and regenerate docs/context/wiki.md.

For an opt-in task evidence record, use `aw-capture run start` and
`aw-capture run finish`. The helper (`aw-init --with-gates`) writes an ignored
`.aw/runs/<UUID>.json` alongside an ordinary concise source session log. Tracking
and gates may remain disabled. The run UUID is explicit task identity; the
tracking TTL session is not. Outcomes and checks are agent-reported, with unknowns
preserved. No transcripts or command output are copied by default.

Use `aw-synthesize-memory review-runs` for a manual review across completed local
runs, optionally naming exact run IDs. It returns evidence-backed observations,
alternative explanations and bounded proposals in conversation, without normal
synthesis or promotion. A proposal needs a concrete diff, baseline/candidate
evaluation and explicit human approval before adoption. No daemon or automatic
changes are enabled. See [the CLI and evidence contract](docs/workflow/README.md#local-task-evidence-and-manual-review)
and [the frozen comparison protocol](test/skills/run-evidence-evaluation.md).

```

### PR Readiness

```text
Run aw-review to check for spec drift and code issues, then update any stale specs or missing decisions before creating the PR.
```

## Installer Options

```bash
skills/aw-init/scripts/install.sh --repo .                      # install into current repo
skills/aw-init/scripts/install.sh --repo ~/Code/app --force     # overwrite repo-local AGENTS.md and indexes
skills/aw-init/scripts/install.sh --skip-repo                   # install global skills only
skills/aw-init/scripts/install.sh --skip-skill-links --repo .   # do not link Claude/Codeium/Windsurf skill dirs
skills/aw-init/scripts/install.sh --with-gates --repo .         # also install .scripts/aw-gate.js (freshness gates, telemetry, org sync, trace, workflow trace, pin)
skills/aw-init/scripts/install.sh --skip-skills --repo ~/Code/app
skills/aw-init/scripts/install.sh --skills-dir ~/.codex/skills  # alternate global skill dir
skills/aw-init/scripts/install.sh --learnings-dir ~/.agents/learnings
skills/aw-init/scripts/install.sh --remote --repo .             # fetch latest source from GitHub
skills/aw-init/scripts/install.sh --source-url URL --repo .     # fetch source from a pinned archive or mirror
```

When the standalone aw-cli (`aw`) is available, the installer runs
`aw upgrade --source <prepared-source> --repo <target-repo>`. The CLI must support
this same-source upgrade interface including `--dry-run`; the installer previews
before applying so older unsafe CLI upgrades are never invoked. Config migration
also requires Ruby. Local
checkouts and pinned remote archives supply the same source to both installers,
without another download or recursive installer invocation. CLI failure stops the
install with no fallback to legacy `aw init`; earlier installer steps may already
have written files, so review the output before retrying. If aw-cli is missing
during an interactive install, the installer asks before installing
`git+https://github.com/antonyjclements/aw-cli.git` with `pipx`; non-interactive
installs leave it unchanged and print the installation command. After installing
a compatible CLI, rerun the reviewed installer with the same source options.

Environment overrides:

```bash
AUGMENTED_WORKFLOW_SKILLS_DIR=~/.codex/skills skills/aw-init/scripts/install.sh --repo .
AUGMENTED_WORKFLOW_LEARNINGS_DIR=~/.agents/learnings skills/aw-init/scripts/install.sh --repo .
AUGMENTED_WORKFLOW_SOURCE_URL=https://github.com/antonyjclements/augmented-workflow/archive/refs/tags/v0.6.0.tar.gz skills/aw-init/scripts/install.sh --remote --repo .
```

## Everyday Menu

Start with `aw-help`, `aw-spec`, `aw-plan`, `aw-work`, `aw-debug`, `aw-review`,
`aw-ship`, and `aw-capture`. This is a human-facing menu, not a smaller
model registry. `aw-ship local-commit` remains available for local-only commits, and neither
spec writing nor planning authorizes publication.

## Included Skills

The canonical bundle has 23 entrypoints, including the opt-in supervised batch
skill. The inventory below is a
usage summary; `skills/*/SKILL.md` is authoritative.


- `aw-init`: install repo-local `AGENTS.md`, `CLAUDE.md`, docs indexes, workflow config, version marker, skill links, global learnings index, and bundled `docs/standards/coding-approach.md`; upgrade via `skills/aw-init/scripts/upgrade.sh`
- `aw-help`: get a guided recommendation for which skill to run next based on what you're trying to do and where you are in the workflow; reads `docs/workflow/field-guide.md` when available
- `aw-prd`: create or import PRDs under `docs/product/prds/`; routes by source between import mode (pasted content/file/URL) and create mode (ideas/notes)
- `aw-spec`: create/update living feature specs directly from clear input, or explore consequential ambiguity first; exploratory-only requests stay exploratory
- `aw-plan`: create implementation plans from specs or requirements
- `aw-review`: review code, docs, plans, and specs — routes by target: code diff → code review with P0-P3 findings; simplify/refactor → 3-agent simplification pass; doc/plan → document review; spec → spec drift check
- `aw-create-tickets`: turn plans into configured Linear/Jira/custom implementation tickets
- `aw-work`: implement plans, tickets, specs, or concrete requests
- `aw-manage`: coordinate an approved batch through dedicated intake, aw-work writer and fresh reviewer contexts
- `aw-debug`: investigate and fix bugs systematically
- `aw-check-workflow-compliance`: check workflow routing, test policy, acceptance coverage, README expectations, and review gates on local changes before push and PR creation
- `aw-ship`: local commits, full PR workflow, read-only description drafts, or explicitly authorized existing-PR text updates; each mode preserves its own permission boundary
- `aw-request-human-review`: create spec/plan sign-off PRs and request configured GitHub reviewers
- `aw-capture`: capture durable knowledge — routes by type: `decision` → immutable record in `docs/decisions/`; `learning` → correction-driven learning in `docs/learnings/`; `solution` → reusable solved-problem doc in `docs/solutions/`; `session` → structured session log in `docs/sessions/` feeding the memory synthesis loop
- `aw-refresh`: refresh and maintain docs registries — routes by scope: `decisions` → rebuild index and summaries without rewriting records; `solutions` → audit and update stale solution docs; `features` → regenerate `docs/features/index.yml`; `cleanup` → remove workflow artifacts marked `status: archived`
- `aw-discover-standards`: extract repeated codebase conventions into `docs/standards/`
- `aw-synthesize-memory`: process session logs into learnings, regenerate `docs/context/wiki.md`, surface pattern candidates for standards promotion, and expire old processed logs
- `aw-feedback`: reconcile product partner/tester feedback from issues and Slack with accepted intent and release evidence; prepare actionable handoffs and retest drafts
- `aw-research`: focused, cited research without silently changing accepted intent
- `aw-pin-behavior`: characterize public behavior and compare pinned baselines
- `aw-resolve-pr-feedback`: resolve PR review comments
- `aw-create-worktree`: create isolated git worktrees
- `aw-brandmark`: develop logos, brand marks and monograms from approved nouns and numbered sketches through monochrome selection, identity systems and delivery

The consolidated `aw-spec` replaces the retired `aw-brainstorm` and
`aw-create-spec` entrypoints. Exact old slash commands are not universal aliases;
use `aw-spec`. Existing `brainstorm` and `create_spec` configuration keys remain
independent stages, including distinct custom providers. See the migration and
rollback guidance in `docs/workflow/README.md` before updating an existing install.

`aw-ship` separately replaces `aw-commit` and `aw-commit-push-pr`. Use
`aw-ship local-commit` for local-only commits, `aw-ship full-pr` for the authorized
commit/push/PR flow, `aw-ship description-only` for text without repository or PR
mutations, and `aw-ship description-update` for a confirmed existing-PR text
change without commits or pushes. The `commit` and `commit_push_pr` configuration
keys remain distinct. Human sign-off PRs still use `aw-request-human-review`.
For a Phase 1-to-Phase 2 upgrade, run the current reviewed installer from new
source; the older Phase 1 bootstrap may fail safely before writes because it
does not know the new helper fingerprints.

The repo carries a curated skill set under `skills/`. Deprecated or unrelated skills should be removed rather than kept for completeness.

## Maintenance

When changing this workflow:

- update `skills/aw-init/artifacts/AGENTS.md` if agent routing changes
- update or add skills under `skills/`
- update `skills/aw-init/scripts/install.sh` if repo-local structure changes
- update this README so humans know how to use the system
- keep install guidance sourced from `aw-init`
- run `bash -n skills/aw-init/scripts/install.sh && bash -n skills/aw-init/scripts/upgrade.sh`
- run `bash scripts/test-install.sh`
