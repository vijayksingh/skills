import { animate, motionValue, type MotionValue } from 'motion'
import { springOf, type Timing } from './time'

/* ─────────────────────────────────────────────────────────
 * THE KIT — what a frosted icon does when its state changes, and the
 * moves every icon is built from (see .claude/skills/frosted-icons)
 *
 * The level is Apple's SF Symbols effects: one gesture per layer, the
 * layers a beat apart, on springs. Never a crammed story of beats, and
 * never segments that ease to a stop and start again (owner,
 * 2026-10-24: "the timing is all fucked up… the interaction is bad").
 *
 *   states    rest · hover · press · on (selected) · off (disabled)
 *   a move    for each layer: where it goes, how long after the first
 *             layer it starts, and its spring. The spring's time comes
 *             from time.ts (springOf), never a typed duration.
 *   springs   every channel (x, y, rot, along, across, scale) is a live
 *             value; a new state springs on from wherever the layer is,
 *             at the speed it is going (STD-MOT-004), so an interrupted
 *             move never jumps or stops dead
 *   home      rest is a popover's close (5 f), no bounce, no stagger:
 *             leaving is quicker than arriving (STD-MOT-003)
 *   parts     the drawing names its layers with classes (fr-glass,
 *             fr-back, fr-sheet, fr-m-*, fr-b-*); a move drives every
 *             element carrying the class, so the blurred back seen
 *             through the glass moves with the real one
 * ───────────────────────────────────────────────────────── */

export type IconState = 'rest' | 'hover' | 'press' | 'on' | 'off'

/** A layer's pose: travel (x, y), a turn (rot, degrees) and a squash or stretch along an axis, both about its centre. */
export type Pose = { x?: number; y?: number; rot?: number; along?: number; across?: number; scale?: number }
/** A layer's move into a state: its pose, how many ms after the first layer it starts, its timing and bounce. */
export type Move = { pose: Pose; delay?: number; timing?: Timing; bounce?: number }
/** A layer: the class that marks it in the drawing, its centre, and the axis its squash runs along. */
export type Part = { sel: string; cx: number; cy: number; axis?: number }
export type Act = {
  parts: Record<string, Part>
  hover: Record<string, Move>
  press: Record<string, Move>
  on: Record<string, Move>
  /** what the act means, as a reader would say it, printed on the review page */
  story: string
  /** an icon whose parts act on each other is a rig: it takes over from the moves above */
  rig?: (root: Element, to: IconState, o: { slow: number; now: boolean }) => void
}

/* the house springs for an icon */
export const OPEN: Timing = { ui: 'layout', phase: 'in' } // 11 f: an icon opening up, a layout-sized change
export const PRESS: Timing = { ui: 'micro', phase: 'in' } // 4 f: a press
export const TURN: Timing = { ui: 'gesture', phase: 'in' } // 15 f: a full turn, given a gesture's room
export const HOME: Timing = { ui: 'popover', phase: 'out' } // 5 f: back to rest
export const STAGGER = 60 // ms between layers: one beat, so the eye reads them in order

const CHANNELS = ['x', 'y', 'rot', 'along', 'across', 'scale'] as const
type Channel = (typeof CHANNELS)[number]
const REST: Record<Channel, number> = { x: 0, y: 0, rot: 0, along: 1, across: 1, scale: 1 }


/* ─────────────────────────────────────────────────────────
 * THE GLASS RESPONDS — shared by every rig
 *
 * depth is how far the glass stands off what is behind it (0 at rest,
 * 1 far out, below 0 pressed down onto it). Further away, the back
 * blurs more through the glass, the glass's shadow drops, softens and
 * darkens, and its top edge catches more light. Pressed down, the
 * back sharpens and the shadow tucks in.
 * ───────────────────────────────────────────────────────── */

export function glassOf(root: Element) {
  const blur = root.querySelector('.fr-blur')
  const shadow = root.querySelector('.fr-shadow')
  const rim = root.querySelector('.fr-rim')
  return (depth: number) => {
    blur?.setAttribute('stdDeviation', String(Math.max(0.6, 1.6 + depth * 8)))
    shadow?.setAttribute('transform', `translate(0 ${Math.max(0.2, 0.8 + depth * 5)})`)
    shadow?.setAttribute('opacity', String(Math.max(0.06, 0.14 + depth * 0.35)))
    rim?.setAttribute('stroke-width', String(Math.max(0.8, 1.3 + depth * 5)))
  }
}

/** every element carrying a class, ready to be moved about the icon's own grid */
export function partsOf(root: Element, sel: string) {
  const els = [...root.querySelectorAll<SVGElement>(sel)]
  for (const el of els) el.style.transformBox = 'view-box'
  return els
}

export type Opts = { slow: number; now: boolean }
/**
 * A value to a target on one of the house springs, honouring review speed and held states.
 * Handed a `velocity`, the spring starts at that speed (a fling, a kick). Motion ignores velocity on a
 * spring defined by its duration, so then the same spring is given as stiffness and damping instead.
 */
