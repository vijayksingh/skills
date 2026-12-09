# Exemplar Interaction Patterns

Use this reference for article-length explanations, lessons with multiple
instruments, or a progressive family of Concept Games. These patterns are
derived from rendered inspection of the linked examples; copy their structural
logic, not their visual skin.

## Article–instrument braid

Alternate authorship and agency:

1. prose frames one concrete question or risky outcome;
2. the Concept Game gives one clear move;
3. the learner produces a Causal Witness;
4. prose names and qualifies what the evidence means;
5. the next game changes one condition and tests the new rule.

Do not place a large simulation after a long explanation and call the article
interactive. The instrument is part of the argument.

## Failure-first ladder

Let the learner experience the need before introducing the mechanism:

1. run the baseline system;
2. invite one safe disruption;
3. make the failure visible and attributable;
4. introduce the smallest tool or rule that could address it;
5. replay the same disruption under the changed system;
6. expose a misconfiguration or boundary case;
7. transfer to a more realistic system;
8. open a free playground after the controls have meaning.

This is stronger than defining a tool, showing a correct configuration, and
asking the learner to imitate it.

## Same-world progression

Preserve the world, Semantic Objects, visual vocabulary, and state conventions
across Discovery Beats. Change one important cause at a time. The learner should
recognize “the same system under a new rule,” not re-learn a fresh diagram.

Benefits:

- Counterfactual Pairs become perceptually cheap;
- prior understanding remains active;
- complexity grows by accretion rather than replacement;
- the Interface Tax falls with every beat;
- later edge cases feel like consequences of known Rules.

## Repair-before-exposition

Begin with a recognizable artifact in a broken but operable state. Give a
bounded goal and let the learner repair it using the target representation.
Explain the formal model after the first repair has created a need for names.

The broken state must embody the Countermodel or prerequisite gap. Randomly
scattered pieces create activity but not necessarily conceptual learning.

## Live representation coupling

Show two views only when both update from the same state and the mapping between
them is the lesson. Useful pairs include:

- code ↔ rendered geometry;
- operation sequence ↔ mutable buffer;
- equation ↔ trajectory;
- configuration ↔ system behavior;
- matrix entries ↔ transformed space.

Place views together, preserve identity, and highlight corresponding changes.
Do not make the learner search between distant views or infer which value maps
to which mark.

## Guided levels before sandbox

Progress agency deliberately:

1. **single move:** learn the affordance and witness;
2. **meaningful choice:** compare plausible strategies;
3. **repair or tuning:** operate within a constrained Exploration Envelope;
4. **boundary challenge:** find where the rule breaks or creates a tradeoff;
5. **playground:** combine known controls to ask self-directed questions.

An early blank sandbox creates cognitive load and Interface Tax. A permanently
scripted demo prevents strategy. The ladder provides both guidance and agency.

## Task, state, command

Keep three roles visibly distinct without turning them into separate cards:

- **Task:** one short goal or unresolved condition.
- **State Surface:** the system the learner watches and operates.
- **Command:** one or a few verbs that change the current state.

Task progress can orient attention, but avoid points or completion counters that
compete with the Causal Witness. Pause, reset, and replay remain available and
quiet.

## Semantic threading

Reuse the same names, colors, icons, and object shapes in prose, code, and the
State Surface. Inline references can visually echo their objects, but text must
remain understandable without color.

Semantic threading reduces translation work and makes the explanation feel like
one composed medium instead of prose interrupted by widgets.

## Example: ngrok Kubernetes probes

[How Kubernetes probes work](https://ngrok.com/blog/probes) begins with a pod
without probes, asks the learner to cause real failure, then progressively adds
startup, readiness, liveness, load balancing, misconfiguration, rollout, and
eventually a playground. The same simulated cluster and object vocabulary recur.
Each embedded demo has a focused task, direct domain command, observable system
state, and cheap pause/reset. The article introduces the tool after the learner
has felt the operational problem.

Do not universalize its exact choices: faithful high-detail simulation is costly,
small transient states may be hard to apprehend, and task checkmarks are useful
only when they orient rather than replace reasoning.

## Example: Nan SVG Foundations

[An Introduction to SVGs](https://courses.nan.fyi/svg/00-svg-foundations)
opens with a broken monitor and asks the learner to reconstruct it by changing
SVG properties. Later, a compact stage couples live SVG code, `cx`/`cy`/`r`
controls, and rendered geometry. Exposition follows the first challenge, then
small manipulators and another repair exercise reinforce the mapping.

Detached sliders are justified here because numeric SVG attributes are the
Concept Kernel. The same pattern would be weak when a slider changes a secondary
parameter while the important structure remains locked.

## Sequence review

Before shipping a multi-instrument lesson, ask:

- Does each game answer a question created by the previous beat?
- Does complexity increase by one meaningful cause at a time?
- Does the learner reuse a known world and vocabulary?
- Is each new control introduced through a task, not documentation?
- Are failure and misconfiguration safe, reversible sources of evidence?
- Does the final playground combine already-understood controls?
- Could any game be removed without breaking the conceptual progression? If no
  reasoning changes, it is likely redundant spectacle.
