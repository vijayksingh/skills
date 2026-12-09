# Psychology-Grounded Scoring Framework

Ten dimensions for evaluating technical interactive writing. Each dimension is
rooted in established cognitive/educational psychology research. The cause-and-effect
chain explains WHY each dimension matters — not as a style preference, but as a
mechanism that affects how deeply the reader learns and retains.

---

## D1: Felt Need (Cognitive Dissonance)

**Psychology**: Festinger's cognitive dissonance theory — discomfort between current
understanding and revealed inadequacy drives motivation to resolve the gap.

**Cause → Effect chain**:
1. Reader holds a mental model they believe is adequate
2. The writing creates an experience where that model FAILS
3. Dissonance arises — "wait, why doesn't this work?"
4. The reader is now MOTIVATED to learn the correct model
5. The new concept arrives as RELIEF, not information

**What to look for**:
- Does a problem/failure/contradiction appear BEFORE the solution?
- How many paragraphs of solution exist before the reader feels the need?
- Is the need FELT (through interaction/scenario) or STATED (through prose)?
- Does the ProblemStatement (Nanda) / broken demo (Josh) / failing simulation (Sam) come first?

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | Solution presented with no preceding problem |
| 2 | Problem mentioned in prose but not experienced |
| 3 | Problem shown but could be skipped without loss |
| 4 | Problem experienced interactively before solution |
| 5 | Problem creates genuine "I need to fix this" urgency through interaction |

**Anti-patterns**: "Today we'll learn about X" opening. Definition-first sections.
Prose that explains the insight before the interaction reveals it. (See AP1, AP4)

---

## D2: Curiosity Architecture (Information Gap Theory)

**Psychology**: Loewenstein's information gap theory — curiosity arises from the
gap between what we know and what we want to know. The gap must be the right size:
too small and it's boring, too large and it's overwhelming.

**Cause → Effect chain**:
1. The writing plants a SPECIFIC question in the reader's mind
2. The question is answerable but not yet answered
3. The reader continues reading to close the gap
4. The answer arrives, providing satisfaction
5. A NEW question is planted (the spiral continues)

