/*
  Crafting Motion — the time base.

  Volume II is measured in frames, not milliseconds. A clip has a fixed
  frame rate, a length in frames, and every duration in it is a whole
  number of frames, so the same spec renders the same way in the manual's
  figure and in the agent's render. These are house defaults (see
  docs/motion-direction.md §6 and docs/research/motion/00-*.md): starting
  points to tune by watching, not measured limits.
*/

/** One rate per video. 30 for web delivery; a film register would pick 24. */
export const FPS = 30

/** seconds → whole frames */
export const frames = (seconds: number) => Math.round(seconds * FPS)
/** frames → seconds */
export const seconds = (frame: number) => frame / FPS

/** `0:02.12` — seconds and the frame within the second, the way an editor reads it. */
export function timecode(frame: number, fps = FPS) {
  const s = Math.floor(frame / fps)
  const f = frame - s * fps
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.${String(f).padStart(2, '0')}`
}

/** A hold is a named length of nothing moving. */
export const holds = {
  /** a beat: after a word lands, before the next */
  short: 12,
  /** after a reveal, before anything else moves */
  hold: 24,
  /** a title card, the end of a shot */
  long: 45,
} as const

/** Durations for the moves, in frames. */
export const durations = {
  /** one word arriving */
  word: 8,
  /** a push or wipe between shots */
  push: 10,
  /** scale from nothing, with a small overshoot */
  pop: 14,
  /** an object travelling to its place */
  move: 18,
  /** the collage camera: a pan or a zoom */
  camera: 36,
  /** the gap between siblings in a group */
  stagger: 4,
} as const

/**
 * UI shown inside a film keeps UI time (STD-MOT-001 and STD-MOT-003 on
 * /standards): a notification or a menu in a product film opens as fast as
 * it does on the device, or it reads as slow and fake. The film weights
 * above are for graphics. Frames at 30 fps, rounded from the UI tokens;
 * every exit is shorter than its entrance.
 */
export const uiMotion = {
  /** press, toggle, small feedback: 120 ms in, 100 out */
  micro: { in: 4, out: 3 },
  /** tooltip: 150 in, 100 out */
  tooltip: { in: 5, out: 3 },
  /** popover, menu, banner, toast, a Dock fan: 250 in, 150 out */
  popover: { in: 8, out: 5 },
  /** sheet, drawer, modal: 260 in (of 200–300), 150 out */
  sheet: { in: 8, out: 5 },
  /** page transition: 360 in, 140 out */
  page: { in: 11, out: 4 },
  /** a layout move, like a list closing the gap a row left: 360 ms (the standards' duration-slow, "layout moves") */
  layout: { in: 11, out: 11 },
  /** a spring finishing a gesture, like an app flying home after a swipe: up to 500 ms, because it starts at the finger's speed, not from rest (STD-MOT-001's exception for gesture springs) */
  gesture: { in: 15, out: 15 },
} as const
export type UiElement = keyof typeof uiMotion

/**
 * How long a move takes, said as what is moving, so the standards apply by
 * default and a duration is never a number typed by feel:
 *   ui        UI inside the film: its element's entrance or exit
 *   graphic   a film graphic: the house weight; an exit gets half
 *   measured  frames measured from a real film or a published spec
 *   breaks    a deliberate break of a standard, for a "hurts" version,
 *             naming the standard it breaks
 */
export type Timing =
  | { ui: UiElement; phase: 'in' | 'out' }
  | { graphic: keyof typeof durations; phase: 'in' | 'out' }
  | { measured: number; source: string }
  | { breaks: string; frames: number }

export function framesOf(t: Timing): number {
  if ('ui' in t) return uiMotion[t.ui][t.phase]
  if ('graphic' in t) return t.phase === 'in' ? durations[t.graphic] : Math.round(durations[t.graphic] / 2)
  if ('measured' in t) return t.measured
  return t.frames
}

/** One line saying where a duration comes from, for the brief under each example. */
export function timingNote(t: Timing): string {
  const f = framesOf(t)
  const ms = `${f} frames (~${Math.round((f / FPS) * 1000)} ms)`
  if ('ui' in t) return t.ui === 'layout' ? `${ms}: a layout move, from STD-MOT-001` : t.ui === 'gesture' ? `${ms}: a gesture's settle, STD-MOT-001's exception for springs` : `${ms}: a ${t.ui} ${t.phase === 'in' ? 'opening' : 'closing'}, from STD-MOT-001/003`
  if ('graphic' in t) return `${ms}: the house ${t.graphic} weight${t.phase === 'out' ? ', halved for an exit' : ''}`
  if ('measured' in t) return `${ms}, measured: ${t.source}`
  return `${ms}, deliberately breaking ${t.breaks}`
}

/** How long text stays: 9 f per word plus 30 f. A house default, pending viewing tests. */
export const readingHold = (words: number) => words * 9 + 30

/** The master frame and what sits inside it. Safe areas per SMPTE ST 2046-1. */
export const frame = {
  w: 1920,
  h: 1080,
  /** 93% of width and height is safe for action */
  actionSafe: 0.93,
  /** 90% is safe for titles and anything that must be read */
  titleSafe: 0.9,
  /** 12 columns of 120 with 24 gutters leaves 108 at each side, inside title safe */
  grid: { columns: 12, column: 120, gutter: 24, margin: 108 },
} as const

/** Type sizes at 1920 × 1080, in px of the master frame. */
export const type = {
  caption: 36,
  body: 48,
  emphasis: 64,
  title: 96,
  display: 120,
} as const

/**
 * The same standards as springs, for anything a hand can take over. A
 * spring keeps the velocity it is handed (STD-MOT-004) and can be
 * interrupted from wherever it is; `visualDuration` is when it visibly
 * arrives, so a sheet's spring still lands in a sheet's time
 * (STD-MOT-001). For Motion (motion/react): pass as `transition`.
 */
export function springOf(t: Timing, bounce?: number): { type: 'spring'; visualDuration: number; bounce: number }
export function springOf(t: Timing, bounce: number, velocity: number | undefined): { type: 'spring'; stiffness: number; damping: number; mass: number; velocity?: number } | { type: 'spring'; visualDuration: number; bounce: number }
export function springOf(t: Timing, bounce = 0, velocity?: number) {
  const visual = framesOf(t) / FPS
  if (velocity === undefined) return { type: 'spring' as const, visualDuration: visual, bounce }
  /*
    Thrown: given as stiffness and damping. Motion drops the starting
    velocity of a spring defined by visualDuration and bounce, so a flick
    started from rest (measured 2026-10-24: thrown at 2000 px/s, the same
    24 px at 24 ms as at rest). These are Motion's own conversion of
    visualDuration and bounce (mass 1), so the shape and the arrival time are
    the same, and now the hand's release speed carries (STD-MOT-004).
  */
  const root = (2 * Math.PI) / (visual * 1.2)
  const stiffness = root * root
  const damping = 2 * Math.min(1, Math.max(0.05, 1 - bounce)) * Math.sqrt(stiffness)
  return { type: 'spring' as const, stiffness, damping, mass: 1, velocity }
}

/**
 * The curve a `springOf(t, bounce)` spring draws, as an ease over the timing's own frames, so a
 * live scene's ruler shows the motion it really makes (not a straight line). Mass 1, Motion's own
 * conversion of visualDuration and bounce: critically damped at bounce 0, underdamped above.
 */
export function springEase(t: Timing, bounce = 0): (u: number) => number {
  const T = framesOf(t) / FPS
  const w = (2 * Math.PI) / (T * 1.2) // undamped angular frequency
  const z = Math.min(1, Math.max(0.05, 1 - bounce)) // damping ratio
  return (u) => {
    const x = Math.max(0, u) * T
    if (z >= 1) return 1 - (1 + w * x) * Math.exp(-w * x)
    const wd = w * Math.sqrt(1 - z * z)
    return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x))
  }
}

/** The same duration as a tween, for the versions that show what a fixed curve does instead. */
export function tweenOf(t: Timing, ease: 'linear' | 'easeOut' | 'easeIn' | [number, number, number, number] = 'linear') {
  return { type: 'tween' as const, duration: framesOf(t) / FPS, ease }
}
