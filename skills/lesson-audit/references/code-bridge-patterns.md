# Code Bridge Patterns

## Why Code Bridges Matter

A game without a code bridge teaches visual intuition but not implementation skill.
FAANG interviews require BOTH — understanding why an algorithm works AND writing it.
The code bridge is where "I can feel the DP table building" becomes "I can write the
for-loop."

## Bridge Quality Levels

### Level 1: Static Code Display (D4 score: 2/5)
Code shown after completion. No connection to user's interaction.
```
// Shown after game completion
function fibonacci(n) {
  const dp = new Array(n + 1);
  dp[0] = 1; dp[1] = 1;
  for (let i = 2; i <= n; i++) dp[i] = dp[i-1] + dp[i-2];
  return dp[n];
}
```
**Problem**: User reads code passively. No mapping to their actions.

### Level 2: Line-Highlighted Code (D4 score: 3/5)
Code with active line highlighting synced to game state.
```
function fibonacci(n) {
  const dp = new Array(n + 1);
  dp[0] = 1; dp[1] = 1;           // ← highlighted when base cases filled
  for (let i = 2; i <= n; i++)     // ← highlighted during table fill
    dp[i] = dp[i-1] + dp[i-2];    // ← highlighted when operation chosen
  return dp[n];
}
```
**Better**: User sees which line their action corresponds to. Still one-directional.

### Level 3: Mapped Code (D4 score: 4/5)
Each user action maps to a specific code operation. Visual annotations connect
interaction elements to code constructs.
```
                    ┌─── You wired cell[2] to cell[0] and cell[1]
                    ↓
    dp[i] = dp[i-1] + dp[i-2]
              ↑           ↑
     You chose [+] from toolbox
```
**Better**: User sees the structural mapping. Their wiring IS the code.

### Level 4: Bidirectional Bridge (D4 score: 5/5)
Tap a wire → code line highlights. Tap a code line → corresponding wire highlights.
The bridge works in BOTH directions.

**This is the ceiling.** The user can navigate between visual construction and code
freely. They build the mental model that visual actions = code operations.

---

## Implementation Patterns

### Pattern A: Post-Completion Code Reveal
**When**: Game ends → code block slides in from below → lines highlight sequentially
**Used by**: Most games as minimum viable bridge
**Animation**: Code appears with `SPRING.smooth`, lines highlight with stagger (120ms per line)

```tsx
// After game completion
<motion.div
  initial={{ opacity: 0, y: 40 }}
  animate={{ opacity: 1, y: 0 }}
  transition={SPRING.smooth}
>
  <CodeBlock
    code={content.bridgeCode}
    highlightLines={completedSteps.map(s => s.codeLine)}
    staggerDelay={120}
  />
</motion.div>
```

### Pattern B: Live Code Panel (side-by-side)
**When**: Code visible alongside game at all times. Active line updates as user acts.
**Used by**: Games with tight code-to-action mapping (Table Builder, Swap Sorter)
**Layout**: On desktop: side-by-side. On mobile: collapsible panel below game.

```tsx
// Active line updates when user wires a dependency
const activeLine = useMemo(() => {
  if (phase === 'base-cases') return 2;     // dp[0] = 1; dp[1] = 1;
  if (phase === 'wiring') return 4;          // dp[i] = dp[i-1] + dp[i-2];
  if (phase === 'filling') return 3;         // for (let i = 2; ...)
  return null;
}, [phase]);
```

### Pattern C: MagicMoveBlock (code morphing)
**When**: Showing before/after code transformation (Bug Sniper: buggy → fixed)
**Used by**: Bug Sniper, Fill the Blank (wrong → correct morph)
**Animation**: Tokens animate from old positions to new positions using `layoutId`

### Pattern D: Bidirectional Mapping
**When**: User can tap code to see visual, or tap visual to see code
**Used by**: Table Builder (ceiling implementation)
**Implementation**: Both code tokens and visual elements share IDs. Tapping either
highlights the corresponding element in the other view.

