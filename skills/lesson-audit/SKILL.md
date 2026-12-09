---
name: lesson-audit
description: |
  Audit lesson screens, modules, and game components for pedagogical rigor,
  right-sized composition, system-scrollytelling coherence, animation quality,
  and design philosophy alignment. Unified quality gate for lessons, R3F
  learning systems, and games.
  Scores on 10 dimensions + 4 Factorio principles. Catches compiler-brain anti-patterns.
metadata:
  version: "2.2.0"
compatibility: Works with any agent that reads SKILL.md. Targets React/TypeScript lesson screens, modules and game components.
---

# Lesson & Game Quality Audit

Critique a lesson screen, full module, OR game component against the nan.fyi /
samwho.dev / 3Blue1Brown / Factorio quality bar. Both lessons and games share one
core principle: **interaction IS the explanation**.

Example requests include auditing one lesson screen, a full module, a game for
click-simulator regression, or an R3F/scrollytelling learning system.

## Reference Files

Load these when auditing the relevant area:

| File | When to Load |
|------|-------------|
| [factorio-principles.md](references/factorio-principles.md) | Auditing ANY game component |
| [game-mechanic-catalogue.md](references/game-mechanic-catalogue.md) | Designing or auditing a specific game type |
| [compiler-brain-patterns.md](references/compiler-brain-patterns.md) | Checking for click-simulator regression |
| [progressive-scaffolding.md](references/progressive-scaffolding.md) | Auditing card sequences within a pattern |
| [code-bridge-patterns.md](references/code-bridge-patterns.md) | Checking visual-to-code connection quality |
| [pedagogical-principles.md](references/pedagogical-principles.md) | **ALWAYS LOAD** — 5 pass/fail principle checks + 5 anti-patterns |
| [system-scrollytelling.md](references/system-scrollytelling.md) | Any complex lesson, sticky narrative stage, multi-instrument explanation, or R3F component |

## Shared DNA — Lessons & Games

| Dimension | Lessons | Games |
|-----------|---------|-------|
| Intent | Teach a sub-concept with bespoke interaction | Build pattern intuition through repeated practice |
| Scope | One sub-concept per screen, 8-10 per module | One card per interaction, multiple cards per pattern |
| Pedagogy | Interaction reveals insight; text confirms after | Constraints force discovery; consequence teaches |
| Code bridge | Active line highlighting synced to visual state | Completed construction maps to code with annotations |
| Progression | Screen 1 hero → escalating demand → synthesis | Card 1 scaffolded → Card 3+ fully hidden state |
| Delight | Learngasm per screen (reveal, crash, glow) | Learngasm per card (cascade, refund, unlock) |

---

## Phase 1: Exploration (MANDATORY)

1. **Target files**: Every `.tsx` component and `lesson.mdx` (or game component + card content)
2. **Meta file**: Parent `meta.ts` for misconception IDs, core insight, prerequisites
3. **Springs reference**: `src/components/motion/springs.ts` for SPRING preset names
4. **Lesson primitives**: Check `src/components/lesson/` and `src/components/ui/`
5. **[GAME] Game shell**: `GameCardShell.tsx`, `GameCardRouter.tsx`
6. **[GAME] Content type**: `src/data/types.ts` for game content interface
7. **[GAME] Load**: `references/factorio-principles.md`
8. **[SYSTEM/R3F] Load**: `references/system-scrollytelling.md`; inspect the
   domain model, trace/store, story director, every learning lens, MDX handoffs,
   and the complete live route—not only the canvas component.

---

## Phase 2: Anti-Pattern Sweep

### Universal (1-10)

1. `setTimeout`/`setInterval` for animation → use `motion/react` + SPRING
2. `transition={{ duration }}` without spring → use SPRING presets
3. Inline spring values → reference `springs.ts`
4. Missing `AnimatePresence` → wrap enter/exit
5. SVG without `viewBox` → breaks responsive
6. Hardcoded colors → use semantic tokens / `trackInfo.hex`
7. Wall of code with no motion → add line highlighting / morphing
8. Multiple concepts per screen/card → one primary interaction
9. Touch targets < 44px → mobile violation
10. No learngasm moment → every screen/card needs a defined peak

