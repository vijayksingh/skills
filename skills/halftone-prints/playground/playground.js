// The halftone playground. mountPlayground(root, { recipes, photo }) draws it into any element and returns a function
// that takes it down again. playground/index.html mounts it full page; Crafting UI mounts the same file at
// /tooling/halftone. Its styles are scoped under .hp, so it can live inside another site.
//
// The cover floats on a field made of the photo's own colours, pixelated. One glass bar holds the tools, each a pixel
// drawing of what it does. Tools open drawn choices, never bare sliders: presets are pictures of their result, and
// every fine setting is a strip that pictures its whole range (dots growing, ink getting heavier, the ground being
// erased) where you point at the look you want. The brush cuts a subject out of a busy photo; the ink well picks any
// ink and paper; the verdict is a rubber stamp that opens the tool's reasons.

import { printRecipe, unsplash } from '../kit/halftone.js';
import { analyse, recipe } from '../tool/recipe.js';
import { pixelIcon } from './icons.js';
import { loadSegmenter, segment, composite, subjectLight } from './cutout.js';

const FONTS = 'https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Silkscreen&family=IBM+Plex+Mono:wght@400;500&display=swap';
const CREAM = '#f2e7cf', CREAM_INK = '#f3e8cc', COTTON = '#f1e5cb', NEWSPRINT = '#fbf8ee';
const W = 680, H = 961, SCALE = W / 300;   // the cover's canvas; the kit's sizes are for a 300-wide cover
const ASPECT = 424 / 300;

// named inks and papers, in SKILL.md's words. rev: the ground the ink becomes when the print is reversed
const INKS = [
  { name: 'Cobalt', hex: '#2449b8', rev: '#1f45d6' }, { name: 'Terracotta', hex: '#c4582f', rev: '#c4582f' }, { name: 'Olive', hex: '#68772f', rev: '#4f5c24' },
  { name: 'Violet', hex: '#6b44a8', rev: '#4d3184' }, { name: 'Black', hex: '#1c1a17', rev: '#1c1a17' }, { name: 'Indigo', hex: '#1f2d5c', rev: '#1f2d5c' },
  { name: 'Madder', hex: '#a8321f', rev: '#9e2e1c' }, { name: 'Turmeric', hex: '#b07a12', rev: '#e9b23a' }, { name: 'Bagru black', hex: '#2c241d', rev: '#2a221c' },
  { name: 'Cream', hex: CREAM_INK, rev: null }, { name: 'Gold', hex: '#e9b23a', rev: null },
];
const PAPERS = [
  { name: 'Cream', hex: CREAM }, { name: 'Cotton', hex: COTTON }, { name: 'Sand', hex: '#f0dcae' }, { name: 'Newsprint', hex: NEWSPRINT }, { name: 'White', hex: '#ffffff' },
  { name: 'Yellow', hex: '#f2c53a' }, { name: 'Terracotta', hex: '#c4582f' }, { name: 'Cobalt', hex: '#1f45d6' }, { name: 'Indigo', hex: '#1f2d5c' },
  { name: 'Madder', hex: '#9e2e1c' }, { name: 'Night', hex: '#1c1a17' },
];
const VERDICT = { print: 'Print', 'print-with-care': 'With care', reject: 'Reject' };
const REJECTS = [
  { photo: 'photo-1519802772250-a52a9af0eacb', name: 'Holi' },
  { photo: 'photo-1664950809236-1c37eb867899', name: 'Marigold' },
  { photo: 'photo-1677981316525-53d7d56d7a04', name: 'Rickshaw' },
];

