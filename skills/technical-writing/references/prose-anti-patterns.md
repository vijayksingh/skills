# Prose & Interactive Anti-Patterns

Every anti-pattern has a cause (what the writer did), an effect (what the reader
experiences), and a fix (what to do instead). Anti-patterns are organized by the
psychological mechanism they violate.

---

## Structural Anti-Patterns

### AP-S1: The Textbook Opening
**What**: Article opens with a definition: "Binary search is an algorithm that..."
**Why it fails**: No tension, no curiosity gap. The reader has no reason to care.
Cognitive dissonance (D1) is zero — there's no gap to close.
**Fix**: Open with a problem, a wonder, a confession, or a challenge. The definition
should arrive AFTER the reader wants it.
**Reference**: Dan never opens with definitions. Josh opens with aspirational demos.
Sam opens with "why you should care." Nanda opens with casual admissions.

### AP-S2: Solution Without Problem
**What**: Teaching a concept/tool/technique before the reader has felt the need for it.
**Why it fails**: Without felt need (D1), the solution is "an answer to an unasked
question." The reader can memorize it but won't internalize it because they have
no slot to put it in.
**Fix**: Show the failure first. Let the reader WATCH the simple approach break.
Then the concept arrives as rescue, not information.
**Reference**: PP1 from lesson-audit. All four writers demonstrate this consistently.

### AP-S3: Prose Desert
**What**: More than 4 paragraphs (~150 words) without an interactive element.
**Why it fails**: Constructivism (D5) requires active manipulation. Passive reading
for extended stretches causes attention drift and surface processing. The reader
starts skimming.
**Fix**: Break the prose with an inline interactive, a toggle, a slider, a small
quiz, or even a scroll-reveal diagram. The interactive doesn't need to be complex —
it needs to re-engage active processing.
**Reference**: Josh's ~400px maximum scroll distance. Sam's 2-4 paragraph rhythm.

### AP-S4: Complexity Cliff
**What**: Sudden jump from simple to complex with no intermediate scaffolding.
**Why it fails**: Exceeds working memory capacity (D6). The reader can't integrate
the new information because they don't have the prerequisite schema.
**Fix**: Add intermediate steps. Use Nanda's "one new idea per widget" pattern or
Josh's "isolation → combination → sandbox" progression.

### AP-S5: Flat Complexity
**What**: All sections at the same complexity level — no progression.
**Why it fails**: No scaffolding (D6), no emotional texture (D3). The reader
can't tell if they're getting better or just covering more surface area. Boredom
sets in because there's no challenge escalation.
**Fix**: Start simple and BUILD. Each section should be slightly harder than the
previous. The reader should feel themselves growing.

### AP-S6: Summary Ending
**What**: "In this article, we covered X, Y, and Z. In conclusion..."
**Why it fails**: Wastes the highest-engagement moment. The reader has peak
attention at the end — a summary is the least valuable use of that attention.
No transformation proof (D10), no forward momentum.
**Fix**: Josh's bookend return. Sam's playground. Dan's unresolved question.
Nanda's real-world connection. ANY of these is better than a summary.

---

## Prose Anti-Patterns

### AP-P1: Jargon Wall
**What**: 3+ undefined technical terms in a single paragraph.
**Why it fails**: Extraneous cognitive load (D9) overwhelms working memory. The
reader spends all their capacity parsing terminology instead of understanding concepts.
**Fix**: Ground every term before use. Show the BEHAVIOR, then name it. Dan's rule:
never use a term before the reader has seen what it refers to in action.

### AP-P2: Hedge Soup
**What**: "This might potentially sometimes help in certain cases if you..."
**Why it fails**: Hedging reduces confidence in the content (D8 — voice rapport).
If the writer doesn't seem sure, why should the reader trust the information?
Also adds extraneous words (D9 — clarity).
**Fix**: Be direct. "This helps when X." If uncertainty is genuine, NAME the
uncertainty specifically rather than hedging generally.

### AP-P3: Passive Voice Marathon
**What**: "The array is sorted. The pivot is selected. The partition is performed."
**Why it fails**: Removes agency. The reader can't tell WHO or WHAT is doing the
action. Social presence (D8) is reduced because passive voice feels impersonal.
Cognitive load (D9) increases because the reader must infer the subject.
**Fix**: Name the agent. "The algorithm sorts the array." "We select the pivot."
"The partition function splits the array around the pivot."

