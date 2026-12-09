# System Scrollytelling for Complex Concepts

Use this reference when one concept needs several representations or modes of
agency: a spatial world, temporal trace, prose narration, code, direct
manipulation, repair, and transfer. This is especially relevant to React Three
Fiber (R3F) scenes, execution systems, model internals, distributed systems, and
other topics that become unreadable when forced into one widget.

The governing principle is:

> One causal world, several focused instruments. Scroll chooses the lens;
> learner actions change the world.

This is neither a single mega-widget nor a stack of unrelated interactives.

## Decision boundary: choose the smallest coherent composition

Do not force a binary choice between one widget and a scrolling production:

| Composition | Necessary condition | Appropriate structure |
|---|---|---|
| **Single Instrument** | one stable view, one Concept Verb, and one short loop expose the kernel | one manipulator, debugger, comparator, or simulator |
| **Coordinated Instrument Set** | several representations need shared state, but learner-chosen order remains useful | split view, tabs, or linked stage/code/trace tools |
| **Guided Sequence** | evidence must arrive in order, but neither a witness nor an artifact needs continuous staging | progressive article sections, stepped encounters, inline interactives |
| **Scrollytelling Learning System** | authored order, persistent causal continuity, and interleaved learner agency are all necessary | sticky witness, Semantic Cursor, Narrative Beats, and Agency Beats |

Scrollytelling requires all three gates:

1. **Order gate:** changing the sequence would reveal evidence too early,
   overload the learner, or break the causal argument.
2. **Continuity gate:** the same witness, trace, learner artifact, or spatial
   world must persist while narration changes focus.
3. **Agency gate:** prediction, probing, construction, repair, or transfer is
   interleaved with authored beats; scroll and camera movement do not count.

It also needs at least one representation pressure: intermediate temporal state
is the concept; irreducible spatial/trace/symbolic/code views have distinct
teaching jobs; or 3D uniquely clarifies topology or spatial transformation.

Lesson length, topic sophistication, component count, R3F availability, visual
ambition, or cinematic appeal do not earn scrollytelling. Remove the sticky
stage and Semantic Cursor in thought: if the causal relationship stays equally
understandable, the design is compositionally inflated. Choose a coordinated
set or guided sequence instead.

## How to exercise composition judgment

Do not reduce this decision to counting criteria. Compare plausible designs and
make the richer one prove its necessity:

1. Draft the smallest Single Instrument that could expose the kernel.
2. Add structure only to repair a named learner failure: lost comparison,
   broken causal order, forgotten state, illegible density, or detached transfer.
3. Walk the same Countermodel and Transfer Probe through the smaller and richer
   candidates.
4. Delete order, persistence, each lens, scroll, 3D, and learner agency in turn.
   If understanding survives a deletion, remove that structure.
5. Prototype the riskiest state handoff and narrow viewport. Reclassify from
   rendered evidence rather than defending the original diagram.

The richer composition must pay rent through a concrete pedagogical failure in
every simpler candidate. Require a **Composition Decision Record**:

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

Use contrastive calibration rather than topic labels:

- Immediate parameter-to-geometry causality usually fits one instrument.
- Synchronized stage, trace, and code with learner-chosen inspection order form
  a coordinated set.
- Ordered evidence with self-contained encounters forms a guided sequence.
- Prediction, persistent execution trace, code repair, rerun, and changed-case
  transfer in the same causal world can earn scrollytelling.

The same subject may require different compositions. An architecture inspector
may be a coordinated set; a causally staged journey with intervention and
artifact reuse may be scrollytelling. Audit the required inference, not the noun
in the lesson title.

## Domain grammar

**Causal Spine**
The canonical sequence of domain events and teaching-relevant state. Every lens
projects from it. It is not an animation timeline or scroll percentage.

**Shared Learning State**
The learner's hypothesis, runtime state, persistent trace, and mastery state.
It survives subsystem handoffs.

**Learning Lens**
A focused projection of Shared Learning State with one named teaching job:
predict, witness, inspect, repair, compare, translate, or transfer.

**Witness Stage**
The persistent visual surface—2D, SVG, canvas, R3F, or mixed—that keeps Semantic
Objects stable while narration changes the current focus.

**Narrative Beat**
One authored step that poses a question, selects a meaningful event or lens, and
interprets evidence already available from the Causal Spine.

**Agency Beat**
A learner move that changes hypothesis or domain state. Scrolling is normally a
Narrative Beat, not an Agency Beat.

**Semantic Cursor**
A domain address such as event 4 at transition 0.6, not raw `scrollY`. It lets
the same story be stepped, scrubbed, keyboard-operated, tested, and rendered by
different adapters.

**Handoff Contract**
For each subsystem: state it reads, state it may write, evidence it produces,
and what the next subsystem inherits.

**Resolution Beat**
The earned return to the opening failure after transfer succeeds. It proves the
learner now controls the mechanism; it is not a generic success card.