const CSS = `
.hp { --accent: #2449b8; --night: #15161f; --glass: rgba(20,21,31,.58); --line: rgba(255,255,255,.11); --text: #eee9df; --soft: #a9a6b6; --cream: #f3ecdc;
  --display: "Instrument Serif", Georgia, serif; --pixel: "Silkscreen", "IBM Plex Mono", monospace; --mono: "IBM Plex Mono", ui-monospace, monospace;
  position: relative; min-height: 100vh; overflow: hidden; color: var(--text); font: 13px/1.45 system-ui, sans-serif; background: var(--night);
  display: grid; grid-template-rows: auto 1fr auto; isolation: isolate; user-select: none; -webkit-user-select: none; }
.hp *, .hp *::before, .hp *::after { box-sizing: border-box; }
:where(.hp) button { font: inherit; color: inherit; border: 0; background: none; padding: 0; cursor: pointer; }
.hp canvas.px { image-rendering: pixelated; }

/* the field: the photo a few dozen pixels across, under a glow of the print's own colour */
.hp-field { position: absolute; inset: 0; z-index: -1; overflow: hidden; }
.hp-field canvas { position: absolute; inset: -4%; width: 108%; height: 108%; image-rendering: pixelated; opacity: .55; }
.hp-field::after { content: ""; position: absolute; inset: 0;
  background: radial-gradient(48% 42% at 50% 46%, color-mix(in srgb, var(--accent) 30%, transparent), transparent 72%),
    radial-gradient(120% 90% at 50% 45%, color-mix(in srgb, var(--night) 55%, transparent) 20%, var(--night) 78%); transition: background .6s; }
.hp-field i { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,.18) 1px, transparent 1px) 0 0 / var(--cell) var(--cell),
  linear-gradient(rgba(0,0,0,.18) 1px, transparent 1px) 0 0 / var(--cell) var(--cell); mix-blend-mode: multiply; opacity: .7; }

/* glass: the bar, the corner buttons, the popovers */
.hp-glass { background: var(--glass); backdrop-filter: blur(16px) saturate(1.4); -webkit-backdrop-filter: blur(16px) saturate(1.4);
  box-shadow: inset 0 0 0 1px var(--line), inset 0 1px 0 rgba(255,255,255,.07), 0 14px 34px rgba(0,0,0,.38); }
.hp-top { display: flex; justify-content: space-between; align-items: flex-start; padding: 16px 18px 0; position: relative; z-index: 8; }
.hp-name { display: flex; gap: 12px; align-items: center; }
.hp-name b { font: 400 13px var(--pixel); letter-spacing: .04em; text-shadow: 0 2px 0 rgba(0,0,0,.35); }
.hp-name b small { display: block; font: 400 10px var(--mono); color: var(--soft); letter-spacing: 0; text-shadow: none; }
.hp-corner { border-radius: 16px; padding: 4px; }

/* a tool: a pixel drawing on glass; it lights up in the print's ink when it is in use */
.hp-tool { position: relative; min-width: 56px; height: 60px; padding: 6px 4px 5px; border-radius: 14px; display: grid; justify-items: center; align-content: space-between; transition: background .18s; }
.hp-tool canvas { image-rendering: pixelated; transition: transform .2s steps(2); }
.hp-tool .lbl { font: 400 8px/1 var(--pixel); letter-spacing: .04em; color: var(--soft); white-space: nowrap; }
.hp-tool[aria-pressed="true"] .lbl { color: #fff; }
.hp-corner .hp-tool { min-width: 44px; height: 44px; padding: 4px; align-content: center; }
.hp-tool:hover { background: rgba(255,255,255,.08); }
.hp-tool:hover canvas { transform: translateY(-2px); }
.hp-tool:active canvas { transform: scale(.9); }
.hp-tool[aria-pressed="true"] { background: color-mix(in srgb, var(--accent) 42%, rgba(255,255,255,.08));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 60%, #fff 20%), 0 0 22px color-mix(in srgb, var(--accent) 55%, transparent); }

.hp-tool.busy canvas { animation: hp-bob .7s steps(2) infinite; }
@keyframes hp-bob { 50% { transform: translateY(-3px); } }
.hp-tool:focus-visible { outline: 2px solid var(--cream); outline-offset: 2px; }
.hp-tool[data-tip]:hover::before, .hp-tool[data-tip]:focus-visible::before { content: attr(data-tip); position: absolute; bottom: calc(100% + 12px); left: 50%; translate: -50% 0; white-space: nowrap;
  padding: 4px 9px; border-radius: 8px; background: #2d3050; color: #fff; font: 400 10px var(--pixel); letter-spacing: .03em; box-shadow: 0 3px 8px rgba(0,0,0,.3); pointer-events: none; z-index: 9; }
.hp-top .hp-tool[data-tip]:hover::before { bottom: auto; top: calc(100% + 12px); }

/* the stage */
.hp-stage { position: relative; display: grid; place-items: center; padding: 10px 0 46px; min-height: 590px; }
.hp-cover { position: relative; width: 340px; aspect-ratio: 300 / 424; border-radius: 4px 13px 13px 4px; overflow: hidden; cursor: grab; touch-action: none;
  box-shadow: 0 2px 3px rgba(0,0,0,.25), 0 30px 60px -12px rgba(0,0,0,.6), 0 0 80px color-mix(in srgb, var(--accent) 28%, transparent); }
.hp-cover.grab { cursor: grabbing; }
.hp-cover.brush { cursor: crosshair; }
.hp-cover canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.hp-cover .next { clip-path: inset(0 0 100% 0); }
.hp-cover .next.go { animation: hp-pull .6s cubic-bezier(.45,.05,.25,1) forwards; }
@keyframes hp-pull { to { clip-path: inset(0 0 0 0); } }
.hp-cover .roller { position: absolute; left: -4px; right: -4px; height: 16px; top: -16px; z-index: 3; pointer-events: none; opacity: 0;
  background: linear-gradient(#3b3833, #8b857c 40%, #2b2925); box-shadow: 0 5px 10px rgba(0,0,0,.4); border-radius: 7px; }
.hp-cover .roller.go { animation: hp-roll .6s cubic-bezier(.45,.05,.25,1) forwards; }
@keyframes hp-roll { 0% { opacity: 1; top: -16px; } 92% { opacity: 1; } 100% { opacity: 0; top: 100%; } }
.hp-cover .paint { z-index: 4; pointer-events: none; image-rendering: pixelated; opacity: 0; transition: opacity .2s; }
.hp-cover.brush .paint { opacity: 1; }
.hp-cover::after { content: ""; position: absolute; inset: 0 auto 0 0; width: 10px; z-index: 2; pointer-events: none; background: linear-gradient(90deg, rgba(0,0,0,.2), rgba(0,0,0,.04) 60%, rgba(255,255,255,.08)); }
.hp-title { position: absolute; left: 27px; top: 29px; z-index: 2; pointer-events: none; transition: color .3s; }
.hp-title .k { font: 600 11px system-ui; letter-spacing: .14em; text-transform: uppercase; opacity: .75; }
.hp-title .n { font: 400 61px/1 var(--display); }
.hp-loupe { position: absolute; z-index: 6; width: 156px; height: 156px; pointer-events: none; opacity: 0; transform: scale(.85);
  transition: opacity .15s, transform .2s cubic-bezier(.3,1.4,.5,1); border-radius: 50%; overflow: hidden; box-shadow: 0 0 0 5px #2d2a26, 0 0 0 7px #8d867a, 0 16px 30px rgba(0,0,0,.45); }
.hp-loupe.on { opacity: 1; transform: scale(1); }
.hp-loupe canvas { width: 100%; height: 100%; }
.hp-loupe::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 32% 28%, rgba(255,255,255,.35), transparent 40%); }
.hp-status { position: absolute; z-index: 7; top: 4px; left: 50%; translate: -50% 0; padding: 6px 12px; border-radius: 10px; font: 400 10px var(--pixel); letter-spacing: .03em; color: var(--cream);
  opacity: 0; transition: opacity .2s; pointer-events: none; white-space: nowrap; }
.hp-status.on { opacity: 1; }
.hp-caption { position: absolute; z-index: 5; left: 50%; bottom: 0; translate: -50% 0; margin: 0; width: max-content; max-width: min(560px, calc(100vw - 32px)); padding: 7px 13px; border-radius: 12px;
  background: rgba(14,15,22,.72); backdrop-filter: blur(10px); box-shadow: inset 0 0 0 1px var(--line); font: 400 11px/1.45 var(--mono); color: var(--cream); text-align: center;
  opacity: 0; transform: translateY(6px); transition: opacity .25s, transform .3s cubic-bezier(.3,1.4,.5,1); pointer-events: none; }
.hp-caption.on { opacity: 1; transform: none; }
.hp-caption b { font: 400 10px var(--pixel); letter-spacing: .03em; color: #fff; margin-right: 6px; }
.hp-caption i { font-style: normal; color: var(--soft); }
.hp-caption.quiet { color: #ffd27a; }

/* the rubber stamp */
.hp-stamp { position: absolute; z-index: 5; padding: 8px 13px 7px; border: 3px solid var(--st); border-radius: 8px; color: var(--st); font: 400 17px var(--pixel); letter-spacing: .06em;
  text-transform: uppercase; transform: translate(150px, 186px) rotate(-12deg); background: color-mix(in srgb, var(--night) 40%, transparent); backdrop-filter: blur(2px);
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--st) 35%, transparent); transition: transform .25s cubic-bezier(.3,1.6,.5,1); }
.hp-stamp:hover { transform: translate(150px, 180px) rotate(-8deg) scale(1.05); }
.hp-stamp small { display: block; font: 400 9px var(--mono); letter-spacing: .02em; text-transform: none; opacity: .8; }
.hp-stamp.thunk { animation: hp-thunk .42s cubic-bezier(.2,1.6,.4,1); }
@keyframes hp-thunk { from { transform: translate(150px, 186px) rotate(-12deg) scale(1.8); opacity: 0; } }

/* the bar */
.hp-dock { position: relative; z-index: 7; display: grid; justify-items: center; padding: 0 12px 18px; }
.hp-bar { display: flex; align-items: center; gap: 2px; padding: 6px; border-radius: 22px; }
.hp-bar .sep { width: 1px; height: 28px; margin: 0 6px; background: var(--line); }

/* popovers */
.hp-pop { position: absolute; z-index: 8; left: 50%; bottom: calc(100% + 4px); translate: -50% 0; width: max-content; max-width: min(640px, calc(100vw - 24px));
  padding: 14px 16px 16px; border-radius: 20px; animation: hp-popin .22s cubic-bezier(.3,1.5,.5,1); }
@media (min-width: 1100px) { .hp-pop:not(.hp-wide) { left: 24px; translate: none; bottom: calc(100% + 18px); max-width: min(560px, calc(50vw - 200px)); } }
@keyframes hp-popin { from { opacity: 0; transform: translateY(8px) scale(.96); } }
.hp-pop h4 { margin: 0 0 10px; font: 400 11px var(--pixel); letter-spacing: .04em; color: var(--cream); display: flex; justify-content: space-between; gap: 16px; align-items: baseline; }
.hp-pop h4 em { font: 400 10px var(--mono); font-style: normal; letter-spacing: 0; color: var(--soft); }
.hp-pop h5 { margin: 14px 0 7px; font: 400 9.5px var(--pixel); letter-spacing: .04em; color: var(--soft); }
.hp-opts { display: flex; gap: 6px; flex-wrap: wrap; }
.hp-opt { display: grid; justify-items: center; gap: 6px; padding: 6px; border-radius: 12px; transition: background .15s, transform .2s cubic-bezier(.3,1.6,.5,1); }
.hp-opt:hover { background: rgba(255,255,255,.07); transform: translateY(-2px); }
.hp-opt[aria-pressed="true"] { background: rgba(255,255,255,.13); box-shadow: inset 0 0 0 2px rgba(255,255,255,.6); }
.hp-opt canvas { display: block; border-radius: 10px; width: 56px; height: 56px; }
.hp-opt canvas.px { width: auto; height: auto; border-radius: 0; }
.hp-opt canvas.thumb { width: 56px; height: 80px; border-radius: 6px; }
.hp-opt span { font: 400 9.5px var(--pixel); letter-spacing: .03em; }
.hp-opt:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
/* a range picture: the whole range drawn, a notch where you are; point at the look you want */
.hp-scrub { position: relative; display: grid; gap: 5px; margin-top: 4px; touch-action: none; }
.hp-scrub .lab { display: flex; justify-content: space-between; font: 400 9.5px var(--pixel); letter-spacing: .03em; color: var(--soft); }
.hp-scrub .lab b { font-weight: 400; color: var(--cream); }
.hp-scrub .pic { position: relative; height: 40px; border-radius: 8px; overflow: hidden; cursor: ew-resize; box-shadow: inset 0 0 0 1px var(--line); }
.hp-scrub .pic canvas { width: 100%; height: 100%; display: block; }
.hp-scrub .notch { position: absolute; top: -3px; bottom: -3px; width: 4px; margin-left: -2px; background: #fff; box-shadow: 0 0 0 2px rgba(0,0,0,.55); border-radius: 2px; pointer-events: none; }
.hp-scrub .ends { display: flex; justify-content: space-between; font: 400 9px var(--mono); color: var(--soft); }
.hp-scrub:focus-visible .pic { outline: 2px solid #fff; outline-offset: 2px; }
.hp-pad { position: relative; width: 170px; aspect-ratio: 300 / 424; border-radius: 10px; overflow: hidden; touch-action: none; box-shadow: inset 0 0 0 1px var(--line); }
.hp-pad > canvas { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; filter: brightness(.45) saturate(.7); }
.hp-pad .win { position: absolute; border: 2px solid #fff; border-radius: 4px; cursor: grab; overflow: hidden; box-shadow: 0 0 0 999px rgba(0,0,0,.2); touch-action: none; }
.hp-pad .win canvas { position: absolute; }
.hp-pad .win::after { content: "Mira"; position: absolute; left: 7%; top: 5%; font: 400 15px var(--display); color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.5); }
.hp-pad .fade { position: absolute; left: 0; right: 0; top: 0; background: linear-gradient(rgba(251,248,238,.92), rgba(251,248,238,.92) 70%, transparent); pointer-events: none; }
.hp-pad .fadeline { position: absolute; left: -2px; right: -2px; height: 14px; margin-top: -7px; cursor: ns-resize; touch-action: none; }
.hp-pad .fadeline::after { content: ""; position: absolute; left: 0; right: 0; top: 6px; height: 2px; background: #fff; box-shadow: 0 0 0 1px rgba(0,0,0,.5); }
.hp-row2 { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
.hp-zoom { display: grid; gap: 8px; }
.hp-zoom button { width: 44px; height: 44px; border-radius: 12px; background: rgba(255,255,255,.08); font: 400 18px var(--pixel); color: #fff; box-shadow: inset 0 0 0 1px var(--line); }
.hp-zoom button:hover { background: rgba(255,255,255,.16); }
.hp-zoom output { text-align: center; font: 400 10px var(--pixel); color: var(--soft); }
.hp-wheel { position: relative; width: 104px; height: 104px; flex: none; border-radius: 50%; cursor: grab; touch-action: none; box-shadow: 0 0 0 3px #3a3d5c, 0 0 0 5px #5d6189; }
.hp-wheel canvas { width: 100%; height: 100%; border-radius: 50%; }
.hp-wheel .notch { position: absolute; left: 50%; top: -9px; width: 4px; height: 14px; translate: -50% 0; background: #fff; border-radius: 2px; transform-origin: 50% 61px; }
.hp-wheel:focus-visible { outline: 2px solid #fff; outline-offset: 6px; }
/* colour */
.hp-tabs { display: inline-flex; gap: 2px; padding: 3px; border-radius: 11px; background: rgba(255,255,255,.07); margin-bottom: 4px; }
.hp-tabs button { display: flex; gap: 7px; align-items: center; padding: 5px 10px 5px 6px; border-radius: 8px; font: 400 9.5px var(--pixel); color: var(--soft); }
.hp-tabs button i { width: 14px; height: 14px; border-radius: 4px; box-shadow: inset 0 0 0 1px rgba(0,0,0,.25); }
.hp-tabs button[aria-pressed="true"] { background: rgba(255,255,255,.14); color: var(--cream); }
.hp-drops { display: flex; flex-wrap: wrap; gap: 7px; }
.hp-drop { width: 28px; height: 28px; border-radius: 50% 50% 50% 4px; rotate: -45deg; box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.25), 0 2px 4px rgba(0,0,0,.25); transition: transform .2s cubic-bezier(.3,1.6,.5,1); }
.hp-drop:hover { transform: scale(1.15); }
.hp-drop[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--night), 0 0 0 4px #fff; }
.hp-drop:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.hp-grid { display: grid; grid-template-columns: repeat(19, 15px); gap: 2px; }
.hp-grid button { width: 15px; height: 15px; border-radius: 3px; }
.hp-grid button:hover { transform: scale(1.35); box-shadow: 0 0 0 2px #fff; position: relative; z-index: 1; }
.hp-exact { display: flex; gap: 8px; align-items: center; margin-top: 10px; font: 400 10px var(--mono); color: var(--soft); }
.hp-exact label { position: relative; width: 34px; height: 24px; border-radius: 7px; overflow: hidden; box-shadow: inset 0 0 0 1px var(--line); cursor: pointer; }
.hp-exact input[type=color] { position: absolute; inset: -6px; width: 50px; height: 40px; border: 0; padding: 0; cursor: pointer; }
.hp-exact input[type=text] { width: 84px; padding: 5px 7px; border-radius: 7px; border: 0; background: rgba(255,255,255,.08); color: var(--cream); font: 400 11px var(--mono); box-shadow: inset 0 0 0 1px var(--line); user-select: text; }
.hp-note { margin: 8px 0 0; font: 400 10px/1.5 var(--mono); color: var(--soft); max-width: 340px; }
.hp-note b { color: var(--cream); font-weight: 500; }
.hp-act { display: inline-flex; gap: 6px; align-items: center; padding: 6px 10px; border-radius: 9px; background: rgba(255,255,255,.08); box-shadow: inset 0 0 0 1px var(--line); font: 400 9.5px var(--pixel); color: var(--cream); }
.hp-act:hover { background: rgba(255,255,255,.15); }

/* the ticket (from the stamp) */
.hp-ticket { width: min(380px, calc(100vw - 24px)); padding: 18px 18px 16px; background: #fbf8f1; color: #34302a; border-radius: 4px; font: 12px/1.55 var(--mono); box-shadow: 0 20px 40px rgba(0,0,0,.5); user-select: text; -webkit-user-select: text;
  -webkit-mask: radial-gradient(circle at 6px 0, transparent 4.5px, #000 5px) -6px 0 / 12px 100% repeat-x; mask: radial-gradient(circle at 6px 0, transparent 4.5px, #000 5px) -6px 0 / 12px 100% repeat-x; }
.hp-ticket h3 { margin: 0 0 8px; font: 400 26px/1 var(--display); color: #1d1b18; }
.hp-ticket ol { margin: 0; padding-left: 18px; list-style: decimal; max-height: 260px; overflow: auto; } .hp-ticket li { margin: 0 0 6px; }
.hp-ticket li.warn { color: #8a5d0c; } .hp-ticket li.rej { color: #b8321b; }
.hp-ticket .strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-top: 12px; }
.hp-ticket .strip canvas { width: 100%; aspect-ratio: 300 / 424; image-rendering: pixelated; display: block; border-radius: 3px; }
.hp-ticket .strip span { display: block; text-align: center; font: 400 8.5px var(--pixel); color: #7b7468; margin-top: 3px; }
.hp-ticket .changed { margin: 0 0 8px; color: #7b7468; font-size: 11px; }
.hp-ticket .onfile { margin-top: 10px; display: flex; gap: 6px; flex-wrap: wrap; }
.hp-ticket .onfile button { padding: 5px 9px; border-radius: 6px; background: #ece5d6; font: 400 9.5px var(--pixel); }
.hp-ticket .onfile button:hover { background: #e0d6c2; }

/* photos (from the photo button) */
.hp-photos { display: grid; grid-template-columns: repeat(auto-fill, minmax(46px, 1fr)); gap: 8px; width: min(520px, calc(100vw - 56px)); }
.hp-photos button { position: relative; aspect-ratio: 300 / 424; border-radius: 8px; overflow: hidden; box-shadow: inset 0 0 0 1px var(--line); transition: transform .2s cubic-bezier(.3,1.6,.5,1); }
.hp-photos button:hover { transform: translateY(-3px); }
.hp-photos button[aria-pressed="true"] { box-shadow: 0 0 0 3px #fff; }
.hp-photos canvas { width: 100%; height: 100%; image-rendering: pixelated; display: block; }
.hp-photos .no::after { content: "✕"; position: absolute; right: 3px; top: 1px; font: 400 9px var(--pixel); color: #ff7a5c; }
.hp-photos .own { display: grid; place-items: center; background: rgba(255,255,255,.08); font: 400 8px var(--pixel); color: var(--soft); text-align: center; padding: 4px; aspect-ratio: 300 / 424; border-radius: 8px; cursor: pointer; }
.hp-photos .own input { display: none; }
.hp-poptop { top: calc(100% + 10px); left: 0; bottom: auto; translate: none; }
.hp-toast { position: absolute; left: 50%; top: 18px; translate: -50% 0; z-index: 20; padding: 7px 14px; border-radius: 10px; background: #fff; color: #1d1b18; font: 400 10px var(--pixel); letter-spacing: .03em;
  opacity: 0; transform: translateY(-8px); transition: opacity .2s, transform .25s cubic-bezier(.3,1.5,.5,1); pointer-events: none; }
.hp-toast.on { opacity: 1; transform: none; }
.hp.dragover .hp-cover { box-shadow: 0 0 0 4px #fff, 0 30px 60px -12px rgba(0,0,0,.6); }
@media (max-width: 760px) {
  .hp-cover { width: 300px; } .hp-stamp, .hp-stamp:hover { transform: translate(110px, 170px) rotate(-12deg) scale(.85); } .hp-stage { min-height: 500px; }
  .hp-bar { max-width: calc(100vw - 16px); overflow-x: auto; scrollbar-width: none; } .hp-bar::-webkit-scrollbar { display: none; }
  .hp-tool { flex: none; min-width: 50px; } .hp-caption { bottom: auto; top: 0; } .hp-stage { padding-top: 40px; } .hp-tool[data-tip]:hover::before { display: none; } .hp-name b small { display: none; } }
@media (prefers-reduced-motion: reduce) { .hp *, .hp *::before, .hp *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;

const HTML = `
<div class="hp-field" data-r="field"><canvas width="24" height="34" data-r="mosaic"></canvas><i></i></div>
<div class="hp-toast" data-r="toast" role="status" aria-live="polite"></div>
<header class="hp-top">
  <div class="hp-name" style="position:relative">
    <div class="hp-corner hp-glass"><button class="hp-tool" type="button" data-r="photoTile" data-tip="Photos  P" aria-label="Choose a photo"></button></div>
    <b>Halftone<small>a print shop for notebook covers</small></b>
    <div data-r="photoPop"></div>
  </div>
  <div class="hp-corner hp-glass"><button class="hp-tool" type="button" data-r="copyTile" data-tip="Copy recipe  C" aria-label="Copy the recipe"></button></div>
