# System Scrollytelling

Use this when a concept cannot remain legible, operable, and narratively clear
inside one viewport. The answer is not a mega-widget or disconnected cards. It
is one causal world projected through several focused learning instruments.

> Scroll chooses the lens. Learner actions change the model.

## Choose the composition before the components

Use the smallest structure that keeps the mechanism legible and operable:

| Composition | Use when | Typical form |
|---|---|---|
| **Single Instrument** | one stable view and one short loop teach the kernel | manipulator, debugger, comparator, simulator |
| **Coordinated Instrument Set** | several lenses share state, but learner-chosen order is productive | split view, tabs, linked code/trace/stage |
| **Guided Sequence** | evidence must arrive in order, but no stage or artifact needs continuous visual persistence | progressive article, stepped encounters, inline interactives |
| **Scrollytelling Learning System** | authored order, a persistent causal world, and interleaved Narrative and Agency Beats are all necessary | sticky witness plus semantic beats and direct instruments |

Scrollytelling is earned only when all three are true:

1. **Order is necessary:** changing the sequence would reveal evidence too early,
   overload the learner, or break the causal argument.
2. **Continuity is necessary:** the same witness, artifact, trace, or spatial
   world must persist while the explanatory lens changes.
3. **Agency is interleaved:** the learner must predict, probe, construct, repair,
   or transfer between authored beats; scrolling is not the action.

Then require at least one additional pressure: intermediate temporal state is
the concept; irreducible spatial/trace/symbolic/code views have distinct jobs;
or 3D uniquely clarifies topology or spatial transformation.

Long prose, a sophisticated topic, many components, R3F availability, visual
ambition, or a desire for drama do not earn scrollytelling. Ask: **if the sticky
stage and scroll cursor disappeared, would the causal relationship become less
understandable—or only less theatrical?** If only the theatre is lost, choose a
smaller composition.

## Composition judgment protocol

Tacit judgment is learned through contrasts and failed simplifications, not a
score threshold. Before selecting a composition:

1. Sketch the smallest plausible Single Instrument.
2. Sketch the next richer candidate only where the smaller one creates a named
   learner failure: lost comparison, broken causal order, forgotten state,
   illegible density, or detached transfer.
3. Walk the same Countermodel and Transfer Probe through both candidates.
4. Run deletion tests on the richer candidate:
   - **order deletion:** if beats can be reordered without changing inference,
     authored sequencing is unnecessary;
   - **persistence deletion:** if a snapshot or recap preserves understanding,
     a sticky Witness Stage is unnecessary;
   - **lens deletion:** if another lens produces the same evidence, merge it;
   - **scroll deletion:** if tabs, a stepper, or adjacent instruments preserve
     the argument, do not use scrollytelling;
   - **3D deletion:** if 2D preserves the topology or transformation, do not use
     R3F;
   - **agency deletion:** if the experience still teaches equally well while the
     learner only watches, the proposed interaction is theatre.
5. Prototype the riskiest handoff and narrow layout before committing to the
   architecture. Reclassify when rendered evidence contradicts the sketch.

Complexity pays rent only through a concrete learning failure in every simpler
candidate. Record the decision:

```md
Concept Kernel and Countermodel:
Smallest plausible composition:
Concrete learner failure in that composition:
Richer candidate and the failure it repairs:
Required simultaneous comparison:
Required authored order:
State or object identity that must persist:
Agency interleaved with narration:
Deletion-test results:
New interface and implementation burden:
Decision, confidence, and re-evaluation trigger:
```

### Calibration cases

- A parameter directly changes visible geometry and one loop exposes the rule:
  **Single Instrument**.
- One execution needs a stage, trace, and code view, but learners benefit from
  inspecting them in any order: **Coordinated Instrument Set**.
- Evidence must be introduced in order, but each encounter can stand alone and
  no artifact crosses sections: **Guided Sequence**.
- A learner predicts a runtime outcome, watches the same trace unfold, repairs
  the causal rule in code, reruns, and transfers the repaired artifact while
  object identity persists: **Scrollytelling Learning System**.

Do not classify by subject. An architecture overview may be a coordinated
inspector, while a single token's causally staged journey through that same
architecture may earn scrollytelling. The Concept Kernel and required inference,
not the topic label, determine composition.

## Grammar

- **Causal Spine:** canonical domain events and teaching-relevant state.
- **Shared Learning State:** hypothesis, runtime, persistent trace, mastery.
- **Learning Lens:** focused projection with one teaching job.
- **Witness Stage:** persistent 2D/3D surface carrying stable Semantic Objects.
- **Semantic Cursor:** event/transition address, not raw scroll percentage.
- **Narrative Beat:** authored focus and interpretation.
- **Agency Beat:** learner domain action.
- **Handoff Contract:** state read, written, witnessed, and inherited.
- **Resolution Beat:** earned return to the opening failure after transfer.

## Architecture