## System topology

Use one functional domain core and several adapters:

```text
Operational Model + Causal Trace
          |
    Shared Learning State
          |
  +-------+---------+------------+-------------+
  |                 |            |             |
Prediction       Story       Witness        Code / math
instrument       director     stage          bridge
  |                 |            |             |
  +---------- domain events and semantic cursor --------+
                            |
                     Transfer instrument
                            |
                       Resolution beat
```

Keep four kinds of state distinct:

1. **Hypothesis state:** what the learner committed before evidence.
2. **Runtime state:** what the Operational Model actually produced.
3. **Narrative state:** current beat, lens, focus, or camera target.
4. **Mastery state:** semantic success for repair and transfer.

Scroll may update narrative state. It must not silently fabricate hypothesis,
runtime, or mastery state. Direct learner actions dispatch domain events.

## Subsystem responsibility matrix

Design this table before component boundaries:

| Subsystem | Teaching job | Reads | Writes | Causal witness | Handoff |
|---|---|---|---|---|---|
| Commitment | Externalize countermodel | fixture | hypothesis | drawn/placed expectation | frozen prediction |
| Story director | Pace evidence | trace, cursor | narrative focus | selected event | shared cursor |
| Witness stage | Make hidden state visible | runtime, cursor | none | spatial/temporal change | inspectable trace |
| Direct instrument | Let learner operate rule | runtime | domain events | immediate model delta | changed world |
| Code bridge | Map behavior to mechanism | trace, source | source or execution | synchronized line/read | repaired artifact |
| Transfer | Change policy or boundary | repaired state | domain events | new valid trace | mastery proof |
| Resolution | Close opening tension | hypothesis, mastery | none | before/after principle | completion |

Every subsystem needs one primary job. If two subsystems produce the same
evidence, remove or merge one. If a subsystem neither consumes prior state nor
creates state used later, it is probably a detachable activity.

## Narrative and agency braid

Use a braid rather than a long demo or a wall of widgets:

1. **Encounter:** show a quiet failure or unresolved outcome.
2. **Commit:** learner constructs an expectation before decisive evidence.
3. **Unfold:** prose scrolls a persistent Witness Stage through the Causal Spine.
4. **Stop at the contradiction:** preserve both expected and observed states.
5. **Name the mechanism:** concise prose follows the witness.
6. **Repair:** learner changes the real artifact or Operational Model.
7. **Rerun:** the same lenses show why the repair works.
8. **Transfer:** change the policy, boundary, or representation; reuse prior
   state rather than opening a fresh exercise.
9. **Resolve:** revisit the opening failure and state the transferable principle.

Scrollytelling provides pacing and apprehension. It does not replace agency.
Include Agency Beats where the learner predicts, probes, constructs, repairs, or
transfers. A scroll-only camera tour remains passive observation.

## Prediction must be causal

A Prediction Gate is not a warning above an otherwise usable lesson. Before
commitment:

- hold the decisive trace in a neutral state;
- disable downstream repair and transfer instruments;
- avoid prose that states the revealed mechanism;
- keep progress semantically incomplete.

After commitment, reveal the witness and carry the committed expectation beside
the observed state. If the learner can bypass the commitment and still reach
completion, PP3 fails even when the prediction component exists.

Predictions must also be causally truthful. Do not ask learners to place a
boundary, operation, or reset that is merely conventional. Distinguish:

- given initial conditions;
- optional hygiene;
- causally necessary boundaries;
- semantically equivalent solutions.

Teaching ritual placement instead of causal necessity creates a new
misconception.

## R3F as a Learning Lens

R3F is justified when depth, topology, occlusion, perspective, spatial flow, or
object transformation materially clarifies the Concept Kernel. It is not a
quality multiplier by itself.

### Architecture

- Keep the Operational Model outside the R3F scene.
- Give every Semantic Object a stable domain ID and persistent scene object.
- Derive meshes, positions, materials, annotations, and camera focus from shared
  selectors.
- Dispatch domain events from scene interactions; do not make pointer events the
  source of truth.
- Express story focus as semantic shots (`focusBuffer`, `followPayload`,
  `compareLayers`), not ad hoc camera coordinates scattered through components.
- Let SVG, DOM, code, and R3F lenses share selection and cursor state.

### Camera grammar

The camera directs attention; it must not become the lesson's primary verb.

- establish the whole world once;
- move only when a new relationship becomes visible;
- preserve orientation and object identity across shots;
- prefer dolly, orbit, section, isolate, and compare shots with named teaching
  purposes;
- allow pause, step, replay, and manual inspection after guided motion;
- use restrained transitions and reduced-motion cuts;
- never spin, fly through, or explode the scene merely to signal production
  value.

### 3D agency

Prefer concept-shaped actions: place a boundary, route a payload, isolate a
layer, probe a node, connect a dependency, scrub an execution, or alter a real
parameter. Orbit, zoom, hover, and click-to-focus are inspection utilities, not
deep interaction.

