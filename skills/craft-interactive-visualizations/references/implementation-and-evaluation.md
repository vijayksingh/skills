# Implementation and Evaluation

Use this reference to turn a coherent Concept Game into reliable software and
judge observable learning behavior rather than visual plausibility.

## Design artifacts before code

### Concept Game Brief

```md
Concept Kernel:
Countermodel:
Learner level and prerequisite:
Mechanism Map:
Operational Model:
Player Role:
Goal and Constraint:
Concept Verb:
Meaningful Choice:
Exploration Envelope:
Causal Witness:
Insight Beat:
Representation Bridge:
Transfer Probe:
Model Boundary — preserved / simplified / omitted:
Primary domain sources:
```

### Concept-to-play map

```md
Semantic Objects:
Degrees of Freedom:
Rules and Constraints:
Hidden state made visible:
Concept geometry:
Encoding and annotation:
Play archetype:
Rejected mechanics and representations:
```

### Causal Beat Table

| Beat | Player intent | Move type | Move | Exact model delta | Visible witness | Narration | Available next moves |
|---|---|---|---|---|---|---|

Use the table to catch compound reveals, jumping controls, pre-explanation,
empty interactions, and states with no meaningful player decision.

## Architecture

Prefer a functional core and interface shell:

- pure initial state;
- explicit domain operations;
- pure transition/reducer;
- derived selectors for geometry, values, narration, challenge, and symbolism;
- rendering and input adapters;
- motion applied between truthful states, never used as hidden state.

Do not maintain separate “visual,” “caption,” “score,” and “answer” state that
can drift. One model transition should drive every representation.

Represent player intent in domain events (`placedBoundary`, `appliedForce`,
`executedBackward`) rather than pointer events (`clickedBlueButton`). This keeps
tests and analytics connected to the learning design.

Separate proposal state from runtime state when prediction matters:

- hypothesis-edit events change the committed arrangement or prediction;
- execution events advance the Operational Model;
- the decisive derived state remains hidden until execution;
- rewind may preserve the proposal while restoring runtime to a chosen beat.

Define a semantic success predicate over domain effects, invariants, groups, or
traces. Never compare only an exact operation order, gesture path, or final
number when equivalent solutions or accidental coincidences are possible.

## Behavioral tests

Test the game and teaching contract, not incidental markup:

- initial state exposes goal and affordance without revealing the solution;
- learner can commit the intended prediction, construction, or strategy;
- each Concept Verb produces the expected model delta;
- Countermodel produces its predicted failure evidence;
- Meaningful Choices have discernible and integrated consequences;
- all representations remain synchronized;
- retry/reset restores a hypothesis-ready state quickly;
- Transfer Probe requires the relationship, not memorized labels;
- keyboard and non-drag paths reach the same conceptual states;
- reduced motion preserves all information;
- dynamic copy does not move primary controls unexpectedly.
- ordered text or a state table exposes the same spatial/temporal transitions.

Use model tests for Rules and invariants, component tests for player paths, and
browser tests for rendered interaction and perception.

## Live evaluation tests

### Explanation-deletion test

Hide explanatory prose. Can the learner still form a hypothesis and infer the
relationship from play?

### Intrinsic-integration test

Remove rewards and theme. Is the Concept Verb still the core play verb? Does
mastering play mean mastering the Concept Kernel?

### Meaningful-choice test

Are multiple moves plausible? Are action outcomes both immediately discernible
and integrated into the larger attempt?

### Directness test

Does the primary action touch an important Degree of Freedom, or only a proxy?

### Causal-attribution test

After one move, can the learner identify exactly what changed and why? If many
unrelated values, colors, and layouts change, split the beat.

### Object-permanence test

Can the learner track the same Semantic Object before and after, or must they
re-parse a replaced report?

### Grayscale test

Does shape, position, pattern, and text preserve state without color?

### Silhouette test

Does a screenshot communicate the kind of relationship being explored, or only
“generic software cards”?

### Apprehension test

Can the learner pause, inspect, and understand a complex transition? Slow,
segment, or make it learner-stepped when necessary.

### Insight test

Does completion reveal a relationship earned through play, or merely announce
that the expected button sequence ended?

### Transfer test

Can the learner solve a changed case or map behavior to notation/code without
replaying the same labeled answer?

### Responsive-transformation test

Does narrow layout preserve concept, current move, witness, legibility, and
targets? Shrink-to-fit is a failure.

## State matrix for visual QA

Inspect only applicable states, but do not skip them silently:

- untouched and hypothesis-ready;
- hover-capable and focus-visible;
- active play or constructed state;
- near miss, invalid move, and recoverable failure;
- Insight Beat and replay;
- light and dark surfaces;
- narrow phone, intermediate, and wide layout;
- pointer, keyboard, touch/coarse pointer;
- reduced motion;
- screen-reader names, status order, and alternative representation.

Verify console output and interaction behavior. A screenshot proves appearance
at one instant, not correctness or usability.

## Decision rubric

Do not average away a failed foundation. Judge in dependency order:

1. **Concept fidelity:** Operational Model preserves the relationship.
2. **Intrinsic integration:** learning mechanic and play mechanic are one.
3. **Player agency:** learner generates, constructs, manipulates, or diagnoses.
4. **Causal clarity:** action and witness are local and attributable.
5. **Discovery timing:** decisive explanation follows evidence.
6. **Transfer:** changed case or Representation Bridge proves reuse.
7. **Perceptual craft:** hierarchy, geometry, type, color, motion, and feel clarify.
8. **Access and resilience:** equivalent input, motion, theme, and viewport paths.

If 1–3 fail, rethink. Styling cannot compensate. If 4–6 fail, redesign the
narrative or representation. Iterate visual polish only after 1–6 are coherent.

## Handoff language

Name the broken layer and smallest structural correction:

- “Domain target is too broad; isolate the accumulation boundary.”
- “Operational Model omits retained state; Countermodel cannot fail.”
- “Play is extrinsic; make boundary placement the game verb.”
- “Encoding is dashboard theatre; make the buffer one persistent object.”
- “Interaction is a proxy; let the learner arrange the operations.”
- “Discovery is pre-answered; move the label after the Prediction Gate.”
- “Transfer repeats the trace; change the schedule and ask for a new strategy.”

Avoid vague feedback such as “make it more interactive” or “make it premium.”