```text
Operational Model + Causal Trace
          |
    Shared Learning State
          |
  commitment — story director — witness stage — code/math lens
          |            |              |              |
          +--------- domain events + semantic cursor-+
                               |
                         transfer + resolution
```

Keep these states distinct:

1. hypothesis: the learner's commitment;
2. runtime: what the model actually produced;
3. narrative: beat, focus, camera target;
4. mastery: semantic success in repair and transfer.

Scroll may change narrative state. It must not silently create runtime or mastery
state. Direct actions dispatch domain events.

## Learning System Map

Write this before component boundaries:

```md
Concept Kernel:
Countermodel:
Causal Spine:
Shared Learning State:

| Subsystem | Teaching job | Reads | Writes | Witness | Handoff |
|---|---|---|---|---|---|

Narrative Beats:
Agency Beats:
Held state before commitment:
Representation bridges:
Transfer and Resolution:
Responsive recomposition:
Alternative trace and reduced motion:
Rejected mega-widget and disconnected-widget designs:
```

Typical distinct jobs are commitment, pacing, hidden-state witness, direct
operation, code translation/repair, changed-policy transfer, and resolution.
Merge duplicate jobs. Remove subsystems that neither inherit nor contribute
state.

## Narrative/agency braid

Use this sequence as a grammar, not a rigid template:

**Encounter → Commit → Unfold → Contradiction → Name → Repair → Rerun → Transfer → Resolve**

- Encounter a quiet failure worth explaining.
- Commit a constructed expectation before decisive evidence.
- Unfold the same world through Semantic Cursor beats.
- Stop with expected and observed state both visible.
- Name only the mechanism the learner now has evidence for.
- Repair a real artifact or domain rule.
- Rerun through the same lenses.
- Reuse the repaired artifact under a changed policy or boundary.
- Resolve the opening failure with the transferable principle.

Scrollytelling supplies pacing and apprehension, not agency. Include prediction,
probe, construction, repair, or transfer moves that operate the domain model.

## Causal commitment

Before commitment:

- show a neutral held witness;
- lock decisive trace, repair, and transfer;
- avoid prose that reveals the mechanism;
- keep semantic progress incomplete.

Carry the committed expectation beside the observed evidence after reveal. Test
that the learner cannot bypass the gate. Also verify the requested commitment is
causally necessary under the shown initial condition—not conventional ritual.

## R3F lens

Use R3F when depth, topology, occlusion, or spatial transformation teaches the
kernel better than 2D.

- Keep the Operational Model outside the scene.
- Give Semantic Objects stable IDs and persistent Object3D identity.
- Derive meshes, transforms, materials, labels, and camera focus from selectors.
- Dispatch domain events from interaction; pointer events are adapters.
- Define semantic shots such as `establishWorld`, `followPayload`,
  `isolateLayer`, or `comparePaths`; avoid scattered camera coordinates.
- Preserve orientation and object identity between shots.
- Allow step, scrub, replay, and manual inspection after guided motion.
- Share selection and cursor state with DOM, SVG, code, and trace lenses.
- Provide a keyboard path, reduced-motion cuts, and an ordered textual trace.

Orbit, zoom, hover, and click-to-focus are inspection utilities. They are not
deep interaction. A pretty scene with labels, camera movement, particles, and no
operable mechanism is an R3F diorama.

## Responsive recomposition

Desktop may place narrative beside a sticky stage. Narrow layouts must preserve
active prose and active witness together:

- give wide stages an explicit internal viewport;
- contain horizontal pan and auto-center the active event;
- never let canvas/SVG `min-width` widen the document;
- move dense labels into readable DOM annotation lanes;
- simplify secondary geometry before shrinking text;
- use orthographic/2D fallback when mobile 3D loses the relationship;
- ensure sticky content does not occlude focus or narration.

Measure page width against viewport width and stage scroll independently. Test
the final event and longest dynamic copy, not only the first frame.

## Failures that led to this pattern

1. Input/output cards changed prose but exposed no mechanism.
2. A compact widget was forced to carry prediction, narration, code, and transfer.
3. Multiple polished widgets restarted state and became a collection.
4. Scrollytelling improved pacing but allowed prediction bypass.
5. A conventional operation was misrepresented as causally required.
6. A desktop-width stage escaped its mobile container.
7. Completion tracked interaction noise rather than semantic mastery.

The breakthrough was not “add scroll.” It was one falsifiable transformation,
one learner-owned trace, distinct subsystem jobs, causal gating, real execution
when runtime was the claim, repaired-state reuse in transfer, earned resolution,
and complete narrow/live verification.

## Proof

Require:

- one spine and agreement across all lenses;
- persistent artifact through every handoff;
- Agency Beats beyond scroll/camera inspection;
- held decisive evidence before commitment;
- semantic repair and changed-case transfer;
- document containment and active-stage visibility at narrow width;
- progress matching domain mastery;
- keyboard, reduced motion, and textual trace equivalents.

No spine, no agency, or lens disagreement is a structural rethink. Responsive
escape and completion mismatch are release blockers.
