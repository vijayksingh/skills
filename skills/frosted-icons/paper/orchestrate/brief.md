# Brief: one paper icon, built to an approved storyboard

You build ONE animated icon for the notebook app, as a single JavaScript file. Read-only everywhere in the
repository; the only file you write is the one named at the end of your task.

## Read first (the bar; the owner approved these four)
- `notebook/docs/design/paper-icons.html`: the kit (top of the second <script>) and four finished icons: PENCIL,
  ERASER, UNDO, NEWPAGE. Copy their structure exactly: `name, story, shots, values, draw(g, v), act(v, to, now, r)`.
- `notebook/docs/design/paper-icons-storyboards.md`: how a storyboard is written.
- `notebook/docs/vision.md`: calm, paper and ink, one accent.

## What the owner has said (every one of these is a rejection you must not repeat)
- "redrawing the stroke is not animation" / "you are just moving a stroke": motion must SHOW THE MEANING of the icon,
  the effect of the action on something (the pencil wears down as it writes; the eraser turns the mark into crumbs).
- "I don't like frame shaking icons": never a shake, bob, wobble, swing or dip of the whole icon.
- "don't make 2 different phases of animation all at once": each state change is ONE gesture. If two things happen,
  they are merged into one move driven by one value (the plus is written as the page turn uncovers it). No "after"
  phase: when an act ends, nothing else plays. Putting it back (unselect) is one quiet HOME move, nothing replayed.
- "How does any of these look drawn by pen and pencil?": draw ONLY with the kit's hand: `pen` for outlines (a
  fineliner), `hatch` for the tint (coloured pencil), `graphite` for anything written, `paper` to cover what is behind.
  No SVG, no CSS shapes, no filled vector blobs except tiny solid marks (a graphite tip) with ctx.fill.

## The kit (globals you may use; do not redefine them)
- Drawing space: 240×240 units = the 24-unit grid × `U` (10). Paths are SVG path strings in GRID units.
- `paper(g, d)` fills a shape with paper. `pen(g, seed, d, { w, colour, alpha, closed, upto })` a fineliner outline
  (closed: true for closed shapes). `graphite(g, seed, d, upto)` a written graphite line drawn to `upto` (0..1).
  `hatch(g, seed, d, { gap, angle, w, colour, alpha })` coloured-pencil shading clipped to a shape.
  `lifted(g, x, y, w, depth)` a soft smudge under something lifted. `hand(seed, style).draw(g, points, upto)` a raw
  glyphdraw stroke over [[x,y]...] in DRAWING units (style: { layer: 'outline'|'detail'|'fill', width, colour, alpha }).
  `pts(d, closed)` samples a path into drawing units. `along(d, w)` → { x, y, a, L } point/angle at fraction w.
  `mix(a, b, t)`, `clamp(x, lo, hi)`. Colours: INK, GRAPHITE, TINT, PAPER, CRUMB. Pen width PEN.
  Transforms: g.save(); g.translate(x * U, y * U); g.rotate(rad); ... g.restore().
- Motion: in `act`, `v.<name>` are springs: `.to(target, duration, bounce?, velocity?)`, `.jump(x)`, `.get()`.
  Durations only from OPEN (0.30), PRESS (0.10), TURN (0.62), HOME (0.18). `later(r, ms, f)` for a timed beat (avoid;
  one gesture per state). `act(v, to, now, r)`: to is 'rest' | 'hover' | 'press' | 'on'; `now` true means jump to the
  held pose instantly (for the review strip) — every state must have a held pose in the `now` table.
  States arrive as: point → hover; leave → rest; press → press; release → on (selected); clicking a selected icon:
  press then hover (that hover must put it back: one quiet HOME move). Write `on` so it does nothing if already done.
- Seeds: use the seed range given in your task so strokes never share a hand with another icon.
- Short lines: a stroke drawn to less than ~0.03 of its length shows only its round end as a dot. The kit skips those;
  never draw a mark whose visible length is near zero.

## Rules of the drawing
- 24 grid, live area 2–22. The rest pose must read as the tool on its own at 20 and 24 px, with no motion.
- Every icon shows its object and the thing it acts on (a page, a list, a notebook), so the effect has somewhere to land.
- The tools are done and approved too (`notebook/docs/design/paper-icons/*.js`: fineliner, marker, ruler, lasso, hand, stamp, ...): match their size, line weight and density; your icon must sit beside them as one family.
- One tint per icon, as coloured-pencil hatching on the part you hold. Ink is INK; written marks are GRAPHITE.
- Calm: travel under ~2 grid units for previews; the act can travel further when that is the meaning.

## Deliver
Write exactly one file at the path in your task, containing only:

```js
/* <NAME> — the approved storyboard, verbatim, as a comment (concept, rest, hover, press, click, selected, unselect) */
ICONS.push({ name: '<Name>', group: '<Group>', story: '...', shots: `...`, values: { ... }, draw(g, v) { ... }, act(v, to, now, r) { ... } });
```

Then check it: copy `notebook/docs/design/paper-icons.html` to a scratch folder, paste your file's code into a
<script> placed right after the line `<!-- /ICON MODULES -->`, open it in headless Chrome, and confirm: no console
errors; your icon renders in all four held states (rest, hover, press, selected); dispatching pointerenter,
pointerdown, pointerup on its `.hero` plays the act. Fix what fails. Your final message: one paragraph on what you
built and what you checked. Do not stop with a progress note: the file is the deliverable.
