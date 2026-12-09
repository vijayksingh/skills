# Auto recipe vs approved

Every approved recipe in `examples/recipes.json` beside the one `recipe.js` picks from the photo alone, plus the
three photos the owner turned down. Greek photos use the tool's own choice (`style: 'auto'`). Block-print photos
ask it for the block-print style, since that style is a choice of culture, not something a photo says. Retro photos
use the tool's own choice. To see the prints side by side at real size, serve the skill folder and open
`/playground/compare.html`.

"Family" is one ink on paper, inverted, block print or four inks. "Ink" compares the colour family (blue, red,
yellow, green, black) of the ink, or of the ground when the print is inverted. Composition is zoom · ax · ay.

| Photo | Approved | Auto | Family | Ink | Composition (approved → auto) |
|---|---|---|---|---|---|
| gh-blue | cobalt on cream | cobalt on cream | same | same | 1.25·0.22·0.12 → 1·0·0.08 |
| gh-black | black on cream | black on cream | same | same | 1.35·0.2·0.16 → 1.15·0.2·0.24 |
| gh-terracotta | cream on terracotta | cream on terracotta | same | same | 1.2·0.2·0.12 → 1.05·0.18·0.14 |
| gh-purple | violet on cream | violet on cream | same | same | 1.15·0.18·0.14 → 1·0·0.24 |
| gh-capital | black on cream | black on cream | same | same | 1·0·0.36 → 1·0·0.22 |
| gh-olive | olive on cream | olive on cream | same | same | 1.1·0.12·0.2 → 1·0·0.3 |
| gh-oncobalt | cream on cobalt | cream on cobalt | same | same | 1.05·0.3·0.16 → 1·0·0.3 |
| gh-onyellow | black on yellow | cobalt on cream | same | differs; black on yellow is in the alternatives | 1.2·0.18·0.14 → 1·0·0.08 |
| gh-hercules | cream on cobalt | violet on cream | differs; second recipe for the gh-purple photo, which matches | blue family | 1.2·0.15·0.12 → 1·0·0.24 |
| in-taj | cream on indigo | cream on indigo | same | same | 1.1·0·0.16 → 1.05·0.02·0.12 |
| in-kathakali | cream on madder | cream on madder | same | same | 1.25·0.34·0.14 → 1.1·0.02·0.12 |
| in-dancer | turmeric on Bagru black | turmeric on Bagru black | same | same | 1.1·0.18·0.1 → 1.05·0.26·0.16 |
| in-lotus | madder on cotton | madder on cotton | same | same | 1.1·0.15·0.2 → 1·0·0.14 |
| in-camel | black on sand | black on sand | same | same | 1.15·0.05·0.12 → 1·0·0.2 |
| in-diya | turmeric on indigo | turmeric on indigo | same | same | 1·0·0.12 → 1.15·0.24·0.08 |
| in-golden | deep turmeric on cotton | deep turmeric on cotton | same | same | 1.1·0·0.2 → 1.12·0.06·0.06 |
| rp-gopuram | four inks | four inks | same | n/a | 1.05·0.15·0.08 → 1.12·0.06·0.06 |
| rp-kathakali | four inks | four inks | same | n/a | 1.5·0.12·0.16 → 1.3·0.1·0.14 |
| rp-lotus | four inks | cobalt on cream | differs; the block-print recipe for this photo matches, and four inks is in the alternatives | | 1.4·0.14·0.16 → 1·0·0.14 |
| rp-camel | four inks | four inks | same | n/a | 1.15·0.05·0.12 → 1.15·0.05·0.12 |
| rp-diya | four inks, keyed | four inks, keyed | same | n/a | 1.6·0·0.06 → 1.35·0.1·0.06 |
| rp-feather | four inks | four inks | same | n/a | 1.1·0.1·0.12 → 1.12·0.06·0.06 |

| Known reject | Owner | Auto |
|---|---|---|
| Holi powder | rejected | reject: formless, no flat background, a dark area over half the frame |
| Soft marigold | rejected | print with care: a dark, uneven leafy ground that won't key cleanly |
| Rickshaw, busy wall | rejected | reject: a busy wall, no flat background, too little colour to separate them |

## Matches

- Family matches on 20 of 22. The two misses are second recipes for a photo that already has a matching one.
- Ink colour family matches on 21 of 22. The miss (black on yellow) is a ground a designer rotates in across a set,
  and it is in the alternatives.
- All three known rejects come back as reject or print with care, each with its reason.

## Differences seen at real size

- **Composition is more cautious.** The tool keeps more of the subject in frame, so it zooms less than the owner
  did. Both versions keep the title corner clear.
- **Kathakali (four inks and block print)** shows the bright wall pillar on the right. The owner pushed it out of
  frame with a larger zoom. The tool can't tell a pillar from the subject.
- **Lotus (block print)** prints the dark water as a solid red patch at the bottom left. The owner's crop shows
  less of it.
- **A faint line where the photo's top edge is faded** shows on the face on cobalt, in the approved print as well.
  It comes from the kit's edge fade, which this tool doesn't change.
- **The soft marigold** gets print with care, not reject. The tool sees the dark leaves, but it has no measure of
  softness inside the bloom.
