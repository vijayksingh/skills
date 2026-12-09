# Game Mechanic Catalogue — All 15 Games

Every game's mechanic should BE the algorithm's mental model. If you can describe
the game mechanic without mentioning the algorithm, and someone playing it would
naturally discover the algorithm's principles, you have a good game.

---

## Pattern-Specific Games (6 existing, keep as-is)

### Pointer Pilot
- **Patterns**: two-pointers, fast-slow-pointers, linked-list-reversal
- **Mechanic**: Tap pointer label to select → tap array cell to move → state updates
- **Algorithm mapping**: Pointer manipulation IS the two-pointer technique
- **Why it works**: The interaction is isomorphic to the algorithm. Moving pointers on an array is literally what the code does.
- **Learngasm**: Pointers converge to the answer position

### Window Stretcher
- **Patterns**: sliding-window
- **Mechanic**: Tap expand/shrink arrows at window edges → window resizes → sum/target updates
- **Algorithm mapping**: Expand right / shrink left IS the sliding window technique
- **Why it works**: The physical expansion/contraction mirrors the algorithm's decision at each step
- **Learngasm**: Window lands on optimal range, cells pulse green

### Path Builder
- **Patterns**: bfs-dfs
- **Mechanic**: Tap nodes in traversal order → queue/stack panel shows data structure state
- **Algorithm mapping**: Node selection IS graph traversal. Queue panel IS BFS. Stack panel IS DFS.
- **Why it works**: The queue/stack panel makes the data structure's role tangible
- **Learngasm**: Correct traversal path animates, all nodes green

### Swap Sorter
- **Patterns**: cyclic-sort
- **Mechanic**: Tap two elements to swap → algorithm-specific constraints enforced (bubble: adjacent only, selection: find min first)
- **Algorithm mapping**: Constrained swaps ARE the sorting algorithm. The constraint teaches why.
- **Why it works**: "Why can I only swap adjacent elements?" IS the insight of bubble sort
- **Learngasm**: Sorted array cascade animation, swap count vs par comparison

### Pattern Detector
- **Patterns**: all patterns (cross-cutting)
- **Mechanic**: Read problem → recall gate (think before options appear) → select pattern from 4 → SVG lines connect signals to answer
- **Algorithm mapping**: Signal-to-pattern recognition IS what interview prep requires
- **Why it works**: Tests the meta-skill of pattern matching that all other games build toward

### Complexity Duel
- **Patterns**: all patterns (cross-cutting)
- **Mechanic**: Compare two code approaches → predict which is faster → watch race visualization
- **Algorithm mapping**: Comparative complexity analysis IS a core interview skill
- **Why it works**: The race makes abstract Big-O tangible

---

## New Construction Games (11 proposed)

### 1. Table Builder (Dynamic Programming) — P1
- **Patterns**: dynamic-programming
- **Mechanic**: Wire cell dependencies + choose operations → values compute LIVE
- **Constraint**: Only earlier cells connectable (optimal substructure). Contextual toolbox per problem.
- **Construction**: User taps cell → taps dependency cells → picks operation → value auto-computes
- **Consequence**: Wrong wiring → wrong values cascade. "Expected 3, got 2. Check your wiring."
- **Query**: Post-completion: "What would dp[5] be if you changed this operation?"
- **Code bridge**: Bidirectional — tap wire highlights code loop line; tap code highlights wire
- **Learngasm**: First correct dependency arrow → cascade value flow through table + starburst
- **1D**: Horizontal row, 6 cells. Fibonacci, coin change, house robber.
- **2D**: 3×3 viewport + swipe-to-pan. Edit distance, knapsack, LCS.
- **Scaffolding**: Card 1: base cases pre-filled, first wire guided. Card 3+: just objective + empty cells.

### 2. Decision Tree (Backtracking + Subsets) — P1
- **Patterns**: backtracking, subsets
- **Mechanic**: Explore tree with call budget + UNDO rewind
- **Constraint**: Call budget depletes on exploration. Pruning refunds all calls the subtree would have cost.
- **Construction**: User taps include/exclude to extend path forward. UNDO shrinks path in reverse.
- **Consequence**: Constraint violation → path glows red, "DEAD END." Budget depletion → forced to find efficient pruning.
- **Query**: Post-round: "How many calls did pruning save? Which branch was most wasteful?"
- **Code bridge**: `if (sum > target) return;` highlighted, mapped to user's prune action
- **Learngasm**: First prune → call counter springs UP + starburst. Stack unwinding via UNDO is visceral.
- **Mobile**: Vertical linear path (one branch at a time), not full tree.
- **Scaffolding**: Card 1: constraint warnings visible. Card 3+: all warnings hidden.