### Lesson-Specific (11-12)

11. No `useLessonContext()` → can't communicate completion
12. No `onScreenComplete` on gated screen → Continue never unlocks

### [GAME] Compiler-Brain Flags (13-20) — see `compiler-brain-patterns.md`

13. **MCQ as primary interaction** → recognition, not generation
14. **Invariant meter / green-red indicator** → optimizes for indicator
15. **Color-coded readiness** → follows colors, not traces edges
16. **"What is dp[3]?" questions** → compiler brain
17. **Passive consequence visualization** → showing proof, not discovering it
18. **Static oracle / answer key** → pre-computed, not live consequence
19. **No constraint/budget** → free exploration, no forcing function
20. **No post-construction query** → builds but never reasons about it
21. **Hardcoded score / always-pass** → `createGameResult` with static `score: 1` or `correct: true` not derived from student actions → automatic RETHINK
22. **Repetitive identical decisions** → same decision type >5 times in a row (e.g., "tap next batch" × 12) with no variation in consequence → flag as tap-to-advance
23. **Author claims without data** → component comments claim PP3/PP2 compliance but card data in `patterns/*.ts` has no `prediction` fields or only recognition options → verify claims against actual card data, not code comments
24. **Cosmetic consequence** → wrong answers trigger animations/sounds but don't change the game outcome (score, path, difficulty) → consequence must be structural, not decorative
25. **Widget singularity** → prediction, narration, visualization, code, repair,
    and transfer forced into one cramped control surface although each needs a
    distinct teaching job
26. **Disconnected instrument collection** → polished widgets restart state,
    vocabulary, or objects instead of projecting one learner-owned Causal Spine
27. **Scrollytelling theatre** → scroll changes captions, camera, or highlights
    while the learner never predicts, probes, repairs, or changes domain state
28. **State amnesia / lens drift** → later subsystems discard earlier artifacts,
    or R3F, code, trace, narration, and results disagree about the same event
29. **R3F diorama** → orbit/zoom/click-to-focus are treated as deep interaction;
    labeled boxes, particles, or camera moves replace an operable mechanism
30. **Advisory prediction gate** → a prediction exists, but decisive evidence,
    downstream challenges, or completion remain usable before commitment
31. **Stage escape / sticky occlusion** → a wide SVG/canvas/R3F stage widens the
    document, micro-scales labels, or covers active prose/focused controls
32. **Semantic completion mismatch** → progress tracks generic clicks or scroll
    position rather than repair/transfer effects; visible mastery and phase count disagree

---

## Phase 2B: Pedagogical Principles (MANDATORY — load `pedagogical-principles.md`)

Score PASS / PARTIAL / FAIL on each principle. These are the "need before tool" checks.

| Principle | PASS | FAIL |
|-----------|------|------|
| PP1: Need Before Tool | Student feels the problem THEN gets the concept | Concept explained before student needs it |
| PP2: Construction > Recognition | Student builds/generates the answer | Pure MCQ, elimination works |
| PP3: Prediction Before Observation | Animation plays AFTER student predicts | Passive animation, no prediction gate |
| PP4: Tight Cause-and-Effect | Action → labeled consequence, one step | Multiple changes, delay, indirection |
| PP5: Puzzle → Revelation Tone | Curiosity framing, empathetic failure | Wrong = test failure, anxiety |

Also flag anti-patterns: AP1 (answer to unasked question), AP2 (pattern-matchable options), AP3 (passive observation), AP4 (explanation before experience), AP5 (visual reset between screens).

**Verdict impact:** Any PP1 FAIL → RETHINK. Any 2+ PP FAILs → cap at ITERATE.

---

## Phase 3: Component Classification

| Field | Options |
|-------|---------|
| **Archetype** | MANIPULATOR · PREDICTOR · COMPARATOR · DEBUGGER · CLASSIFIER · BUILDER · `[GAME]` CONSTRUCTOR · STRATEGIST · DISCOVERER |
| **Misconception** | M-number from meta.ts, or "NONE" |
| **Interaction** | What user physically does |
| **Cognitive demand** | PASSIVE · RECOGNIZE · GENERATE · TRANSFER |
| **Composition** | SINGLE INSTRUMENT · COORDINATED INSTRUMENT SET · GUIDED SEQUENCE · SCROLLYTELLING LEARNING SYSTEM |
| **Renderer** | DOM · SVG · CANVAS · R3F · MIXED LENSES |

