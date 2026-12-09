# Pedagogical Principles — Explicit Audit Checks

Discovered through StackTracer redesign (April 2026). Apply to ALL lesson screens.
These are PASS/FAIL checks that run alongside D1-D10 scoring.

---

## Principles (PASS / PARTIAL / FAIL)

### PP1: Need Before Tool
Does the lesson create the PROBLEM before introducing the SOLUTION?

| PASS | The student hits a wall, feels the need, THEN the concept/tool appears as rescue |
| PARTIAL | Brief setup before showing the tool, but student could skip it without loss |
| FAIL | Concept is explained in prose or shown in animation before student needs it |

**Test:** Remove all explanatory text. Does the interaction alone create a felt need for the concept?

**Red flag:** Prose paragraphs in MDX that explain what the student is about to see.

### PP2: Construction Over Recognition
Does the student GENERATE answers or RECOGNIZE them from options?

| PASS | Student builds, constructs, or generates from scratch |
| PARTIAL | Constrained generation (fill blank from options, but must reason about placement) |
| FAIL | Pure multiple-choice where elimination works without understanding |

**Test:** Can the student get the right answer by elimination? If yes → FAIL.

**Depth hierarchy:** Recognition (1) → Identification (2) → Prediction (3) → Construction (4) → Generation (5). Aim for 4+.

### PP3: Prediction Before Observation
Does every visual transition have a preceding student prediction?

| PASS | Animation plays AFTER student commits to what will happen |
| PARTIAL | Some transitions are preceded by prediction, others are passive |
| FAIL | Animations play passively; student watches without committing to expectations |

**Test:** Is the student watching or predicting? If watching → FAIL.

### PP4: Tight Cause-and-Effect
Can the student point to WHICH action caused WHICH visual change?

| PASS | Every tap/click has an immediate, labeled consequence (e.g., "call → push") |
| PARTIAL | Consequences are visible but not explicitly named |
| FAIL | Multiple things change at once, or there's delay/indirection between action and effect |

**Test:** Ask "what just happened?" — can the student trace from their action to the visual change in one step?

### PP5: Puzzle → Revelation Tone
Does struggle feel like curiosity, not punishment?

| PASS | Challenges framed with curiosity ("let's see if..."), failures met with empathy, immediate rescue |
| PARTIAL | Neutral tone — not punishing but not curious either |
| FAIL | Wrong answers feel like test failures; struggle creates anxiety |

---

## Anti-Patterns (flag any occurrence)

### AP1: Answer to an Unasked Question
The lesson teaches a concept before the student needs it. The concept is "information" not "discovery."

**Detection:** Is there a prose paragraph that explains the concept BEFORE the interactive component?

### AP2: Pattern-Matchable Options  
Multiple-choice where structural cues (option length, familiar terms, obvious wrong answers) allow correct answers without understanding.

**Detection:** Cover the question — can you still pick the right answer from option structure alone?

### AP3: Passive Observation
Animations or visualizations that play without any student prediction or interaction gating them.

**Detection:** Does the animation wait for student input? Or does it auto-play?

### AP4: Explanation Before Experience
Prose text that tells the student what they're about to discover, robbing the interaction of its revelation.

**Detection:** Read the MDX prose above the component. Does it explain the insight? If yes → the component can't surprise.

### AP5: Visual Reset Between Screens
Key visual context (tree, stack, accumulated state) vanishes when advancing to the next screen, forcing mental model rebuild.

**Detection:** Navigate between two adjacent screens. Does any important visual artifact disappear completely?

---

## Integration with D1-D10 Scoring

- **D1 (Interaction Depth)**: PP2 and PP3 directly inform this score. If PP2=FAIL, D1 ≤ 2.
- **D3 (Premature Insight)**: PP1 and AP4 directly inform this score. If PP1=FAIL, D3 ≤ 2.
- **D8 (Narrative Flow)**: PP5 and AP1 inform this score.

## Verdict Impact

Any **2+ PP FAILs** → cap verdict at ITERATE regardless of point total.
Any **PP1 FAIL** (need before tool) → automatic RETHINK for that screen.
