---
name: craft-interactive-visualizations
description: Design, build, or rethink interactive educational visualizations, concept games, and system-scrollytelling lessons that turn abstract mechanisms into learner-operable worlds. Use for explorable explanations, R3F learning stages, simulators, learning widgets, and interactive diagrams; not for ordinary dashboards, static charts, or decorative animation.
compatibility: Written for Claude Code and Codex (agents/openai.yaml). Web front end (React, optional React Three Fiber); live verification needs a browser.
---

# Craft Interactive Visualizations

Build a tiny rule-bound world where playing well requires thinking with the
concept. Interactivity is not the presence of controls. It is a learner making
a meaningful move, seeing the system respond, revising a strategy, and reaching
an Insight Beat where the abstract mechanism clicks.

## Quality bar

A strong Concept Game lets the learner:

1. encounter a question, constraint, or failure worth resolving;
2. commit a prediction, construction, or strategy;
3. operate the concept's meaningful state through a Concept Verb;
4. observe an immediate, attributable consequence;
5. adapt and try again without penalty or friction;
6. explain the relationship in their own terms;
7. transfer it to a changed case, representation, or code.

The learning mechanic and play mechanic must be the same action. Do not bolt
points, badges, timers, or a quiz onto a diagram. If the primary action only
changes prose, reveals a pre-authored answer, or adjusts a proxy while the
conceptual structure stays fixed, redesign the game loop before styling it.

## Required references

- For new concepts and structural redesigns, read
  [concept-to-instrument.md](references/concept-to-instrument.md).
- Before visual composition or UI implementation, read
  [composition-and-craft.md](references/composition-and-craft.md).
- Before implementation planning, coding, critique, or handoff, read
  [implementation-and-evaluation.md](references/implementation-and-evaluation.md).
- For an article, lesson sequence, or family of related interactives, read
  [exemplar-patterns.md](references/exemplar-patterns.md).
- For a complex concept that needs several synchronized instruments, a sticky
  narrative stage, or R3F, read
  [system-scrollytelling.md](references/system-scrollytelling.md).
- Read [evidence-basis.md](references/evidence-basis.md) only when explaining
  the rationale, extending this skill, or resolving a disputed principle.

## Workflow

### 1. Start at the learning problem

Inspect the surrounding lesson, product vocabulary, learner level, and existing
design system. State one **Concept Kernel**: the smallest causal relationship the
learner should reason with—not a topic to illustrate. Build its **Mechanism
Map**: entities, state, relations, operations, constraints, trace, and boundary
cases. Identify the plausible Countermodel the Concept Game must let fail.

For technical, mathematical, scientific, or standards-based concepts, verify the
Mechanism Map against primary domain sources before simplifying it. Record what
the game preserves, simplifies, and omits.

Do not choose a chart type, canvas, animation, or game skin yet.

### 2. Write the Concept Game Brief

Define:

- **Concept Kernel:** what changes with what, under which conditions.
- **Countermodel:** the believable wrong rule or expectation.
- **Mechanism Map:** entities, state, relations, operations, constraints, trace,
  and boundary cases.
- **Operational Model:** the smallest state and laws preserving the relationship.
- **Player Role:** who the learner becomes inside this system.
- **Goal and Constraint:** what creates purposeful tension.
- **Concept Verb:** arrange, route, balance, aim, tune, debug, predict, allocate,
  connect, or another action intrinsic to the concept.
- **Meaningful Choice:** at least two plausible moves with different outcomes.
- **Exploration Envelope:** affordances, constraints, range, and starting state
  that guide productive play without prescribing the solution.
- **Causal Witness:** evidence attributable to the move.
- **Insight Beat:** the moment the relationship becomes felt and nameable.
- **Transfer Probe:** a changed case that cannot be solved by replaying labels.
- **Scope Boundary:** what the model intentionally omits.

Default size budget: one Concept Kernel, one primary Concept Verb, two to four
short challenges, one Insight Beat, one Transfer Probe, and at most one secondary
Representation Bridge. Expand only when the surrounding lesson explicitly needs
more.

Do not confuse this budget with a one-widget mandate—or several instruments with
a scrollytelling mandate. Choose the smallest composition that preserves the
Concept Kernel:

1. **Single Instrument:** one stable view and short loop expose the mechanism.
2. **Coordinated Instrument Set:** several synchronized lenses are useful, but
   the learner may choose their order; use a split view, tabs, or adjacent tools.
3. **Guided Sequence:** authored order matters, but no witness needs to remain
   continuously staged; use progressive article sections or stepped encounters.
4. **Scrollytelling Learning System:** authored order, a persistent causal world,
   and interleaved Narrative and Agency Beats are all necessary.

The fourth option requires all three conditions. Topic sophistication, long
prose, R3F, visual ambition, and component count do not qualify. For options
2–4, run the contrastive Composition Judgment Protocol in
`system-scrollytelling.md`, record why every simpler candidate fails, and write a
Learning System Map before a component tree.