**What to look for**:
- Are there explicit curiosity hooks? (Questions, "what if," failures, "but wait")
- Does each section end with forward momentum into the next?
- Is the curiosity gap the right SIZE? (Not trivial, not overwhelming)
- Does the writing use Nanda's "But what if..." pivot or Sam's problem-solution-new-problem spiral?
- Are there "Pop Quiz" moments (Nanda) or "Wait a second" transitions (Nanda)?
- Does the title itself create a gap? (Dan's "Before You memo()" — before WHAT?)

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | No questions planted; information presented linearly |
| 2 | Occasional questions but no managed progression |
| 3 | Clear curiosity hooks at section boundaries |
| 4 | Every section plants AND resolves a question while opening a new one |
| 5 | The reader physically cannot stop reading because each gap pulls forward |

**Anti-patterns**: Sections that feel complete with no forward hook. "In this section
we'll cover X, Y, Z" (kills curiosity by previewing the answer). Prose deserts
where the reader's attention drifts.

---

## D3: Emotional Texture (Affect in Learning)

**Psychology**: Pekrun's control-value theory of academic emotions — specific emotions
(curiosity, confusion, surprise, pride, relief) directly affect cognitive processing
and learning outcomes. Positive activating emotions (curiosity, delight) promote
deep processing. Confusion, when resolved, produces stronger learning than no
confusion at all.

**Cause → Effect chain**:
1. The writing creates VARIED emotional states across its arc
2. Each emotion serves a pedagogical purpose:
   - Curiosity → drives engagement
   - Confusion → signals model inadequacy (triggers D1)
   - Surprise → marks the "aha moment" and strengthens encoding
   - Pride → reinforces self-efficacy (D10)
   - Relief → signals transition from struggle to mastery
3. The emotional VARIETY prevents habituation
4. The emotional ARC matches the concept being taught

**What to look for**:
- Can you name the emotion at each major section? If every section feels the same → flatline
- Does the concept dictate the emotional arc?
  - "Overlapping subproblems" → EXPLOSION then RELIEF (chaos → order)
  - "Space optimization" → WEIGHT then LIGHTNESS (bloat → compression)
  - "Load balancing" → UNFAIRNESS then BALANCE (visible inequity → solved)
- Are there at least 3 distinct emotional states across the piece?
- Does confusion get RESOLVED (learning) or ABANDONED (frustration)?
- Is there a moment of DELIGHT (the learngasm)?

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | Monotone — clinical or neutral throughout |
| 2 | One emotional shift (usually surprise at the end) |
| 3 | 2-3 distinct emotions but no deliberate arc |
| 4 | Clear emotional arc matching the concept, 3+ distinct states |
| 5 | The emotional arc IS the teaching — removing emotions would reduce learning |

**Anti-patterns**: The "textbook voice" — correct but emotionally dead. The "hype
voice" — excited but not varied. Confusion without resolution. Delight without
preceding struggle (unearned).

---

## D4: Concrete Grounding (Dual Coding Theory)

**Psychology**: Paivio's dual coding theory — information encoded in BOTH verbal
and visual/spatial channels is retained ~2x better than verbal alone. Clark &
Mayer's multimedia principle extends this to learning: people learn better from
words AND pictures than from words alone.

**Cause → Effect chain**:
1. An abstract concept is presented (algorithm, data structure, protocol)
2. A physical/visual/spatial metaphor grounds it in sensory experience
3. The reader now has TWO memory traces: the verbal definition AND the physical image
4. When recalling later, either trace can activate the other
5. Transfer improves because the physical intuition generalizes to new problems

**What to look for**:
- Does EVERY abstract concept have a physical analogy?
- Do analogies carry REASONING or just VISUAL similarity?
  - BAD: "A hash table is like a filing cabinet" (visual only)
  - GOOD: Josh's kebab — explains WHY justify-self doesn't exist in flexbox (reasoning)
  - GOOD: Dan's "dissolving" — explains WHY components become DOM elements (mechanism)
- Are there Dan-style "zoom in/zoom out" metaphors?
- Are analogies paired for contrast? (Josh's kebab vs cocktail wieners)
- Do interactive elements create spatial/physical intuition? (Sam's memory blocks, Nanda's draggable control points)

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | Pure verbal/code — no physical grounding |
| 2 | Occasional metaphors that illustrate but don't reason |
| 3 | Most concepts grounded; analogies sometimes carry reasoning |
| 4 | Every concept grounded; analogies carry reasoning, not just visuals |
| 5 | The analogy IS the teaching — removing it would require re-teaching the concept |

**Anti-patterns**: "Analogy as ornament" — metaphors that sound nice but don't
explain WHY something works. Analogies that create false intuitions (misleading
mappings). Abstract concepts explained with more abstract concepts.

---

## D5: Interactive Density & Placement (Constructivism)

**Psychology**: Piaget and Vygotsky's constructivism — knowledge is constructed
through active manipulation of the environment, not received passively. Kalyuga's
expertise reversal effect — novices need more scaffolding, but over-scaffolding
experts reduces learning.

**Cause → Effect chain**:
1. The reader encounters a concept in prose
2. An interactive element lets them MANIPULATE the concept
3. Through manipulation, they discover properties themselves
4. Self-discovered knowledge is retained longer and transfers better than stated knowledge
5. The interactive arrives at the moment of MAXIMUM CURIOSITY (Josh's rule)

**What to look for**:
- **Density**: Max scroll distance between interactive elements (~400px / ~150 words, from Sam/Josh)
- **Placement**: Do demos arrive at the moment the reader has a question? (Josh's rule)
- **Purpose**: Is each interactive illustrative, explorative, or proof? (Josh's taxonomy)
  - Illustrative: shows what a concept looks like
  - Explorative: lets reader discover relationships
  - Proof: demonstrates a problem or validates a claim
- **Job count**: Does each interactive have exactly ONE job? (Nanda's rule)
- **Progressive build**: Does each interactive build on the previous one? (Nanda's database pattern)
- **Ratio**: 40-60% prose / 40-60% interactive by visual area

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | No interactive elements, or interactives are irrelevant to content |
| 2 | Interactives present but poorly placed (at end, or all clumped) |
| 3 | Regular interactive rhythm but some serve no clear pedagogical purpose |
| 4 | Interactive at every conceptual step; each has a clear teaching job |
| 5 | Interactives ARE the teaching; prose is connective tissue between them |

**Anti-patterns**: "Prose desert" — >4 paragraphs without interaction. "Demo dump" —
multiple demos in a row with no prose connecting them. Demos that illustrate what
was already stated (redundant, not additive). Auto-playing animations without
reader commitment.

---

## D6: Progressive Disclosure (Scaffolding / ZPD)

**Psychology**: Vygotsky's Zone of Proximal Development — learning happens at the
edge of current ability. Scaffolding provides support that is gradually withdrawn
as the learner develops competence. Sweller's cognitive load theory — working
memory is limited; information must be introduced at a rate that doesn't exceed
processing capacity.

**Cause → Effect chain**:
1. The simplest possible version is presented first
2. The reader masters it (building confidence and schema)
3. One complication is introduced (stretching to ZPD boundary)
4. The reader integrates the complication into their existing schema
5. Repeat until full complexity is reached
6. At no point does the reader feel overwhelmed OR bored

**What to look for**:
- Does the article start with the simplest possible version? (Sam always does)
- Does each section add exactly ONE new concept? (Nanda's database pattern — 11 widgets, each adds one idea)
- Is there a Josh-style "Isolation → Combination → Sandbox" progression?
- Are there Sam-style "simple version → show why it fails → introduce fix → show trade-off" spirals?
- Can each section be understood without reading ahead?
- Does complexity BUILD or JUMP?

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | Full complexity presented at once; reader overwhelmed |
| 2 | Some progression but with leaps that skip prerequisites |
| 3 | Mostly progressive with occasional complexity jumps |
| 4 | Clear isolation → combination → synthesis progression |
| 5 | Each step is the MINIMUM increment; reader never feels overwhelmed or bored |

**Anti-patterns**: "Complexity cliff" — sudden jump from simple to complex. "Flat
complexity" — everything at the same level, no progression. "Reverse scaffolding" —
showing the complex version first and working backward (confusing rather than building).

---

## D7: Prediction & Verification (Testing Effect)

**Psychology**: The testing effect (Roediger & Butler, 2011) — attempting to
retrieve/predict information BEFORE seeing the answer strengthens long-term
retention more than re-studying. Prediction errors are especially powerful —
when the reader predicts wrong, the correct answer is encoded more deeply.

**Cause → Effect chain**:
1. The reader is given enough information to make a prediction
2. They commit to a prediction (mentally or through interaction)
3. The answer is revealed
4. If correct: confidence reinforced (self-efficacy boost)
5. If wrong: prediction error signal strengthens correct encoding
6. Either way, the active prediction strengthens retention vs passive observation

**What to look for**:
- Are there prediction gates before animations/reveals?
- Do quizzes appear at moments of MAXIMUM UNCERTAINTY (Nanda's "pop quiz" placement)?
- Do counterintuitive reveals (Sam's "round robin has the best median latency") follow predictions?
- Are predictions about CONSEQUENCES ("Will this work?") not COMPUTATIONS ("What is dp[3]?")?
- Does the piece use Dan's "Can you retrace this in your head?" prompts?
- Do QuizSpoiler-style elements reward prediction? (Nanda — blurred text that unlocks after quiz)

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | No prediction opportunities; all information passively received |
| 2 | Occasional questions but no commitment mechanism |
| 3 | Some prediction gates with commitment; some passive observation |
| 4 | Most reveals gated by prediction; predictions are about consequences |
| 5 | Every major reveal follows a prediction; prediction errors are used pedagogically |

**Anti-patterns**: "Passive cinema" — animations that auto-play without reader
commitment. Computed-value predictions ("What is mid?"). Predictions placed
AFTER the information is visible (pointless).

---

## D8: Voice & Rapport (Social Presence Theory)

**Psychology**: Garrison's social presence theory — learning improves when the
learner perceives they are interacting with a real person. Mayer's personalization
principle — people learn better from conversational style than formal style.

**Cause → Effect chain**:
1. The writing uses conversational markers (first person, admissions, questions)
2. The reader perceives a human presence behind the text
3. Social connection activates deeper processing (vs. "textbook" → surface processing)
4. The reader feels safe to be confused (vulnerability creates permission)
5. Learning increases because the reader is engaged rather than defensive

**What to look for**:
- **Vulnerability**: Does the author admit confusion/mistakes? (Dan's confessions, Josh's "I was baffled")
- **First person**: Strategic "I" for experience, "you" for direct address, "we" for shared journey
- **Spoken rhythm**: Italics for vocal stress (Dan), short emphatic sentences, varied length
- **Anticipation**: Does the author voice the reader's internal monologue? (Nanda's "Wait a second", Josh's rhetorical questions)
- **Humor**: Subtle, earned humor that doesn't undermine seriousness? (Sam's "Nice." on 69, Nanda's "Er, that may be true")
- **Difficulty acknowledgment**: Does the author say "this is hard"? (Josh's "This has been a dense tutorial")
- **Character interlocutors**: Are there voiced characters who ask the reader's questions? (Sam's Haskie)

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | Textbook voice — correct but impersonal |
| 2 | Conversational attempts that feel forced or inconsistent |
| 3 | Genuine voice with some personality; occasional vulnerability |
| 4 | Strong voice with vulnerability, humor, and reader anticipation |
| 5 | The voice IS the teaching — the relationship with the author creates permission to learn difficult things |

**Anti-patterns**: "Corporate technical writer" — no personality, no first person.
"Forced casual" — trying too hard to be friendly ("Heyyy! Let's learn about hash tables!").
"Condescension" — over-explaining simple things or using "obviously" / "simply" /
"just" before hard things.

---

## D9: Prose Clarity (Cognitive Load Theory)

**Psychology**: Sweller's cognitive load theory — working memory has limited
capacity. Extraneous cognitive load (from unclear writing, jargon, complex syntax)
competes with intrinsic cognitive load (from the concept itself). Reducing
extraneous load leaves more capacity for the concept.

**Cause → Effect chain**:
1. The prose is clear, short, and precise
2. The reader spends minimal effort PARSING the prose
3. More cognitive capacity is available for UNDERSTANDING the concept
4. Comprehension improves without the content being "dumbed down"
5. Jargon, when used, is GROUNDED (shown before named, like Dan's closure behavior)

**What to look for**:
- **Sentence length**: Average 12-18 words (Sam's standard). Varied for rhythm (Dan's technique)
- **Paragraph length**: 1-3 sentences typical. Single-sentence paragraphs for emphasis (Dan's signature)
- **Jargon density**: Every technical term grounded before use (show behavior, THEN name it)
- **Precision without pedantry**: Sam's style — technically exact but never condescending
- **No hand-waving**: "It's complicated" is never an acceptable substitute for explanation
- **No condescension**: Never "simply," "just," "obviously," "as you know"
- **Trade-off consciousness**: Sam's hallmark — nothing is "better," everything has a named cost

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | Dense, jargon-heavy, long sentences; reader must re-read to parse |
| 2 | Mostly clear with occasional jargon walls or overly complex sentences |
| 3 | Clear prose; jargon mostly grounded; readable but not memorable |
| 4 | Crisp, precise, varied rhythm; all jargon grounded; trade-offs named |
| 5 | Prose is invisible — the reader never notices "the writing," only the concepts |

**Anti-patterns**: "Jargon wall" — 3+ undefined terms in a paragraph. "Hedge soup" —
"might potentially sometimes" instead of direct statements. "Passive voice marathon" —
removes agency and slows comprehension. "The wall of text" — >5 sentences in a
paragraph without a visual break.

---

## D10: Transformation Proof (Self-Efficacy Theory)

**Psychology**: Bandura's self-efficacy theory — the belief that you CAN learn
something is a prerequisite for actually learning it. Mastery experiences (proof
that you've learned) are the strongest source of self-efficacy. Completion and
transfer experiences create this proof.

**Cause → Effect chain**:
1. The reader starts not understanding the concept
2. The article provides a JOURNEY of understanding
3. At the end, the reader has PROOF they understand:
   - They can explain the opening demo (Josh's bookend return)
   - They can solve a new problem (Sam's playground)
   - They can connect to the real world (Nanda's "this is how DynamoDB works")
4. This proof creates self-efficacy for the NEXT concept
5. The reader is not just informed but TRANSFORMED

**What to look for**:
- **Bookend return**: Does the ending revisit and deconstruct the opening? (Josh's signature)
- **Playground/sandbox**: Does the reader get to BUILD something at the end? (Sam, Nanda)
- **Real-world connection**: Is the concept connected to production systems? (Nanda → DynamoDB, Sam → real load balancers)
- **Transfer test**: Could the reader apply this to a NEW problem they haven't seen?
- **Ending strategy**: Question (Dan) vs playground (Sam) vs bookend (Josh) — all are valid
- **No summary ending**: "In conclusion..." wastes the highest-engagement moment

**Scoring**:
| Score | Evidence |
|-------|----------|
| 1 | Article ends; no proof of transformation; reader unsure what they learned |
| 2 | Summary ending — restates what was covered but doesn't prove understanding |
| 3 | Some proof of transformation (quiz, small challenge) but not transfer |
| 4 | Strong proof: bookend OR playground OR real-world connection |
| 5 | The reader is DEMONSTRABLY different — they can do things they couldn't before |

**Anti-patterns**: "Summary ending" — "In this article, we covered..." kills
forward momentum. "Thin completion" — just a "Done!" without journey recap.
"Isolated knowledge" — concept taught but never connected to real-world use.
"Cliff ending" — article stops mid-thought with no resolution.

---

## Total Score: X/50

| Range | Verdict | Action |
|-------|---------|--------|
| 40-50 | **PUBLISH** | Ready to ship. Minor polish only. |
| 30-39 | **ITERATE** | Core structure works; specific dimensions need improvement. |
| 20-29 | **RESTRUCTURE** | Significant gaps; needs re-architecture, not just polish. |
| 10-19 | **RETHINK** | Fundamentally flawed approach; start from the emotional arc. |

### Calibration anchors

| Score | Reference |
|-------|-----------|
| 48-50 | Josh Comeau's Interactive Guide to Flexbox |
| 45-47 | Nanda's database article, Sam's memory allocation |
| 42-44 | Dan's "A Chain Reaction," Sam's load balancing |
| 38-41 | Good blog posts with some interactive elements |
| 30-37 | Typical tutorial sites (decent but not exceptional) |
| 20-29 | Documentation with no interactive elements |
| <20 | Raw API reference or auto-generated docs |
