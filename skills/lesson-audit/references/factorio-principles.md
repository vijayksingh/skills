# Factorio Design Principles for Algorithm Games

## Origin

Factorio never quizzes you. It gives you an OBJECTIVE ("produce 10 science packs/min"),
MATERIALS with inherent CONSTRAINTS (iron, copper, limited belt throughput),
ASSEMBLY RULES (machines take specific inputs), and a FEEDBACK LOOP
(build → run → see output → iterate). Learning happens because the constraints
themselves teach. Our games must work the same way.

## The Four Principles

### P1: Constraint over Instruction

**Rule**: Don't tell users the algorithm's rule. Give them a budget, limit, or
structural constraint that FORCES them to discover it.

**Why**: When you tell someone "DP uses overlapping subproblems," they nod and forget.
When they run out of node budget because they didn't reuse prefixes, they FEEL the
constraint and internalize it.

**What PASS looks like**:
- Table Builder: Can only connect to EARLIER cells — optimal substructure enforced by UI
- Decision Tree: Call budget depletes on exploration, refunds on pruning — exponential cost tangible
- Trie Builder: Node budget — run out = failure, forces prefix sharing discovery
- Cumulative Painter: Time pressure on manual counting — impossible to pass without prefix sums
- Bit Grid: Operation budget — prevents brute force, forces strategic operation selection
- Invariant Keeper: Query budget — 3 wrong answers = reset, forces strategic push/pop
- Dependency Resolver: Inspection quota — limited node inspections before committing

**What FAIL looks like**:
- "Here's a sorted array. Binary search works because..." (instruction, not constraint)
- Free exploration with no budget or consequence for mistakes
- System explains the rule in text before user interacts
- Tutorial walkthrough that hand-holds every step

**Edge cases**: Some constraints are structural (Table Builder: only earlier cells) vs resource-based
(Decision Tree: call budget). Both are valid. The key test: "Could the user discover the algorithm's
property WITHOUT being told, purely through the constraint?" If yes → PASS.

---

### P2: Consequence over Feedback

**Rule**: Don't show red/green indicators. Show WRONG OUTPUT that users must diagnose.
The system's behavior IS the feedback, not a badge layered on top.

**Why**: A red shake says "wrong." A cascading wrong value through a DP table says
"your recurrence relation for cell [3] produces 2 instead of 3, which means cell [4]
will be off by 1, which means cell [5] produces 7 instead of 8." The second version
teaches. The first just evaluates.

**What PASS looks like**:
- Table Builder: Wrong wiring produces wrong values that cascade — user traces WHERE it diverged
- Space Halver: Wrong boundary sacrifice → target turns red (falls outside invariant zone)
- Space Halver: Wrong loop condition → infinite loop SPINNER (visceral, unforgettable)
- Invariant Keeper: Wrong stack structure → wrong "next greater element" query answers
- Fill the Blank: Wrong code → state propagation shows which downstream line BREAKS
- Component Merger: Wrong root choice → next find() query takes 3 hops instead of 1

**What FAIL looks like**:
- Green checkmark / red X after each answer
- Invariant meter that shows green/red (user optimizes for meter color)
- "Incorrect! The answer was X" without showing WHY X is correct
- Score counter without visible consequence of wrong decisions

**The diagnosis test**: After a wrong action, can the user figure out WHAT went wrong
and WHY without the system telling them? If they must read an explanation → PARTIAL.
If the output itself reveals the error → PASS.

---

### P3: Construction over Selection

**Rule**: No MCQ. Users BUILD, WIRE, CONNECT, REORDER, DRAG, TYPE.
Their ACTIONS create the algorithm. The artifact they build IS the algorithm.

**Why**: Selecting "len(arr) - 1" from 3 options is pattern recognition — the user
matches familiar syntax. TYPING "len(arr) - 1" after reasoning about array bounds
is generation. WIRING cell dependencies is construction — the user creates the
recurrence relation with their hands.

