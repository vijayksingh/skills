# Lesson Pipeline

An autonomous multi-agent pipeline that takes a concept to a finished, independently critiqued interactive lesson.

<p align="center"><img src="../../assets/lesson-pipeline.webp" width="720" alt="Seven stage nodes in a row: concept-analyst, lesson-designer, lesson-implementer, brutal-critique, lesson-polisher, lesson-verifier and lesson-learnings. A token travels along the line and each stage shows its output card. The critic first shows ITERATE 33/50, the token goes to the polisher and loops back along a dashed arc labelled re-critique after fixes, and the critic changes to SHIP 42/50. The run ends with committed."></p>
<p align="center"><sub>One example run: seven agents, an independent critic, a fix loop, then a commit. Source: <a href="../../assets/demos/lesson-pipeline/index.html"><code>assets/demos/lesson-pipeline</code></a>.</sub></p>

## What you get back

- A complete lesson: component, MDX, sound effects, storyboard and the rest of an 18-point checklist.
- A composition decision (single instrument, coordinated set, guided sequence or scrollytelling system) backed by a deletion test.
- An independent critique, applied fixes, a verification pass (tsc and topic evals), learnings written to CLAUDE.md, and a commit.

## The rules it works by

- Concept first: find the click moment before designing.
- The critic never wrote the code it grades.
- Banked fixes route back and are re-critiqued; killed fixes are recorded so they are not retried.
- Agents grill each other; the user sees the final plan, not every round.

## When to use it

- **Use it for** building a new lesson end to end from a concept, an issue number or a file.
- **Not for** small edits to an existing lesson; use lesson-audit or brutal-critique directly.

## Install

```bash
npx skills add vijayksingh/skills --skill lesson-pipeline
```

Or copy the folder by hand into `~/.claude/skills/lesson-pipeline` (Claude Code) or `~/.agents/skills/lesson-pipeline` (Codex and other agents). See the [main README](../../README.md#install) for all options.

Then, in the project where you build lessons, install the agents and the command:

```bash
cp ~/.claude/skills/lesson-pipeline/agents/*.md .claude/agents/
cp ~/.claude/skills/lesson-pipeline/COMMAND.md .claude/commands/lesson-pipeline.md
```

## Try it

- /lesson-pipeline 'Floyd's cycle detection' — build the full lesson for our algorithms course.
- Can you turn GitHub issue #212 ('Lesson: why heaps beat sorted arrays for top-k') into a finished lesson? Same setup as the other lessons in src/lessons/content.

More prompts, with what a correct run produces, are in [`evals/evals.json`](evals/evals.json).

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | principles, architecture and setup |
| `COMMAND.md` | the orchestrator prompt, installed as /lesson-pipeline |
| `agents/` | the stage agents |
| `evals/evals.json` | three test prompts with expected results |

Depends on [lesson-audit](../lesson-audit), [brutal-critique](../brutal-critique), [craft-interactive-visualizations](../craft-interactive-visualizations) and [coding-craftsman](../coding-craftsman) from this repo, and on `interface-craft` and `grill-me`, which are not in this repo.

**Requirements:** Written for Claude Code. Needs sub-agents, a slash command (COMMAND.md) and the skills lesson-audit, brutal-critique, craft-interactive-visualizations, coding-craftsman, interface-craft and grill-me.