### 3. Space Halver (Binary Search) — P1
- **Patterns**: binary-search
- **Mechanic**: Drag invariant zone boundaries + sacrifice halves
- **Constraint**: Spotlight zone must always contain target. Zone must shrink by half each turn.
- **Construction**: User DRAGS zone boundaries (not "choose left/right" binary). Physical manipulation.
- **Consequence**: Wrong boundary → target turns red (outside zone). Wrong loop condition → infinite loop SPINNER.
- **Query**: "Try both conditions" — user plays through with `left <= right`, hits infinite loop, then succeeds with `left < right`. Contrast IS the learning.
- **Code bridge**: Loop condition + invariant annotation shown after win
- **Learngasm**: Infinite loop spinner (visceral) → correct condition → success starburst
- **3-round cards**: Round 1: both conditions work. Round 2: wrong one fails. Round 3: correct one wins.
- **Scaffolding**: Card 1: pointer labels visible. Card 3+: auxiliary state hidden.

### 4. Greedy Chooser (Greedy) — P2
- **Patterns**: greedy
- **Mechanic**: Construct solutions + compete vs LIVE oracle adversary + 3-round matroid discovery
- **Constraint**: Construction budget per round. Oracle plays simultaneously (not static answer key).
- **Construction**: User taps items to build solution. Oracle builds in parallel.
- **Consequence**: Round 1-2: greedy ties oracle (matroid sets). Round 3: greedy LOSES (non-matroid). Shock.
- **Query**: Post-round: "Can you swap any item in your solution and improve it?" (exchange argument test)
- **Code bridge**: Greedy loop with exchange argument annotation
- **Learngasm**: Round 3 shock → compare coin sets → "THAT'S why greedy fails on this set!"
- **Scaffolding**: Card 1: single round, obvious greedy. Card 3+: 3-round arc with trap.

### 5. Trie Builder (Trie) — P2
- **Patterns**: trie
- **Mechanic**: Word-ORDERING strategy with node budget
- **Constraint**: Node budget — run out = failure. Forces prefix sharing discovery through scarcity.
- **Construction**: Drag-reorder word insertion list. Node count updates live. Trie visualizes as words insert.
- **Consequence**: Wrong order → budget exhaustion. "You used 12 nodes but only had 10. Reorder to share prefixes."
- **Query**: Mandatory lookup validation: "Type the prefix that finds word X." Must answer 2-3 before completing.
- **Code bridge**: Insertion loop showing trie node assignments. Reuse highlighted.
- **Learngasm**: "CAR shares C-A with CAT — reusing saved 2 nodes!" (discovered through budget, not told)
- **Scaffolding**: Card 1: obvious prefix groups (CAT/CAR/CAP). Card 3+: non-obvious sharing across word families.

### 6. Invariant Keeper (Monotonic Stack + Two Heaps) — P2
- **Patterns**: monotonic-stack, two-heaps
- **Mechanic**: Process stream with push/pop + answer micro-queries after EVERY action
- **Constraint**: Query budget — 3 wrong answers = reset. Forces strategic stack management.
- **Construction**: User decides push/pop for each stream element. Stack visible but NO invariant meter.
- **Consequence**: Wrong query answers reveal which stack decision was wrong. "Your stack has 5 on top of 3 — that's not decreasing. Index 2's next-greater should be 5, not 3."
- **Query**: Micro-query after EVERY push/pop: "What's next-greater for index 2 right now?"
- **Code bridge**: `while (stack.top() < current) { stack.pop(); }` with state animation underneath
- **Learngasm**: "Pop IS the resolution! When I pop 2, the system says '2's next-greater is 5!'"
- **Sub-variants**: monotonic-stack (next greater element), two-heaps (streaming median)
- **Scaffolding**: Card 1: stack state visible + hints. Card 3+: stack hidden, answer from mental model.

### 7. Dependency Resolver (Topological Sort + K-Way Merge) — P3
- **Patterns**: topological-sort, k-way-merge
- **Mechanic**: Spotlight-inspect nodes + build processing queue
- **Constraint**: Inspection quota — limited node inspections before committing order.
- **Construction**: Tap node to inspect ONLY its incoming edges. Build a visible processing queue.
- **Consequence**: Processing non-ready node → broken item in output queue. User traces backward to find which dependency wasn't satisfied.
- **Query**: Post-processing: "Is this a valid topological order?"
- **Code bridge**: In-degree checking loop with user's order highlighted
- **Learngasm**: Processing one node cascades multiple ready states — "One action ripples through!"
- **K-way merge variant**: Sorted stream columns, user taps smallest head. Spotlight shows stream state.
- **Scaffolding**: Card 1: faint glow on highest in-degree. Card 3+: pure inspection.

