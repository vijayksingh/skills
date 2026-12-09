---
name: halftone-prints
description: "Turn a photo into a printed-looking halftone that keeps its detail: one ink on cream paper (Greek-statue style), cream ink on a strong ground, block-printed cloth with a motif field (Indian style), or a four-colour CMYK retro print. Use it for covers, posters, hero images, cards or backgrounds when someone says halftone, risograph, retro print, CMYK dots, newspaper photo, screen print, duotone, or shares a halftone reference and asks for 'this style', even if they never name a technique. It covers choosing a subject that will survive the screen, choosing the ink pairing from the photo's own colours, keying the background, composing for a title, screening at the pixel so ornament stays sharp, and judging every print at real size."
compatibility: "Written for Claude Code; works with any agent that reads SKILL.md. The kit is plain browser JavaScript on a 2D canvas (no dependencies). Checking needs a browser that can screenshot at device scale (Playwright or similar)."
metadata:
  short-description: Photos printed as halftones that keep their detail, with inks chosen from the photo
---

# Halftone prints

![One ink, Greek](assets/greek.webp)

A photo printed in dots looks beautiful when three things line up: the subject survives the screen, the ink suits
the subject, and the fine detail (a meander, an eyelid, a carved figure) cuts through the dots instead of
melting into them. This skill is how to get all three, learned over many rounds of judging covers at real size
with an owner who could tell instantly when one was wrong.

The kit is `kit/halftone.js`. The approved prints and their exact settings are in `examples/recipes.json`.
Open `kit/demo.html` from a local server to see every one printed live.

## 1. Screening at the pixel

![Per-cell circles (left) vs screening at the pixel (right)](assets/before-after.webp)

The common way to fake a halftone places one circle per grid cell, sized by the photo's tone there. It can
never show anything finer than a cell, so detail blurs and neighbouring dots jump in size at random. That
reads as noise. A real printing screen works per pixel: each pixel's tone is compared with a dot-shaped
threshold, `s = 0.5 − 0.25·(cos 2πu + cos 2πv)`, where (u, v) are the pixel coordinates rotated to the screen
angle and divided by the cell size. Where the tone is above `s`, the pixel inks. Flat tones still make round
dots that grow with the tone, but a thin line in the photo cuts straight through them at full resolution.
Use a narrow soft edge (`(tone − s)/0.1 + 0.5`, clamped) so dots don't alias.

Don't soften the photo, wobble the grid, merge the dots or enlarge them to make it look "more printed". Every
one of those was tried and every one stripped the subject of what made it itself.

## 2. The shrink test for a subject

Shrink the photo to about 40 cells across and posterise it to three greys. Look at it.

- **Two to four clear masses** (a camel against a sunset, a dancer on black, a bust on a plain ground): it
  will survive any screen, even one ink.
- **Texture with colour** (a painted temple tower, a Kathakali face, a peacock feather): one ink loses it, but
  four inks at a fine pixel screen keep it. Colour carries the form.
- **Formless, or texture with no colour** (powder clouds, a soft-focus bloom, a busy wall behind a small
  subject, a field of identical flowers): reject it, or recompose until the subject is large and has edges.

## 3. Choose the print from the photo's colour

| The photo | The print | Settings that worked |
|---|---|---|
| Mostly one hue, marble, stone, plaster | **One ink on cream**: cobalt `#2449b8`, terracotta `#c4582f`, olive `#68772f`, black `#1c1a17` or violet `#6b44a8` | cell 5, angle 45°, gamma 1 |
| A light subject on a dark ground | **Inverted**: cream ink on cobalt `#1f45d6`, terracotta `#c4582f` or yellow `#f2c53a` | `inverse: true` |
| Rich, many-hued, detailed | **Four inks, retro**: C 15°, M 75°, Y 0°, K 45° | cell 3.2, `kFrom` 0.45 (black only in shadows), contrast 1.1 |
| A white subject on a pale ground | It barely takes ink. Raise contrast (about 1.6), or print the ground and leave the subject as paper | |
| A culture's own craft (here, Indian block printing) | One ink in the craft's dyes (indigo, madder red, turmeric, Bagru black) on unbleached cotton with a faint weave. The **motifs go in the ground**, never in the dots (see 5) | `field: true`, `weave: true` |

Across a set, rotate the inks so each cover differs while the set reads as one. Two colours per print (ink
and paper) keep a set calm. Four inks only where the subject's colour is the point.

## 4. Keying the background

