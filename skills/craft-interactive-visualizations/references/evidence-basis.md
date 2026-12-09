# Evidence Basis

Read this when defending, changing, or extending the skill's principles. The
grammar is a synthesis; no source supplies the entire workflow.

## Visualization problem decomposition

Tamara Munzner separates domain characterization, abstraction, visual
encoding/interaction, and algorithm implementation, and warns that upstream
errors cascade downstream. This supports delaying visual polish until the
learning target and Operational Model are sound.

- [A Nested Model for Visualization Design and Validation](https://www.cs.ubc.ca/labs/imager/tr/2009/NestedModel/)

## Direct manipulation and meaningful play

Ben Shneiderman describes continuous representation of objects of interest and
rapid, incremental, reversible operations with immediately visible impact.
Salen and Zimmerman's meaningful-play formulation adds that action/outcome links
must be discernible immediately and integrated into the larger game.

- [Ben Shneiderman publication record and direct-manipulation summary](https://www.cs.umd.edu/~ben/publications.html)
- [Direct Manipulation: A Step Beyond Programming Languages](https://doi.org/10.1109/MC.1983.1654471)
- [Direct Manipulation Interfaces](https://worrydream.com/refs/Hutchins_1985_-_Direct_Manipulation_Interfaces.pdf)
- [Rules of Play](https://mitpress.mit.edu/9780262240451/rules-of-play/)

## Intrinsic integration and curiosity

Habgood and Ainsworth distinguish intrinsically integrated educational games
from “sugar coating”: the learning content is embodied in the core game
mechanic. Malone's work frames challenge, curiosity, and intrinsic fantasy as
sources of motivating instruction. This supports Concept Verbs, Constraints,
and rejection of bolted-on rewards.

- [Motivating Children to Learn Effectively: Exploring the Value of Intrinsic Integration in Educational Games](https://doi.org/10.1080/10508406.2010.508029)
- [Toward a Theory of Intrinsically Motivating Instruction](https://doi.org/10.1207/s15516709cog0504_2)
- [Digital Games, Design, and Learning: systematic review and meta-analysis](https://doi.org/10.3102/0034654315582065)

## Explorable explanation

Bret Victor frames interactive media as an environment for active reading:
readers test assumptions, explore alternatives, and see consequences. He also
distinguishes a bare model from an authored explanation. This supports balancing
player control with narrative interpretation.

- [Explorable Explanations](https://worrydream.com/ExplorableExplanations/)

## Productive exploration

PhET's interview research and implicit-scaffolding work show that intuitive
controls, relevant affordances, constraints, cueing, and feedback can guide
sense-making without procedural recipes. Irrelevant elements and hidden
important parameters interfere, while over-directive instructions suppress
exploration. This grounds the Exploration Envelope.

- [A Study of Interface Design for Engagement and Learning with Educational Simulations](https://phet.colorado.edu/publications/PhET_Interviews_I.pdf)
- [Implicit Scaffolding in Interactive Simulations](https://arxiv.org/abs/1306.6544)
- [PhET activity design guidance](https://phet.colorado.edu/files/guides/TeacherGuide_ActivityDesign_en.pdf)

## Constructive engagement

Chi and Wylie's ICAP framework distinguishes passive, active, constructive, and
interactive cognitive engagement. Merely moving a control is not necessarily
constructive; generating an arrangement, explanation, or inference is stronger.

- [The ICAP Framework](https://doi.org/10.1080/00461520.2014.965823)
- [Active learning meta-analysis in STEM](https://doi.org/10.1073/pnas.1319030111)

## Multiple representations

Shaaron Ainsworth's DeFT framework treats representation design, intended
functions, and the cognitive tasks of relating representations as separate
concerns. Multiple views can complement, constrain interpretation, or support
construction, but they also create translation work.

- [DeFT framework](https://doi.org/10.1016/j.learninstruc.2006.03.001)

## Motion, congruence, and apprehension

Tversky, Morrison, and Bétrancourt argue that graphics should correspond to the
content they convey and remain accurately perceivable and understandable.
Animation alone is not reliably superior; learner control can help with complex
temporal information.

- [Animation: can it facilitate?](https://doi.org/10.1006/ijhc.2002.1017)

## Cognitive load and contiguity

Richard Mayer's multimedia-learning work supports removing extraneous words and
graphics, signaling organization, and placing corresponding words and pictures
near one another. These findings ground quiet chrome and local annotation.

- [Research-based principles for instructional messages](https://doi.org/10.1075/dd.1.1.02may)

## Interactive narrative

Segel and Heer frame narrative visualization as a balance between author-led
flow and reader-led discovery. Distill identifies system play, reflection,
personalization, and cognitive-load reduction while noting accessibility risks.

- [Narrative Visualization](https://doi.org/10.1109/TVCG.2010.179)
- [Communicating with Interactive Articles](https://distill.pub/2020/communicating-with-interactive-articles/)

## Visual hierarchy and accessible interaction

Apple's chart guidance emphasizes data-first hierarchy, progressive detail,
generous interaction areas, keyboard navigation, and alternate cues for animated
changes. WCAG 2.2 supplies the normative baseline for alternatives, focus,
targets, non-drag input, reflow, color independence, and motion.

- [Apple Human Interface Guidelines: Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/)

## Important limits

- Interaction is not automatically better. Match depth to intended knowledge.
- Games are not automatically better. Learning must be intrinsic to play.
- Animation is not automatically better. Use it only when change is content.
- Active behavior does not prove cognitive construction.
- Multiple views can increase split attention when mapping is implicit.
- Visual realism, rewards, polish, and delight do not prove learning.

## Rendered exemplars

The skill also uses two first-party examples as structural calibration:

- [ngrok: How Kubernetes probes work](https://ngrok.com/blog/probes) for
  failure-first progression, persistent system models, guided challenges, and a
  late playground;
- [Nan: SVG Foundations](https://courses.nan.fyi/svg/00-svg-foundations) for
  repair-before-exposition and synchronized code/geometry manipulation.

These are examples, not authorities. Their patterns remain subject to the
learning, accessibility, and validation evidence above.