### AP-P4: Condescension Markers
**What**: "Simply," "just," "obviously," "as you probably know," "trivially."
**Why it fails**: If the reader DOESN'T find it simple/obvious, they feel stupid.
This directly undermines self-efficacy (D10) and rapport (D8). Josh never uses
these words. Sam explains precisely without dismissing difficulty.
**Fix**: Delete the word. If the concept really is simple, it doesn't need the
label. If it's hard, acknowledge it: "This is brain-bending stuff" (Josh).

### AP-P5: The Wall of Text
**What**: Paragraphs with 5+ sentences without any visual break.
**Why it fails**: Working memory overwhelm (D9). Long paragraphs signal "dense
section" and trigger skimming behavior. Single-sentence paragraphs (Dan's signature)
provide breathing room.
**Fix**: Break into 1-3 sentence paragraphs. Use single-sentence paragraphs for
emphasis. Alternate short and long paragraphs for rhythm.

### AP-P6: Forced Casual
**What**: "Heyyy! Let's learn about hash tables! 🎉 This is gonna be SO fun!"
**Why it fails**: Feels inauthentic. The reader perceives performance rather than
genuine personality. Undermines social presence (D8) by making the voice feel fake.
**Fix**: Be genuinely conversational without performing enthusiasm. Sam's "How great
is that? Simple, fast." is casual but earned. Nanda's "Er, that may be true" is
casual but authentic.

### AP-P7: Explanation Before Experience
**What**: "The key insight is that overlapping subproblems can be memoized."
(stated in prose before the interaction reveals it)
**Why it fails**: Kills the discovery (D1, D3). The interaction can't surprise the
reader because the prose already told them the answer. This is the most common
anti-pattern in technical writing.
**Fix**: Delete the explanatory prose. Let the interaction CREATE the insight. Add
prose AFTER to label and reinforce what was discovered.
**Reference**: AP4 from lesson-audit pedagogical principles.

---

## Interactive Anti-Patterns

### AP-I1: Decoration Interaction
**What**: An interactive element that doesn't demonstrate a principle. You could
remove it and the reader would learn the same amount.
**Why it fails**: Constructivism (D5) requires that interaction builds understanding.
A decorative interaction wastes engagement time without producing learning.
**Fix**: Apply the subtraction test: "If I removed this interactive, would the
reader understand less?" If no → it's decoration. Give it a teaching job.
**Reference**: Sam's rule: every simulation reveals something prose alone cannot.

### AP-I2: Passive Cinema
**What**: Animations that auto-play without any reader commitment or prediction.
**Why it fails**: No prediction (D7), no active engagement. The reader is watching,
not learning. Passive observation produces weaker encoding than active prediction.
**Fix**: Gate animations behind predictions. "What do you think will happen?" →
commit → reveal. Even a mental commitment ("Can you retrace this?") is better
than pure auto-play.

### AP-I3: Parameter Overload
**What**: An interactive with 8+ adjustable parameters, all exposed at once.
**Why it fails**: Working memory overwhelm (D6, D9). The reader can't hold all
variables in mind simultaneously, so they either tweak randomly (no learning) or
give up (frustration).
**Fix**: Josh's isolation → combination → sandbox. Start with ONE slider. Add
parameters one at a time. Only expose the full sandbox after the reader understands
each parameter individually.