Find the background as the photo's largest even area of colour: the biggest bin when colours are cut to 16
levels a channel, averaged. Don't use the photo's border colour, which fails whenever the subject fills an
edge. Fade the ink to nothing near that colour, softly (`(distance − tol)/tol`, tol about 0.12–0.26), so
there's never a hard line where the subject meets the paper. Stretch the subject's tones between its 4th and
96th percentile, and add a little local contrast (`l + 1.2·(l − blur)`) so form shows even in a back-lit
photo.

Keep the background when it says what the subject is: the blue sky behind a tower, the sunset behind a camel.

## 5. Compose for a title

- The subject sits to one side or in the bottom two-thirds, often bleeding off an edge. The top-left stays calm
  for the title.
- Where the photo's own edge falls inside the cover, fade it into the background colour. Never leave a hard
  rectangle.
- In four-ink prints, fade the print into bare paper over the top third. The dots thin out like the edge of a
  printed picture.
- For a block-print look, the motifs (a buta paisley and a buti flower, half-drop repeat) form a light field
  in the empty ground, clear of the subject and the title's corner, with a printed border along the bottom.
  Making each dot a motif destroys the picture: a stamp that small can't carry tone.
- A large dark flat area prints as a dull grey field. Key it out, or recompose.

## 6. Judge every print at real size

Thumbnails lie. Photograph each print on its own at its real size and device scale, and judge it there:

1. Does the subject read at a glance, without anyone explaining it?
2. Is its identity there: the ornament, the eyes, the carving?
3. Is there a hard edge, a stripe, a blotch or a grey field?
4. Is the title on calm ground?
5. Beside the set, does it belong?

To fix one, recompose it (zoom, ax, ay), or change the key, the ink or the photo. Drop a subject
that fails twice. Six that are beautiful beat ten where four are noise.

## Corrections on record

- "It feels noisy" was read as "too much detail", and big wobbly bleeding dots were forced on. The noise was
  really per-cell sampling and black ink in every colour. The fix kept the detail.
- Levels set by hand for each photo worked for some and failed for others, and could never work on a photo
  someone uploads. Read every photo's own background and tone range instead.
- Making every dot a cultural motif turned subjects into fields of stamps. The culture belongs in the cloth: the
  field, the border, the dyes, the weave.
- Judging from a grid of thumbnails passed covers that were broken at real size.

## Kit

```js
import { printOneInk, printRetro, printRecipe, analysePhoto, unsplash } from './kit/halftone.js';
const recipes = await (await fetch('examples/recipes.json')).json();
const im = new Image(); im.crossOrigin = 'anonymous'; im.src = unsplash(recipes[0].photo);
im.onload = () => printRecipe(canvas.getContext('2d'), canvas.width, canvas.height, im, recipes[0], { scale: 2 });
```

`printOneInk` config: `ground, ink, inverse, zoom, ax, ay, gamma, cell, angle, mis, misStrength, keyTol, detail, depth, weave,
field`. `printRetro` config: `zoom, ax, ay, cell, kFrom, contrast, key, clearTop, gain, inks, channels`. Sizes
are in CSS pixels; pass the device `scale`.

## Tool and playground

`tool/recipe.js` makes the choices above from a photo's own numbers, the same way every time. `analyse(image)`
runs the shrink test and measures the palette, colour, background share, subject box and detail. `recipe(metrics,
{ style })` returns the print (`kind`, `config`), a verdict (`print`, `print-with-care` or `reject`) and one plain
sentence per choice. `alternatives(metrics)` lists the other prints worth trying. The subject is placed by trying a
fixed grid of zooms and offsets and keeping the one with the calmest title corner, the most of the subject in
frame, no solid slab and a bleed off an edge.

```js
import { analyse, recipe, alternatives } from './tool/recipe.js';
const m = analyse(im), r = recipe(m, { style: 'auto' });   // or 'one-ink', 'block-print', 'retro'
printRecipe(ctx, canvas.width, canvas.height, im, r, { scale: 2 });
```

`playground/index.html` (serve the skill folder, then open `/playground/`) mounts `playground/playground.js`, which any site can mount with `mountPlayground(element, { recipes })`. The cover floats on a pixelated field of the photo's own colours under one glass bar of pixel-drawn tools. Presets are pictures of their result, and every fine setting is a strip that pictures its whole range. The brush cuts the subject out of a busy photo: paint over it on the cover, and MediaPipe's interactive segmenter (Apache-2.0, loaded from a CDN on first use, about 30 MB) makes the mask; the subject is laid on a flat ground so the kit keys it as usual. The ink well picks any ink and paper. The verdict is a rubber stamp that opens the tool's reasons. `playground/compare.html` prints every approved
recipe next to the tool's choice; `tool/report.md` has the table. The tool is a first pass, so judge every print at
real size before you use it.