### R3F anti-patterns

- **Diorama:** a beautiful scene the learner can only orbit.
- **Camera tour:** scroll changes camera and captions while domain state stays
  fixed.
- **Box theatre:** abstract components become labeled cuboids with no operable
  mechanism.
- **Shader substitution:** glow and particles stand in for missing evidence.
- **Scene-local truth:** 3D state disagrees with code, trace, or narration.
- **Micro-label cloud:** labels shrink inside the canvas instead of moving to a
  readable annotation lane.
- **Reset-on-lens-change:** switching view reconstructs the world and erases the
  learner's artifact.

## Responsive composition

Desktop commonly uses narrative steps beside a sticky Witness Stage. Narrow
screens require recomposition, not scale-down:

- keep active prose and active witness simultaneously visible;
- use an explicit viewport for wide timelines or scenes;
- keep the wide canvas inside that viewport with contained horizontal pan;
- auto-center the active event while preserving manual scroll;
- never let a canvas `min-width` size the lesson document;
- shorten or simplify secondary geometry before shrinking text;
- move dense annotations to DOM lanes;
- provide a non-3D or orthographic fallback when mobile 3D cannot preserve the
  relationship;
- test real narrow widths, dynamic copy, final events, and sticky behavior.

Measure `document.scrollWidth === viewport width`. Also measure the internal
stage viewport and verify its active target enters view. A screenshot of the
first beat is insufficient.

## Accessibility and alternatives

- Provide a keyboard path for every domain action.
- Provide an ordered textual trace or state table for spatial/temporal evidence.
- Preserve evidence under reduced motion; replace travel with cuts, opacity, and
  explicit state.
- Announce event and semantic outcome, not camera movement.
- Keep focus visible inside SVG/canvas overlays and DOM controls.
- Do not make hover, orbit, or drag necessary for comprehension.
- Ensure sticky stages do not occlude focused controls or active narration.

## Route-back history: what repeatedly failed

These failures are generalizable, not tied to one visual style:

1. **Input/output card with changing prose.** It looked polished but never made
   hidden state operable. Rejected as interaction theatre.
2. **One compact widget forced to carry everything.** Prediction, explanation,
   code, state, and transfer competed for one viewport. The concept became a
   control panel instead of an experience.
3. **Several polished widgets with no shared state.** Each restarted the concept;
   the learner could not compare or build on prior evidence.
4. **Scrollytelling without causal gates.** The stage improved narration, but the
   decisive witness and later challenges remained bypassable.
5. **A conventional action presented as necessary.** The interaction taught a
   memorized ritual instead of the true boundary condition.
6. **Desktop canvas escaping on mobile.** The wide stage sized the document;
   active events and prose could not remain visible together.
7. **Completion disconnected from mastery.** Successful transfer and lesson
   progress disagreed because gates tracked clicks rather than semantic effects.

The successful pivot was not “add scroll.” It was:

- reduce to one falsifiable causal transformation;
- preserve one learner-owned trace;
- assign each subsystem one teaching job;
- make prediction gate evidence and downstream agency;
- use real execution where runtime behavior is the claim;
- reuse repaired state in transfer;
- end by resolving the opening failure;
- verify the complete system at narrow width and through semantic completion.

## Audit gates

For complex or R3F lessons, require all of these:

1. **Spine:** one canonical Causal Spine drives every lens.
2. **Continuity:** Semantic Objects and learner artifacts persist across beats.
3. **Responsibility:** every subsystem has one distinct teaching job.
4. **Causal gate:** decisive evidence and downstream work require commitment.
5. **Agency:** at least one domain action changes the model; scroll alone does
   not count.
6. **Lens agreement:** narration, stage, trace, code, and result never disagree.
7. **Repair:** learner changes a real artifact or domain rule.
8. **Transfer:** later work reuses prior state under a changed condition.
9. **Responsive containment:** document never widens; active prose and witness
   stay apprehensible.
10. **Semantic completion:** progress follows domain success, not generic clicks.

Any failure in Spine, Causal gate, Agency, or Lens agreement is a structural
RETHINK. Responsive containment and semantic completion are SHIP blockers.

## Required design artifact

Before implementation, produce the **Composition Decision Record** above and a
**Learning System Map** for any multi-instrument composition:

```md
Concept Kernel:
Countermodel:
Causal Spine:
Shared Learning State:

| Subsystem | Teaching job | Reads | Writes | Witness | Handoff |
|---|---|---|---|---|---|

Narrative beats:
Agency beats:
Prediction gate and held state:
Representation bridges:
R3F scene and semantic camera shots, if used:
Responsive recomposition:
Alternative trace / reduced motion:
Semantic success and completion:
Transfer and resolution:
Rejected monolith and disconnected-widget designs:
```

This map is architectural, pedagogical, and perceptual. A component tree alone
does not replace it.
