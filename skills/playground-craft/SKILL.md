---
name: playground-craft
description: "Design and build a playground, studio, sandbox, tuner or practice page for something someone built (an image effect, a font, a handwriting teacher, a print recipe, a generator, a model): what it looks like, which controls it has and where they sit all come from its domain, the nature of the problem, the device and input, how often each control is used, and the feeling it should give; never from another playground's look. Also for turning a 'platform' (accounts, tabs, a course, setup screens) into a page where someone makes their first mark in one tap. Use it when someone asks for a playground or a demo page, says theirs feels like a dashboard, a platform or a form, says controls 'do nothing' or are too big, or shares playgrounds they like, even if they never use the word playground."
compatibility: "Written for Claude Code; works with any agent that reads SKILL.md. The kit is plain browser JavaScript (no dependencies). The probe and the measure need Node and Playwright with Chromium."
metadata:
  short-description: Playgrounds shaped by their domain, measured on their device, and tested by clicking every control
---

# Playground craft

A playground is the thing someone built, opened up so a person can play with it and learn what it does without
reading anything. A platform wraps the same engine in accounts, setup, tabs, progress and a course. Both have
their place; a playground is the one where the first mark takes one tap.

No two playgrounds should look alike. This skill was learned building two that had to be opposites, with an
owner who rejected every shortcut:

- **A halftone print studio** (photo in, printed notebook cover out). It wanted delight and discovery: a print shop
  you poke at. It ended with the photo itself as a pixel field behind the cover, tools drawn as pixel objects, a
  roller pass, a loupe and a stamped verdict.
- **A handwriting practice page** (iPad and Pencil). It wanted calm focus with a patient teacher. Its
  first version reused the studio's look (dark scene, glass bar, pixel icons) and was thrown out: "you are forcing
  the same icons on this platform and not really thinking about the platform and what it is teaching". It ended
  in the app's own print: a copybook page on a drafting table, the alphabet as the page's heading, the teacher's
  red pencil, and the lesson's own pencil-case toolbar.

Every rule below came from a mistake made first. The kit is in `kit/`: `probe.cjs` (click every control and measure
what changed), `measure.cjs` (how the screen is spent), `scrub.js` (a range picture), `pixel-icon.js` (sharp pixel
drawings, for subjects made of pixels).

## 1. Finding the brief

Don't hand the owner a questionnaire, and don't suggest anything yet. Every answer below can be found by looking at
the product. Run it on its device, measure it, and find them, then show the brief with the evidence beside each
answer. Ask only where two pieces of evidence disagree.

| What to find | Where it comes from |
|---|---|
| What the thing makes or teaches | The README, spec and journey; the engine's own code (what does it take in, what does it judge or render?) |
| The nature of the problem | The engine: does it judge against a standard (practice), or open a space with no wrong answer (exploration)? |
| The feeling it should give | The product's own words (headlines, empty states, error copy); the owner's words in the journey and feedback logs; how the domain feels in real life (a copybook lesson, a print shop) |
| Device and input | The viewport and web-app meta tags, the manifest, pointer, touch and stylus handling in the code, docs that name a device; then run it at that device's sizes |
| The hero, and how big | The element the engine draws into; then `kit/measure.cjs` for its share of the screen today |
| The world's objects and materials | The domain itself (what a calligrapher or a printer has on the desk) and the assets the product already ships |
| The product's design language | An art direction or design system doc, the CSS tokens, the shared components (its toolbar, its app bar, its segmented controls) |
| How often each control is touched | Use it the way a person would, scripted, and count: what was touched every stroke, every minute, once a session. The flow of the product tells most of it (in practice, writing is constant and paper is chosen once) |
| What stands between a person and the first mark | Walk it from the front door: count the screens, taps and forms before anything can be made |

The walk is where the problem shows. The handwriting page, walked at iPad size, asked for a learner, a setup page, a home of
tabs and achievements and a lesson inside a ladder before a letter could be written, while the engine underneath
judged a copy the moment the pen lifted. Its art direction (`docs/art-direction.md`), its journey and its lesson's
toolbar were all in the repository; reading them first would have prevented the rejected first version.

The two worked examples, found this way:

