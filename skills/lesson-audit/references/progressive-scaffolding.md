# Progressive Scaffolding — Card Arc Design

## Principle

Progressive scaffolding removes HELPERS, not INFORMATION. The algorithm's
properties are always present in the game's behavior and consequences. Scaffolding
is training wheels that make the first interaction accessible.

Removing scaffolding doesn't make the game harder — it makes the user rely on
their own mental model instead of the UI's hints.

## The Three Levels

### Level 0 — Tutorial (Card 1)

**Purpose**: Teach the interaction VERBS. User learns HOW to play.

**What's visible**:
- Pre-filled base cases / starting state
- Guided first action (subtle pulse on the element to tap, tooltip: "try tapping me")
- Visible state displays (stack contents, invariant status, dependency counts)
- Constraint warnings before violations ("sum approaching limit!")
- Wider tolerance for wrong answers (auto-correct after 2nd wrong, not 1st)

**What user does**: Follow gentle guidance through one complete cycle. They learn
tap, wire, connect, prune — the mechanics. Cognitive load is on learning the
interface, not the algorithm.

**Design pattern**:
```
Card 1 loads → Base case pre-filled → First interactive element pulses gently →
User taps → System responds with feedback → Second element pulses →
User completes cycle → Celebration → "Now try without help!"
```

**Examples**:
- Table Builder: Cell [0] pre-filled with "1". Cell [1] pulses. Dependency arrows glow toward available sources.
- Decision Tree: First branch has a tooltip: "Tap include or exclude." Call budget explained.
- Space Halver: Invariant zone boundaries have handles with labels: "drag to shrink."

### Level 1 — Training (Card 2)

**Purpose**: User applies learned verbs with ONE scaffold removed.

**What's removed** (pick ONE per card):
- Pre-filled base cases → user fills them
- Guided first action → no pulse, user initiates
- Visible state display → partially hidden (show on hover/tap)
- Constraint warnings → removed (user discovers violations)
- Wider tolerance → normal tolerance (auto-correct after 1st wrong)

**What's still there**: Some helpers remain. The user is stretching but not
fully independent.

**Design pattern**:
```
Card 2 loads → All cells empty → No guidance pulses → User must initiate →
State display still visible → Consequences still explained →
One scaffold removed but not all
```

**Examples**:
- Table Builder: All cells empty, but toolbox operations are labeled. Error messages explain what diverged.
- Trie Builder: Words shown but budget is tighter. No "obvious prefix group" ordering.
- Invariant Keeper: Stack visible but no hints about which action to take.

### Level 2 — Mastery (Card 3+)

**Purpose**: User reasons from first principles. Game provides objective and
materials only.

**What's removed**: ALL scaffolding.
- No pre-filled state
- No guided actions
- No visible auxiliary state (stack hidden, invariant meter gone)
- No constraint warnings (discover through consequence)
- Standard tolerance (consequence on first wrong)

**What remains**: Only the game's core elements:
- The objective ("Make dp[6] = 13")
- The materials (empty cells, toolbox, budget counter)
- The constraints (can only connect earlier cells, budget limit)
- The consequences (wrong values cascade, queries fail)

**Design pattern**:
```
Card 3+ loads → Objective shown → Materials visible → Nothing else →
User builds from scratch → Consequences are the only feedback →
Code bridge appears after completion
```

**Examples**:
- Table Builder: "Make dp[8] = 21. You have a 2D grid." No base cases, no operation hints.
- Decision Tree: "Find all valid subsets with budget of 10 calls." No warnings about which branches to prune.
- Invariant Keeper: Stack hidden. User pushes/pops blind, answers micro-queries from mental model.

---

## Card Sequence Design Within a Pattern

Each pattern should have 5-10 cards across multiple game types. The sequence should follow this arc:

```
Card 1: [Game A, Level 0] — Learn the mechanic with scaffolding
Card 2: [Game A, Level 1] — Apply with one scaffold removed
Card 3: [Game A, Level 2] — Fully independent
Card 4: [Game B, Level 0] — New game type, new perspective on same pattern
Card 5: [Game B, Level 1] — Apply
Card 6: [Game B, Level 2] — Independent
Card 7: [Pattern Detector] — Meta: recognize this pattern in novel problems
Card 8: [Complexity Duel] — Meta: compare approaches for this pattern
```

### Rules:
- **Variety**: At least 3 different game types per pattern
- **Escalation**: Difficulty increases within each game type AND across the sequence
- **Meta-games last**: Pattern Detector and Complexity Duel go at the end (they test transfer, not construction)
- **No regression**: Once a scaffold is removed, it stays removed

### Difficulty Escalation (within one game type):

| Card | Problem | Constraint | Scaffold |
|------|---------|-----------|----------|
| 1 | Easy (Fibonacci, 1D) | Generous budget | Full guidance |
| 2 | Medium (coin change, 1D) | Tighter budget | One scaffold removed |
| 3 | Hard (edit distance, 2D) | Tight budget | No scaffolding |

---

## scaffoldLevel Field

Each card content object should include:

```typescript
{
  scaffoldLevel: 0 | 1 | 2,
  // Level 0: show all helpers
  // Level 1: remove one helper (specified by scaffoldRemoved)
  // Level 2: no helpers
  scaffoldRemoved?: 'baseCases' | 'guidance' | 'stateDisplay' | 'warnings' | 'tolerance'
}
```

The game component reads `scaffoldLevel` and conditionally renders helpers.

---

## Auditing Card Sequences

When auditing a pattern's card sequence:

```
| # | Game Type | Scaffold Level | Difficulty | Has Code Bridge? | Has Learngasm? |
|---|-----------|---------------|------------|-----------------|---------------|
| 1 | table-builder | 0 (tutorial) | Easy (Fibonacci) | Yes | Yes (first wire cascade) |
| 2 | table-builder | 1 (training) | Medium (coin) | Yes | Yes (operation discovery) |
| 3 | table-builder | 2 (mastery) | Hard (edit dist) | Yes | Yes (2D dependency pattern) |
| 4 | fill-the-blank | 1 | Medium | Yes (stateContext) | Yes (state break viz) |
| 5 | pattern-detector | N/A | Medium | N/A | Yes (signal connection) |
| 6 | complexity-duel | N/A | Hard | Yes (race viz) | Yes (crossover point) |
```

**Check**:
- [ ] Scaffold levels decrease monotonically within each game type
- [ ] At least 3 different game types in the sequence
- [ ] Every card has a code bridge
- [ ] Every card has a defined learngasm moment
- [ ] Difficulty escalates within each game type
- [ ] Pattern Detector / Complexity Duel come AFTER construction games
- [ ] Total: 5-10 cards per pattern (fewer = undertaught, more = redundancy)
