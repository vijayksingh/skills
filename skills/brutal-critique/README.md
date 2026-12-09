# Brutal Critique

An independent critic that grades lesson and game components from the render code, not from what the comments and storyboard claim.

<p align="center"><img src="../../assets/brutal-critique.webp" width="720" alt="A table compares eight storyboard claims for RelaxationHero.tsx with what the render code has. A scan line passes each row; five rows are marked HONEST with the line where the code lives, three are FICTION with not found. Storyboard fidelity climbs to 63 percent, below the 80 percent line, and the card reads STORYBOARD INFLATION. The self-audit score of 46 is struck through and the honest score reads 29."></p>
<p align="center"><sub>Storyboard claims checked against render code, one by one, in an example report. Source: <a href="../../assets/demos/brutal-critique/index.html"><code>assets/demos/brutal-critique</code></a>.</sub></p>

## What you get back

- Before reading code: the concept, its click moment, its emotional arc and **five topic-specific evals**.
- A **claims vs reality** audit of the storyboard, with a fidelity percentage (below 80% is flagged as storyboard inflation).
- Honest D1–D10 scores, the top three problems, banked and killed fixes from a grill/craft loop, and a verdict.
- In module mode: one critic per screen in parallel, then a module report and fix-agent prompts.

## The rules it works by

- The storyboard is a claim. The render code is the truth.
- The critic is never the implementer.
- Write the topic evals before looking at the code.
- Never confirm a self-audit score without re-deriving it.

## When to use it

- **Use it for** before shipping a lesson or game component, or when a self-audit looks too generous.
- **Not for** code that is not a lesson, game or learning system.

## Install

```bash
npx skills add vijayksingh/skills --skill brutal-critique
```

Or copy the folder by hand into `~/.claude/skills/brutal-critique` (Claude Code) or `~/.agents/skills/brutal-critique` (Codex and other agents). See the [main README](../../README.md#install) for all options.

## Try it

- Critique src/lessons/content/dijkstra/sc-2/RelaxationHero.tsx. The header says it has spring animations on every relaxation and a 'shortest path glows' completion beat. Be harsh.
- Run a critique on the whole graphs module (src/lessons/content/graphs/, screens sc-1 through sc-8).

More prompts, with what a correct run produces, are in [`evals/evals.json`](evals/evals.json).

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | modes, phases and the report format |
| `evals/evals.json` | three test prompts with expected results |

Also used as the Stage 3 critic inside [lesson-pipeline](../lesson-pipeline).

**Requirements:** Written for Claude Code. Targets React/TypeScript lesson and game components; module mode runs one sub-agent per screen in parallel.