| | Halftone studio | Handwriting practice |
|---|---|---|
| Makes or teaches | Turns a photo into dots of ink on a cover | The movement of a letter: start, direction, order, rhythm |
| Nature of the problem | Exploring a space of looks; no wrong answer | Practice towards a standard; every try is judged |
| Feeling | Play, surprise, the magic of print | Calm, focus, a patient teacher |
| Device and input | Laptop first, mouse, then phone | iPad first, Pencil writes, a finger works the tools, no hover, both orientations |
| Hero | The cover at real size, lit like an object | The page you write on, as much of the screen as possible |
| Materials | Inks, screens, rollers, registration, proofs, a loupe | Ruled copybook pages, a model letter at the head of a row, faint letters to trace, nibs, ink, the red pencil |
| Design language | None (a skill's demo): invented from the world | The app's own print: a copybook on a drafting table |
| How often | Inks and crop constantly; screen and key often | Writing constantly; letter often; guide and hand sometimes; pen, paper, size once a session |
| Before the first mark | Nothing: the page opens on a photo | Learner, setup, home, lesson: four screens |

If the product has a design language, the playground is drawn in it and reuses its components. If it has none,
the look comes from the feeling and the world's materials, never from the last playground you built.

## 2. Reading references

Open each reference, wait for it to finish loading, and use it: click its tools, change a mode, make something.
One was first judged from a screenshot taken while it was still loading, and the conclusion was wrong. Write down
what the references share in behaviour, not in style. What good playgrounds shared: the artefact sits large in quiet
space; there is one idea; tools make or change something you can see; options are drawn, not listed; values read
as words; state shows in the picture (a moon tile turns into a sun and the whole scene turns to day). Copying a
reference's colours or icons onto another subject was rejected every time.

## 3. Where each parameter lives

List every setting the engine takes and give each one a control. A restyle that dropped the colour picker and
half the fine settings was caught at once. Then place each control by **how often it is touched**:

- touched constantly: on the artefact itself (write on the page, drag the print, paint the cut);
- touched often (undo, a new page, the next item): in the product's own tool tray or toolbar when it has one,
  placed and drawn as the product does it on each device (§6). Only when it has none, one tap away where the hand
  already is: beside the artefact at its middle on a tablet or a desktop, a row a thumb's reach from the bottom on a
  phone held upright; each target at least 44 px. A page built on the laptop it was made on put undo and a new page
  as 13 px links under the sheet's corner ("its unusable and no human would've done this"); the fix of big discs
  invented beside the sheet, when the notebook already had a tray of its own, was "a fucking eye sore". Check every
  device: "you are designing it for multiple devices ipad, iphone, desktop all";
- touched sometimes: a small control in the frame (a segmented strip in the app bar);
- touched once a session: behind one button (More, or the ink button's card).

Run `kit/measure.cjs` and read how the screen is spent. In the handwriting page, a margin of guide and pen choices
took 13% of an iPad screen in landscape for settings changed once a session, while the page took 58%. The owner:
"why do I have these big tools … what does it serve?" With them moved, the page took 72%. A control earns its
space by how often it is used.

## 4. Hero and scene

Show the artefact at the size it will be used, with nothing competing, and let the scene come from its material.
The halftone studio's background is the photo shrunk to a few dozen pixels, so every photo lights the page in its
own colour; the owner called it "chef kiss". The handwriting page's scene is paper on a drafting plate with ruler
ticks, because that is where writing happens. Act on the artefact directly: drag, paint, write, tap the model
letter to watch it written in place.

### A surface you write or draw on

When the hero takes a pen or a finger, it behaves like paper under a hand from the start. This was learned on a
handwriting recorder and then missed on a page reader built after it: the owner had to ask for "palm rejection,
finger thing and all".

- **Palm rejection.** Fingers don't draw by default; once a pencil has touched, touches never draw. A visible
  "Fingers write" switch turns fingers on (remembered).
- **Two fingers move the view.** Pinch zooms, a drag pans, a double tap fits it back. A finger stroke already
  under way when the second finger lands is dropped: it was the start of the gesture. Ink is kept in the page's own
  units, so the data are the same at any zoom.
- **The page holds still.** No scroll, bounce, text selection, callout or browser zoom under the hand
  (`touch-action: none`, `overscroll-behavior: none`, `gesturestart` cancelled, `touchmove` cancelled off the
  controls, scroll pinned back); lists inside panels still scroll.
- **What the pencil really does.** WebKit reports a fixed pointer pressure for the Apple Pencil, so read its force
  from the touch events (`touchType: 'stylus'`, `force`). Keep altitude and azimuth with each point, and show a
  hovering pencil where it will land.
- **Every sample, once.** Take coalesced events, fall back to the event itself when the list is empty, and skip
  samples no newer than the last kept (Safari repeats the last move's samples; lines retraced themselves).
- **Undo and an eraser within reach**, in the product's own tray. The eraser takes out whole strokes, so saved ink
  stays made of whole pen strokes; what is saved is the page as it stands.

## 5. Controls made of the subject

A control should be a piece of the subject's world, showing what it will do:

- choosing a letter is tapping it in the alphabet at the head of the copybook page; choosing a hand is tapping its
  specimen; a pen is chosen by the line it draws, drawn by the real pen engine;
- a preset is a picture of its own result rendered by the real engine (a patch of real dots at that size, the photo
  with that much ground keyed away);
- a fine setting can be a range picture (`kit/scrub.js`): a strip that draws the whole range, and you point at the
  look you want;
- two dimensions get a pad, an angle a dial made of what it turns, a threshold a line on a mini copy;
- colour gets named swatches in the domain's words, the content's own colours, a grid and an exact picker.

Icons are drawn in the product's style, or from the subject's world. Pixel drawings belong to subjects made of
pixels or dots. Label anything that is not self-evident, and on a tablet keep every label visible: there is no hover.

## 6. Panels and the bar

Reuse the product's own toolbar if it has one. A panel opens centred over its own button, kept on screen, clear of
the artefact's working area where it can be; one is open at a time; a second tap, a tap elsewhere, Esc or the pen
touching the page closes it. Pinning panels to the toolbar's edge, and losing the toolbar's button styles inside
them, looked broken: "the alignment of options when you click on a toolbar tool, it's so fucked up". Check every
panel open, in every orientation.

Draw icons sharp: whole device pixels at the screen's pixel ratio, never rotated or scaled by a fraction.

## 7. Feedback on every change

After each change, say what changed, in the place the product speaks (a caption under a studio's artefact; a
teacher's note at the foot of a copybook page). Where the engine judges, the verdict goes on the artefact itself
(a score's glow under the ink, the red pencil's mark on the copy) and in words. When a change barely shows, say why
in this content's terms ("its ground is already one clean colour"), measured at full size. "Lots of things don't
work" usually means quiet controls with no explanation; explain them, then make them louder if the engine allows.

## 8. The probe and the measure

Before anyone sees it:

- `kit/probe.cjs` clicks every option, drags every strip end to end, and measures the artefact before and after,
  with two numbers (**tone**, the change after a blur; **flipped**, the share of pixels that crossed between ink and
  paper) and a baseline, so random texture is not read as a change;
- `kit/measure.cjs` reports how the screen is spent at each device size: the hero's share, each control area's share;
  with `--control`, each often-touched control's size and where it sits against the hero, flagging what is too
  small, too far from it, or tucked in its corner, at a phone, a tablet and a desktop, upright and on its side. A
  control in the product's own tray stays where the product puts it; there the flags only ask whether that is right;
- write or draw on it the way a person would (scripted strokes), and read what the judge and the caption say;
- screenshot it at real size on the target devices, in both orientations, with each panel open.

Report the numbers with the screenshots. They are the proof, and they caught what looking alone missed.

## 9. Mounting it

A playground can stand alone or live inside a product. Write it as one module (`mountPlayground(root, options)`,
styles scoped, listeners removed on unmount) or one page in the product's own build, reading its engine from source,
never a copy. Heavy pieces load when first used, with words for the wait.

## Checking it

1. The brief (1) was found from the product, its device and its domain, with evidence for each answer, and the page
   can be traced back to it: its look, its controls, its words.
2. It looks like its own product and subject, not like the last playground.
3. Every parameter has a control, placed by how often it is touched; `measure.cjs` shows the hero dominating, and
   with `--control` no often-touched control is SMALL on any device, and any FAR or CORNER is the product's own tray.
4. `probe.cjs` shows no silent control; each one changes the artefact or explains why not.
5. Screenshots on the target devices, both orientations, every panel open: aligned, readable, sharp.
6. A surface you write on passes, with scripted pointers: a finger alone draws nothing; a pencil draws; a finger after
   the pencil draws nothing; two fingers zoom and pan without leaving ink; "Fingers write" lets a finger draw; the
   eraser and Undo change what would be saved.

## Kit

```sh
node kit/probe.cjs <url> --canvas '<artefact canvas>' --open '<tool buttons>' --option '<choices in a panel>' \
  --strip '<range strips>' --caption '<caption>'
node kit/measure.cjs <url> --hero '<artefact>' --part 'margin=.margin' --part 'bar=.toolbar' --control 'undo=#undo' \
  --sizes 390x844,844x390,820x1180,1180x820,1440x900
```

```js
import { scrub } from './kit/scrub.js';
panel.append(scrub({ label: 'Dot size', from: 3, to: 9, value: 5, ends: ['fine', 'coarse'],
  paint: (canvas) => drawDotsGrowingLeftToRight(canvas), set: (v, dragging) => update({ cell: v }, dragging) }));
```
