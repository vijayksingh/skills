# Image-Generation Brief

Read this reference only when a hero needs generated raster artwork.

## Build the Prompt From Decisions

Do not use image generation to discover the concept and the style simultaneously. Decide these first:

- the thesis;
- the subject-specific gesture;
- the role of every reference;
- the product palette;
- the negative-space allocation;
- the real rendered aspect ratio;
- which text will be code-rendered.

## Prompt Template

```text
Use case: [scientific-educational / stylized-concept / appropriate class]
Asset type: artwork layer for a [exact aspect and UI location] hero

Input images:
- Image 1: product reference for [palette, surface, border, restraint]
- Image 2: art-direction reference for [hierarchy, asymmetry, texture]
- Image 3: concept reference for [accurate subject structure]
Do not copy any reference literally.

Primary request:
Create one coherent visual of [subject-specific gesture].
[Explain what each prominent form means.]

Composition/framing:
[Exact wide/shallow framing]. Reserve [percentage/side] as calm negative space
for code-rendered typography. Keep [critical gesture] inside the crop-safe region.
[Describe mass, direction, and focal point.]

Style/medium:
[Editorial/technical/material description].
[State what makes it native to the product rather than generic art.]

Color palette:
[Exact product colors and semantic roles].
[Explicitly prohibit drift colors from references.]

Text:
No generated text, numbers, symbols, formulas, labels, logos, or watermarks.
Typography will be rendered in code.

Constraints:
[Subject accuracy, geometry, surface, edge, and crop constraints.]

Avoid:
[Concrete failure modes: arbitrary grids, dots, glow, panels, charts, motifs,
fake text, generic SaaS vectors, cyberpunk, stock art, watermarks].
```

## Reference Discipline

Give every reference one job. If two references disagree, the product reference wins for palette and UI integration. The art-direction reference may influence hierarchy, density, or material, but it must not smuggle in unrelated colors or motifs.

Useful translations:

| Reference feature | Extracted principle | Do not copy |
| --- | --- | --- |
| Large poster headline | Dominant editorial thesis | The exact font or title |
| Contour landscape | Continuous mathematical field | Mountains or scenery |
| Numbered panel grid | Disciplined modular rhythm | A dashboard of mini-panels |
| Print grain | Controlled material contrast | Beige paper or distressed UI |
| One colored path | Sparse semantic exception | Random accent streaks |

## Crop-Safe Composition

Image generators often return a less extreme aspect ratio than a production hero.

- State the final rendered aspect ratio in the prompt.
- Ask for critical artwork to remain inside the central vertical crop band.
- Reserve negative space horizontally in the source, not after generation.
- Prefer vertical cropping of quiet background over horizontal cropping of meaning.
- Inspect the generated asset inside the actual component before judging it.

## Text Layer Pattern

A reliable wide hero often uses:

- top micro-label: system or field-note identity;
- large two-line thesis: product sans/display type;
- one formula or operational sentence: product mono type;
- one annotation tied to the visual gesture;
- optional live metadata: progress, count, version, or status.

Use exact, subject-correct text. Small labels should behave as evidence, not atmosphere.

## Iteration Language

Diagnose before regenerating. Useful diagnoses:

- “The palette drifts cobalt; lock cyan and amber roles.”
- “The hero reads as four dashboard panels; collapse it into one field.”
- “The selected slice is decorative; connect it to a real axis operation.”
- “The left side is not quiet enough for the thesis.”
- “The texture makes it feel like a poster pasted onto the product.”
- “The crop removes the focal gesture.”

Change only the named failure in the next generation when possible.

## Example: Technical Learning Hero

```text
Thesis: THINK IN AXES
Conceptual gesture: a rectangular numerical field bends continuously while one
column slice is pulled forward
Product palette: near-black navy, cool off-white, cyan structure, one amber slice
Typography: code-rendered display sans plus mono evidence
Composition: calm left 38%, concept artwork right 62%, critical slice crop-safe
Forbidden: dots-as-data, flowchart boxes, dashboards, cobalt, lime, generated text
```

The example is a pattern, not a default aesthetic. Derive a new thesis and gesture for every subject.