```tsx
// Wire ID maps to code line
const wireToCodeMap = {
  'cell-2-dep-0': { line: 4, token: 'dp[i-2]' },
  'cell-2-dep-1': { line: 4, token: 'dp[i-1]' },
  'cell-2-op':    { line: 4, token: '+' },
};

// Tap wire → highlight code
function onWireTap(wireId: string) {
  const mapping = wireToCodeMap[wireId];
  setHighlightedLine(mapping.line);
  setHighlightedToken(mapping.token);
}

// Tap code → highlight wire
function onCodeTokenTap(line: number, token: string) {
  const wireId = Object.entries(wireToCodeMap)
    .find(([_, m]) => m.line === line && m.token === token)?.[0];
  if (wireId) setHighlightedWire(wireId);
}
```

---

## Per-Game Bridge Specifications

| Game | Bridge Pattern | What Maps to What |
|------|---------------|-------------------|
| Table Builder | D (bidirectional) | Wire → code loop line. Operation → recurrence expression. Base case → initialization line. |
| Decision Tree | B (live panel) | Include/exclude → recursive call. Prune → guard clause `if (sum > target) return`. UNDO → stack pop. |
| Space Halver | A (post-completion) | Zone boundary drag → `left = mid + 1` / `right = mid - 1`. Condition choice → `while (left < right)`. |
| Greedy Chooser | A (post-completion) | Item selection → greedy loop body. Round comparison → exchange argument comment. |
| Trie Builder | A (post-completion) | Word insertion order → insertion loop. Prefix reuse → `if (node.children[char]) traverse` vs `create`. |
| Invariant Keeper | B (live panel) | Push → `stack.push(elem)`. Pop → `while (stack.top() < current) stack.pop()`. Query answer → return value. |
| Dependency Resolver | A (post-completion) | Processing order → topological sort output. Inspection → in-degree check. |
| Interval Visualizer | A (post-completion) | Merge decision → `if (current.start <= prev.end)`. Boundary reasoning → endpoint comparison. |
| Cumulative Painter | B (live panel) | Manual sum → `for (i = l; i <= r; i++) sum += arr[i]`. Formula → `prefix[r+1] - prefix[l]`. |
| Bit Grid Painter | B (live panel) | Each operation shown as JS during PREVIEW: `value = value ^ 0b1010`. Commit = code executes. |
| Component Merger | A (post-completion) | Root choice → `if (rank[a] < rank[b]) parent[a] = b`. Path trace → `while (parent[x] !== x) x = parent[x]`. |

---

## Lesson Code Bridges (for reference)

Lessons use different patterns since they're MDX-based:

| Component | Pattern | Reference |
|-----------|---------|-----------|
| BugSniper | MagicMoveBlock (morph buggy → fixed) | `games/bug-sniper/BugSniper.tsx` |
| SnapshotFix | Before/after code with diff highlighting | `bfs-dfs/sc-*/SnapshotFix.tsx` |
| VisitedBugSniper | Active line + state panel | `bfs-dfs/sc-1/VisitedBugSniper.tsx` |
| Generic lesson | `CodeBlock` with `highlightLines` prop | `src/components/ui/CodeBlock.tsx` |

---

## Audit Checklist

When reviewing a game's code bridge:

- [ ] Code appears at some point (D4 ≥ 2)
- [ ] Lines highlight in sync with game state (D4 ≥ 3)
- [ ] Each user action maps to a named code construct (D4 ≥ 4)
- [ ] Bridge is bidirectional: visual ↔ code (D4 = 5)
- [ ] Code uses the project's syntax highlighting (Shiki / `useCodeTokens`)
- [ ] Code bridge has its own animation storyboard (enters with spring, lines stagger)
- [ ] On mobile: code is in a collapsible panel or appears post-completion (not always visible)
- [ ] Code comments annotate the algorithm property the user discovered