export function go(v: MotionValue<number>, target: number, t: Timing, bounce: number, o: Opts, velocity?: number) {
  if (o.now) return v.jump(target)
  const { visualDuration } = springOf(t, bounce)
  if (velocity === undefined) return animate(v, target, { type: 'spring', visualDuration: visualDuration * o.slow, bounce })
  const stiffness = ((2 * Math.PI) / (visualDuration * o.slow * 1.2)) ** 2
  const damping = 2 * (1 - bounce) * Math.sqrt(stiffness)
  animate(v, target, { type: 'spring', stiffness, damping, mass: 1, velocity: velocity / o.slow })
}
/**
 * A value that chases another on its own spring, so it lags and overshoots like a thing being dragged.
 * `map` gets the source's value and speed. When the source comes to rest the follower relaxes to
 * map(value, 0), so nothing is left stuck stretched. Pass the rig's own `o` object and update its
 * `slow` and `now` on every call: the follower reads them live (held states jump, review speed holds).
 */
export function follow(src: MotionValue<number>, dst: MotionValue<number>, map: (v: number, speed: number) => number, t: Timing, bounce: number, o: Opts) {
  const chase = (speed: number) => go(dst, map(src.get(), speed), t, bounce, o)
  src.on('change', () => chase(src.getVelocity()))
  src.on('animationComplete', () => chase(0))
}
/**
 * A knock: the value is struck to `peak` at once and springs back to `rest` (a squash on landing, a
 * jolt when something hits). Use it for every impact, so no icon types its own keyframes or durations.
 */
export function knock(v: MotionValue<number>, peak: number, rest: number, t: Timing, bounce: number, o: Opts) {
  if (o.now) return v.jump(rest)
  v.jump(peak)
  go(v, rest, t, bounce, o)
}
/**
 * The glass's outline, live: every path drawn from it (the clip, the shadow, the face, the rim). For an
 * icon whose glass changes shape (a pane cut at a moving divider): set a new outline each frame
 * instead of scaling the glass, so its corners keep their radius.
 */
export function outlineOf(root: Element, glass: string) {
  const paths = [...root.querySelectorAll<SVGPathElement>('path')].filter((p) => p.getAttribute('d') === glass)
  return (d: string) => { for (const p of paths) p.setAttribute('d', d) }
}
/** one rig per drawn icon */
const rigs = new WeakMap<Element, unknown>()
export function rigOf<R>(root: Element, make: () => R): R {
  if (!rigs.has(root)) rigs.set(root, make())
  return rigs.get(root) as R
}
export const M = (v = 0) => motionValue(v)
export const home = (to: IconState) => to === 'rest' || to === 'off'


/* the lift, for icons whose own act is not written yet: the glass rises toward the eye */
export const LIFT: Act = {
  story: 'The glass lifts toward you.',
  parts: { glass: { sel: '.fr-glass', cx: 12, cy: 12 } },
  hover: { glass: { pose: { x: -0.75, y: -0.75 }, bounce: 0.3 } },
  press: { glass: { pose: { x: -0.3, y: -0.3, scale: 0.97 } } },
  on: { glass: { pose: { x: -0.75, y: -0.75 }, bounce: 0.3 } },
}

/* ─────────────────────────────────────────────────────────
 * THE PLAYER
 * ───────────────────────────────────────────────────────── */

const transformOf = (part: Part, v: Record<Channel, number>) => {
  const a = part.axis ?? 0
  return `translate(${v.x}px,${v.y}px) translate(${part.cx}px,${part.cy}px) rotate(${v.rot}deg) rotate(${a}deg) scale(${v.along * v.scale},${v.across * v.scale}) rotate(${-a}deg) translate(${-part.cx}px,${-part.cy}px)`
}

/** each element's live values, one per channel, kept across state changes so springs carry their speed */
const live = new WeakMap<Element, Record<Channel, MotionValue<number>>>()

function valuesOf(el: SVGElement, part: Part) {
  let v = live.get(el)
  if (!v) {
    const values = Object.fromEntries(CHANNELS.map((c) => [c, motionValue(REST[c])])) as Record<Channel, MotionValue<number>>
    const paint = () => { el.style.transform = transformOf(part, Object.fromEntries(CHANNELS.map((c) => [c, values[c].get()])) as Record<Channel, number>) }
    for (const c of CHANNELS) values[c].on('change', paint)
    el.style.transformBox = 'view-box'
    live.set(el, values)
    v = values
  }
  return v
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Move a drawn icon into a state. `slow` stretches time for review.
 * With `instant`, every layer jumps there (a held state, or reduced motion).
 */
export function play(root: Element, act: Act, to: IconState, { slow = 1, instant = false } = {}) {
  const now = instant || reduced()
  if (act.rig) return act.rig(root, to, { slow, now })
  const home = to === 'rest' || to === 'off'
  for (const [name, part] of Object.entries(act.parts)) {
    const move: Move = home ? { pose: {}, timing: HOME, bounce: 0 } : act[to][name] ?? { pose: {} }
    const target = { ...REST, ...move.pose }
    const spring = springOf(move.timing ?? (to === 'press' ? PRESS : OPEN), move.bounce ?? 0)
    for (const el of root.querySelectorAll<SVGElement>(part.sel)) {
      const v = valuesOf(el, part)
      for (const c of CHANNELS) {
        // going home, a wound-up turn unwinds only the part of a turn it is off by, not every turn it made
        if (home && c === 'rot') v.rot.jump(v.rot.get() % 360)
        if (now) { v[c].jump(target[c]); continue }
        animate(v[c], target[c], { ...spring, visualDuration: spring.visualDuration * slow, delay: ((move.delay ?? 0) / 1000) * slow })
      }
    }
  }
}
