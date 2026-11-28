# Private tracker queue configuration

All configuration/tracker/source reads below belong to the dedicated intake
context described in `contexts.md`. Return only bounded preview metadata to the
lead. Revalidation also uses dedicated intake; never load raw config or ticket
text into the lead session. Queue setup writes still require the user's setup
request; ordinary intake remains read-only except allocated evidence artifacts.

Keep queue membership in Jira or Linear. `.aw-manager.yml` at the lead repository
root holds named selectors and candidate limits. It never stores a backlog,
credentials, shell commands or permission grants. Do not put it in a worktree
handoff, publication, session log or exported progress summary. Refer to the queue
name and config hash in progress; keep query detail local to the approval preview.

## Setup and selection

When the user asks to configure queues, create/edit the file with their supplied
selectors, preserving other queues. Add the narrow root rule `/.aw-manager.yml`
to the repository's `.gitignore` if absent. Verify `git check-ignore` and
`git ls-files` before storing configuration. If already tracked, report the
collision; never untrack it automatically. Ignore rules do not untrack files.
No example below is an actual configured user queue.

```yaml
version: 1
default_queue: ready
queues:
  ready:
    provider: linear
    filter:
      team: AW
      state: Todo
      label: aw-ready
      assignee: me
    max_tickets: 10
  linear-view:
    provider: linear
    filter:
      customView: "https://linear.app/example/view/ready-123"
  jira-ready:
    provider: jira
    filter:
      jql: 'project = AW AND labels = "aw-ready" ORDER BY Rank ASC'
  jira-saved:
    provider: jira
    filter:
      saved_filter: "10001"
```

Version 1 permits only `version`, `default_queue`, `queues` at the root; queues
permit `provider`, `filter`, `max_tickets`. The limit defaults to 10 (1–100). Jira
requires exactly one nonempty JQL string or positive numeric saved filter ID.
Linear permits nonempty string `team`, `project`, `state`, `label`, `assignee`,
`customView`, plus integer `priority` (0–4); combine fields with AND. Saved views
can express richer native predicates. Unknown keys/versions and duplicate YAML
keys are errors, not ignored settings. YAML object tags and aliases are forbidden.
`max_tickets` bounds retrieved candidates, not writer concurrency or dispatch
authority. Intake returns at most ten compact candidate summaries per packet;
page a larger selected snapshot without changing its membership or approval.

Invoke from the verified lead repository root, using the resolved skill path:

```sh
ruby <skill-dir>/scripts/read-config.rb --repo . --queue ready
```

Ruby is already used by AW's installer; no new package is required. The helper
only reads local YAML and Git metadata and returns JSON: selected queue, provider,
normalized request, candidate limit and SHA-256 of the configuration. It does not
contact trackers or grant dispatch approval. If unavailable, stop queue intake
and report the limitation; explicit IDs remain usable. Omit `--queue` to use the
configured default, or the sole queue. With several and no default, ask which.
Missing/malformed config or unknown selection is not an empty successful queue.
Explicit IDs/links bypass this file, so no config is required for the fallback.

## Read the tracker and freeze a batch

- Jira: pass JQL unchanged to the available read-only query tool. The reader
  normalizes a saved filter ID to `filter = <id>`. Read the matching tickets;
  capture its current definition/version when the connector exposes it.
- Linear: map fields exactly to the available issue-list tool. `customView` is a
  saved issue view ID, URL, slug or exact name; prefer an unambiguous ID/URL. It
  applies the saved scope/filters; additional fields narrow results. View-list
  metadata alone is not the matching issue list. Resolve ambiguities before intake.
- Discover supported read-only connector capabilities; no credential or live-tool
  access is needed just to validate local config. If a connector cannot preserve
  a filter, view, scope or ordering, stop that queue and report the gap. Do not
  replace it with keyword search or drop a predicate. Explicit IDs are the fallback.
- Fetch pages up to `max_tickets` distinct candidates, preserving provider order
  and deduplicating IDs. Show ordering, returned count, retrieval time and whether
  more matches remain (or that this is unknown). Do not call a partial page the
  whole queue or silently fill it from another source. Zero candidates means no work.
- Load sources and dependency edges, including predecessors outside the selected
  results. Do not enroll external predecessors or newly matching tickets without
  preview and approval. Snapshot ticket IDs/versions and hashes of the selector,
  exposed filter/view definition and config in the lead-owned workstream evidence.
- Preview and approve that concrete snapshot through aw-manage's normal barrier.
  Re-read config and the same selector before dispatch and on resume. Removed
  candidates pause; additions require their own preview. Config or exposed native
  definition/version changes require re-preview of affected work. When a definition
  is opaque, disclose that limitation and confirm each remaining approved ID still
  matches the exact selector; if this cannot be verified, pause affected dispatch.
  No automatic refill, polling, tracker mutation or expansion of approval. Continue
  unchanged independent approved units when their authority/evidence is still valid.
- New worktrees do not inherit ignored configuration. Workers receive only their
  approved ticket/source snapshot and permission bounds from the lead; never copy
  private config to worker checkouts by default.

Native semantics: [Jira JQL filter references](https://support.atlassian.com/jira-software-cloud/docs/jql-fields/),
[Linear filters](https://linear.app/docs/filters) and
[saved views](https://linear.app/docs/custom-views). Tool support must still be
checked in the host; neither a documented native feature nor config validation
proves that a particular connector can execute it.
