---
name: art-direct-web-heroes
description: "Art-direct and implement distinctive web hero sections from a product's visual system, subject matter, and reference images. Use for hero, banner, section-art, or key-visual work that feels generic, mismatched, decorative, or AI-generated; especially when image generation and code-rendered typography must work together. Do not use for routine component layout polish."
metadata:
  short-description: Create concept-led web heroes without AI slop
compatibility: Written for Claude Code and Codex (agents/openai.yaml). Raster artwork needs an image-generation tool; verification needs a browser that can render the page.
---

# Art-Direct Web Heroes

Create a hero that could only belong to this product and this subject.

The hero is not a decoration slot. It is a compressed statement of the product's visual language and the subject's core idea.

## The Standard

A strong hero has three load-bearing layers:

1. **Thesis** — one short editorial statement that gives the image a point of view.
2. **Concept** — one visual gesture that is structurally true to the subject.
3. **Evidence** — a few precise labels, formulas, measurements, or metadata marks that prove specificity.

If an element does not strengthen one of these layers, remove it.

## Start With Diagnosis, Not Generation

Before designing:

- Inspect the actual page, its surrounding surfaces, typography, spacing, radii, borders, and current palette.
- Read the code that renders the hero and identify its real aspect ratio and responsive behavior.
- Inspect reference images at useful detail.
- Separate what is wrong with the current result: concept, palette, typography, composition, craft, crop, or integration.
- Identify the one thing the subject does that the visual can make tangible.

Do not open an image generator until the visual thesis and composition are clear.

## Assign Each Reference a Role

Never blend references indiscriminately. Name what each one controls:

- **Product reference:** palette, surface, border weight, font family, density, restraint.
- **Art-direction reference:** hierarchy, asymmetry, scale, negative space, texture, pacing.
- **Concept reference:** subject structure, diagram accuracy, physical metaphor.
- **Composition reference:** placement, crop behavior, focal balance.

Copy relationships, not objects. A reference's mountain may mean “continuous field,” its grid may mean “disciplined modularity,” and its poster type may mean “one dominant thesis.” Do not import the mountain, grid, or typography literally unless the subject calls for it.

## Define the Visual Language

Write a compact visual-language contract before implementation:

```text
Thesis: [3-6 words]
Conceptual gesture: [one subject-specific transformation]
Base: [background/surface colors]
Primary ink: [text/line color]
Signal accent: [main semantic color]
Exception accent: [one sparse contrast color and its meaning]
Typography: [display voice + annotation voice]
Geometry: [cell, contour, line, plane, bracket, etc.]
Texture: [none or one controlled texture]
Density: [where detail concentrates and where space stays calm]
Forbidden: [specific motifs/colors/effects that would cause drift]
```

Use the product's existing tokens whenever possible. Add raw colors only for the generated artwork contract or when the token system cannot express the intended accent.

## Find the Subject's Visual Truth

Choose one gesture that is unique enough to survive the swap test:

> If the subject name changed, could the same visual still work?

If yes, the concept is generic.

Good gestures expose a real operation or relationship:

- an axis pulling a slice from an array;
- a gradient following a contour into a minimum;
- attention weights concentrating between tokens;
- a queue changing order under backpressure;
- a compiler lowering one representation into another.

Avoid generic “data” symbols: random dots, circuit traces, dashboards, node webs, bar charts, glowing rectangles, and arbitrary matrices.

## Compose Like an Editorial Cover

Prefer one dominant composition over a collection of mini-diagrams.

- Use asymmetry. Give either typography or artwork the dominant mass.
- Reserve intentional negative space for text before generating artwork.
- Use one strong scale contrast: large thesis, medium concept, tiny evidence.
- Make the primary gesture readable in a five-second glance.
- Keep annotations sparse and aligned to real features.
- Let the outer product surface provide most framing. Do not bake unnecessary cards or rounded frames into the artwork.
- Plan around the real viewport crop. Put critical content inside the crop-safe region, not merely inside the source image.

A useful default for wide heroes is roughly 35-40% calm type field and 60-65% concept artwork. This is a starting point, not a rule.

## Separate Artwork From Typography

Generated text is usually the weakest part of generated hero art.

When text must be accurate:

1. Generate the artwork without text, numbers, symbols, logos, or labels.
2. Reserve negative space in the image prompt.
3. Render the thesis, formula, labels, and live values in HTML or SVG using the product's fonts.
4. Use code for dynamic data such as progress.

Only generate typography into the bitmap when imperfect lettering is an intentional material property and exact wording is not required.

## Image-Generation Workflow

When the concept needs raster artwork, read [references/image-generation-brief.md](references/image-generation-brief.md).

Use image generation for the field, texture, atmosphere, or complex conceptual form. Use code-native SVG/HTML for deterministic labels, rules, brackets, live values, and interaction.

Generate one coherent direction first. If it fails, diagnose the failure and change one variable at a time. Do not spray variants before knowing what is wrong.

## Integration Rules

- Preserve the surrounding page unless the hero exposes a concrete integration problem.
- Reuse existing font, color, spacing, and motion systems.
- Keep text legible independently of the image.
- Add a subtle pure-white outline on dark images when the product needs edge definition; avoid tinted “dirty” outlines.
- Use motion only when it explains hierarchy or the concept. A small thesis reveal or line trace can help; continuous ambient motion usually dilutes the art direction.
- Honor reduced-motion behavior.
- Keep generated assets in the project, version filenames non-destructively, and update the consuming code.

## Do / Do Not

| Do | Do not |
| --- | --- |
| Begin with one thesis | Begin with a moodboard collage |
| Make one subject-specific gesture dominant | Fill the banner with unrelated motifs |
| Match the product palette exactly | Introduce fashionable colors from references |
| Use reference images for relationships | Copy reference objects literally |
| Reserve negative space intentionally | Hope text fits after generation |
| Render exact text in code | Trust generated microcopy or formulas |
| Use one sparse exception accent semantically | Scatter accent colors for decoration |
| Concentrate detail and protect calm areas | Make every square inch equally busy |
| Test the live crop | Approve the raw generated image alone |
| Revise the named failure | Add more effects to hide uncertainty |

## Anti-Slop Gate

Reject the hero if any answer is “no”:

1. **Belonging:** Does it inherit the product's actual visual system?
2. **Specificity:** Could it only represent this subject or operation?
3. **Thesis:** Is there a clear editorial point of view?
4. **Hierarchy:** Is the first, second, and third read obvious?
5. **Meaning:** Can every prominent shape be explained?
6. **Restraint:** Is there real negative space and one dominant accent?
7. **Typography:** Is all required text crisp, accurate, and intentional?
8. **Crop:** Does the composition survive the rendered aspect ratio?
9. **Integration:** Does it look native beside the surrounding UI?
10. **Craft:** Would removing an element make the concept less clear?

If the result is attractive but fails specificity or meaning, it is still slop.

## Visual Verification

Do not stop at source inspection.

- Run the page in the browser at the user's target route.
- Capture the full page, not only the source artwork.
- Check hierarchy, contrast, text legibility, crop, edge treatment, and surrounding spacing.
- Check at least one narrow viewport when the hero is responsive.
- Confirm the image loads successfully and inspect runtime or console errors.
- Compare the render against the visual-language contract, not against the prompt.

When reporting completion, state what changed, show or link the rendered result, name the generated asset and implementation file, and disclose anything not verified.
