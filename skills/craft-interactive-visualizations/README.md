# Craft Interactive Visualizations

Turns an abstract mechanism into a small world the learner operates, instead of a diagram with a Next button.

<p align="center"><img src="../../assets/craft-interactive-visualizations.webp" width="720" alt="A binary search game: sixteen closed boxes and the prompt Find 37. A pointer opens box 7 (29), throws away the left half, opens box 11 (44), then keeps 44 by mistake; the code line hi = mid turns red and a note explains why the loop would never end. The learner throws 44 away, the line becomes hi = mid - 1, and box 9 opens to 37. Bars show 16, 8, 3, 1 boxes left."></p>
<p align="center"><sub>A Concept Game for binary search: the learner makes every move, the wrong model (`hi = mid`) fails visibly, and the code follows the same state. Source: <a href="../../assets/demos/craft-interactive-visualizations/index.html"><code>assets/demos/craft-interactive-visualizations</code></a>.</sub></p>

## What you get back

- For design work, five artifacts: a **Concept Game Brief** (kernel, countermodel, goal, insight), a **mechanism and play map**, a **discovery storyboard**, a **composition brief** (including non-visual equivalents) and a **build and proof plan**.
- For build work, the interactive itself (React, optionally React Three Fiber), with one source of truth for state, checked live in a browser.
- For complex topics, a multi-instrument or scrollytelling design with a Composition Decision Record and handoff contracts.

## The rules it works by

- Start from one **Concept Kernel**: the smallest causal relationship the learner should reason with, not a topic.
- Name the **countermodel** the game must let fail.
- The learning action and the play action are the same action. No points, badges or timers bolted onto a diagram.
- Prediction before observation; a changed case at the end to prove transfer.
- Pick the simplest composition (single instrument, coordinated set, guided sequence, scrollytelling) that repairs a named learner failure.

## When to use it

- **Use it for** explorable explanations, concept games, simulators, learning widgets, interactive diagrams, R3F learning stages.
- **Not for** ordinary dashboards, static charts or decorative animation.

## Install

```bash
npx skills add vijayksingh/skills --skill craft-interactive-visualizations
```

Or copy the folder by hand into `~/.claude/skills/craft-interactive-visualizations` (Claude Code) or `~/.agents/skills/craft-interactive-visualizations` (Codex and other agents). See the [main README](../../README.md#install) for all options.

## Try it

- I'm writing a lesson on binary search for beginners. Right now it's a bar chart with a 'Next step' button that highlights low/mid/high. Students click through it and still write off-by-one bugs. Can you redesign it into something…
- We have a docs page about how CDN cache invalidation works and it's just a wall of text with one static diagram. I want readers to really get why stale content shows up after a deploy. Make the page explain it better.

More prompts, with what a correct run produces, are in [`evals/evals.json`](evals/evals.json).

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | the workflow and output contract |
| `references/` | six guides, read at the step that needs them |
| `agents/openai.yaml` | Codex display metadata |
| `evals/evals.json` | three test prompts with expected results |

`references/` holds the long-form guides: concept-to-instrument, composition and craft, implementation and evaluation, exemplar patterns, system scrollytelling, and the evidence behind the rules.

**Requirements:** Written for Claude Code and Codex (agents/openai.yaml). Web front end (React, optional React Three Fiber); live verification needs a browser.