### [GAME] Cognitive Dry-Run — see `compiler-brain-patterns.md` §Methodology

Tag every decision point: 🧠 THINKING · 🖱️ CLICKING · 🔢 COMPUTING. Any CLICKING/COMPUTING = redesign.

### [GAME] Adversarial Play-Through (MANDATORY)

Before scoring, attempt to complete the game using ONLY:
- Pattern matching (syntactic cues, statement structure, option phrasing)
- Elimination (if 3 options sound wrong, pick the 4th)
- Arithmetic (visible numbers on screen → compute the answer)
- Random guessing (tap the first option every time)

**Do NOT use algorithmic understanding.** If the game is completable this way with score > 50%, P3 (Construction > Selection) **fails automatically**.

Test specifically:
1. **Can you score well by reading English instead of understanding the algorithm?** (e.g., "arr[lo..hi] always contains the target" sounds like an invariant by phrasing alone)
2. **Can you compute the answer from visible numbers?** (e.g., "180 ops left, ~120 needed" → subtraction, not thinking)
3. **Does the game proceed identically regardless of your choices?** (e.g., estimation sliders that don't affect execution)

### [GAME] Data Verification (MANDATORY)

Do NOT trust component comments or header claims. Verify against the actual card data in `src/data/patterns/*.ts`:

1. **Predictions exist in data**: If component claims PP3, check that card data iterations have `prediction` fields with non-trivial questions
2. **Score varies with performance**: Check `*Game.tsx` adapter — does `createGameResult` use values derived from student actions, or are `score`/`correct` hardcoded?
3. **Options require understanding**: Read each MCQ/quiz option — can a student who doesn't know the algorithm distinguish the correct answer from the distractors by syntax, grammar, or length alone?
4. **Consequences are structural**: When the student makes a wrong choice, does the game state actually change (different path, lower score, reset) or just show a cosmetic animation?

---

## Phase 4: Score on 10 Dimensions (each 1-5, 3 = acceptable)

### TIER 1 — Pedagogical (dealbreakers)

**D1: Interaction Depth** — Does user think, or just tap?
- 1: tap-to-advance | 2: MCQ only | 3: prediction/manipulation | 4: multi-step, builds | 5: user IS the algorithm
- Lesson ceiling: FloodFillHero, PushVsPopExplorer
- Game ceiling: Table Builder, Decision Tree, Pointer Pilot
- [GAME] Factorio test: empowering constraints? If just selecting, ≤2

**D2: Misconception Targeting** — Named M-number addressed?
- 1: none | 2: vague | 3: targets M-number, wrong model fails | 4: + contrasting model | 5: fails spectacularly through action
- Lesson ceiling: DuplicateCounter (M-2), QueueLengthTrap (M-4)
- Game ceiling: Space Halver (off-by-one via loop), Invariant Keeper (wrong queries)

**D3: Premature Insight** — Explains before user discovers?
- 1: full explanation first | 2: partial | 3: minimal framing | 4: zero explanation | 5: genuine surprise
- Lesson ceiling: StackOverflowHero, CycleDetectionHero
- Game ceiling: Greedy R3 shock, Cumulative Painter Tool B unlock, Trie budget exhaustion

**D4: Code Bridge** — Visual connects to implementation?
- 1: no code | 2: code unlinked | 3: line highlighting | 4: maps to operation | 5: stepping = stepping code
- Lesson ceiling: BugSniper + MagicMoveBlock
- Game ceiling: Table Builder (bidirectional wire ↔ code)
- See `code-bridge-patterns.md`

### TIER 2 — Technical

**D5: Animation Language** — 1: none | 3: SPRING presets | 5: full storyboard
**D6: Completion Beat** — 1: stops | 3: color + checkmark | 5: beat matches insight weight
**D7: Accessibility** — 1: no labels | 3: aria + 44px + color | 5: full a11y

### TIER 3 — Polish

**D8: Narrative Flow** — 1: random | 3: progression | 5: full arc. [GAME]: check `progressive-scaffolding.md`
**D9: Delight** — 1: clinical | 3: one "oh!" | 5: wants to replay
**D10: Redundancy** — 1: duplicate | 3: distinct | 5: irreducible

---

## [GAME] Phase 4B: Factorio Philosophy Audit

Score PASS / PARTIAL / FAIL. Full criteria in `factorio-principles.md`.

| Principle | PASS | FAIL |
|-----------|------|------|
| P1: Constraint > Instruction | Hard budget forces discovery | No constraint / system tells rule |
| P2: Consequence > Feedback | Wrong → visible wrong output | Red/green indicator |
| P3: Construction > Selection | User builds/wires/types | Primary = MCQ/binary |
| P4: Query > Observation | Post-construction queries | Passive observation |

**4/4 PASS** = ship. **Any FAIL** = redesign.

**Automatic RETHINK triggers (any one = RETHINK regardless of score):**
- Flag 21: Hardcoded score (always-pass)
- Flag 22: >5 identical decisions in a row
- Adversarial play-through: completable with >50% score using no understanding
- Data verification: card data contradicts component PP claims

---

## Phase 5: Flow Coherence

**Lessons**: Screen sequence map → escalating demand, archetype variety (3+), SynthesisQuiz = TRANSFER, hero on screen 1, 8-10 screen benchmark.

**Games**: Card sequence map → progressive scaffolding, game variety (3+ per pattern), dry-run clean, code bridge + learngasm on every card. See `progressive-scaffolding.md`.

### Phase 5B: Composition and Learning-System Coherence

For any multi-instrument composition or R3F lesson, audit the **Composition
Decision Record** and **Learning System Map** from `system-scrollytelling.md`.
First run its deletion tests: the chosen composition must repair a named learner
failure in every simpler candidate. Then live-test the complete route:

- **Causal Spine:** one canonical domain trace drives every lens.
- **Subsystem jobs:** commitment, story, witness, direct agency, code bridge,
  transfer, and resolution each have distinct responsibilities and handoffs.
- **Narrative/agency braid:** when authored sequence is justified, narration
  selects a Semantic Cursor; learner actions—not scroll—change hypothesis,
  runtime, and mastery state.
- **Causal gate:** hold decisive evidence and downstream work until commitment.
- **R3F fitness:** 3D encodes a real spatial/topological relationship; camera and
  shaders direct attention rather than substitute for teaching.
- **Continuity:** repaired artifacts, stable IDs, selection, and traces survive
  across lenses and into transfer.
- **Responsive recomposition:** at the narrowest width, page width equals
  viewport width; wide stages pan internally; active prose and witness coexist.
- **Semantic completion:** a successful transfer yields coherent full progress.

Automatic RETHINK: no canonical spine, scroll-only agency, scene-local truth, or
disagreement between lenses. Automatic ITERATE: advisory gate, reset-on-handoff,
R3F diorama, or scrollytelling whose order, persistence, and agency gates are not
all necessary. Responsive containment and completion mismatch block SHIP.

---

## Phase 6: Output Report

```
## Lesson/Game Audit: [name]
**Path** | **Type**: Lesson/Game | **Scope**: Screen/Module/Pattern/Component

### Anti-Pattern Flags (1-32)
### [GAME] Adversarial Play-Through Result
  - Attempt: [describe strategy used]
  - Score achieved without understanding: X%
  - Verdict: PASS (<50%) / FAIL (≥50%)
### [GAME] Data Verification
  - Predictions in card data: YES/NO (list missing fields)
  - Score derived from actions: YES/NO (cite adapter code)
  - Options require understanding: YES/NO (cite trivially-answerable questions)
  - Consequences are structural: YES/NO (cite cosmetic-only responses)
### Component Classification + [GAME] Cognitive Dry-Run
### [SYSTEM/R3F] Learning System Map + Spine/Lens/Handoff Audit
### Scores (D1-D10)
### [GAME] Factorio Audit (P1-P4)
### Verdict: SHIP (40+ & 4/4) | ITERATE (30-39 or 3/4) | RETHINK (<30 or FAIL or auto-trigger)
### Critical Fixes
### Strengths
```
