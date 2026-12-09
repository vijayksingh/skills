# Concept to Instrument

Use this reference to turn an abstract subject into a playable, operational
learning experience before choosing visual treatment.

## Domain language

**Concept Game**
A small rule-bound world where progress requires reasoning with the Concept
Kernel. It may feel like a puzzle, instrument, toy, or simulation; it does
not need scores, characters, or competition.

**Concept Kernel**
The smallest falsifiable causal relationship this game teaches. “How gradient
buffers behave across operation boundaries” is stronger than “zero_grad.”

**Countermodel**
A plausible wrong mental model. It must predict a different observable outcome,
not merely contain a wrong vocabulary definition.

**Operational Model**
The smallest executable state and transition rules that preserve the Concept
Kernel, its boundary cases, and the Countermodel's failure. It is not a
full simulation of reality.

**Mechanism Map**
The entities, state, relations, operations, constraints, trace, and boundary
cases behind the Concept Kernel. It exposes what the model must preserve before
visual encoding is chosen.

Mechanism Map is a domain inventory; Operational Model is the executable subset.
For a gradient-buffer game, the Mechanism Map includes parameters, contribution
identity, accumulation, clearing, optimizer reads, and API boundary cases. The
Operational Model may implement one scalar parameter, a contribution list,
`clear`, `add`, and `step` transitions.

**Player Role**
The purposeful identity created by the task: debugger, system operator, model
builder, investigator, allocator, navigator. The role should make the Concept
Verb natural, not add fictional decoration.

**Concept Verb**
The repeated game action that is also the learning action: arrange, route,
balance, aim, tune, debug, predict, allocate, connect, group, split, or probe.

**Meaningful Choice**
A move with plausible alternatives whose consequences are discernible now and
matter to the larger attempt. Clicking the only enabled answer is not a choice.

**Semantic Object**
A persistent visual object corresponding to a concept entity or quantity. Its
identity survives state changes.

**Invariant Anchor**
A Semantic Object or spatial reference that stays put so the learner can compare
what changed without rebuilding their mental map.

**Degree of Freedom**
A meaningful variable or structural choice the learner may directly operate.
Speed, zoom, and cosmetic parameters are not Degrees of Freedom unless the
concept is about them.

**Rule / Constraint**
A law that determines transitions or limits valid states. Rules make the tiny
world faithful; Constraints create an interesting problem rather than a demo.

**Causal Witness**
Local, immediate, inspectable evidence tying one learner move to one model
change. “Correct” is judgment; a changed trajectory, filled buffer, or violated
invariant is evidence.

**Causal Handle**
The directly operable object or action through which the learner performs the
Concept Verb. It minimizes distance between intention and model change.

**State Surface**
A visible externalization of concept state that would otherwise remain hidden:
buffer, field, trace, history, path, memory, or intermediate structure.

**Causal Trace**
Persistent history of teaching-relevant state transitions. It supports process
comparison instead of showing only a final answer.

**Prediction Gate**
A commitment made before decisive evidence appears. It can be an arrangement,
drawn expectation, selected region, estimated direction, or stated strategy—not
only a multiple-choice question.

**Representation Bridge**
An explicit synchronized mapping between physical, visual, numerical, symbolic,
or code views. Each view must have a named learning job.

**Transfer Probe**
A changed case that tests whether the learner can reuse the relationship rather
than repeat the completed trace.

**Insight Beat**
The moment action, system consequence, and mental model align—the “oh, that is
why” moment. It replaces a generic victory screen.

**Exploration Envelope**
The starting state, affordances, constraints, ranges, and staged complexity that
guide productive hypotheses without giving a procedural recipe or abandoning
the learner in a blank sandbox.

**Counterfactual Pair**
Two comparable states that differ in one important cause. Stable anchors make
the resulting contrast attributable.

**Discovery Beat**
One learner move, one model transition, one Causal Witness, and one interpretation.

**Model Boundary**
An explicit statement of what the simplified model omits and where its apparent
rule stops being faithful.

**Responsive Recomposition**
A layout or interaction change that preserves conceptual relationships across
space and input modes instead of shrinking the desktop form.

**Interface Tax**
Attention spent learning controls rather than reasoning about the Concept
Kernel. Reduce it through concept-shaped handles, direct labels, and consistency.

## Four-layer separation

Keep these design questions separate. Errors upstream cannot be repaired with
better downstream polish.

1. **Domain:** What should the learner understand and where do they get stuck?
2. **Abstraction:** What state, operations, and relationships represent that
   understanding?
3. **Encoding and play:** What geometry makes the abstraction visible, and what
   player action operates it?
4. **Implementation:** What state model, rendering, input, and animation realize
   the design reliably?

When feedback says “looks good but teaches nothing,” return to layers 1–3.

## Decomposition method

Answer in this order:

1. What is the smallest relationship worth teaching?
2. What does a novice reasonably predict instead?
3. Which state differs between expert and novice predictions?
4. Which Concept Verb lets the learner create or interrogate that difference?
5. What goal and constraint make choosing the move meaningful?
6. What Exploration Envelope permits useful hypotheses without noise?
7. What is the smallest visible evidence of the resulting state change?
8. Which geometry makes that evidence perceptually natural?
9. Which changed case proves the learner inferred the rule?

Write the model as a compact table:

