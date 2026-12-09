# Technical Writing

Reviews and plans technical explanations against the craft of Nanda Syahrasyad, Sam Rose, Josh W. Comeau and Dan Abramov.

<p align="center"><img src="../../assets/technical-writing.webp" width="720" alt="A draft opening about hash maps has three passages highlighted, labelled AP-S1 Textbook opening, AP-P2 Hedge soup and AP-P7 Explanation before experience. A rewrite appears beside it: You have 8 drawers and 9 names to file, with eight drawers filling and a ninth name landing in drawer 3, then a question about what should happen, and a button to try it. Notes mark D1 felt need, D4 concrete grounding and D7 prediction."></p>
<p align="center"><sub>An opening paragraph flagged with the skill's anti-pattern IDs, then rewritten to lead with a problem and ask for a prediction. Source: <a href="../../assets/demos/technical-writing/index.html"><code>assets/demos/technical-writing</code></a>.</sub></p>

## What you get back

- **Critique**: scores on 10 psychology-grounded dimensions (felt need, curiosity, emotional texture, concrete grounding, interactive placement, progressive disclosure, prediction, voice, clarity, transformation), with quoted evidence and named anti-patterns.
- **Plan**: emotional arc, felt-need chain, structure and where each interactive goes.
- **Review interactive**, **propose interactives**, **domain deep-dive** (misconceptions, click moment, analogies) and **soul check**.

## The rules it works by

- Load the three references (psychology framework, writer patterns, prose anti-patterns) before judging.
- The domain scholar speaks first: concept in one sentence, click moment, misconceptions.
- Problem before solution; experience before explanation.
- Anti-patterns have IDs (AP-S1 textbook opening, AP-P2 hedge soup, AP-P7 explanation before experience, AP-L1 generic hook…) so feedback is specific.

## When to use it

- **Use it for** articles, lessons and docs that explain a technical idea, and the interactives inside them.
- **Not for** proofreading a sentence.

## Install

```bash
npx skills add vijayksingh/skills --skill technical-writing
```

Or copy the folder by hand into `~/.claude/skills/technical-writing` (Claude Code) or `~/.agents/skills/technical-writing` (Codex and other agents). See the [main README](../../README.md#install) for all options.

## Try it

- /technical-writing critique src/lessons/content/sliding-window/sc-2/ — this is the second screen of our sliding-window lesson. Readers drop off here according to analytics. Tell me why.
- I'm about to write a long post explaining how a hash map handles collisions, for junior devs. Before I write anything, help me figure out how to structure it and where the interactive bits should go.

More prompts, with what a correct run produces, are in [`evals/evals.json`](evals/evals.json).

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | modes, the five sub-personas and each mode's protocol |
| `references/psychology-framework.md` | the 10 scoring dimensions |
| `references/writer-patterns.md` | the four writers' patterns |
| `references/prose-anti-patterns.md` | 25+ anti-patterns with IDs |
| `evals/evals.json` | three test prompts with expected results |

Commands: `/technical-writing critique|plan|review-interactive|propose-interactives|domain|soul-check <target>`.

**Requirements:** Works with any agent that reads SKILL.md. Exposes /technical-writing with six modes.