If the Concept Verb does not change or interrogate the Operational Model, the
brief is not ready.

### 3. Map concept to play grammar

Translate the abstraction before drawing:

| Concept element | Concept Game element |
|---|---|
| entities or quantities | persistent Semantic Objects and Invariant Anchors |
| variables | learner-operable Degrees of Freedom |
| laws and invariants | Rules and Constraints |
| reasoning task | Concept Verb through a Causal Handle |
| guided possibility | Exploration Envelope |
| change | local Causal Witness and persistent Causal Trace |
| hidden state | State Surface: trace, reservoir, field, or history |
| notation, code, or another view | synchronized Representation Bridge |

Choose a play archetype because it matches the reasoning task: manipulator,
constructor, debugger, comparator, system probe, or strategist. Keep one primary
Concept Verb. A secondary archetype may inspect its consequences; it must not
introduce another control system or learning target.

### 4. Compose the Discovery Loop

Use these beats, compressing only when a beat truly adds no learning value:

**Encounter -> Commit -> Play -> Witness -> Contrast -> Adapt -> Articulate -> Transfer**

Write a Causal Beat Table before code. Each row names player intent, action,
exact model delta, visible witness, narration, and available next moves. One
action should usually produce one teaching-relevant transition.

Distinguish **hypothesis-edit moves** from **model-execution moves**. Editing an
arrangement or prediction changes the learner's committed proposal but must not
reveal the model result. Execution advances the Operational Model and creates a
Causal Witness.

Do not pre-explain the decisive relationship. Onboard by enabling a safe first
move, not by front-loading instructions. Failure should expose information and
invite a new hypothesis, never punish curiosity.

For a sequence, braid prose and play: frame one question, let play earn evidence,
name the relationship, then change one condition in the same persistent world.
Delay the open playground until guided beats have made its controls meaningful.

### 5. Compose one coherent world

Coherence means one causal world, not one React component. Let geometry come from
the Operational Model. Put the playfield first in the
visual hierarchy; attach controls and labels to what they affect; keep utilities
quiet; keep narration in a stable lane. Preserve important objects in place
across states.

For coordinated instruments, every lens derives from Shared Learning State but
navigation remains learner-directed. For a guided sequence, authored progression
may select the next encounter without pinning a stage. Only for earned system
scrollytelling does scroll select a Semantic Cursor and Learning Lens; learner
actions still change hypothesis, runtime, or mastery state. Each subsystem has
one teaching job and a Handoff Contract. R3F is a Witness Stage adapter—not the
domain model—and camera motion is authored attention, not conceptual agency.

Use polish as instructional “juice”: immediate response, anticipation, clear
consequence, and a satisfying Insight Beat. Motion, sound, color, and delight
must make the concept's state transition easier to feel—not hide weak mechanics.
Do not manufacture hierarchy with nested cards, borders, metrics, or decoration.

### 6. Build one source of truth

Implement the Operational Model as a pure state transition or similarly
testable core. Derive geometry, values, narration, status, challenge state, and
the Representation Bridge from that state. Keep rendering, input, and animation as
adapters.

Define success over domain effects and invariants, not one exact gesture or input
sequence. Accept semantically equivalent solutions and reject accidental final-
value matches produced by the wrong mechanism.

For multi-instrument systems, separate hypothesis, runtime, narrative, and
mastery state. Preserve the learner's artifact through witness, repair, rerun,
Transfer, and Resolution. Hold decisive evidence and downstream challenges until
the Prediction Gate is committed.

Support pointer, keyboard, and touch for the same Concept Verbs. A drag must
have a non-drag alternative. Reduced motion must preserve state meaning. Do not
make hover necessary for comprehension. Spatial or temporal models also require
an ordered textual trace or state-table equivalent.

### 7. Prove the loop, then visual quality

Test Rules, Constraints, Countermodels, meaningful choices, recovery, Transfer,
and accessible operation. Inspect the live Concept Game across its meaningful
states and responsive forms. Use the deletion, causality, object-permanence,
grayscale, intrinsic-integration, and Transfer tests in the evaluation reference.

Do not claim completion from source inspection or a single screenshot.

## Output contract

For design or redesign work, provide five non-duplicative artifacts:

1. **Concept Game Brief — why:** kernel, countermodel, goal, Insight, boundary.
2. **Mechanism and play map — what:** state, Rules, Concept Verb, challenge.
3. **Discovery storyboard — when:** beats, commitment, witnesses, articulation,
   Transfer.
4. **Composition brief — where/how perceived:** geometry, hierarchy, feel,
   responsive and nonvisual equivalents.
5. **Build and proof plan — how made true:** model seam, semantic success,
   tests, live verification, and rejected weaker mechanics.

When the design uses more than one instrument, artifact 2 must include the
Composition Decision Record, subsystem responsibility matrix, Causal Spine,
Shared Learning State, Handoff Contracts, R3F lens/camera justification when
applicable, and responsive recomposition.

When asked to implement, continue through code and live verification without
waiting for approval unless a real product decision or authority boundary is
missing.