**What PASS looks like**:
- Table Builder: Tap cells to wire dependencies, choose operations from toolbox — building the DP pipeline
- Trie Builder: Drag-reorder word insertion list — constructing optimal insertion sequence
- Component Merger: Choose which root survives, physically merging trees
- Space Halver: Drag invariant zone boundaries — constructing the search region
- Interval Visualizer: Drag ghost intervals on number line — positioning and merging

**What PARTIAL looks like**:
- User constructs SOME parts (wire dependencies) but selects OTHERS (pick operation from 3 buttons)
- This is acceptable IF the construction is the primary cognitive task and selection is secondary

**What FAIL looks like**:
- Primary interaction is "choose A, B, C, or D"
- Binary choice: "go left or right?" / "push or pop?" / "merge or don't merge?"
- Tap-to-advance with confirmation buttons
- Fill-in-the-blank with MCQ options (unless enhanced with stateContext — see Fill the Blank improvement)

**The construction test**: If you removed the options and gave the user a blank canvas
with just the objective, could they still interact? If yes → PASS (the options are helpers).
If no → FAIL (the options ARE the interaction).

---

### P4: Query over Observation

**Rule**: After building, users must ANSWER questions about their own construction.
Don't let them build and passively observe the result.

**Why**: Building creates external structure. Querying forces INTERNAL reasoning.
"I wired dp[3] to depend on dp[1] and dp[2]" is external. "What would dp[5] be
if I changed the operation from + to max?" forces the user to mentally simulate
their own construction. The simulation builds the mental model.

**What PASS looks like**:
- Invariant Keeper: After EVERY push/pop, micro-query: "What's next-greater for index 2?"
- Component Merger: After each union, "Is node X connected to Y?" → user traces their tree
- Bit Grid: Post-card: "Which operation would flip ONLY bit 3?"
- Table Builder: Post-completion: "What would dp[5] be if you changed this operation?"
- Dependency Resolver: "Is this a valid topological order?" → user validates their sequence

**What PARTIAL looks like**:
- Optional validation mode (user can skip queries)
- Queries exist but are about the PROBLEM, not the user's CONSTRUCTION
- The query comes only at the end, not integrated into the construction loop

**What FAIL looks like**:
- User builds, watches result cascade, sees score, advances
- Exchange argument shown as passive two-column visualization
- No moment where user must articulate or verify their own reasoning

**The articulation test**: After completing the game, could the user EXPLAIN why their
construction works (or doesn't) to someone else? If the game never forced them to
articulate → FAIL.

---

## Premature Insight (expanded)

The most common violation across both lessons and games. 

**The rule**: The user should NEVER be told the algorithm's property before they
discover it through interaction. Text comes AFTER discovery to confirm and name
what the user already felt.

**In lessons**: Move explanation text AFTER the interactive component. Pose a QUESTION
where text currently sits. Let the interaction answer the question.

**In games**: The card objective + constraints should be sufficient. No "this is a DP
problem" framing. No "use the sliding window technique" hints. The user discovers
the technique by playing, not by reading.

**Bright lines**:
- "Here's how binary search works: ..." → FAIL (instruction before discovery)
- "Find 8 in this sorted array using fewest comparisons" → PASS (objective, no technique named)
- "The exchange argument proves greedy is optimal" → FAIL (explanation, not discovery)
- "Build the cheapest coin solution. Can you beat the oracle?" → PASS (challenge, no theory)

## Progressive Reveal ≠ Progressive Disclosure

**Progressive disclosure** hides INFORMATION (show less text at first, reveal on click).
**Progressive reveal** hides SCAFFOLDING (show helpers on Card 1, remove them on Card 3+).

The information is always there — in the game's behavior, in the consequence of
actions, in the constraint's enforcement. Scaffolding is training wheels that make
the first interaction accessible. Removing scaffolding doesn't make the game harder;
it makes the user rely on their own mental model instead of the UI's hints.

See `progressive-scaffolding.md` for the card arc strategy.