| Part | Questions |
|---|---|
| State | What must persist between actions? |
| Learner-controlled state | What can they construct or change? |
| Environment-controlled state | What stays fixed to isolate the idea? |
| Transition | What exact Rule runs after each move? |
| Invariant | What remains true in every valid state? |
| Constraint | What creates purposeful tension? |
| Boundary case | Where does intuition commonly break? |
| Observable | What can be shown without explanatory prose? |

## Play archetypes

### Manipulator

Use for continuous relationships: slope, threshold, probability, vector
direction, regularization strength. The learner should touch the represented
quantity or object when practical, not a detached slider.

### Constructor

Use for composition, ordering, topology, and grouping: operation sequences,
attention masks, network structure, query plans. Construction is stronger than
recognizing a labeled correct arrangement.

### Debugger

Use for misconceptions about execution, hidden state, and failure. Let the
learner form a hypothesis, step the system, inspect traces, and revise.

### Comparator

Use when contrast is the relationship: two representations, algorithms, losses,
or policies under identical conditions. Share synchronized state; avoid two
separate report cards.

### System Probe

Use when important state is hidden. The learner chooses experiments and infers
the mechanism from outputs. Do not expose every internal variable before the
probe.

### Strategist

Use for tradeoffs and resource allocation. The learner chooses a policy under
constraints, observes consequences, and tests it against a changed scenario.

Choose one primary archetype and Concept Verb. A secondary archetype is allowed
only when it inspects the primary action's result. For example, constructing an
operation order and then stepping it to debug consequences is one constructor
game with diagnostic playback—not two separate games.

## Build the challenge from the relationship

A Concept Game needs purposeful resistance, not arbitrary difficulty.

- Convert a boundary condition into a constraint.
- Convert a misconception into a plausible losing strategy.
- Convert the Concept Kernel into the strategy that eventually works.
- Convert hidden state into evidence the player earns through action.
- Convert Transfer into a changed level, not a repeated question.

Use the smallest challenge envelope that permits multiple hypotheses. Open-ended
play without a question becomes aimless; one obvious path becomes a clickthrough.

Use this default ladder, omitting unnecessary rungs:

1. **Isolate:** one move exposes the Concept Kernel.
2. **Combine:** two known Rules interact.
3. **Boundary:** Countermodel, extreme, or misconfiguration becomes tempting.
4. **Transfer:** new surface values or representation require the same reasoning.

Choose values that make competing hypotheses produce visibly different outcomes.
Do not rely on tiny numerical differences or accidental final-value matches.

## Semantic success

Score the domain effect, not the input choreography. Define success through
invariants, resulting groups, causal paths, or preserved relationships. If two
different programs or gestures produce the same correct conceptual effect, both
should pass. If the final number matches while the wrong state path was taken,
it should fail.

## Model boundary table

For domain-sensitive work, record:

| Treatment | Question |
|---|---|
| Preserved | Which real Rules, units, order dependencies, and persistence semantics remain exact? |
| Simplified | Which dimensions or cases are reduced without changing the Concept Kernel? |
| Omitted | Which real behavior is outside this game's claim? |

Verify this table against primary domain sources. An intuitive metaphor that
changes consumption, conservation, identity, ordering, or persistence is a
misconception generator.

## Intrinsic integration test

Remove points, story, decorative characters, timers, streaks, and rewards. Is
the remaining play still engaging because the Concept Verb produces surprising,
useful consequences? Does becoming better at the game mean becoming better at
reasoning with the Concept Kernel?

If not, the game mechanic and learning mechanic are separate. Redesign.

## Engagement engine

Engagement comes from reasoning inside a responsive system, not reward chrome.
Design these deliberately:

- **Curiosity gap:** show a concrete result or failure whose mechanism is not
  yet obvious.
- **Agency:** offer plausible moves that produce meaningfully different states.
- **Optimal challenge:** keep the goal legible and the next hypothesis reachable;
  stage complexity instead of exposing every control.
- **Competence signal:** let improved reasoning produce visibly better control of
  the system. Prefer traces, stability, precision, or recovery over points.
- **Safe surprise:** let the Countermodel fail in an informative, reversible way.
- **Fast retry:** return to a hypothesis-ready state without repeating setup.
- **Intrinsic role:** use a Player Role only when it naturally explains the
  Concept Verb and stakes.

The most satisfying outcome is mastery over the mechanism: the learner can
predict it, deliberately produce it, and recover when it goes wrong.

## Engineer the Insight Beat

“Making it click” needs a designed sequence:

1. retain the learner's committed expectation;
2. execute the Concept Verb without obscuring intermediate state;
3. stop on the decisive Causal Witness;
4. preserve an Invariant Anchor or Counterfactual Pair for comparison;
5. invite the learner to articulate the changed relationship;
6. only then introduce the concise formal name, equation, or code mapping;
7. immediately test the relationship in a Transfer Probe.

Do not celebrate before articulation. A success animation can close attention at
the exact moment reflection should begin.

## Multiple representations

Add another representation only when it:

- complements information the first cannot show;
- constrains a likely misinterpretation;
- supports construction of a deeper relationship between them.

Define the learner's translation task. Multiple synchronized views can increase
cognitive work when their mapping is implicit. Use shared selection, proximity,
consistent identity, or linked highlighting to make the mapping visible.

## Interaction depth ladder

Prefer the highest rung justified by the concept, not maximum interaction for
its own sake:

1. receive a completed explanation;
2. reveal or highlight existing information;
3. manipulate a meaningful variable;
4. construct, generate, strategize, or diagnose model state;
5. explain or transfer the discovered relationship.

A slider can be rung 3 or merely rung 2. Judge the cognitive move, not the
control type.
