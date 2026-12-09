---
name: frosted-icons
description: "Design and build animated icons whose motion acts out what clicking them does: play turns into pause, a duplicate lands on the clipboard and a check draws itself, a pencil wears down as it writes. Two styles: frosted glass (a dark shape peeking out from behind smooth frosted glass) and paper and ink (hand-drawn with a fineliner, coloured pencil and graphite). Use it whenever someone wants animated icons, icon micro-interactions, hover/press/selected states for an icon set, tab-bar or toolbar icons with delight, SF Symbols-style effects, a glassmorphism icon family, or hand-drawn, sketchbook or notebook-style animated icons, even if they never say 'frosted'. Every icon starts as a storyboard (concept packet + shot list) before code, is built on spring physics with a small kit, and is judged against approved examples. For a whole set, the lead can orchestrate: write every storyboard, hand the builds to parallel jobs, test each result empirically, steer the misses, assemble what passes."
compatibility: Written for Claude Code; works with any agent that reads SKILL.md. The kit is React + TypeScript + motion (motion.dev). The capture tool needs Node.js 20+, Playwright, ffmpeg and Python 3 with Pillow.
metadata:
  short-description: Animated frosted-glass icons that act out what clicking them does
---

# Frosted icons

![Play, Copy, Compare and Sound at real speed](assets/play.gif) ![](assets/copy.gif) ![](assets/compare.gif) ![](assets/sound.gif)

**This package.** The skill was written in Crafting UI, and its text uses that repo's paths. Here they are:

| In the text | In this package |
|---|---|
| `src/stickers/frosted/kit.ts`, `types.ts`, `shapes.ts`, `index.ts` | `kit/kit.ts`, `kit/types.ts`, `kit/shapes.ts`, `kit/index.ts` |
| `src/stickers/drawings/frosted.tsx` (the renderer) | `kit/renderer.tsx` |
| `src/components/FrostedIcon.tsx` | `kit/FrostedIcon.tsx` |
| `src/motion/time.ts` (the timing tokens) | `kit/time.ts` |
| `src/stickers/frosted/icons/<name>.ts` | `examples/<name>.ts` (the approved icons); your new icons go beside them |
| `.claude/skills/frosted-icons/capture/` | `capture/` |
| `public/reference/icons-tab-bar.webp` | not included: bring your own reference image |

