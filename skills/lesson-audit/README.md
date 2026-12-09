# Lesson Audit

A scoring rubric and quality gate for interactive lessons and learning games: does the interaction teach, or does the learner just tap?

<p align="center"><img src="../../assets/lesson-audit.webp" width="720" alt="An audit report for QueueExplorer.tsx. Phase chips advance from Explore the code to Verdict. Pedagogical principles PP1 and PP2 fail; PP3 to PP5 pass. Ten dimensions fill in one by one with evidence; D1 and D3 are capped at 2 because PP2 and PP1 failed. The total reaches 31 of 50 and the verdict reads ITERATE."></p>
<p align="center"><sub>An example audit: principles, ten scored dimensions with caps, and a verdict from the skill's thresholds. Source: <a href="../../assets/demos/lesson-audit/index.html"><code>assets/demos/lesson-audit</code></a>.</sub></p>

## What you get back

- A report with anti-pattern flags, PP1–PP5 pass/fail, component classification, **D1–D10 scores** with evidence, flow and composition checks, and a **SHIP / ITERATE / RETHINK** verdict.
- For games, also a cognitive dry-run, an adversarial play-through, data verification and the four Factorio principles.
- Critical fixes specific to the component, and its strengths.

## The rules it works by

- Interaction is the explanation: tap-to-advance scores 1 on interaction depth.
- Failed principles cap scores (PP2 fails → D1 ≤ 2; PP1 fails → D3 ≤ 2).
- SHIP needs 40+ (games also need all four Factorio principles to pass); 30–39 is ITERATE; under 30, or any automatic trigger, is RETHINK.
- Explore the code before scoring anything.

## When to use it

- **Use it for** auditing a lesson screen, a whole module, a learning game, or an R3F/scrollytelling learning system.
- **Not for** general UI or accessibility audits of non-lesson pages.

## Install

```bash
npx skills add vijayksingh/skills --skill lesson-audit
```

Or copy the folder by hand into `~/.claude/skills/lesson-audit` (Claude Code) or `~/.agents/skills/lesson-audit` (Codex and other agents). See the [main README](../../README.md#install) for all options.

## Try it

- Audit src/lessons/content/bfs/sc-3/QueueExplorer.tsx. I think it's good but I want a second opinion before we ship.
- Here's our new 'Pointer Pilot' two-pointers game, cards 1 to 4 (src/games/two-pointers/). Players say it's fun but our test showed they can't write the loop afterwards. Is it actually teaching anything?

More prompts, with what a correct run produces, are in [`evals/evals.json`](evals/evals.json).

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | phases, dimensions and report format |
| `references/` | seven rubric references |
| `evals/evals.json` | three test prompts with expected results |

Seven reference files: pedagogical principles (always loaded), Factorio principles, game mechanics, compiler-brain patterns, progressive scaffolding, code-bridge patterns and system scrollytelling.

**Requirements:** Works with any agent that reads SKILL.md. Targets React/TypeScript lesson screens, modules and game components.
