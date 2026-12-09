# Coding Craftsman

A design-partner workflow for planning, reviewing and refactoring code so it stays correct, readable and easy to change.

<p align="center"><img src="../../assets/coding-craftsman.webp" width="720" alt="A checkout function whose lines get tagged C for calculation or A for action. The lines then move into two panels: a functional core, priceOrder, holding the pure pricing and validation lines, and an imperative shell, processOrder, calling priceOrder and then Stripe, the database and email. Rule chips read gs-actions-calculations-data, fcis-pure-domain and fcis-shell-boundaries."></p>
<p align="center"><sub>Separating actions from calculations, then moving them into a pure core and an imperative shell. Source: <a href="../../assets/demos/coding-craftsman/index.html"><code>assets/demos/coding-craftsman</code></a>.</sub></p>

## What you get back

- Implementation plans that start with scope, open questions and existing patterns before code.
- Code reviews that name the rule behind each comment (for example `gs-actions-calculations-data`, `fcis-pure-domain`, `craft-illegal-states-unrepresentable`).
- Refactors that keep local cleanups small and pause to propose anything architectural.
- Trade-off write-ups when two principles conflict, ending in a recommendation.

## The rules it works by

- Separate actions (side effects), calculations (pure) and data.
- Functional core, imperative shell: push effects to the edges and inject them.
- Make illegal states unrepresentable.
- Duplication is cheaper than the wrong abstraction; wait for the rule of three.
- Optimise for deletion and for the next reader's cognitive load.

## When to use it

- **Use it for** planning features, reviewing PRs, refactoring, and architecture or design trade-off conversations.
- **Not for** one-line fixes where there is no design decision.

## Install

```bash
npx skills add vijayksingh/skills --skill coding-craftsman
```

Or copy the folder by hand into `~/.claude/skills/coding-craftsman` (Claude Code) or `~/.agents/skills/coding-craftsman` (Codex and other agents). See the [main README](../../README.md#install) for all options.

## Try it

- Review this PR before I merge: our `checkout.ts` has a 300-line `processOrder()` that validates the cart, calls Stripe, writes to Postgres, sends the confirmation email, and computes tax and discounts inline with a bunch of `if…
- I have three React components that each format a price slightly differently (one adds currency code, one rounds, one handles negative refunds). Should I make a shared `formatPrice` util with options?

More prompts, with what a correct run produces, are in [`evals/evals.json`](evals/evals.json).

## What's inside

| Path | What it is |
|---|---|
| `SKILL.md` | identity, workflow phases and rule index |
| `rules/` | one file per rule, with examples |
| `references/` | design smells, decision frameworks, checklists, communication guide |
| `evals/evals.json` | three test prompts with expected results |

20 rule files under `rules/` (Grokking Simplicity, functional core/imperative shell, SOLID, craftsman rules), each with code examples, plus six reference guides.

**Requirements:** Works with any agent that reads SKILL.md. Uses ast-grep or ripgrep, git, and the project's own test command when available.