Copy `kit/` and `examples/` into your source tree, install `motion` and `react`, render
`<FrostedIcon id="act-play" palette={…} size={48} />`, and add a review page that shows each icon large, at
24 px, and held in each state (Crafting UI's is `/icons`; `capture/capture.cjs` expects its "The acts" section and icon picker, or adapt the two selectors at its top).

An icon here is a small object that does what it means. Point at it and it
previews the outcome; press it and it commits; click it and it does the thing;
selected, it shows the result. The bar is the four the owner approved:
**Folder, Play, Replay, Copy, Compare, Sound** (and Slow, Volume I, Volume II,
Standards are fine). Read their files before making a new one:
`src/stickers/frosted/icons/{folder,play,replay,copy,compare,sound}.ts`;
Compare's and Sound's headers are approved storyboards, the model to copy.

## 1. The look (copied from the owner's reference, then put in our blue)

Reference: `public/reference/icons-tab-bar.webp`. Copy how it is built, not
just its colours.

- **Filled shapes lit by light. No outlines anywhere.** Not line art.
- **The glass is the body**; the dark shape behind only peeks out (a calendar's
  bar, a card's corner, a head).
- **The glass is smooth and see-through**: the back shows through it blurred,
  so the glass darkens where the back sits. No grain (grain read as styrofoam).
- **Marks on the glass are solid and rounded**, in the ink a shade deeper.
- **Colour**: the palette's ink only. The house blue is `#103DFF` (`--draw`).
- **Ground**: pale grey `GROUND`, never white; glass only reads on a tone.
- **The rest pose says what the icon is, on its own.** An icon is seen at
  rest almost all the time. Rest is not "the before of a story" (silence,
  an empty frame): it must already read as its subject at 24 px with no
  motion; the act adds the delight (owner, on Sound: "without click it's
  just a circle on a line"). Sound rests on a quiet waveform, never flat.
- **The still drawing must be right on its own.** At rest, and in the 24 px
  picker, no act has run: whatever only an act would hide still shows.
- **The back may span the frame** when the object needs it (a ruler, a strip
  of film, compare's after image), but the glass stays the body and the back
  still reads as behind it.
- **Glass needs the dark behind it.** Glass over plain ground nearly
  vanishes (a pale ball, a pale set square, a pale card). At rest a good part
  of the glass (roughly a third or more) must overlap the dark back, as in
  every icon of the reference; or the glass needs a cut window or dark marks
  to give it an edge. Check the 24 px picker: can you see the glass's shape?
- **Big enough to read.** At 144 px a hover move under ~1.2 grid units, or a
  click under ~2, is invisible. Marks must clear each other in every pose (a
  stopwatch hand must not touch its dial dots), and must not read as
  something else (a playhead read as a nail; a tick scale as a bar chart).
- **Grid**: 24 × 24, live 2–22. Pick a **familiar object** (a folder, a
  stopwatch, a play button). An abstract shape (two circles) cannot carry a
  story; the owner could not tell what the motion icon was.

## 1b. The look: paper and ink (the second style)

Pick this style when the product is a notebook, a sketchbook or anything made of paper, or when the owner asks for
icons that look drawn by hand. The behaviour (sections 2 to 7: storyboard, springs, states, one transformation, the
score) is the same; only the drawing changes. Everything for it is in `paper/`:

| File | What it is |
|---|---|
| `paper/gd-hand.js` | glyphdraw's doodle hand: the stroke every line is drawn with (pressure, a loose wobble, a drawing progress) |
| `paper/kit.js` | the kit: drawing primitives, springs, the canvas rig, the pointer states |
| `paper/examples/{pencil,eraser,undo,new-page}.js` | the four approved icons: read them before making one |
| `paper/review-page.html` | the review page: a sheet of every icon playing its act by itself, then each icon large with its held states, "play it" and its storyboard (a working copy with 18 icons) |
| `paper/assemble.py` | inlines every icon file into the page, so it opens straight from disk |

The rules of the look (owner, 2026-12-07: "how does any of these look drawn by pen and pencil?", and "the style
needs to be aligned with the pencil style"):

- **Drawn, never vector-tidy.** Every line goes through the hand: `pen()` for outlines (a fineliner, loose, that
  swells and thins and overlaps where a shape closes), `hatch()` for the one tint (coloured-pencil strokes clipped to
  the shape), `graphite()` for anything written. `paper()` fills only where a thing must cover what is behind it.
  No SVG shapes, no flat fills except a tiny solid mark (a graphite tip).
- **Ink, paper, one tint.** Outlines in the page's ink; one pale tint, hatched, on the part you hold; written marks
  in graphite. Height is a soft graphite smudge under what lifts.
- **The object and what it acts on.** Every icon shows its tool or object with the thing its effect lands on: a
  small page, a list, a notebook. The rest pose reads at 24 px with no motion.
- **Writing is real.** A stroke's drawing progress is the animation's truth: the pencil's line is laid exactly under
  its tip; undo un-draws its line back to where the pen began. Never draw a mark whose visible length is near zero:
  a round cap on an empty dash shows as a dot.
- **One gesture per state.** "dont make 2 different phases of animation all at once": a second effect is merged
  into the same move, driven by the same value (the plus is written as the page turn uncovers it). Nothing plays
  after an act. Putting it back (unselect) is one quiet HOME move, nothing replayed.
- **Self-contained page.** The review page inlines the hand, the kit and every icon (some viewers open local files
  as a snapshot that cannot load files beside it). It plays every act by itself on a staggered loop at the top,
  because a viewer with no pointer sees nothing that waits for a hover.

How the owner checked it: they watched the sheet play. How the lead checks it: draw each icon's four held states at
full size and at 20/24/32 px, and sample its act every 0.4 s (`canvas.toDataURL()` from the review page), then judge
the frames as section 7 says.

## 2. The method, in order

The idea is designed before anything is drawn, as an **interface-craft
storyboard** (Josh Puckett's `/interface-craft storyboard`; the parts this
skill uses are copied into `reference/`: `meaning-first.md`,
`storyboard-animation.md`, `design-critique.md`). If the interface-craft skill
is available, invoke it for the storyboard; if not, follow the copies.

**a. Storyboard it, and get the owner's yes before any code.** Two parts:

1. **The concept packet** (`reference/meaning-first.md`): the user outcome;
   verb and object, before → transition → after; the invariant that survives
   every frame; the causal actor, its receiver and the localized payoff;
   the nearest look-alike it must not be; forbidden generic motifs; and the
   tests: label off, motion off, 24 px, and the counterfactual ("if X didn't
   happen it would just be Y: fails").
2. **The shot list** (`reference/storyboard-animation.md`): rest, hover,
   press, then the click stage by stage in ms, selected, a press on the
   selected icon, unselect, leave; and a `TIMING` object. It goes at the top
   of the icon's file once approved.

Show it to the owner (AskUserQuestion, a recommended option). One icon at a
time; no batch of packets.

**The idea must be a transformation, not a pixel move.** The click turns
something into something else, or one part causes another to change: play
becomes pause; a duplicate lands and a check appears; the divider uncovers a
line and the line bends from linear into eased; the ball's hit is what makes
the sound. If the packet's verbs are only *slides, travels, lifts, drags,
spins* with nothing becoming anything, it is a pixel move: rewrite it before
showing it (owner: "you are just moving the pixels, no taste, no
choreography").

**The rest pose must say what the icon is** (section 1): the storyboard's
rest line is checked with motion off at 24 px.

Ask "what does clicking this do?", never "how do these parts move?". Every
line is decided before building, including press and selected; never leave
"your call" to a builder.

**b. Draw it** as data in its own file, `src/stickers/frosted/icons/<name>.ts`
(`Icon`: id, name, group, drawing, act). Name every part that acts:
`cls` on a mark gives `.fr-m-<cls>`, `cls` on a back shape gives
`.fr-b-<cls>`; the glass is `.fr-glass`, everything behind `.fr-back`. Extras:
`sheet` (a page between back and glass), `ghost` (a lighter duplicate of the
glass), `hidden` marks (brought in by the act), `free` marks (outside the
glass), `light` marks (paper handles). Shape builders: `../shapes`.

**c. Rig it.** One part drives; the others move *because* of it; the glass
responds to depth. Use the kit (`../kit`): `rigOf`, `M`, `partsOf`, `go`,
`follow`, `glassOf(depth)`, timings `OPEN` `PRESS` `TURN` `HOME`, `STAGGER`.
Every number is a named constant with a comment. Timings only from the kit
(they come from `src/motion/time.ts`); never type a duration.

**d. Register it** (skip if the lead already made a starter file and
registered it): add it to `ICON_LIST` in `src/stickers/frosted/index.ts`
and to `src/stickers/index.ts` (the sticker store, `usedBy: ['/icons']`). The
review page reads names and the act list from the registry.

**e. Check it at real speed** (section 5), fix, check again.

**f. Judge it, then polish it** (section 7). Not a checklist: a scored
critique against the approved icons, then one change at a time until every
score is full. Never claim aesthetic approval: the owner decides.

**g. Show the owner** the contact sheet with SendUserFile, not a description.

## How states arrive (read before rigging)

`FrostedIcon` works the state out from the pointer, so a rig sees these
orders, and must be right for each:

- point at it: `rest → hover`; leave: `hover → rest`
- click: `hover → press`, then on release `press → hover → on` (the hover
  lasts ~9 ms: a rig must not replay its hover story when it comes straight
  from a press)
- click a selected icon: `on → press → on → hover`. A press keeps the result
  (Play keeps "playing" through a press; Volume II only lets the glass give)
- leave while selected: nothing changes, it stays `on`
- the review strip holds each state with `instant`: every value jumps
- **unselect lands on `hover`** (the pointer is still there). Decide in the
  packet whether that hover shows the preview again or the result going
  away; most icons want the result going away
- `on` can arrive twice (after a press on a selected icon): an `on` rig must
  be idempotent: if the result is already there, do nothing

## 3. The moves that worked (copy these patterns)

| Pattern | Seen in | How |
|---|---|---|
| **Contact** | Folder | Only the page is driven. The front's opening is *computed from* the page's height while they touch; when the page clears the lip, the front loses support and falls shut on a bouncy spring; the landing jolts the folder. |
| **Morph to the result** | Play | The play triangle and the pause bars are the same two four-point outlines; blend the points in code (`shapeAt(p)`), so it works in every browser. |
| **Wind and release** | Replay | Hover winds the arrow back *against* its turn; press winds further; click releases one full turn *its own way*. The disc behind is swept by the turn's progress (`sin(π·k)`), so it returns when the turn ends. |
| **Peel, fly, land** | Copy | Hover peels a ghost duplicate off; click flies it on an arc to its target, it sinks in, the target squashes, then a check draws itself (`pathLength=1`, dash offset). |
| **The glass responds** | all | `glassOf(depth)`: further from the back, the back blurs more, the shadow drops and softens, the top edge widens. Pressed down (depth < 0) it sharpens. The light never turns with the icon: it is in the room. |
| **Hit a stop** | Compare | Aim the sweep *past* the wall so it arrives still moving; a change listener stops it at the wall; the impact speed sets the squash (`knock`) and a small rebound carries it home. Never ease into a stop. |
| **Ticks, then stretched** | Slow | A tick is a quick stiff step then a hold, on its own clock; slow motion is the same tick stretched long. The contrast is the meaning. |
| **Fling and land** | Volume I | One spring handed the finger's speed (`go(…, velocity)`) carries the card up and home; the landing knocks the phone. |
| **Scrub, then set** | Volume II | Only the playhead is driven; the film follows on a short spring; reaching the end sets the keyframe (a frame turns into a diamond). |
| **Snap and seat** | Standards | The square slides, leans by its speed, snaps to the next mark; arriving knocks the ruler and draws the check. |
| **Parting** | Music | When a part must come out of another and the icon must stay centred inside 2–22, both move apart about the middle (the record left, the sleeve right, a beat behind). |
| **Film steps** | Play | Old frame out under the glass while the next comes in, overlapped at 80 % so the gate is never empty. |

### Kit notes

- `go(v, target, timing, bounce, o, velocity?)`: with a velocity the spring
  really starts at that speed (fixed: Motion ignored it on duration springs).
- `follow(src, dst, map, timing, bounce, o)`: relaxes to `map(v, 0)` when the
  source stops; reads `o.slow` and `o.now` live. Keep one `o` object per rig
  and update it on every call (`r.opts.slow = o.slow`).
- `knock(v, peak, rest, …)` for every impact; `outlineOf(root, glass)` for a
  glass whose outline changes (never scale the glass: corners distort).
- A second `animate` on the same value cancels a pending delayed one: put a
  sequence's later beat on its own value or its own timer.
- Hidden marks are wrapped in a group with opacity 0 (`.fr-m-<cls>`): set the
  group's opacity, draw the path inside it with `pathLength=1` and a dash.
- Holes: a hole winds the opposite way to the shape it is cut from (the
  renderer uses the default fill rule), and must stay inside it: a cut that
  runs past the edge fills instead.
- `free` marks are not carried by the glass's transform: apply the glass's
  move to them yourself. `clip` marks are cut by the glass's clip path, which
  moves with `.fr-glass`: move a clipped icon's glass with `outlineOf`, not a
  transform, or the clip moves twice. Content leaving through the glass's
  soft edge should fade as it goes, or a hard cut looks like an overflow.
- Something that spins (a record, a dial): turn only its marks (`cls`), never
  the glass group, or the light on the glass turns with it.
- A mark whose shape is rebuilt each frame: give it a starting `d` and
  rewrite `d` on the path inside its `.fr-m-<cls>` group (an empty `d`
  draws nothing until the act runs).
- Deepening a mark's ink (a print): a CSS `brightness()` filter on it.
- Long moves: only when slowness is the meaning (Slow), from kit timings
  (multiples of `TURN`, or `tweenOf` from time.ts), with a comment naming why.
  "Plays to the end" uses `TURN`.

## 4. Mistakes the owner already caught (check every icon against these)

- **"They just move"** — a slide between two poses is not choreography.
- **"The timing is all fucked up"** — beats crammed into 300 ms on segments
  that each ease to a stop. Use springs that carry speed; one gesture per layer.
- **"Brainless… like nothing else is there"** — parts sliding alone. Something
  must *cause* each move (contact, drag, release), and the glass must react.
- **"No sense of semantic choreography"** — part physics with no meaning. The
  act is what clicking does.
- **"All the new ones are ass… just moving the pixels, no taste, no
  choreography"** — packets of slides and travels, built by agents to a
  checklist, passed by a review that only asked "does it read". Fixed by
  section 2's storyboard and the taste gate.
- **"Without click it's just a circle on a line"** — a rest pose that is the
  silent "before" of the story. Rest must say the subject on its own.
- **"Replay is moving opposite"** — the arrowhead drawn clockwise, spun
  counterclockwise. A mark that shows a direction turns that way only.
- **"Not optically middle"** — centre a triangle between its box centre and
  its centroid; centre pairs (pause bars) on the card's true middle. A stroked
  shape grows by half the stroke on every side; account for it.
- **Bars merging** — rounded-corner strokes ate the gap between them.
- **A part pumping in size** with the press when it should only turn.
- **A dead gap** — nothing on screen between one frame leaving and the next.
- **Harsh outlines on glass** — a duplicate with a bright white edge reads as
  a sticker. Keep glass edges soft.

Caught by builders in the first skill test (check for these too):
- an act replayed on unselect or on the hover that follows a press;
- a press on a selected icon wiping its result;
- a follower left stuck stretched when its source stopped;
- a still drawing that is wrong because only the act fixed it;
- a move too small to read, or a mark that reads as something else.

Caught by the owner in the paper style (2026-12-07):
- **"redrawing the stroke is not animation" / "you are just moving a stroke"**: an icon tracing its own outline, or
  a stroke sliding, means nothing. The motion is the effect the action has on something.
- **"I dont like frame shaking icons"**: never a shake, bob, wobble or dip of the whole icon to show life.
- **"dont make 2 different phases of animation all at once"**, then "dont remove it, merge it": merge a second
  effect into the same move; remove only what plays after the act.
- **"i cant see them animated"**: a page that only moves on hover looks dead to a viewer without a pointer. Play the
  acts by themselves.

## 5. Check at real speed — never from paused frames

The in-app Browser pane pauses animation when hidden, and paused frames hide
every timing problem. Record with the capture tool and look:

```bash
ICONS_URL=http://localhost:<dev port>/icons .claude/skills/frosted-icons/capture/sheet.sh <name> <scratch dir>
```

It records a real mouse visiting every state (hover 700 ms, press 400, click
and hold selected 900, click again to unselect 700, leave 600) and writes
`<name>-sheet.png`, 25 fps from the moment the pointer arrives, 10 frames
(400 ms) a row: hover from frame 0, press ≈ 18, click ≈ 28, unselect ≈ 50,
leave ≈ 68 (exact times in `out-<name>/meta.json`, `at`); and
`<name>-selected.png`, one large frame 0.55 s after the click (for a long act
that is still mid-act: judge the held result on the sheet). The video drops
frames, so its clock drifts from the script's timestamps by up to ~0.3 s;
read rows as approximate (drift of 0.4–0.5 s has been seen). If the large
frame shows the wrong state, find the held state on the sheet and pull your
own frame: `ffmpeg -sseof -<seconds before the end> -i "$(echo out-<name>/*.webm)" -vf "crop=…,scale=408:408" -frames:v 1 x.png`
(list the folder with `echo`, not a coloured `ls`). Other sessions editing files in this checkout can
reload the page mid-recording (a white gap, then the default icon): just
record again. Read both. Measure centring on
the large frame with PIL. To read a live value (a stretch left behind), read
the part's `style.transform` in a Playwright probe. Page errors print to
stderr.

If the page will not load and the dev server answers `504 (Outdated Optimize
Dep)`, its pre-bundled deps went stale: the lead restarts it (Browser pane
preview_stop / preview_start). A builder must not restart a shared server;
it can run a private one meanwhile: `npx vite --port 5199 --force` with its
own `cacheDir` (an `.mjs` config; a `.ts` wrapper fails on the Tailwind
plugin import), and capture against that.

Type-check with `npx tsc --noEmit -p tsconfig.app.json` (`-p .` checks nothing).

## 6. Who builds

(For a whole set built by parallel jobs under the lead's storyboards and review, see 6b.)

**The lead builds each icon itself**, from the approved storyboard, one at a
time. In the first scale-up, eleven icons were built by parallel agents from
this skill's rules and packets that were pixel moves; the owner judged every
one of them "ass": the agents ticked the checklist and the idea was missing.
Rules do not carry taste.

Agents may help only with grunt work around an approved storyboard: a capture
run, a measured fix with exact numbers, registering files. If an agent builds
an icon, it gets the approved storyboard verbatim (packet + shot list +
TIMING), implements exactly that, and the lead runs the taste gate (2f) on
its sheet. An agent never invents the idea. Parallel agents share this
checkout and its dev server; each edits only its own icon file.

## 6b. Orchestrated mode: a whole set, built in parallel, judged by the lead

Use it when a set is too big to build one by one (owner, 2026-12-07: "do all tools icon at once, run them in
parallel and you orchestrate them", then "continue to finish the rest of the categories by delegating and
empirically testing it"). It keeps section 6's rule: the lead owns every idea and every verdict; jobs only build.

1. **Set the bar first.** At least four icons built by the lead and approved by the owner. They are the examples
   every job copies and the family every result is judged against.
2. **Write every storyboard yourself.** One line per icon in a TSV (`id`, name, group, seed range, storyboard): what
   it means, rest, hover, press, click as one gesture, selected, unselect. Jobs build the idea they are given; they
   never invent one (rules do not carry taste).
3. **One brief for every job** (`paper/orchestrate/brief.md`): the files to read, the owner's rejections quoted, the
   kit's API, the file contract (one file per icon that pushes its icon), a seed range so no two icons share a hand,
   and a self-check (render the four held states, play the act, no console errors). The job's final message is one
   paragraph of what it built and checked.
4. **Launch in parallel, a capped number at once** (`paper/orchestrate/run-one.sh`, 14 to 20 jobs at a time worked).
   Jobs write to a staging folder, never into the product. A job that has written its file and exited is done; one
   that is skipped because its exit file exists can be relaunched by deleting that file. macOS `xargs -I` cannot
   carry a long storyboard line: loop over the file instead.
5. **Test every result yourself, empirically.** A job's own report ("0 px diff", "no errors") is a claim, not proof.
   Copy each finished file into the page, then look: the four held states at full size and small, and the act
   sampled every 0.4 s. Judge against the bar and the storyboard: does the motion show the meaning, one gesture per
   state, nothing after the act, rest reads at 24 px, the family matches.
6. **Steer the misses with one specific note** (`paper/orchestrate/steer.sh <id> "<note>"`): what you saw, why it
   fails, what it must look like instead, and what to keep. Change only that. Then look again. Notes that worked:
   "its mark reads as a dark blob, not a loop: a wide light stroke along a clear looped path, laid under the
   fingertip"; "the marker's stroke is the tint, so it reads as the highlighter: draw it in ink"; "the tape strip
   misses the sheet: lay it across the sheet's corner".
7. **Assemble only what passed,** commit, and keep the owner informed in plain counts: how many are in, how many are
   back with a note and why, how many are still building, and roughly how long the rest will take.

The lead never builds while jobs run and never waits idle: while a wave builds, review the last one, tidy the page,
write the journey. A watcher that exits when a wave's exit files exist wakes the lead to review it.

## 7. Judge and polish (verify like a critic)

The owner finds faults by watching it at real speed and by looking at it
small. Do both first, then compare it to the bar, score it, and polish the
weakest thing, round after round.

**1. Shoot.** `capture/sheet.sh <name> <scratch>` (section 5), then put it
next to the approved icons, frame for frame, with a 24 px column:

```sh
python3 .claude/skills/frosted-icons/capture/compare.py <scratch> <name> folder play copy Sound
```

Read the sheet, the large frame and the comparison. If the frame numbers
drift (section 5), pass `--frames` with the frames that show rest, the press,
the click's peak, the held result and the unselect.

**2. Score it** 0, 1 or 2 on each line, writing one sentence of evidence from
the frames for each (not from the code):

| | 2 means | the owner's words when it was 0 |
|---|---|---|
| **Rest reads** | at 24 px with no motion it names its subject | "without click it's just a circle on a line" |
| **Transformation** | the click turns something into something else (play → pause, silence → sound) | "you are just moving the pixels" |
| **Cause** | every move is caused by another part or by the hit; one driver | "brainless, like nothing else is there" |
| **Payoff** | one clever moment you would show someone (the line bends as it is uncovered; the hit makes the sound) | "no taste" |
| **Glass** | the glass sits over dark and reacts (blur, shadow, lift, press) | "it doesn't land on paper" |
| **Timing** | springs that carry speed, one gesture per layer, nothing crammed, no dead gap | "the timing is all fucked up" |
| **States** | hover previews, press commits, selected holds, unselect undoes, no replays or wipes | (Play re-stepping the film on unselect) |
| **Family** | in the comparison it belongs with the approved icons: weight, size, ink, glass | (Music reading as a webcam beside the others) |

**3. Polish.** Take the lowest score. Name the one thing that would raise it,
change only that, re-shoot, and compare with the previous round's sheet: did
it get better, and did anything else get worse? Repeat until every line is 2.
Polish moves that have mattered here:
- make the contact moment bigger: the frame something touches is where the
  meaning lands (Sound's spike, Compare's hit against the edge);
- give the result a held form you can read still (pause bars, a check, a
  held waveform, the comparison in the middle);
- move a part that hides the payoff out of its way (Compare's knob);
- let rest carry a quiet version of the result (Sound's quiet waveform);
- cut a beat rather than add one; fewer, bigger moves read better than many.

**4. Then show the owner** the sheet and the comparison, with the scores and
the one thing you would still change. Their verdict wins; write their words
into section 4 when they reject something.
