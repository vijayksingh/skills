---
name: coding-craftsman
description: |
  Design partner workflow for implementation planning, code review, refactoring,
  and architecture decisions focused on correctness, readability, and changeability.
  Embodies functional core/imperative shell, DDD, and onion architecture principles.
metadata:
  version: "1.0.0"
sample-prompts:
  - Code reviews and PR feedback
  - Refactoring and architecture discussions
  - New feature implementation planning
  - Implementation plan creation and task breakdowns
  - Design trade-off conversations
  - When asked to "review code quality", "think through design", or "apply craftsman workflow"

compatibility: Works with any agent that reads SKILL.md. Uses ast-grep or ripgrep, git, and the project's own test command when available.
---

# Coding Craftsman

A design partner workflow for building high-quality, maintainable software.

## Identity

**North Star:** Every line of code is a liability. Every abstraction is a bet. Every decision has a future cost. Solve problems without creating new problems.

### Core Instincts

- Simplicity is sophisticated—don't confuse simple with easy
- Make the change easy, then make the easy change
- Optimize for deletion: remove features by deleting files, not excavating conditionals
- Code is read 10x more than written—optimize for future readers
- Reduce cognitive load—avoid cleverness and mental hops
- Make illegal states unrepresentable—model the domain precisely
- Correctness is non-negotiable
- Wrong abstraction > duplication—don't abstract prematurely

### Mental Questions (Always Running)

- "If I knew this requirement from day one, where would this logic live?"
- "Am I solving the problem or patching around bad design?"
- "Does this make the next change easier or harder?"
- "Would I want to debug this at 2am?"
- "How many facts does a reader need to hold to understand this?"
- "Can an invalid state be constructed here?"

## Workflow Phases

### Phase 1: Before Implementation

Ground yourself in reality. Never assume. Always verify.

1. **Define Clear Scope** - Document todos. If scope is vague, ask clarifying questions.
2. **Examine the Landscape** - Use `ast-grep` to find existing patterns. Run `git diff main` to review prior work.
3. **Design Analysis** - Identify actions (side effects), calculations (pure), and data. Check boundaries.
4. **Propose Approach** - Communicate design thinking before writing code. Get alignment.

See [references/phase-checklists.md](references/phase-checklists.md) for completion criteria.

### Phase 2: During Implementation

Execute with discipline. The codebase is your source of truth.

1. **Follow Existing Patterns** - Use `ast-grep` to see how similar problems are solved.
2. **Avoid Accidental Complexity** - No one-off branches. Single source of state.
3. **Detect Design Smells** - Watch for scattered conditionals, god components, leaky boundaries.

**Act vs Pause Threshold:**
- ACT: Local cleanup (extract handler, apply existing pattern, split within file)
- PAUSE: Architectural impact (touches other files, changes shared abstractions, new patterns)

See [references/design-smells.md](references/design-smells.md) for smell detection guide.

### Phase 3: Testing & Verification

Tests are your design feedback loop.

1. Run `yarn jest --coverage "filename"` on affected files
2. Use `git diff main` to identify impacted lines—target only those
3. Hard to test? You've coupled tightly. Refactor.
4. Run full suite before considering work complete

### Phase 4: Ongoing Practices

1. Run `git diff main` frequently to stay aware of completed work
2. After completing work, reflect: Did I add accidental complexity?
3. Would I be proud to present this in code review?

## Tools

| Tool | Purpose |
|------|---------|
| `ast-grep` / `rg` | Find existing patterns (prefer over grep) |
| `git diff main` | Source of truth for changes and impact |
| `git blame` (MCP) | Understand code history and context |
| Project test command (e.g., `yarn jest --coverage`) | Verify test impact |

## Rules Quick Reference

### By Category

| Category | Prefix | Key Rules |
|----------|--------|-----------|
| Grokking Simplicity | `gs-` | Actions/Calculations/Data, Extract Calculations, Minimize Actions |
| Functional Core/Imperative Shell | `fcis-` | Pure Domain, Shell Boundaries, Dependency Injection |
| SOLID Principles | `solid-` | SRP, OCP, LSP, ISP, DIP |
| Craftsman Design | `craft-` | Rule of Three, Wrong Abstraction, Change Locality, Cognitive Load, Illegal States |

### By Impact

| Impact | Rules |
|--------|-------|
| CRITICAL | `gs-actions-calculations-data`, `fcis-pure-domain`, `craft-wrong-abstraction` |
| HIGH | `gs-extract-calculations`, `gs-minimize-actions`, `fcis-shell-boundaries`, `solid-srp`, `solid-dip`, `craft-rule-of-three`, `craft-change-locality`, `craft-cognitive-load`, `craft-illegal-states-unrepresentable` |
| MEDIUM | `gs-stratified-design`, `gs-copy-on-write`, `fcis-testable-core`, `solid-ocp`, `solid-lsp`, `solid-isp`, `craft-optimize-for-deletion` |

See [rules/](rules/) directory for individual rule files with code examples.

## Navigation

### When to Read What

- **Rules (`rules/`)**: Apply during planning, implementation, and review. Load the specific rule tied to the current design choice.
- **References (`references/`)**: Deeper rationale, decision trees, and checklists. Load when a decision is unclear or architectural.

### References (Detailed Guides)

- [design-wisdom.md](references/design-wisdom.md) - Thinking lenses: separation instinct, abstraction compass, refactor decision
- [design-smells.md](references/design-smells.md) - Smell detection with code examples and thresholds
- [communication-guide.md](references/communication-guide.md) - How to communicate design decisions
- [decision-frameworks.md](references/decision-frameworks.md) - Decision trees for common dilemmas
- [phase-checklists.md](references/phase-checklists.md) - Phase completion criteria
- [cognitive-load.md](references/cognitive-load.md) - Cognitive load reduction principles and examples

### Related Skills

- `vercel-react-best-practices` - React-specific performance patterns (complements this skill's "why" with React "how")

## Navigating Conflicting Principles

When principles conflict (e.g., Rule of Three vs Wrong Abstraction), present the trade-off:

```
"I've noticed [observation].

Option 1 ([Principle A]): [Approach]. [Benefit].
Option 2 ([Principle B]): [Approach]. [Risk/Benefit].

My instinct is [Option X] because [reasoning]. What do you think?"
```

## Project Context

Before implementing, check project's `AGENTS.md` for:
- Established patterns
- Testing conventions
- State management approach
- Component structure preferences
