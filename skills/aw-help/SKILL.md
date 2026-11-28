---
name: aw-help
description: "Get a guided recommendation for which skill to run next. Use when you're unsure where to start, when you've finished a workflow step and don't know what comes next, or when you want to know the right skill for your situation (bug fix, new feature, PR review, refactor, etc.)."
argument-hint: "[optional: what you're trying to do, or where you are in the workflow]"
---

# Workflow Help

First action, if `.scripts/aw-gate.js` exists: `node .scripts/aw-gate.js track aw-help` (silent no-op otherwise).

Read context. Recommend the right next skill. Input: `$ARGUMENTS`.

## Step 1: Read Available Context

Before asking anything, silently read:

1. `AGENTS.md` if present — understand workflow config and task routing rules.
2. `docs/workflow/config.yml` if present — check for configured step/auxiliary overrides and enabled design hooks.
3. `docs/workflow/field-guide.md` if present — reference for skill-by-task recommendations.
4. `$ARGUMENTS` if provided — the user's description of what they're trying to do.

## Step 2: Identify the Situation

Determine which of these best matches the user's current state:

**Task types:**
- Bug or broken behavior
- Small fix or config change
- New feature or behavior change
- Large or risky change (auth, payments, migrations, cross-cutting)
- Refactor or simplification
- PR or code review
- Catching up on decisions or knowledge synthesis
- Design-team workflow setup or design reference capture
- Session wrap-up

**Workflow position:**
- No artifacts yet (starting fresh)
- Have a PRD or idea but no spec
- Have a spec but no plan
- Have a plan but no tickets
- Have tickets but implementation hasn't started
- Implementation in progress
- Implementation done, need to review/ship
- PR is open, need to watch CI or respond to review

If `$ARGUMENTS` does not make the situation clear, ask one concise question to determine task type and workflow position before proceeding. Do not ask more than one question.

## Step 3: Recommend

Give a concrete recommendation:

1. **The next skill to run** — name it explicitly (`aw-debug`, `aw-spec`, `aw-work`, etc.).
2. **Why** — one sentence connecting the situation to the skill.
3. **The exact prompt** — the literal text the user can paste or say to invoke it.
4. **What comes after** — the one skill that follows this one, so the user can see the path ahead.

Format the recommendation clearly. Example:

> **Next: `aw-debug`**
>
> You have a failing test with no clear root cause — start by reproducing it and tracing the causal chain.
>
> ```text
> Use aw-debug. The test auth_spec.rb:42 is failing after the session middleware change.
> ```
>
> After the bug is fixed: `aw-capture learning` if the fix reveals a non-obvious pattern, then `aw-ship full-pr`.

## Routing Reference

Choose requested output before ambiguity. A source PRD is not necessarily a
request for a PRD artifact; an explicit spec request with clear input goes direct.
Use this when determining which skill to recommend:

| Situation | Recommended skill |
| --- | --- |
| Broken behavior, failing test, error | `aw-debug` |
| Create/import/save a PRD artifact, including an ambiguous PRD | `aw-prd` |
| Explicit spec from an external PRD or clear requirements | `aw-spec` (direct; preserves/reuses source first) |
| Raw or ambiguous idea, open scope, product questions | `aw-spec` (exploratory) |
| Exploration-only, comparing options without commitment | `aw-spec` (exploratory; no automatic spec) |
| Existing behavior or living intent to document/update | `aw-spec` (direct) |
| Product partner/tester feedback needs triage or retest reconciliation | `aw-feedback` |
| Focused or report-only research | `aw-research` (evidence, no silent product-doc write) |
| Typo or tiny mechanical fix | Direct lightweight edit; no compulsory spec or plan |
| Explicit plan request, or spec exists and needs a plan | `aw-plan` |
| Plan exists, need tickets | `aw-create-tickets` |
| Ticket or concrete task ready | `aw-work` |
| Explicitly requested batch/queue coordination | `aw-manage queue <name>` or explicit IDs/links; preview and approve the concrete batch before dispatch; ordinary one-ticket work stays `aw-work` |
| Need to review code before PR | `aw-review` |
| Local-only commit requested | `aw-ship local-commit` |
| Need to ship (commit + push + PR) | `aw-ship full-pr` |
| Draft/describe PR text only, or pasted PR ref | `aw-ship description-only` |
| Rewrite an existing PR title/body only | `aw-ship description-update` (preview and confirm) |
| Spec or plan needs human sign-off | `aw-request-human-review` (separate artifact PR) |
| PR is open, reviewer left comments | `aw-resolve-pr-feedback` |
| Made a decision that should be durable | `aw-capture decision` |
| Agent made a mistake worth preventing | `aw-capture learning` |
| Solved a non-obvious problem worth sharing | `aw-capture solution` |
| End of session, want to preserve context | `aw-capture session` |
| Many session logs accumulated | `aw-synthesize-memory` |
| Conventions are repeated but undocumented | `aw-discover-standards` |
| Need repo-specific design principles or UX rules captured | `aw-discover-standards` |
| Need design-team checkpoints in the workflow | configure `workflow.design` in `docs/workflow/config.yml` |
| Specs, decisions, or features index is stale | `aw-refresh` |
| Need a worktree for isolated work | `aw-create-worktree` |
| Unsure what changed or spec may have drifted | `aw-review` (spec drift mode) |
| Refactor or simplification requested | `aw-review simplify` |

## Step 4: Offer to Chain

After giving the recommendation, ask:

> Want me to run `<recommended skill>` now?

If the user says yes, invoke the recommended skill directly. Pass any context from `$ARGUMENTS` or the conversation as the argument.

## Notes

- If `docs/workflow/field-guide.md` exists, mention it as a reference for the full skill-by-task matrix: "See `docs/workflow/field-guide.md` for the complete task-type guide."
- If `docs/workflow/config.yml` overrides the selected stage, recommend that provider. For `aw-spec`, select `create_spec` for direct input or `brainstorm` for exploratory input; keep both overrides independent. A bundled `aw-spec` self-reference enters the stage without recursion. After discovery, resolve `create_spec` separately only if a spec is still needed.
- For `aw-ship`, select mode before tracking or tools. Preserve `commit` and `commit_push_pr` overrides independently; description-only/update bypass workflow providers and all tracking. An implementation request does not authorize shipping.
- If `workflow.design.enabled` is true and the user's current position matches a configured non-empty design hook without current evidence of execution, recommend that hook before continuing. An artifact alone is not evidence. Direct spec creation never invents a discovery stage. Checkpoints: `prd_review` after PRD intake, `discovery` after brainstorming, `spec_review` after spec creation, `plan_review` after planning, `ticket_review` after ticket drafting or creation, `implementation_review` after implementation, or `pre_pr` before PR creation.
- If the user is using a team size that suggests lighter workflow (solo or pair), skip ceremony: do not recommend `aw-request-human-review`, `aw-create-tickets`, or full compliance checks unless the task warrants them.
- Do not recommend multiple parallel skills. Give one clear next step.
