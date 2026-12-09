# Compiler Brain Patterns — Taxonomy & Redesign Guide

## The Compiler Brain Problem

When a game asks "What is dp[3] after iteration 2?" the user becomes a human
interpreter. They trace code mentally, compute values, and check answers. This is
the OPPOSITE of algorithmic thinking — it tests whether you can simulate a CPU,
not whether you understand why DP works.

## Cognitive Dry-Run Methodology

For every game, walk through each phase SECOND BY SECOND. At each decision point, ask:
"What is the user's brain doing RIGHT NOW?"

Tag every moment:
- 🧠 **THINKING**: Genuine algorithmic reasoning, hypothesis testing, strategic decision
- 🖱️ **CLICKING**: Obvious choice, pattern matching, MCQ recognition
- 🔢 **COMPUTING**: Dry-running code in head, mental arithmetic, compiler brain

**Any CLICKING or COMPUTING phase = redesign required.**

### Example: Good Dry-Run

```
Game: Table Builder (DP)
Phase: User taps cell [3], then must tap which earlier cells it depends on

User's brain: "Cell [3] is stair 3. I can reach it from stair 1 (two steps)
or stair 2 (one step). So it depends on cells [1] and [2]."

Tag: 🧠 THINKING — user reasons about subproblem dependency structure.
This IS the core of DP thinking.
```

### Example: Bad Dry-Run

```
Game: Step Oracle (current)
Phase: "What is dp[3] after filling cells [1]=1, [2]=1?"

User's brain: "dp[3] = dp[1] + dp[2] = 1 + 1 = 2"

Tag: 🔢 COMPUTING — user is a human calculator evaluating an arithmetic
expression. This is NOT DP thinking, it's addition.
```

### Example: Subtle Bad Dry-Run

```
Game: Decision Tree (first draft)
Phase: "Nodes show sum values. Tap nodes where sum > 4 to prune."

User's brain: "This node shows sum=6. Is 6 > 4? Yes. Tap."

Tag: 🖱️ CLICKING — the decision is a trivial numeric comparison.
The user doesn't reason about WHY pruning helps or what subtree
is eliminated. They just check a threshold.
```

---

## Taxonomy of Compiler Brain Patterns

### Pattern 1: "What is X after step N?" (State Prediction)

**Disease**: Asking user to mentally execute an algorithm and predict intermediate state.
**Why it fails**: Tests mental execution speed, not algorithmic understanding.
**Where it appears**: Step Oracle, most "predict the output" games.

**Redesign**: Instead of predicting state, make user CONSTRUCT the state transition.
"Wire the dependencies" (Table Builder) vs "What is dp[3]?" (Step Oracle).

### Pattern 2: "Find the buggy line" (Line Hunting)

**Disease**: Throwing a full program at users and asking them to identify which line is wrong.
**Why it fails**: For complex algorithms (DP, backtracking), the bug is conceptual
(wrong recurrence, missing base case) not syntactic. Line-level granularity misses the point.
**Where it appears**: Bug Sniper on complex patterns.

**Redesign**: Make the user BUILD the correct version and see it work, rather than
FIND the error in someone else's code. Construction teaches; debugging tests.

### Pattern 3: "Fill in the blank" (Syntax Recall)

**Disease**: Code with blanks, user selects from options. Tests which keyword looks familiar.
**Why it fails**: "len(arr) - 1 looks right" is pattern matching, not reasoning.
**Where it appears**: Fill the Blank (original design).

**Redesign**: Add stateContext — describe the program state before each blank so the
user reasons about what code ACHIEVES, not what code LOOKS LIKE. "right must point
to index 4 — which expression gives that?" vs "what goes in this blank?"

### Pattern 4: "Put these blocks in order" (Code Ordering)

**Disease**: Shuffled code blocks, user reorders. Tests code flow knowledge at syntax level.
**Why it fails**: For most patterns, the ordering is about syntactic convention, not
algorithmic insight. "def comes before return" is not backtracking understanding.
**Where it appears**: Code Jigsaw on most patterns.

**Exception**: Works for D&C and recursive structures where ordering IS the concept
(the recursive structure is inherently hierarchical, so ordering teaches call structure).

### Pattern 5: "Choose left or right" (Binary Selection)

**Disease**: Binary choice masquerading as algorithmic reasoning.
**Why it fails**: "6 > 5, go right" is a single comparison. No invariant reasoning.
**Where it appears**: Any game where the primary interaction is a binary choice.

**Redesign**: Replace selection with CONSTRUCTION. Drag zone boundaries (Space Halver)
instead of clicking "left" or "right." The physical manipulation creates the invariant.

### Pattern 6: "Watch the visualization" (Passive Observation)

**Disease**: User builds something, then watches an animation of the result.
No query, no verification, no self-diagnosis.
**Why it fails**: Watching ≠ understanding. The user may enjoy the animation without
internalizing the algorithm.
**Where it appears**: Exchange argument visualizations, oracle comparisons, completion animations.

**Redesign**: Add POST-CONSTRUCTION QUERIES. After the visualization, ask the user
to predict, diagnose, or explain what they just saw. "Why did greedy fail on Round 3?"
forces articulation that watching doesn't.

### Pattern 7: "Follow the green nodes" (Color-Coded Decisions)

**Disease**: System shows which options are correct/ready via color, size, or glow.
User follows visual cues instead of reasoning.
**Why it fails**: The user optimizes for the indicator, not the underlying property.
They learn "green = tap" not "in-degree 0 = ready."
**Where it appears**: Dependency Resolver (original: color-coded readiness),
Invariant Keeper (original: green/red meter).

**Redesign**: Remove all visual indicators of correctness. Make the user INSPECT
and REASON. Spotlight mode (see one node's edges at a time) forces edge-tracing.
Hidden invariant meter forces query-based discovery.

---

## The Responder vs Constructor Test

Ask for each phase: **Is the user a RESPONDER or a CONSTRUCTOR?**

**Responder**: The system presents information, the user reacts (pick option, compare
numbers, confirm state). The system drives the interaction.

**Constructor**: The user acts first, the system shows consequences. The user drives
the interaction. The system is a physics engine, not a quiz master.

Every phase should be CONSTRUCTOR mode. If you find RESPONDER phases, the game has
slipped back to quiz territory.

---

## Quick Checklist (run against any game)

- [ ] Does the user ever pick from 3-4 options as the primary interaction? → MCQ = CLICKING
- [ ] Does the user ever do arithmetic to advance? → COMPUTING
- [ ] Does the system show green/red/meters? → Indicator-following = CLICKING
- [ ] Is there a phase where the user just watches? → Passive observation = no learning
- [ ] Could the user "win" by random tapping? → No constraint = no thinking
- [ ] Does the user ever need to READ to figure out what to do? → Instruction, not constraint
- [ ] After the game, could the user explain the algorithm? → If no → game didn't teach