</header>
<main class="hp-stage" data-r="stage">
  <div class="hp-status hp-glass" data-r="status"></div>
  <div class="hp-cover" data-r="cover" aria-label="The printed cover. Drag to move the picture, scroll to zoom.">
    <canvas width="${W}" height="${H}" data-r="cv"></canvas><canvas class="next" width="${W}" height="${H}" data-r="cv2"></canvas><div class="roller" data-r="roller"></div>
    <div class="hp-title" data-r="title"><div class="k">maths</div><div class="n">Mira</div></div>
    <canvas class="paint" width="170" height="240" data-r="paint"></canvas>
  </div>
  <button class="hp-stamp" type="button" data-r="stamp" aria-label="Why the tool chose this"></button>
  <p class="hp-caption" data-r="caption" role="status" aria-live="polite"></p>
  <div class="hp-loupe" data-r="loupe" aria-hidden="true"><canvas width="312" height="312" data-r="lc"></canvas></div>
</main>
<footer class="hp-dock" data-r="dock">
  <div data-r="pop"></div>
  <div class="hp-bar hp-glass" data-r="bar" role="toolbar" aria-label="Print tools"></div>
</footer>
`;

const lum = (h) => { if (!h) return 1; const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (r, g, b) => '#' + [r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
const titleColour = (r) => (r.config.inverse || lum(r.config.ground) < 0.45) ? '#f3ecdc' : r.kind === 'retro' ? '#231f20' : r.config.ink;
const accentOf = (r) => r.kind === 'retro' ? '#d9478a' : r.config.inverse ? r.config.ground : r.config.ink;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const r2 = (v) => Math.round(v * 100) / 100;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tag = (c, cls) => { c.classList.add(...cls.split(' ')); return c; };
function hsl(h, s, l) { const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return hex(f(0) * 255, f(8) * 255, f(4) * 255); }

// a patch of real halftone: the kit's dot-shaped threshold over a tone function. cellAt lets the dot size vary across.
function dots(c, { cell, cellAt, angle = 45, ink, ground, tone, round = true, mis = 0, misAt, misK = 0.35, misKAt }) {
  const g = c.getContext('2d'), w = c.width, h = c.height, im = g.createImageData(w, h), d = im.data;
  const A = angle * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A), ic = rgb(ink), gc = rgb(ground);
  // a cell size that changes across: integrate 1/cell so the dots stay round while they grow
  const phase = new Float32Array(w + 40); if (cellAt) { let p = 0; for (let x = 0; x < w + 40; x++) { phase[x] = p; p += 1 / cellAt(Math.min(1, x / w)); } }
  const at = (x, y) => { const cx = Math.max(0, Math.round(x)); const cs = cellAt ? cellAt(Math.min(1, cx / w)) : cell;
    const ux = cellAt ? phase[Math.min(cx, w + 39)] * cs : x, u = (ux * ca + y * sa) / cs, v = (-ux * sa + y * ca) / cs;
    const s = 0.5 - 0.25 * (Math.cos(6.2832 * u) + Math.cos(6.2832 * v)); return clamp((tone(x / w, y / h) - s) / 0.1 + 0.5, 0, 1); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = at(x, y); const ms = misAt ? misAt(x / w) : mis, mk = misKAt ? misKAt(x / w) : misK; if (ms) a = Math.min(1, a + at(x - ms, y - ms) * mk * (1 - a));
    const q = (y * w + x) * 4; for (let k = 0; k < 3; k++) d[q + k] = gc[k] + (ic[k] - gc[k]) * a; d[q + 3] = 255; }
  g.putImageData(im, 0, 0);
  if (round) { g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
  return c;
}

/** recipes: the approved list (examples/recipes.json). photo: an Unsplash photo id to open first. */
export function mountPlayground(root, { recipes, photo } = {}) {
  if (!document.querySelector(`link[href="${FONTS}"]`)) document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${FONTS}">`);
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  root.classList.add('hp'); root.innerHTML = HTML;
  const $ = (r) => root.querySelector(`[data-r="${r}"]`);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = root.halftone = { source: null, im: null, photo: null, metrics: null, auto: null, current: null, ready: false, altsDone: true, open: null, cut: null, brush: false, colourTab: 'ink' };
  const off = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); off.push(() => el.removeEventListener(ev, fn, opt)); };
  const photos = [...new Map(recipes.slice().reverse().map((r) => [r.photo, r])).values()].reverse();
  let tt; const toast = (t) => { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1800); };
  const status = (t) => { const el = $('status'); if (t) { el.textContent = t; el.classList.add('on'); } else el.classList.remove('on'); };

  // ---- photos
  const loadImage = (src) => new Promise((ok, no) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = no; im.src = src; });
  async function loadPhoto(ph) { state.photo = ph; start(await loadImage(unsplash(ph))); }
  async function loadFile(f) { if (!f || !f.type.startsWith('image/')) return; state.photo = null; start(await loadImage(URL.createObjectURL(f))); }
  on(window, 'dragover', (e) => { e.preventDefault(); root.classList.add('dragover'); });
  on(window, 'dragleave', (e) => { if (!e.relatedTarget) root.classList.remove('dragover'); });
  on(window, 'drop', (e) => { e.preventDefault(); root.classList.remove('dragover'); loadFile(e.dataTransfer.files[0]); });

  function coverFit(c, im) { const g = c.getContext('2d'), iw = im.naturalWidth, ih = im.naturalHeight, k = Math.max(c.width / iw, c.height / ih); g.imageSmoothingQuality = 'high'; g.drawImage(im, (c.width - iw * k) / 2, (c.height - ih * k) / 2, iw * k, ih * k); return c; }
  function start(im) {
    state.source = im; state.cut = null; state.brush = false; setImage(im); closePop();
    coverFit($('mosaic'), im); $('field').style.setProperty('--cell', `${100 / 24 * 1.08}%`);
    const pt = $('photoTile'); pt.innerHTML = ''; const th = coverFit(canvas(12, 17), im); th.className = 'px'; th.style.cssText = 'width:28px;height:40px;border-radius:5px'; pt.appendChild(th);
  }
  // the image being printed: the photo, or the photo with its subject cut out
  function setImage(im) { prevFrame = null; state.im = im; state.metrics = analyse(im); state.auto = recipe(state.metrics); setRecipe(structuredClone(state.auto), { pull: true }); }

  // ---- printing: rough while you drag, a roller pass when the print itself changes
  const cv = $('cv'), cv2 = $('cv2'), roller = $('roller'), fast = canvas(W / 2, H / 2);
  const print = (target, r, scale) => { const g = target.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, target.width, target.height); printRecipe(g, target.width, target.height, state.im, r, { scale }); };
  let queued = false, rough = false, pullT, lastKeys = null;
  function draw({ pull = false, quick = false } = {}) {
    rough = quick; if (!quick && !pending && lastKeys) { pending = { keys: lastKeys }; lastKeys = null; }
    if (pull && !reduced) {
      print(cv2, state.current, SCALE); measure(cv2); cv2.classList.remove('go'); roller.classList.remove('go'); void cv2.offsetWidth; cv2.classList.add('go'); roller.classList.add('go');
      clearTimeout(pullT); pullT = setTimeout(() => { cv.getContext('2d').drawImage(cv2, 0, 0); cv2.classList.remove('go'); roller.classList.remove('go'); }, 620); return;
    }
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false;
      if (rough) { print(fast, state.current, SCALE / 2); const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.drawImage(fast, 0, 0, W, H); } else { print(cv, state.current, SCALE); measure(cv); }
      state.drawn = (state.drawn || 0) + 1; });
  }
  // ---- feedback: after every change, say what changed and how much of the cover it moved; if it barely moved, say why
  const NAMES = { cell: 'Dot size', angle: 'Screen angle', mis: 'Register', gamma: 'Weight', depth: 'Depth', detail: 'Edges', keyTol: 'Key', key: 'Key out', contrast: 'Contrast',
    kFrom: 'Black', misStrength: 'Second pass', clearTop: 'Title room', zoom: 'Zoom', ax: 'Crop', ay: 'Crop', ink: 'Ink', ground: 'Paper', paper: 'Paper', inverse: 'Reverse', field: 'Motifs', weave: 'Weave' };
  const FMT = { cell: (v) => `${(+v).toFixed(1)} px`, angle: (v) => `${Math.round(v)}°`, mis: (v) => `${(+v).toFixed(1)} px slip`, misStrength: (v) => `${Math.round(v * 100)}% ink`, zoom: (v) => `${(+v).toFixed(2)}×`,
    inverse: (v) => (v ? 'on: light ink on a dark ground' : 'off: dark ink on paper'), field: (v) => (v ? 'on' : 'off'), weave: (v) => (v ? 'on' : 'off'), key: (v) => (v ? (+v).toFixed(2) : 'off') };
  const why = (k) => {
    const m = state.metrics, keyed = m.subject.keyed;
    if (k === 'keyTol' || k === 'key') return keyed ? (m.bgSpread < 0.03 ? 'its ground is already one clean colour, so there is little left for the key to take' : 'the key only reaches colours close to the ground') : 'it has no flat ground to erase. Cut the subject out with the brush first';
    if (k === 'mis' || k === 'misStrength') return (C().misStrength ?? 0.16) < 0.3 ? 'the second pass is only a faint ghost. Turn up its ink with the Second pass strip' : ((C().mis ?? 1) < 0.5 ? 'the second pass sits right on the first. Slip it further' : 'it only shows along edges; this photo has few');
    if (k === 'kFrom') return 'black only lands in the deepest shadows, and this photo has few';
    if (k === 'detail') return 'this photo has little fine detail for the edges to sharpen';
    if (k === 'field' || k === 'weave') return 'motifs only go in empty ground clear of the subject and the title, and there is little here';
    if (k === 'angle' || k === 'cell') return 'the dots changed but the overall tone did not. Look through the loupe';
    if (k === 'clearTop') return 'the top of this photo is already empty';
    return 'the print was already close to this';
  };
  let prevFrame = null, pending = null;
  const frame = (src) => { const d = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, src.width, src.height).data, out = new Uint8Array(src.width * src.height);   // full size, so thin edges count
    for (let i = 0; i < out.length; i++) out[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) | 0; return out; };
  function measure(src) {
    const now = frame(src), before = prevFrame; prevFrame = now; if (!before || !pending) return;
    let flip = 0; for (let i = 0; i < now.length; i++) if (Math.abs(now[i] - before[i]) > 60) flip++;
    const pct = (flip / now.length) * 100, p = pending; pending = null; caption(p, pct);
  }
  let capT;
  function caption(p, pct) {
    const el = $('caption'), quiet = pct < 0.6 && p.keys && !p.keys.some((k) => ['ink', 'ground', 'paper', 'inverse'].includes(k));
    const k = p.keys?.find((x) => x !== 'cell' && x !== 'ground') || p.keys?.[0], name = p.label || NAMES[k] || 'Print', v = k && C()[k], val = p.label ? '' : (FMT[k] ? FMT[k](v) : typeof v === 'number' ? (+v).toFixed(2) : v ?? '');
    el.classList.toggle('quiet', quiet);
    el.innerHTML = `<b>${name}</b> ${val ? `${val} · ` : ''}${quiet ? `barely changes this photo: ${why(k)}.` : `<i>${pct < 1 ? 'under 1' : Math.round(pct)}% of the cover changed</i>`}`;
    el.classList.add('on'); clearTimeout(capT); capT = setTimeout(() => el.classList.remove('on'), quiet ? 6500 : 3200);
  }
  const note = (keys, label) => { pending = { keys, label }; };

  function setRecipe(r, { pull = false } = {}) {
    state.current = r; root.style.setProperty('--accent', accentOf(r)); $('title').style.color = titleColour(r);
    showBar(); showStamp(); draw({ pull }); if (state.open && !['ticket', 'photos'].includes(state.open)) openPop(state.open, true);
  }
  const C = () => state.current.config, retro = () => state.current.kind === 'retro';
  const setConfig = (patch, { pull = false, quick = false, label = null } = {}) => { if (!quick) note(Object.keys(patch), label); else lastKeys = Object.keys(patch); Object.assign(C(), patch); for (const k in patch) if (patch[k] === undefined) delete C()[k];
    root.style.setProperty('--accent', accentOf(state.current)); $('title').style.color = titleColour(state.current); draw({ pull, quick }); showStamp(); };

  // ---- the bar
  const TOOLS = [
    { id: 'cut', icon: 'brush', tip: 'Cut out the subject  X', keep: 'c', lbl: 'Cut out' },
    { id: 'colour', icon: 'well', tip: 'Ink and paper  I', keep: 'cdp', lbl: 'Ink' },
    { sep: true },
    { id: 'frame', icon: 'frame', tip: 'Frame  F', lbl: 'Frame' },
    { id: 'screen', icon: 'screen', tip: 'Dot screen  S', lbl: 'Dots' },
    { id: 'press', icon: 'press', tip: 'Press  R', lbl: 'Press' },
    { id: 'eraser', icon: 'eraser', tip: 'Erase the ground  E', lbl: 'Erase' },
    { id: 'register', icon: 'register', tip: 'Register  G', oneInk: true, keep: 'cmv', lbl: 'Register' },
    { id: 'black', icon: 'black', tip: 'Black  K', retro: true, lbl: 'Black' },
    { sep: true },
    { id: 'reverse', icon: 'reverse', tip: 'Reverse  V', oneInk: true, lbl: 'Reverse' },
    { id: 'block', icon: 'block', tip: 'Block print  B', oneInk: true, keep: 'r', lbl: 'Block' },
    { id: 'retro', icon: 'rosette', tip: 'Four colour  4', keep: 'cmyK', lbl: 'CMYK' },
    { sep: true },
    { id: 'undo', icon: 'undo', tip: 'The tool\'s pick  U', lbl: 'Reset' },
  ];
  function showBar() {
    const bar = $('bar'), c = C(); bar.innerHTML = '';
    for (const t of TOOLS) {
      if (t.sep) { bar.insertAdjacentHTML('beforeend', '<div class="sep"></div>'); continue; }
      if ((t.retro && !retro()) || (t.oneInk && retro())) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hp-tool'; b.dataset.tip = t.tip; b.dataset.tool = t.id; b.setAttribute('aria-label', t.tip.replace(/\s+\S$/, ''));
      const pressed = t.id === 'reverse' ? !!c.inverse : t.id === 'retro' ? retro() : t.id === 'block' ? (!!c.field || !!c.weave || state.open === 'block') : t.id === 'cut' ? (state.brush || !!state.cut) : state.open === t.id;
      b.setAttribute('aria-pressed', String(!!pressed));
      b.appendChild(pixelIcon(t.icon, { css: 3, mono: '#f3ecdc', keep: t.keep || '', tint: t.id === 'colour' ? (retro() ? '#d9478a' : c.ink) : t.id === 'cut' ? '#7ee0a0' : undefined, tint2: t.id === 'colour' ? (retro() ? (c.paper || NEWSPRINT) : c.ground) : undefined }));
      b.insertAdjacentHTML('beforeend', `<span class="lbl">${t.lbl}</span>`); b.onclick = () => tool(t.id); bar.appendChild(b);
    }
  }
  function tool(id) {
    const c = C();
    if (id === 'reverse') { if (!retro()) reverse(); return; }
    if (id === 'retro') { note(null, retro() ? 'One ink' : 'Four colour'); if (retro()) setRecipe(structuredClone(recipe(state.metrics, { style: 'one-ink' })), { pull: true }); else setRecipe(structuredClone(recipe(state.metrics, { style: 'retro' })), { pull: true }); return; }
    if (id === 'undo') { note(null, 'Back to the tool\'s pick'); setRecipe(structuredClone(state.auto), { pull: true }); return; }
    if (id === 'cut') { if (state.open === 'cut') { closePop(); return; } openPop('cut'); return; }
    if (state.open === id) closePop(); else openPop(id);
  }
  function reverse() {
    const c = C(), named = INKS.find((k) => k.hex === c.ink && k.rev);
    if (!c.inverse) setConfig({ ground: named ? named.rev : c.ink, ink: CREAM_INK, inverse: true }, { pull: true });
    else { const back = INKS.find((k) => k.rev === c.ground); setConfig({ ink: back ? back.hex : c.ground, ground: c.field ? COTTON : CREAM, inverse: false }, { pull: true }); }
    showBar();
  }

  // ---- popovers
  function closePop() { state.open = null; if (state.brush) setBrush(false); $('pop').innerHTML = ''; $('photoPop').innerHTML = ''; if (state.current) showBar(); }
  const opt = (label, cnv, pressed, act) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'hp-opt'; b.setAttribute('aria-pressed', String(!!pressed));
    b.append(cnv); b.insertAdjacentHTML('beforeend', `<span>${label}</span>`); b.onclick = act; return b; };
  const row = () => { const d = document.createElement('div'); d.className = 'hp-opts'; return d; };
  const h5 = (t) => { const e = document.createElement('h5'); e.textContent = t; return e; };

  // a range picture: paint(canvas) draws the whole range from left (from) to right (to); you point at the look you want
  function scrub({ label, from, to, value, fmt = (v) => v.toFixed(2), ends = ['', ''], paint, set, w = 300 }) {
    const el = document.createElement('div'); el.className = 'hp-scrub'; el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', label);
    el.innerHTML = `<div class="lab"><span>${label}</span><b></b></div><div class="pic"><div class="notch"></div></div><div class="ends"><span>${ends[0]}</span><span>${ends[1]}</span></div>`;
    el.style.width = `${w}px`; const pic = el.querySelector('.pic'), notch = el.querySelector('.notch'), val = el.querySelector('b');
    const cnv = canvas(w * 2, 80); pic.prepend(cnv); paint(cnv);
    let v = value; const show = () => { const t = (v - from) / (to - from); notch.style.left = `${clamp(t, 0, 1) * 100}%`; val.textContent = fmt(v); el.setAttribute('aria-valuenow', v); };
    const at = (e) => { const rc = pic.getBoundingClientRect(); return from + clamp((e.clientX - rc.left) / rc.width, 0, 1) * (to - from); };
    let down = false;
    on(pic, 'pointerdown', (e) => { down = true; pic.setPointerCapture(e.pointerId); v = at(e); show(); set(v, true); });
    on(pic, 'pointermove', (e) => { if (!down) return; v = at(e); show(); set(v, true); });
    const up = () => { if (!down) return; down = false; set(v, false); }; on(pic, 'pointerup', up); on(pic, 'pointercancel', up);
    on(el, 'keydown', (e) => { const step = (to - from) / 20; if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = clamp(v + step, Math.min(from, to), Math.max(from, to)); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = clamp(v - step, Math.min(from, to), Math.max(from, to)); else return; e.preventDefault(); show(); set(v, false); });
    show(); return el;
  }
  const inkGround = () => retro() ? ['#231f20', C().paper || NEWSPRINT] : [C().ink, C().ground];

  function openPop(id, refresh = false) {
    if (id !== 'cut' && state.brush) setBrush(false);
    state.open = id; const box = $('pop'); box.innerHTML = ''; $('photoPop').innerHTML = '';
    const pop = document.createElement('div'); pop.className = 'hp-pop hp-glass'; pop.setAttribute('role', 'dialog');
    const c = C(), R = retro(), [ink, ground] = inkGround();

    if (id === 'cut') {
      pop.innerHTML = '<h4>Cut out the subject <em>paint over it on the cover</em></h4>';
      setBrush(true);
      const r = row();
      for (const [keep, label, col] of [[true, 'Keep', '#7ee0a0'], [false, 'Leave out', '#ff7a5c']]) {
        const ic = pixelIcon('brush', { css: 4, tint: col });
        r.appendChild(opt(label, ic, state.brushKeep === keep || (state.brushKeep === undefined && keep), () => { state.brushKeep = keep; openPop('cut', true); }));
      }
      pop.appendChild(r);
      pop.appendChild(h5('Lay it on'));
      const g = row(), sl = state.cut?.light ?? 0.4;
      for (const [k, label, colr] of [['auto', 'Auto', null], ['paper', 'Paper', '#ffffff'], ['night', 'Night', '#0e0e10']]) {
        const sw = canvas(56, 56), sg = sw.getContext('2d'); const fill = colr || (sl > 0.55 ? '#0e0e10' : '#ffffff'); sg.fillStyle = fill; sg.fillRect(0, 0, 56, 56);
        sg.fillStyle = fill === '#ffffff' ? '#7d756a' : '#d8cfbf'; sg.beginPath(); sg.ellipse(28, 34, 11, 16, 0, 0, 7); sg.fill(); sg.beginPath(); sg.arc(28, 15, 7, 0, 7); sg.fill();
        g.appendChild(opt(label, sw, (state.cutGround || 'auto') === k, () => { state.cutGround = k; if (state.cut) recut(); openPop('cut', true); }));
      }
      pop.appendChild(g);
      const note = document.createElement('p'); note.className = 'hp-note'; note.dataset.r = 'cutnote';
      note.innerHTML = state.cut ? `<b>Cut.</b> ${state.cut.strokes.length} stroke${state.cut.strokes.length === 1 ? '' : 's'}. Paint more to add to it; switch to <b>Leave out</b> (or hold Alt) to take parts away.` : 'Paint a line or two over the subject. Hold <b>Alt</b> to paint what to leave out. The first cut loads the cutter (about 30 MB, once).';
      pop.appendChild(note);
      if (state.cut) { const b = document.createElement('button'); b.type = 'button'; b.className = 'hp-act'; b.textContent = 'Put the background back'; b.style.marginTop = '10px';
        b.onclick = () => { state.cut = null; paintStrokes(); setImage(state.source); openPop('cut', true); toast('Background back'); }; pop.appendChild(b); }
      loadSegmenter().catch(() => {});
    }
    if (id === 'colour') {
      pop.classList.add('hp-wide');
      const tab = R ? 'paper' : state.colourTab;
      pop.innerHTML = `<h4>Ink and paper <em>${R ? 'four colour uses process inks; pick the paper' : 'named inks, the photo\'s own colours, or any colour'}</em></h4>`;
      const tabs = document.createElement('div'); tabs.className = 'hp-tabs';
      for (const [k, label, col] of [['ink', 'Ink', R ? '#231f20' : c.ink], ['paper', 'Paper', R ? (c.paper || NEWSPRINT) : c.ground]]) {
        const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === k)); b.innerHTML = `<i style="background:${col}"></i>${label}`; if (R && k === 'ink') b.disabled = true, b.style.opacity = .4;
        b.onclick = () => { state.colourTab = k; openPop('colour', true); }; tabs.appendChild(b);
      }
      pop.appendChild(tabs);
      const current = tab === 'ink' ? c.ink : (R ? (c.paper || NEWSPRINT) : c.ground);
      const apply = (h, quick) => { if (tab === 'ink') setConfig({ ink: h }, { pull: !quick, quick }); else if (R) setConfig({ paper: h }, { pull: !quick, quick }); else setConfig({ ground: h }, { pull: !quick, quick }); showBar(); if (!quick) openPop('colour', true); };
      const drops = (list) => { const d = document.createElement('div'); d.className = 'hp-drops'; for (const k of list) { const b = document.createElement('button'); b.type = 'button'; b.className = 'hp-drop'; b.title = k.name; b.setAttribute('aria-label', k.name);
        b.style.background = k.hex; b.setAttribute('aria-pressed', String(k.hex.toLowerCase() === (current || '').toLowerCase())); b.onclick = () => apply(k.hex); d.appendChild(b); } return d; };
      pop.appendChild(h5(tab === 'ink' ? 'Inks' : 'Papers')); pop.appendChild(drops(tab === 'ink' ? INKS : PAPERS));
      pop.appendChild(h5('From the photo')); pop.appendChild(drops(state.metrics.palette.map((p) => ({ name: `${p.hex}, ${Math.round(p.share * 100)}% of the photo`, hex: p.hex }))));
      pop.appendChild(h5('Any colour'));
      const grid = document.createElement('div'); grid.className = 'hp-grid';
      const L = [0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.9];
      for (const l of L) { for (let i = 0; i < 18; i++) { const h = hsl(i * 20, 0.62, l), b = document.createElement('button'); b.type = 'button'; b.style.background = h; b.title = h; b.setAttribute('aria-label', h); b.onclick = () => apply(h); grid.appendChild(b); }
        const gr = hsl(0, 0, l * 1.05 - 0.1), b = document.createElement('button'); b.type = 'button'; b.style.background = gr; b.title = gr; b.setAttribute('aria-label', gr); b.onclick = () => apply(gr); grid.appendChild(b); }
      pop.appendChild(grid);
      const ex = document.createElement('div'); ex.className = 'hp-exact';
      ex.innerHTML = `<label title="Pick exactly"><input type="color" value="${current}"></label><input type="text" value="${current}" spellcheck="false" aria-label="Hex colour"><span>exact</span>`;
      const [pick, text] = ex.querySelectorAll('input');
      pick.oninput = () => { text.value = pick.value; apply(pick.value, true); }; pick.onchange = () => apply(pick.value);
      text.onchange = () => { if (/^#[0-9a-f]{6}$/i.test(text.value.trim())) apply(text.value.trim().toLowerCase()); };
      pop.appendChild(ex);
    }
    if (id === 'frame') {
      pop.innerHTML = `<h4>Frame <em>drag the window · scroll to zoom${R ? ' · drag the fade line' : ''}</em></h4>`;
      const fb = document.createElement('div'); fb.className = 'hp-row2';
      const pad = document.createElement('div'); pad.className = 'hp-pad'; const base = coverFit(canvas(40, 57), state.im); base.className = 'px'; pad.appendChild(base);
      const win = document.createElement('div'); win.className = 'win'; const inner = coverFit(canvas(170, 240), state.im); win.appendChild(inner); pad.appendChild(win);
      const zb = document.createElement('div'); zb.className = 'hp-zoom'; zb.innerHTML = '<button type="button" aria-label="Zoom in">+</button><output></output><button type="button" aria-label="Zoom out">−</button>';
      const zout = zb.querySelector('output'); const [zin, zo] = zb.querySelectorAll('button');
      const place = () => { const z = c.zoom ?? 1, ax = c.ax ?? 0, ay = c.ay ?? 0;   // the cover shows the photo from 0.5+(-0.5-ax)/z to 0.5+(0.5-ax)/z
        const x0 = 0.5 + (-0.5 - ax) / z, y0 = 0.5 + (-0.5 - ay) / z, s = 1 / z;
        Object.assign(win.style, { left: `${x0 * 100}%`, top: `${y0 * 100}%`, width: `${s * 100}%`, height: `${s * 100}%` });
        Object.assign(inner.style, { width: `${z * 100}%`, height: `${z * 100}%`, left: `${-x0 * z * 100}%`, top: `${-y0 * z * 100}%` }); zout.textContent = `${z.toFixed(2)}×`; };
      let d0 = null;
      on(win, 'pointerdown', (e) => { d0 = { x: e.clientX, y: e.clientY, ax: c.ax ?? 0, ay: c.ay ?? 0 }; win.setPointerCapture(e.pointerId); e.stopPropagation(); });
      on(win, 'pointermove', (e) => { if (!d0) return; const rc = pad.getBoundingClientRect(), z = c.zoom ?? 1;
        setConfig({ ax: r2(d0.ax - (e.clientX - d0.x) / rc.width * z), ay: r2(d0.ay - (e.clientY - d0.y) / rc.height * z) }, { quick: true }); place(); });
      const up = () => { if (d0) { d0 = null; draw(); } }; on(win, 'pointerup', up); on(win, 'pointercancel', up);
      on(pad, 'wheel', (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015)); place(); }, { passive: false });
      zin.onclick = () => { zoomBy(1.1); place(); }; zo.onclick = () => { zoomBy(1 / 1.1); place(); };
      fb.append(pad, zb);
      if (R) { // title room: the four-colour print fades into paper over the top; drag the line on the cover itself
        const mini = document.createElement('div'); mini.className = 'hp-pad'; mini.style.width = '120px'; const mc = canvas(120, 170); mc.getContext('2d').drawImage(cv, 0, 0, 120, 170); mc.style.filter = 'none'; mini.appendChild(mc);
        const fade = document.createElement('div'); fade.className = 'fade'; const line = document.createElement('div'); line.className = 'fadeline'; line.setAttribute('role', 'slider'); line.setAttribute('aria-label', 'Title room'); line.tabIndex = 0; mini.append(fade, line);
        const lab = document.createElement('span'); lab.style.cssText = 'font:400 9.5px var(--pixel);color:var(--soft);max-width:90px';
        const show = () => { const t = c.clearTop ?? 0.3; fade.style.height = `${(t + 0.16) * 100}%`; line.style.top = `${t * 100}%`; lab.textContent = `Title room ${Math.round(t * 100)}%`; };
        let dn = false; on(line, 'pointerdown', (e) => { dn = true; line.setPointerCapture(e.pointerId); });
        on(line, 'pointermove', (e) => { if (!dn) return; const rc = mini.getBoundingClientRect(); setConfig({ clearTop: r2(clamp((e.clientY - rc.top) / rc.height, 0, 0.7)) }, { quick: true }); show(); });
        const lu = () => { if (dn) { dn = false; draw(); } }; on(line, 'pointerup', lu); on(line, 'pointercancel', lu);
        on(line, 'keydown', (e) => { const d = e.key === 'ArrowDown' ? 0.02 : e.key === 'ArrowUp' ? -0.02 : 0; if (!d) return; e.preventDefault(); setConfig({ clearTop: r2(clamp((c.clearTop ?? 0.3) + d, 0, 0.7)) }); show(); });
        const col = document.createElement('div'); col.style.cssText = 'display:grid;gap:6px;justify-items:start'; col.append(mini, lab); fb.append(col); show();
      }
      pop.appendChild(fb); place();
    }
    if (id === 'screen') {
      pop.innerHTML = `<h4>Dot screen <em>pick a dot, or point along the strip${R ? '' : ' · turn the wheel'}</em></h4>`;
      const r = row(), sizes = R ? [[2.4, 'Fine'], [3.2, 'Print'], [4.2, 'Bold'], [5.4, 'Pop']] : [[3.4, 'Fine'], [4.6, 'Print'], [5.6, 'Bold'], [7.5, 'Coarse'], [9, 'Poster']];
      const cur = c.cell ?? (R ? 3.2 : 5);
      for (const [cell, label] of sizes) r.appendChild(opt(label, dots(canvas(112, 112), { cell: cell * 2.2, angle: R ? 45 : (c.angle ?? 45), ink, ground, tone: (u, v) => 0.15 + 0.7 * (1 - Math.hypot(u - 0.3, v - 0.3) / 1.1) }),
        Math.abs(cur - cell) < 0.35, () => { setConfig({ cell }, { pull: true }); openPop('screen', true); }));
      pop.appendChild(r);
      const lo = R ? 2 : 3, hi = R ? 6 : 9;
      const r2w = document.createElement('div'); r2w.className = 'hp-row2'; r2w.style.marginTop = '8px';
      r2w.appendChild(scrub({ label: 'Dot size', from: lo, to: hi, value: cur, fmt: (v) => `${v.toFixed(1)} px`, ends: ['fine', 'coarse'],
        paint: (cn) => dots(cn, { cellAt: (t) => (lo + t * (hi - lo)) * 2, angle: R ? 45 : (c.angle ?? 45), ink, ground, round: false, tone: () => 0.42 }), set: (v, q) => setConfig({ cell: r2(v) }, { quick: q }) }));
      if (!R) {
        const wh = document.createElement('div'); wh.className = 'hp-wheel'; wh.setAttribute('role', 'slider'); wh.setAttribute('aria-label', 'Screen angle'); wh.setAttribute('aria-valuemin', '0'); wh.setAttribute('aria-valuemax', '180'); wh.tabIndex = 0;
        const wc = canvas(208, 208); wh.appendChild(wc); const notch = document.createElement('div'); notch.className = 'notch'; wh.appendChild(notch);
        const lbl = document.createElement('span'); lbl.style.cssText = 'font:400 11px var(--pixel);color:var(--soft)';
        const paint = () => { const a = c.angle ?? 45; dots(wc, { cell: 20, angle: a, ink, ground, tone: () => 0.42 }); notch.style.rotate = `${a}deg`; wh.setAttribute('aria-valuenow', a); lbl.textContent = `${Math.round(a)}°`; };
        let spin = false; const angleAt = (e) => { const rc = wh.getBoundingClientRect(); return ((Math.atan2(e.clientX - rc.left - rc.width / 2, -(e.clientY - rc.top - rc.height / 2)) * 180 / Math.PI) + 360) % 180; };
        on(wh, 'pointerdown', (e) => { spin = true; wh.setPointerCapture(e.pointerId); });
        on(wh, 'pointermove', (e) => { if (!spin) return; const a = Math.round(angleAt(e) / 5) * 5; if (a !== c.angle) { setConfig({ angle: a }, { quick: true }); paint(); } });
        const up = () => { if (spin) { spin = false; draw(); } }; on(wh, 'pointerup', up); on(wh, 'pointercancel', up);
        on(wh, 'keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setConfig({ angle: ((c.angle ?? 45) + 15) % 180 }); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setConfig({ angle: ((c.angle ?? 45) + 165) % 180 }); else return; e.preventDefault(); paint(); });
        const wcol = document.createElement('div'); wcol.style.cssText = 'display:flex;gap:10px;align-items:center'; wcol.append(wh, lbl); r2w.appendChild(wcol); paint();
      }
      pop.appendChild(r2w);
    }
    if (id === 'press') {
      pop.innerHTML = `<h4>${R ? 'Contrast' : 'Press'} <em>${R ? 'how hard the colours hit' : 'how much ink the roller lays down'}</em></h4>`; const r = row();
      const strip = (gm) => tag(dots(canvas(220, 68), { cell: 7, angle: 45, ink, ground, round: false, tone: (u) => Math.pow(Math.max(0, 0.02 + 0.96 * u), gm) }), 'thumb');
      const set = R ? [['Soft', { contrast: 0.85 }, 1.4], ['Print', { contrast: 1.1 }, 1], ['Punchy', { contrast: 1.5 }, 0.65]]
        : [['Light', { gamma: 1.4, depth: 0.88 }, 1.4], ['Firm', { gamma: 1, depth: 1 }, 1], ['Heavy', { gamma: 0.72, depth: 1 }, 0.72]];
      for (const [label, patch, gm] of set) { const k = Object.keys(patch)[0], cn = strip(gm); cn.style.cssText = 'width:96px;height:30px;border-radius:6px';
        r.appendChild(opt(label, cn, Math.abs((c[k] ?? (R ? 1.1 : 1)) - patch[k]) < 0.05, () => { setConfig(patch, { pull: true }); openPop('press', true); })); }
      pop.appendChild(r);
      if (R) pop.appendChild(scrub({ label: 'Contrast', from: 0.6, to: 2, value: c.contrast ?? 1.1, ends: ['soft', 'punchy'],
        paint: (cn) => dots(cn, { cell: 7, angle: 45, ink, ground, round: false, tone: (u, v) => clamp((v - 0.5) * (0.6 + u * 1.4) + 0.5, 0, 1) }), set: (v, q) => setConfig({ contrast: r2(v) }, { quick: q }) }));
      else {
        pop.appendChild(scrub({ label: 'Weight', from: 1.8, to: 0.5, value: c.gamma ?? 1, ends: ['light', 'heavy'],
          paint: (cn) => dots(cn, { cell: 7, angle: 45, ink, ground, round: false, tone: (u, v) => Math.pow(0.1 + 0.8 * v, 1.8 - u * 1.3) }), set: (v, q) => setConfig({ gamma: r2(v) }, { quick: q }) }));
        pop.appendChild(scrub({ label: 'Depth', from: 0.4, to: 1.2, value: c.depth ?? 1, ends: ['faded', 'full'],
          paint: (cn) => dots(cn, { cell: 7, angle: 45, ink, ground, round: false, tone: (u, v) => (0.1 + 0.8 * v) * (0.4 + 0.8 * u) }), set: (v, q) => setConfig({ depth: r2(v) }, { quick: q }) }));
        pop.appendChild(scrub({ label: 'Edges', from: 0, to: 2.5, value: c.detail ?? 1.2, ends: ['soft', 'etched'], paint: (cn) => edgeStrip(cn, ink, ground), set: (v, q) => setConfig({ detail: r2(v) }, { quick: q }) }));
      }
    }
    if (id === 'eraser') {
      pop.innerHTML = '<h4>Erase the ground <em>what the key takes away</em></h4>'; const r = row();
      const set = R ? [['Keep it', null], ['Clean', 0.12], ['Wide', 0.2]] : [['Tight', 0.08], ['Clean', 0.14], ['Wide', 0.24]];
      for (const [label, tol] of set) {
        const pressed = R ? (tol === null ? !c.key : Math.abs((c.key ?? -1) - tol) < 0.03) : Math.abs((c.keyTol ?? 0.12) - tol) < 0.03;
        r.appendChild(opt(label, tag(keyedThumb(tol, ground), 'px thumb'), pressed, () => { if (R) setConfig({ key: tol ?? undefined }, { pull: true }); else setConfig({ keyTol: tol }, { pull: true }); openPop('eraser', true); }));
      }
      pop.appendChild(r);
      pop.appendChild(scrub({ label: R ? 'Key out' : 'Key', from: R ? 0 : 0.04, to: 0.4, value: R ? (c.key ?? 0) : (c.keyTol ?? 0.12), ends: ['keep the ground', 'erase wide'],
        paint: (cn) => keyStrip(cn, ground, R), set: (v, q) => setConfig(R ? { key: v < 0.02 ? undefined : r2(v) } : { keyTol: r2(v) }, { quick: q }) }));
      if (!state.metrics.subject.keyed) pop.insertAdjacentHTML('beforeend', '<p class="hp-note">This photo has no flat ground to erase. Use the <b>brush</b> to cut the subject out first.</p>');
    }
    if (id === 'register') {
      pop.innerHTML = '<h4>Register <em>a second pass of the same ink, slipped</em></h4>'; const r = row();
      const cur = { mis: c.mis ?? 1, k: c.misStrength ?? 0.16 };
      for (const [label, mis, k] of [['Tight', 0, 0.16], ['Ghost', 1, 0.16], ['Slipped', 1.6, 0.45], ['Off', 2.8, 0.75]])
        r.appendChild(opt(label, dots(canvas(112, 112), { cell: 14, angle: 45, ink, ground, mis: mis * 3, misK: k, tone: (u) => 0.25 + 0.5 * u }),
          Math.abs(cur.mis - mis) < 0.2 && Math.abs(cur.k - k) < 0.05, () => { setConfig({ mis, misStrength: k }, { pull: true, label: `Register: ${label.toLowerCase()}` }); openPop('register', true); }));
      pop.appendChild(r);
      pop.appendChild(scrub({ label: 'Slip', from: 0, to: 3, value: cur.mis, fmt: (v) => `${v.toFixed(1)} px`, ends: ['in register', 'far off'],
        paint: (cn) => dots(cn, { cell: 12, angle: 45, ink, ground, round: false, misAt: (t) => t * 9, misK: 0.6, tone: () => 0.4 }), set: (v, q) => setConfig({ mis: r2(v) }, { quick: q }) }));
      pop.appendChild(scrub({ label: 'Second pass', from: 0, to: 0.9, value: cur.k, fmt: (v) => `${Math.round(v * 100)}% ink`, ends: ['a ghost', 'full ink'],
        paint: (cn) => dots(cn, { cell: 12, angle: 45, ink, ground, round: false, mis: 5, misKAt: (t) => t * 0.9, tone: () => 0.4 }), set: (v, q) => setConfig({ misStrength: r2(v) }, { quick: q }) }));
    }
    if (id === 'black') {
      pop.innerHTML = '<h4>Black <em>where the fourth ink comes in</em></h4>'; const r = row();
      for (const [label, kFrom, gm] of [['Shadows', 0.62, 2.2], ['Print', 0.45, 1.4], ['Rich', 0.22, 0.8]]) { const cn = dots(canvas(220, 68), { cell: 8, angle: 45, ink: '#231f20', ground: NEWSPRINT, round: false, tone: (u) => Math.pow(u, gm) }); cn.style.cssText = 'width:96px;height:30px;border-radius:6px';
        r.appendChild(opt(label, cn, Math.abs((c.kFrom ?? 0.45) - kFrom) < 0.05, () => { setConfig({ kFrom }, { pull: true }); openPop('black', true); })); }
      pop.appendChild(r);
      pop.appendChild(scrub({ label: 'Black from', from: 0.9, to: 0, value: c.kFrom ?? 0.45, ends: ['deep shadows', 'everywhere'],
        paint: (cn) => dots(cn, { cell: 7, angle: 45, ink: '#231f20', ground: NEWSPRINT, round: false, tone: (u, v) => Math.max(0, (v - (0.9 - u * 0.9)) / (1 - (0.9 - u * 0.9) + 1e-3)) }), set: (v, q) => setConfig({ kFrom: r2(v) }, { quick: q }) }));
    }
    if (id === 'block') {
      pop.innerHTML = '<h4>Block print <em>the culture goes in the cloth</em></h4>'; const r = row();
      for (const [label, field, weave] of [['Plain', false, false], ['Weave', false, true], ['Motifs', true, false], ['Both', true, true]]) {
        r.appendChild(opt(label, cloth(field, weave, ink, ground), !!c.field === field && !!c.weave === weave, () => {
          const patch = { field, weave }; if ((field || weave) && c.ground === CREAM) patch.ground = COTTON; if (!field && !weave && c.ground === COTTON) patch.ground = CREAM;
          if ((field || weave) && !c.field && !c.weave) patch.cell = 4.6; setConfig(patch, { pull: true, label: `Block print: ${label.toLowerCase()}` }); openPop('block', true); }));
      }
      pop.appendChild(r);
      pop.insertAdjacentHTML('beforeend', '<p class="hp-note">Dyes that suit it: <b>indigo</b>, <b>madder</b>, <b>turmeric</b>, <b>Bagru black</b> on unbleached cotton. Find them in the ink well.</p>');
    }
    box.appendChild(pop); showBar();
  }
  function zoomBy(f) { const c = C(); setConfig({ zoom: clamp(r2((c.zoom ?? 1) * f), 0.8, 2) }, { quick: true }); clearTimeout(zoomBy.t); zoomBy.t = setTimeout(() => draw(), 200); }

  // the photo's own edges at rising sharpness, screened: what the Edges setting does
  function edgeStrip(cn, ink, ground) {
    const w = cn.width, h = cn.height, s = state.metrics.subject, src = canvas(w, h), g = src.getContext('2d', { willReadFrequently: true });
    const iw = state.im.naturalWidth, ih = state.im.naturalHeight, cx = ((s.x0 + s.x1) / 2), cy = s.y0 + (s.y1 - s.y0) * 0.3;
    const k = Math.max(1 / iw, ASPECT / ih), sx = (cx - (1 - iw * k) / 2) / (iw * k) * iw, sy = (cy * ASPECT - (ASPECT - ih * k) / 2) / (ih * k) * ih, span = iw * 0.5;
    g.drawImage(state.im, sx - span / 2, sy - span * h / w / 2, span, span * h / w, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, b = canvas(w, h), bg = b.getContext('2d', { willReadFrequently: true }); bg.filter = 'blur(6px)'; bg.drawImage(src, 0, 0); const bd = bg.getImageData(0, 0, w, h).data;
    const L = (a, q) => (0.299 * a[q] + 0.587 * a[q + 1] + 0.114 * a[q + 2]) / 255;
    return dots(cn, { cell: 6, angle: 45, ink, ground, round: false, tone: (u, v) => { const q = (Math.min(h - 1, Math.floor(v * h)) * w + Math.min(w - 1, Math.floor(u * w))) * 4, l = L(d, q); return clamp(1 - (l + u * 2.5 * (l - L(bd, q))), 0, 1); } });
  }
  // the photo with its ground keyed at one tolerance
  function keyedThumb(tol, ground) {
    const m = state.metrics, bgc = rgb(m.bg), src = coverFit(canvas(40, 57), state.im), sd = src.getContext('2d').getImageData(0, 0, 40, 57).data, gc = rgb(ground), k = canvas(40, 57), g = k.getContext('2d'), im = g.createImageData(40, 57);
    for (let i = 0; i < 40 * 57; i++) { const q = i * 4, d = Math.hypot(sd[q] - bgc[0], sd[q + 1] - bgc[1], sd[q + 2] - bgc[2]) / 255, a = tol ? clamp((d - tol) / tol, 0, 1) : 1;
      for (let j = 0; j < 3; j++) im.data[q + j] = gc[j] + (sd[q + j] - gc[j]) * a; im.data[q + 3] = 255; }
    g.putImageData(im, 0, 0); return k;
  }
  // five keyed photos side by side, the tolerance rising: the ground being erased
  function keyStrip(cn, ground, R) {
    const g = cn.getContext('2d'), n = 7, w = cn.width / n; g.imageSmoothingEnabled = false;
    for (let i = 0; i < n; i++) { const tol = (R ? 0 : 0.04) + (i + 0.5) / n * (0.4 - (R ? 0 : 0.04)); const t = keyedThumb(tol < 0.02 ? null : tol, ground); g.drawImage(t, 0, 10, 40, 37, i * w, 0, w, cn.height); }
    return cn;
  }
  // a swatch of cloth: weave threads and the paisley-and-flower field
  function cloth(field, weave, ink, ground) {
    const c = canvas(112, 112), g = c.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, 112, 112);
    if (weave) { g.fillStyle = 'rgba(0,0,0,.09)'; for (let i = 0; i < 112; i += 6) { g.fillRect(i, 0, 2, 112); g.fillRect(0, i, 112, 2); } }
    if (field) { g.fillStyle = ink; g.globalAlpha = 0.35; for (let y = 14, r = 0; y < 112; y += 30, r++) for (let x = (r % 2) * 18 + 12; x < 112; x += 36) { g.beginPath(); if (r % 2) { for (let k = 0; k < 5; k++) { g.ellipse(x + Math.cos(k * 1.256) * 5, y + Math.sin(k * 1.256) * 5, 4, 4, 0, 0, 7); } } else { g.ellipse(x, y, 7, 9, 0.5, 0, 7); } g.fill(); } g.globalAlpha = 1; }
    return c;
  }

  // ---- cutting the subject out: paint on the cover, the strokes go to the segmenter in the photo's own coordinates
  const paint = $('paint'), cover = $('cover');
  function toImage(u, v) {   // cover (0..1) to the photo's own (0..1), through the crop and the cover fit
    const c = C(), z = c.zoom ?? 1, f = 0.5 + (u - 0.5 - (c.ax ?? 0)) / z, g = 0.5 + (v - 0.5 - (c.ay ?? 0)) / z, iw = state.source.naturalWidth, ih = state.source.naturalHeight, k = Math.max(1 / iw, ASPECT / ih);
    return { x: clamp((f - (1 - iw * k) / 2) / (iw * k), 0, 1), y: clamp((g * ASPECT - (ASPECT - ih * k) / 2) / (ih * k), 0, 1) };
  }
  function toCover(x, y) { const c = C(), z = c.zoom ?? 1, iw = state.source.naturalWidth, ih = state.source.naturalHeight, k = Math.max(1 / iw, ASPECT / ih);
    const f = x * iw * k + (1 - iw * k) / 2, g = (y * ih * k + (ASPECT - ih * k) / 2) / ASPECT; return { u: (f - 0.5) * z + 0.5 + (c.ax ?? 0), v: (g - 0.5) * z + 0.5 + (c.ay ?? 0) }; }
  function setBrush(onoff) { state.brush = onoff; cover.classList.toggle('brush', onoff); if (onoff) { loupe.classList.remove('on'); paintStrokes(); } }
  function paintStrokes(live) {
    const g = paint.getContext('2d'), w = paint.width, h = paint.height; g.clearRect(0, 0, w, h);
    const mask = state.cut?.mask;
    if (mask) { // the cut, outlined: everything the cutter kept glows faintly, the rest dims
      const im = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = toImage((x + 0.5) / w, (y + 0.5) / h), a = mask.a[Math.min(mask.h - 1, Math.floor(p.y * mask.h)) * mask.w + Math.min(mask.w - 1, Math.floor(p.x * mask.w))];
        const q = (y * w + x) * 4; if (a > 0.5) { im.data.set([126, 224, 160, 46], q); } else { im.data.set([10, 10, 16, 110], q); } }
      g.putImageData(im, 0, 0);
    }
    for (const s of [...(state.cut?.strokes || []), ...(live ? [live] : [])]) {
      g.strokeStyle = s.keep ? '#7ee0a0' : '#ff7a5c'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath();
      s.points.forEach((p, i) => { const c = toCover(p.x, p.y); (i ? g.lineTo : g.moveTo).call(g, c.u * w, c.v * h); }); g.stroke();
    }
  }
  let stroke = null;
  async function runCut() {
    const strokes = state.cut?.strokes || [];
    if (!strokes.some((s) => s.keep)) return;
    $('bar').querySelector('[data-tool="cut"]')?.classList.add('busy');
    status(state.cutLoaded ? 'Cutting…' : 'Loading the cutter, about 30 MB, once…');
    try {
      await loadSegmenter(); state.cutLoaded = true; status('Cutting…'); await new Promise((r) => setTimeout(r, 30));
      const mask = await segment(state.source, strokes);
      state.cut = { ...state.cut, mask, light: subjectLight(state.source, mask) };
      await recut(); status(''); toast('Cut out. Reprinted on a clean ground');
    } catch (e) { status(''); toast('The cutter could not load here'); console.error(e); }
    $('bar').querySelector('[data-tool="cut"]')?.classList.remove('busy');
  }
  async function recut() {
    const k = state.cutGround || 'auto', light = state.cut.light, ground = k === 'paper' ? '#ffffff' : k === 'night' ? '#0e0e10' : (light > 0.55 ? '#0e0e10' : '#ffffff');
    const im = await composite(state.source, state.cut.mask, ground); const keepOpen = state.open; setImage(im); paintStrokes(); if (keepOpen === 'cut') openPop('cut', true);
  }

  // ---- the cover: brush, or drag to move the picture, scroll to zoom, the loupe on hover
  const loupe = $('loupe'), lc = $('lc'), stage = $('stage');
  let drag = null;
  const uv = (e) => { const rc = cover.getBoundingClientRect(); return { u: (e.clientX - rc.left) / rc.width, v: (e.clientY - rc.top) / rc.height }; };
  on(cover, 'pointerdown', (e) => {
    cover.setPointerCapture(e.pointerId);
    if (state.brush) { const p = uv(e); stroke = { keep: e.altKey ? false : (state.brushKeep ?? true), points: [toImage(p.u, p.v)] }; paintStrokes(stroke); return; }
    drag = { x: e.clientX, y: e.clientY, ax: C().ax ?? 0, ay: C().ay ?? 0 }; cover.classList.add('grab'); loupe.classList.remove('on');
  });
  on(cover, 'pointermove', (e) => {
    const rc = cover.getBoundingClientRect();
    if (stroke) { const p = uv(e); const q = toImage(p.u, p.v), last = stroke.points[stroke.points.length - 1]; if (Math.hypot(q.x - last.x, q.y - last.y) > 0.01) { stroke.points.push(q); paintStrokes(stroke); } return; }
    if (drag) { setConfig({ ax: r2(drag.ax + (e.clientX - drag.x) / rc.width), ay: r2(drag.ay + (e.clientY - drag.y) / rc.height) }, { quick: true }); if (state.open === 'frame') openPop('frame', true); return; }
    if (e.pointerType !== 'mouse' || state.brush) return;
    const sr = stage.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top;
    loupe.style.left = `${e.clientX - sr.left - 78}px`; loupe.style.top = `${e.clientY - sr.top - 172}px`; loupe.classList.add('on');
    const g = lc.getContext('2d'), k = W / rc.width, span = 312 / 2.4; g.fillStyle = '#fff'; g.fillRect(0, 0, 312, 312); g.imageSmoothingQuality = 'high';
    g.drawImage(cv, x * k - span / 2, y * k - span / 2, span, span, 0, 0, 312, 312);
  });
  const endDrag = () => {
    if (stroke) { const s = stroke; stroke = null; if (s.points.length < 2) s.points.push({ x: s.points[0].x + 0.002, y: s.points[0].y + 0.002 });
      state.cut = { ...(state.cut || {}), strokes: [...(state.cut?.strokes || []), s] }; paintStrokes(); runCut(); return; }
    if (!drag) return; drag = null; cover.classList.remove('grab'); draw();
  };
  on(cover, 'pointerup', endDrag); on(cover, 'pointercancel', endDrag); on(cover, 'pointerleave', () => loupe.classList.remove('on'));
  on(cover, 'wheel', (e) => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015)); if (state.open === 'frame') openPop('frame', true); if (state.brush) paintStrokes(); }, { passive: false });

  // ---- the stamp and its ticket
  let lastStamp = '';
  function showStamp() {
    const a = state.auto, s = $('stamp'), key = a.verdict + state.photo;
    s.style.setProperty('--st', a.verdict === 'reject' ? '#ff6f55' : a.verdict === 'print' ? '#8fe0a4' : '#ffc95c');
    s.innerHTML = `${VERDICT[a.verdict]}<small>why?</small>`; if (key !== lastStamp) { s.classList.remove('thunk'); void s.offsetWidth; s.classList.add('thunk'); } lastStamp = key;
  }
  on($('stamp'), 'click', () => {
    if (state.open === 'ticket') { closePop(); return; }
    closePop(); state.open = 'ticket'; const a = state.auto, list = recipes.filter((r) => r.photo === state.photo), m = state.metrics, sh = m.shrink;
    const pop = document.createElement('div'); pop.className = 'hp-pop hp-wide'; pop.style.cssText = 'padding:0'; const t = document.createElement('div'); t.className = 'hp-ticket';
    const same = JSON.stringify(state.current.config) === JSON.stringify(a.config);
    t.innerHTML = `<h3>${VERDICT[a.verdict]}</h3>${state.cut ? '<p class="changed">Read from the cut-out subject.</p>' : ''}${same ? '' : '<p class="changed">You changed the tool\'s pick; these are its reasons.</p>'}
      <ol>${a.reasons.map((s) => `<li class="${/formless|drown/.test(s) ? 'rej' : /recompose|crop|may print|try the four|uneven/i.test(s) ? 'warn' : ''}">${s}</li>`).join('')}</ol>
      <div class="strip"><div data-s="1"></div><div data-s="2"></div><div data-s="3"></div></div>
      ${list.length ? `<div class="onfile">${list.map((r, i) => `<button type="button" data-i="${i}">Approved: ${r.name}</button>`).join('')}</div>` : state.photo ? '<div class="onfile" style="color:#b8321b;font:400 9.5px var(--pixel)">Turned down by the owner</div>' : ''}`;
    const s1 = coverFit(canvas(sh.w, sh.h), state.im), s2 = canvas(sh.w, sh.h), s3 = canvas(sh.w, sh.h), bg = rgb(m.bg), sd = s1.getContext('2d').getImageData(0, 0, sh.w, sh.h).data;
    { const g = s2.getContext('2d'), im = g.createImageData(sh.w, sh.h); sh.levels.forEach((v, i) => { const l = [38, 132, 232][v]; im.data.set([l, l, l, 255], i * 4); }); g.putImageData(im, 0, 0); }
    { const g = s3.getContext('2d'), im = g.createImageData(sh.w, sh.h); for (let i = 0; i < sh.w * sh.h; i++) { const q = i * 4, d = Math.hypot(sd[q] - bg[0], sd[q + 1] - bg[1], sd[q + 2] - bg[2]) / 255;
      im.data.set(m.subject.keyed && d < 0.2 ? [246, 242, 233, 255] : [sd[q], sd[q + 1], sd[q + 2], 255], q); } g.putImageData(im, 0, 0); }
    [[s1, '40 cells'], [s2, 'Three greys'], [s3, 'Keyed']].forEach(([cn, label], i) => { const slot = t.querySelector(`[data-s="${i + 1}"]`); slot.append(cn); slot.insertAdjacentHTML('beforeend', `<span>${label}</span>`); });
    for (const b of t.querySelectorAll('.onfile button')) b.onclick = () => { const r = list[+b.dataset.i]; setRecipe({ kind: r.kind, config: structuredClone(r.config) }, { pull: true }); toast(r.name); };
    pop.appendChild(t); $('pop').appendChild(pop);
  });

  // ---- the photo button and its grid
  on($('photoTile'), 'click', () => {
    if (state.open === 'photos') { closePop(); return; }
    closePop(); state.open = 'photos'; const pop = document.createElement('div'); pop.className = 'hp-pop hp-poptop hp-glass hp-wide'; pop.innerHTML = '<h4>Photos <em>or drop your own anywhere</em></h4>';
    const grid = document.createElement('div'); grid.className = 'hp-photos';
    const own = document.createElement('label'); own.className = 'own'; own.innerHTML = 'Your<br>photo<input type="file" accept="image/*">';
    own.querySelector('input').onchange = (e) => loadFile(e.target.files[0]); grid.appendChild(own);
    const add = (ph, label, no) => { const b = document.createElement('button'); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.setAttribute('aria-pressed', String(ph === state.photo)); if (no) b.classList.add('no');
      const im = new Image(); im.crossOrigin = 'anonymous'; im.src = unsplash(ph, 60, 85); im.onload = () => { b.appendChild(coverFit(canvas(12, 17), im)); }; b.onclick = () => loadPhoto(ph); grid.appendChild(b); };
    for (const r of photos) add(r.photo, r.name, false); for (const r of REJECTS) add(r.photo, `${r.name} (turned down)`, true);
    pop.appendChild(grid); $('photoPop').appendChild(pop);
  });

  // ---- copy
  on($('copyTile'), 'click', async () => {
    const out = { kind: state.current.kind, ...(state.photo ? { photo: state.photo } : {}), ...(state.cut ? { cut: { strokes: state.cut.strokes, ground: state.cutGround || 'auto' } } : {}), config: state.current.config };
    try { await navigator.clipboard.writeText(JSON.stringify(out, null, 2)); toast('Recipe copied'); } catch { toast('The browser blocked the clipboard'); }
  });
  $('photoTile').appendChild(pixelIcon('photo', { css: 3 })); $('copyTile').appendChild(pixelIcon('copy', { css: 3, mono: '#f3ecdc' }));

  // ---- keys: one letter per tool
  const KEYS = { x: 'cut', i: 'colour', f: 'frame', s: 'screen', r: 'press', e: 'eraser', g: 'register', k: 'black', v: 'reverse', b: 'block', 4: 'retro', u: 'undo' };
  on(window, 'keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    if (e.key === 'Escape') { closePop(); return; }
    if (e.metaKey || e.ctrlKey || e.altKey || !state.current) return;
    const k = e.key.toLowerCase();
    if (KEYS[k]) { if ((k === 'g' || k === 'v' || k === 'b') && retro()) return; if (k === 'k' && !retro()) return; tool(KEYS[k]); }
    else if (k === 'p') $('photoTile').click(); else if (k === 'c') $('copyTile').click();
  });
  on(document, 'pointerdown', (e) => { if (state.open && !e.target.closest('.hp-pop, .hp-tool, .hp-stamp, .hp-cover')) closePop(); });

  loadPhoto(photo || photos[0].photo).then(() => { state.ready = true; });
  return () => { for (const f of off) f(); clearTimeout(tt); clearTimeout(pullT); clearTimeout(zoomBy.t); style.remove(); root.classList.remove('hp', 'dragover'); root.style.removeProperty('--accent'); root.replaceChildren(); };
}
