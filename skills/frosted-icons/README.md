# Frosted icons

Animated icons that do what they mean. Each one is a dark shape peeking out from behind a sheet of frosted glass, and when you click it, it acts out the result: play turns into pause, a copy flies to the clipboard and a check draws itself, a ball's hit is what makes the sound.

| Play | Copy | Compare | Sound |
|---|---|---|---|
| ![Play: the mark splits into the pause bars and the film steps on](assets/play.gif) | ![Copy: a glass duplicate flies to the card behind and a check draws](assets/copy.gif) | ![Compare: the divider uncovers the line and it bends from linear into eased](assets/compare.gif) | ![Sound: the ball's hit spikes the waveform and it rings out](assets/sound.gif) |
| The mark splits into the two pause bars; the next frame slides in. | A duplicate peels off, lands on the card behind, and the lines turn into a check. | The divider sweeps; the line under it bends from linear into eased. | The ball drops; on the frame it lands, the waveform spikes and rings out. |

| Folder | Replay |
|---|---|
| ![Folder: the page pushes the front open](assets/folder.gif) | ![Replay: the arrow winds back and spins one turn](assets/replay.gif) |
| The page rises and pushes the front open; selected, it lifts out and the front falls shut. | The arrow winds back against its turn, then is let go into one full turn. |

Every GIF is a real-speed recording of a real mouse: point, press, click, click again, leave.

## Two styles, and a way to build a whole set

Besides frosted glass, the skill has a **paper and ink** style: icons drawn by hand with a fineliner, coloured pencil and graphite, through glyphdraw's doodle hand (`paper/`). A pencil wears down as it writes; an eraser turns the scribble into crumbs. And it has an **orchestrated mode**: the lead writes every storyboard, parallel jobs build one icon each, the lead tests every result empirically and steers the misses with one specific note, and only what passes goes in (SKILL.md, 6b).

## Paper and ink

The same behaviour, drawn by hand: a fineliner for outlines, coloured pencil for the one tint, graphite for anything
written, every line through glyphdraw's doodle hand.

| Pencil | Eraser | Undo | New page |
|---|---|---|---|
| ![Pencil: it writes a line and comes out shorter by what it wrote](assets/paper-pencil.gif) | ![Eraser: it rubs the scribble into crumbs and its end goes grey](assets/paper-eraser.gif) | ![Undo: the line is reeled back up into the arrow](assets/paper-undo.gif) | ![New page: the page turns over the spine and a plus is written on the fresh one](assets/paper-new-page.gif) |
| Writing spends the pencil: it wears down by what it wrote. | The scribble lightens pass by pass into crumbs. | The last line peels up and is reeled into the arrow. | The page turns over; the plus is written as it uncovers the fresh one. |

| Highlighter | Ruler | Lasso | Shape |
|---|---|---|---|
| ![Highlighter: a translucent band laid over the words](assets/paper-highlighter.gif) | ![Ruler: the pencil runs along its edge and leaves a straight line](assets/paper-ruler.gif) | ![Lasso: the loop closes and the word inside lifts](assets/paper-lasso.gif) | ![Shape: a wobbly circle settles into a clean one](assets/paper-shape.gif) |

Real-speed recordings of the review page in a headless browser. The live page is
[`paper/review-page.html`](paper/review-page.html) (open it straight from disk): every icon plays its act by itself,
then each one large with its held states and its storyboard. Most of these icons were built by parallel jobs to the
lead's storyboards and checked by the lead (SKILL.md, 6b).

## What the skill does

It teaches an agent to make icons like these, and to judge them.

1. **Storyboard first.** Before any code, a concept packet (what clicking does, what never changes, what causes what, the one clever moment) and a shot list in milliseconds. The idea has to be a transformation, not things sliding around. The rest pose has to say what the icon is on its own.
2. **Build on a small kit.** Filled shapes lit by light, glass that blurs what is behind it and reacts to depth, springs that carry speed through interruptions, timings from one table.
3. **Record at real speed.** A headless browser moves a real mouse over the icon and writes a contact sheet, so motion is judged as it plays, never from paused frames.
4. **Judge and polish.** The new icon goes next to the approved ones, frame for frame, and is scored on eight lines (rest reads, transformation, cause, payoff, glass, timing, states, family), then polished one change at a time.

It also carries every correction its owner made while it was written, quoted, so the same mistakes are not made twice.

## Install

```bash
cp -R skills/frosted-icons ~/.claude/skills/
```

Then ask for an animated icon ("make a frosted icon for Undo") and the skill loads.

## What is inside

| | |
|---|---|
| `SKILL.md` | The method, the look, the patterns, the mistakes, the critique |
| `kit/` | The kit (springs, the glass's response, helpers), the renderer, the React component, timing tokens |
| `examples/` | The approved icons, each a single file with its storyboard at the top |
| `capture/` | `sheet.sh` (real-speed contact sheet), `compare.py` (side by side with the approved icons) |
| `reference/` | The interface-craft storyboard, meaning-first and critique references the method is built on |
| `evals/` | Prompts and what a good result looks like |

Built for [Crafting UI](https://craftingui.com). The look comes from a reference image of frosted-glass icons (not included here), copied first and then put in the site's blue.