### 8. Interval Visualizer (Merge Intervals) — P3
- **Patterns**: merge-intervals
- **Mechanic**: Drag ghost intervals on number line + commit merge decisions with budget
- **Constraint**: Merge budget — limited decisions forces careful boundary reasoning.
- **Construction**: New intervals arrive as translucent ghosts. User drags to position. Overlap zones highlight golden.
- **Consequence**: Wrong merge → "BOUNDARY VIOLATION: 4 is NOT ≤ 5" on number line. Wrong no-merge → visual clutter accumulates.
- **Query**: Post-decision: "Does [a,b] overlap [c,d]? Why?"
- **Code bridge**: `if (current.start <= prev.end)` with user's merges highlighted
- **Learngasm**: Correct boundary merge → intervals slide together + "3=3 was the key boundary!"
- **Scaffolding**: Card 1: endpoint labels visible. Card 3+: numbers only appear on merge.

### 9. Cumulative Painter (Prefix Sum) — P3
- **Patterns**: prefix-sum
- **Mechanic**: Query game with LOCKED tool progression
- **Constraint**: Time pressure on queries. Tool B locked until 2-3 manual failures.
- **Construction**: Manual mode: tap array elements to sum range. Formula mode: user DERIVES `prefix[r] - prefix[l-1]` (not handed the formula).
- **Consequence**: Manual timeout → "Time's up! Manual counting too slow." Tool B unlock → "You discovered: Prefix Sums!"
- **Query**: Post-query: "How many operations did prefix sum save vs manual?"
- **Code bridge**: Manual loop vs prefix formula side-by-side with step counts
- **Learngasm**: Tool B unlock moment — dramatic stat: "Saved 8 operations!" — then user derives formula themselves.
- **Scaffolding**: Card 1: small array (n=3), generous time. Card 3+: large array, tight time.

### 10. Bit Grid Painter (Bit Manipulation) — P3
- **Patterns**: bit-manipulation
- **Mechanic**: Preview/commit operation workshop
- **Constraint**: Operation budget. Preview is FREE, commit is COSTLY.
- **Construction**: Select operation (AND/OR/XOR/SHIFT) → configure mask → see GHOST preview. Toggle current ↔ preview. Commit to apply.
- **Consequence**: Budget exhaustion before reaching target → "INCOMPLETE: 01010 ≠ 11110." Wasted operations visible in history.
- **Query**: Post-card: "Why does XOR with 1010 flip those bits?" / "Which operation would flip ONLY bit 3?"
- **Code bridge**: Each operation shown as JS: `value = value ^ 0b1010` during preview
- **Learngasm**: "XOR flips those 4 bits simultaneously!" — discovered through preview comparison
- **Scaffolding**: Card 1: operation labels on buttons. Card 3+: icons only, no labels.

### 11. Component Merger (Union Find) — P3
- **Patterns**: union-find
- **Mechanic**: Root choice + query consequence + path compression animation
- **Constraint**: Union-by-rank quota — choosing smaller root too many times = penalty.
- **Construction**: User CHOOSES which root survives during each union. Immediate path-length preview.
- **Consequence**: Bad root choice → next find() query takes 3+ hops (animated). Good choice → 1 hop.
- **Query**: Pre-query prediction: "How many hops from node X to root?" → see actual path.
- **Code bridge**: `union(smaller, bigger)` vs `union(bigger, smaller)` comparison with step counts
- **Learngasm**: "I chose the smaller root and find() now takes 4 hops. THAT'S why rank matters!"
- **Path compression**: After query, nodes animate to re-parent directly to root. "Future finds: instant."
- **Scaffolding**: Card 1: obvious size differences. Card 3+: balanced components.

---

## Game Design Checklist (use when creating new games)

- [ ] Mechanic IS the algorithm's mental model (not a quiz about it)
- [ ] At least one hard constraint that forces discovery
- [ ] Wrong actions produce visible wrong OUTPUT (not badges)
- [ ] User CONSTRUCTS something (not selects from options)
- [ ] Post-construction query forces reasoning about what was built
- [ ] Code bridge maps construction to algorithm code
- [ ] Learngasm moment defined (specific animation + trigger)
- [ ] Progressive scaffolding designed (Card 1 → Card 3+ arc)
- [ ] Cognitive dry-run passes (zero CLICKING/COMPUTING phases)
- [ ] Mobile-first: 390px width, 44px+ touch targets, spring animations