### AP-I4: Canned Animation
**What**: An animation that plays the same way every time regardless of input.
Not a live simulation — a recording.
**Why it fails**: Sam's rule: "The simulation is the explanation." Canned animations
can illustrate but can't let the reader DISCOVER through manipulation. No
constructivism (D5), no parameter-driven insight.
**Fix**: Make it live. Let the reader adjust inputs and see outputs change.
The specific parameters exposed become the curriculum (Sam's pattern).

### AP-I5: Interaction at the Wrong Moment
**What**: Interactive placed where the reader has no question to explore with it.
**Why it fails**: Josh's rule: "The demo arrives at the EXACT moment you have a
question." An interactive placed too early (reader hasn't wondered yet) or too
late (reader already moved on) wastes its teaching potential.
**Fix**: Write the prose first. Identify where the reader will naturally wonder
"What does that look like?" or "Does this really work?" Put the interactive THERE.

### AP-I6: Multi-Job Interactive
**What**: One interactive trying to demonstrate 3+ concepts simultaneously.
**Why it fails**: Nanda's rule: each interactive has exactly ONE job. Multi-job
interactives create cognitive overload — the reader can't isolate which parameter
caused which effect.
**Fix**: Split into multiple simpler interactives, each with one teaching job.
Connect them through prose that builds progressively.

### AP-I7: Playground Without Scaffolding
**What**: Dropping the reader into a full sandbox without any preceding guided
exploration.
**Why it fails**: The sandbox requires expertise the reader hasn't built yet.
Without scaffolded progression (D6), the reader twiddles parameters randomly
without building understanding.
**Fix**: Guide first, sandbox last. Nanda's SVG paths: 6 chapters of guided
learning → final challenge chapter. Sam's articles: 5-7 guided sections → playground.

---

## Emotional Anti-Patterns

### AP-E1: The Emotional Flatline
**What**: Same emotional tone throughout — typically clinical-neutral.
**Why it fails**: Emotional variety (D3) is necessary for deep encoding. Monotone
writing causes habituation — the reader tunes out because there's no signal
variation to maintain attention.
**Fix**: Map the emotional arc BEFORE writing. What should the reader feel at each
section? Confusion → curiosity → surprise → mastery. At minimum: 3 distinct
emotional states.

### AP-E2: Unearned Delight
**What**: Celebratory moment (animation, sound, congratulation) without preceding
struggle.
**Why it fails**: Delight feels hollow without contrast. Pride (D10) requires having
overcome a challenge. Celebration without struggle is just noise.
**Fix**: Design the struggle BEFORE the delight. The harder the preceding challenge,
the more satisfying the payoff.

### AP-E3: Confusion Without Resolution
**What**: Creating productive confusion (good) but never resolving it (bad).
**Why it fails**: Unresolved confusion creates anxiety, not learning. Pekrun's
research shows that confusion only aids learning when it's RESOLVED within a
reasonable timeframe.
**Fix**: Every confusion beat needs a resolution within the same section or the
next. If the resolution comes 3+ sections later, the reader has already given up.

### AP-E4: Hype Without Substance
**What**: "This is THE MOST AMAZING framework ever! You're going to LOVE this!"
**Why it fails**: Sets expectations impossibly high. When the content doesn't match
the hype, the reader feels deceived. Also: forced casual (AP-P6).
**Fix**: Josh's version: "Flexbox is a remarkably powerful layout mode." Confident
but measured. Let the CONTENT generate the excitement, not the adjectives.

---

## LLM-Specific Anti-Patterns (tendencies of AI-generated technical writing)

### AP-L1: The Generic Hook
**What**: "Have you ever wondered how X works?" — a template question that applies
to any topic and creates no specific curiosity gap.
**Fix**: Create a SPECIFIC wonder. Not "Have you ever wondered about load balancing?"
but "Past a certain point, web applications outgrow a single server deployment" (Sam).

### AP-L2: The Symmetrical Comparison
**What**: "Approach A has advantages X, Y, Z. Approach B has advantages P, Q, R."
Balanced to the point of meaninglessness.
**Fix**: Take a position. Sam: "The trade-off here is that you trade some wasted
space in return for less fragmentation." One approach IS better for a specific
context. Name the context.

### AP-L3: The Conclusion That Summarizes
**What**: "In this article, we explored X. We learned about Y and Z. Key takeaways..."
**Fix**: End with forward momentum. A question (Dan), a playground (Sam), a bookend
(Josh), a real-world connection (Nanda). ANYTHING but a summary.

### AP-L4: The Equal-Length Section
**What**: Every section is ~300 words. Perfectly balanced. Completely unnatural.
**Fix**: Section length should follow the concept's complexity. Simple concepts get
short sections. The KEY insight gets the longest section. The emotional climax
gets more space than the setup.

### AP-L5: The Decoration Diagram
**What**: A generic "architecture diagram" or "flow chart" that doesn't teach
anything the prose hasn't already stated.
**Fix**: Every visual must add something prose alone cannot convey. If the diagram
just restates the text in boxes and arrows → delete it and design an interactive
that lets the reader DISCOVER the relationship.

### AP-L6: The Hedged Everything
**What**: "This can often potentially help in many situations where you might need..."
LLMs hedge reflexively to avoid being wrong.
**Fix**: Be direct. "This helps when X. It fails when Y." If genuinely uncertain,
name the uncertainty specifically.
