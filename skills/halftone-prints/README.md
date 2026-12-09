# Halftone prints

Photos printed in dots that keep their detail. One ink on cream, cream on a strong ground, block-printed cloth,
or four-colour retro, each choosing its inks from the photo it prints.

![Greek: one ink on cream, and inverted on cobalt and yellow](assets/greek.webp)

![Indian block print: fine dots, the motifs in the cloth's field and border](assets/india.webp)

![Retro print: four process inks at a fine screen](assets/retro.webp)

Every print above was made by `kit/halftone.js` from an Unsplash photo, credited in `examples/recipes.json`.

## What the skill does

1. **Screens at the pixel.** Each pixel is compared with a dot-shaped threshold, so flat tones become round
   dots while a carved figure or a painted meander cuts straight through them and stays sharp.

   ![The same temple: one circle per cell (left), screened at the pixel (right)](assets/before-after.webp)

2. **Tests the subject first.** Shrunk to about 40 dots across, does it still read? Clear masses survive one
   ink; rich colour and texture need four inks at a fine screen; formless subjects are rejected.
3. **Picks the print from the photo's colour.** Marble and stone get one ink chosen to suit them; a light
   subject on dark is inverted; a many-hued subject is printed in four inks with black only in the shadows.
4. **Keys the background** from the photo's own largest area of colour, with no hard edges, and keeps it
   where it says what the subject is.
5. **Composes for a title.** The subject sits to one side or low, bleeding off an edge, with calm paper where
   the name goes.
6. **Judges every print at real size**, one at a time, and drops the ones that don't hold.

## Try it

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/skills/halftone-prints/kit/demo.html`.

## Install

```bash
npx skills add vijayksingh/skills --skill halftone-prints
```
