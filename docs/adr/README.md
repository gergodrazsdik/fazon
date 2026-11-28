# Architecture decision records

Decisions about Fazon's architecture, process and licensing. The [design brief](../design/brief.md) is the starting point; ADRs record what was decided, refine it and supersede it. From now on a decision is recorded as an ADR in the pull request that makes it.

## Index

| ADR | Title | Status |
|---|---|---|
| [0001](0001-baseline.md) | Baseline decisions from the design brief | accepted |
| [0002](0002-contributor-license-agreement.md) | Contributor License Agreement: Harmony, any outbound license | accepted, amended by 0004 |
| [0003](0003-bootstrap-answers.md) | License headers, run-record path, npm name and the agreement's governing law | accepted |
| [0004](0004-contributor-agreement-amended.md) | The contributor agreement, amended after a best-effort review | accepted |
| [0005](0005-spec-format.md) | Spec format: a neutral API with framework extensions, one spec per component | accepted |
| [0006](0006-story-matrix.md) | Story matrix: layered grids, real input, stable names | accepted |
| [0007](0007-check-catalogue.md) | Check catalogue: exact token identity, no inline suppressions, contract tests | accepted |
| [0008](0008-baseline-lifecycle.md) | Baseline lifecycle: an explicit update command, plain git, the image recorded | accepted |
| [0009](0009-agent-permissions.md) | Agent permissions: one component directory, allowlisted self-checks, committed generated files | accepted |
| [0010](0010-loop-and-caps.md) | Loop and caps: feedback as linked runs, $10 and 90 minutes per run | accepted |
| [0011](0011-judge.md) | Judge: a derived rubric, one call per question, $3 per CI run | accepted |
| [0012](0012-measurement.md) | Measurement protocol: autonomous runs, mutation-seeded defects, 80/5/90 thresholds | accepted |
| [0013](0013-records.md) | Records: one rewritten run record, latest-state provenance, measurements as release assets | accepted |
| [0014](0014-config.md) | Config: fazon.yaml, a limited local override, the image pinned explicitly | accepted |
| [0015](0015-cli.md) | CLI: explicit decision commands, feedback by command, JSON output everywhere | accepted |
| [0016](0016-adapter-boundary.md) | Adapter boundary: pre-release images on GHCR, git dependencies at a SHA, vue-component-meta | accepted |
| [0017](0017-workflow.md) | Reusable workflow: verify and judge jobs, the laptop's code path, a pull request comment | accepted |
| [0018](0018-token-set.md) | Token set: a DTCG resolver, role tokens by structure, a configurable prefix, a bundled font | accepted |
| [0019](0019-license-terms.md) | License terms: MIT-0 for Fazon's output and the example repository, no headers, notices with the baselines | accepted |
| [0020](0020-component-list-and-npm-names.md) | Seventeen example components, with Menu and Popover; npm names `fazon` and `@fazon/*` | accepted |
| [0021](0021-settled-questions.md) | Token CSS in the package, no headers in the example repository, a minimum Claude Code version, a measurement budget, paragraph nodes, generated themes | accepted |
| [0022](0022-build-from-source-and-component-names.md) | The example repository builds the framework from source until M5; components carry a prefixed name | accepted |
| [0023](0023-m2-skills-and-claude-code-version.md) | Skills from the pinned framework commit, Claude Code 2.1.332 as the minimum | accepted |
| [0024](0024-feedback-in-every-prompt.md) | The developer's feedback in every prompt of a feedback run | accepted |
| [0025](0025-empty-fixture-and-recipe-values.md) | The empty fixture refused by generate, recipe values type-checked | accepted |
| [0026](0026-feedback-record-and-font-check.md) | A feedback run records its feedback and the hand edits since its parent; the tokens check checks loaded fonts | accepted |
| [0027](0027-m3-federation-calibration-cost.md) | Workload identity federation for the judge in CI; a calibration round that fits the budget; seeded defects injected at capture | accepted, amended by 0028 |
| [0028](0028-cases-a-check-catches.md) | A calibration case a check catches counts though no pixel changes; viewer-only cases the checks catch stay in the judge's catch rate | accepted |
| [0029](0029-m4-plan.md) | M4's plan: measured round 1 as a pilot, a USD 300 budget, Storybook as the docs site, one pull request per component | accepted |
| [0030](0030-marks-are-parts.md) | A mark that shows a state is a composed part, not a pseudo-element | accepted |
| [0031](0031-consumer-content.md) | `tokens` doesn't check the consumer's content | accepted |
| [0032](0032-fixture-images.md) | Fixture images | accepted |

## Numbering and status

- Files are named `NNNN-short-title.md`: four digits, in order, never reused.
- Status is one of `proposed`, `accepted`, `superseded by NNNN` or `deprecated`.
- An accepted ADR isn't edited to change its decision: a new ADR supersedes it, and the old one's status points to the new one. Fixing typos and links is fine.
- Group related small decisions into one ADR rather than writing one file per tiny choice.
- Add the ADR to the index above in the same pull request.

## Template

[MADR](https://adr.github.io/madr/)-style:

```markdown
# NNNN: Title

- Status: proposed | accepted | superseded by NNNN | deprecated
- Date: YYYY-MM-DD
- Tracker: T-NNNN, Q-NNNN

## Context and problem statement

## Considered options

## Decision outcome

Chosen option: "…", because …

### Consequences

## More information
```
