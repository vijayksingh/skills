import type { Palette } from './store'
import type { Draw } from './store'
import { ICONS, idsOf } from './index'
import type { Drawing as Mark, Ink } from './types'

/* ─────────────────────────────────────────────────────────
 * FROSTED — interface icons in two layers: a dark shape peeking out from
 * behind a sheet of frosted glass.
 *
 *   STAGE    replica. The owner's reference (public/reference/
 *            icons-tab-bar.webp) is copied as it is first, checked side
 *            by side on /icons, and only then adapted. The reference's
 *            four icons (ref-*) are the gate; the kinds are drawn in the
 *            same style. Measured from the reference at 2000 px wide.
 *   build    filled shapes lit by light. No outlines, no grain: the glass
 *            is smooth (a grain read as styrofoam, owner 2026-10-23).
 *   grid     24 × 24, live 2–22. In the store's 96 × 48 frame the icon
 *            is scaled 1.5 into the middle square, so a page crops to
 *            viewBox "30 4 36 36".
 *   back     solid, in the palette's ink: a little lighter at the top,
 *            deeper at the bottom (ink #3F3F42 gives the reference's
 *            #59595B → #262628). It only peeks out: a bar, a corner, a head.
 *   colour   the ink is the only colour. Black copies the reference; the
 *            site's blue (--draw, #103DFF) is the house version.
 *   glass    the icon's body. The back shows through it, blurred, so the
 *            glass darkens where the back sits; a silver frost lighter at
 *            the top left (#F8F8F9 → #C9C9CD, 75 % opaque); a bright line
 *            along the top edge; a faint shadow under it.
 *   marks    printed on the glass: solid, rounded, the ink a shade deeper.
 *   ground   a pale grey surface (GROUND); glass only reads on a tone.
 *   icons    each icon is its own file in src/stickers/frosted/icons
 *            (its drawing, its meaning, its act); this file only draws
 *            them. Motion lives in their acts; the drawing holds still.
 * ───────────────────────────────────────────────────────── */

/** the system's numbers, named so the review page can print them */
export const FROST = {
  grid: 24,
  live: [2, 22] as const,
  blur: 1.6,
  opacity: 0.75,
  lift: 0.75,
} as const

/** the surface the icons sit on, sampled from the reference */
export const GROUND = '#E4E5E9'

/** a colour part of the way toward another, in sRGB, both as 6-digit hex: `t` 0 is `a`, 1 is `b` */
function mix(a: string, b: string, t: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  return '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('')
}

function Defs({ p, uid }: { p: Palette; uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-dark`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mix(p.ink, '#ffffff', 0.16)} />
        <stop offset="1" stopColor={mix(p.ink, '#000000', 0.32)} />
      </linearGradient>
      <linearGradient id={`${uid}-ink`} gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="20">
        <stop offset="0" stopColor={mix(p.ink, '#ffffff', 0.06)} />
        <stop offset="1" stopColor={mix(p.ink, '#000000', 0.42)} />
      </linearGradient>
      {/* the whole grid and a margin, so a back that travels or blurs far is never cut off in a hard line */}
      <filter id={`${uid}-blur`} filterUnits="userSpaceOnUse" x={-6} y={-6} width={36} height={36}>
        <feGaussianBlur className="fr-blur" stdDeviation={FROST.blur} />
      </filter>
      <filter id={`${uid}-drop`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation={0.8} />
      </filter>
      {/* the frost: silver, lighter at the top left */}
      <linearGradient id={`${uid}-g`} x1="0.2" y1="0" x2="0.5" y2="1">
        <stop offset="0" stopColor="#F8F8F9" stopOpacity={FROST.opacity} />
        <stop offset="1" stopColor="#C9C9CD" stopOpacity={FROST.opacity} />
      </linearGradient>
      {/* the bright line along the top edge */}
      <linearGradient id={`${uid}-lit`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity={1} />
        <stop offset="0.35" stopColor="#fff" stopOpacity={0} />
      </linearGradient>
    </defs>
  )
}

/** Everything behind the glass: the dark back, and the sheet in front of it. */
const Back = ({ m, p, uid }: { m: Mark; p: Palette; uid: string }) => (
  <>
    <g className="fr-back">
      {m.back.map((b, i) => (typeof b === 'string' ? <path key={i} d={b} fill={`url(#${uid}-dark)`} /> : <path key={i} className={`fr-b-${b.cls}`} d={b.d} fill={`url(#${uid}-dark)`} />))}
    </g>
    {m.sheet && (
      <g className="fr-sheet">
        <path d={m.sheet.d} fill="#FBFBFC" />
        <path d={m.sheet.lines.join('')} fill="none" stroke={p.ink} strokeOpacity={0.35} strokeWidth={1.2} strokeLinecap="round" />
      </g>
    )}
  </>
)

/** A mark printed on the glass. */
function InkMark({ k, uid }: { k: Ink; uid: string }) {
  const cls = k.cls ? `fr-m-${k.cls}` : undefined
  if (k.clip) return <g clipPath={`url(#${uid}-f)`}><InkMark k={{ ...k, clip: false }} uid={uid} /></g>
  if (k.hidden) return <g opacity={0} className={cls}><InkMark k={{ ...k, hidden: false, cls: undefined }} uid={uid} /></g>
  const ink = k.light ? '#FBFBFC' : `url(#${uid}-ink)`
  if (k.light)
    return (
      <g className={cls} style={{ filter: 'drop-shadow(0 .4px .5px rgba(0,0,0,.28))' }}>
        {k.w ? <path d={k.d} fill="none" stroke={ink} strokeWidth={k.w} strokeLinecap="round" /> : <path d={k.d} fill={ink} />}
      </g>
    )
  if (k.solid) return <path className={cls} d={k.d} fill={ink} stroke={ink} strokeWidth={k.w ?? 1.5} strokeLinejoin="round" />
  if (k.w) return <path className={cls} d={k.d} fill="none" stroke={ink} strokeWidth={k.w} strokeLinecap="round" strokeLinejoin="round" />
  return <path className={cls} d={k.d} fill={ink} />
}

/** One icon on its own 24 grid: the dark back, and the glass over it. Every part of the glass carries
 *  fr-glass and every copy of the back carries fr-back, so the blurred back seen through the glass
 *  always moves with the real one. */
function Frosted({ id, m, p, uid }: { id: string; m: Mark; p: Palette; uid: string }) {
  return (
    <g className={`fr fr-${id}`}>
      <Defs p={p} uid={uid} />
      <clipPath id={`${uid}-f`}><path className="fr-glass" d={m.glass} /></clipPath>
      <Back m={m} p={p} uid={uid} />
      <g className="fr-glass"><path className="st-shadow fr-shadow" d={m.glass} fill="#000" opacity={0.14} transform="translate(0 .8)" filter={`url(#${uid}-drop)`} /></g>
      <g clipPath={`url(#${uid}-f)`}>
        {/* what is behind the glass, blurred: the ground, and the back */}
        <rect x={0} y={0} width={24} height={24} fill={p.ground} />
        <g filter={`url(#${uid}-blur)`}><Back m={m} p={p} uid={uid} /></g>
        <g className="fr-glass">
          <path className="fr-face" d={m.glass} fill={`url(#${uid}-g)`} />
          {/* the top edge, drawn on the outline and clipped so only its inner half shows */}
          <path className="fr-rim" d={m.glass} fill="none" stroke={`url(#${uid}-lit)`} strokeWidth={1.3} />
        </g>
      </g>
      <g className="fr-glass">{m.marks.filter((k) => !k.free).map((k, i) => <InkMark key={i} k={k} uid={uid} />)}</g>
      {m.marks.filter((k) => k.free).map((k, i) => <InkMark key={i} k={k} uid={uid} />)}
      {m.ghost && (
        // the duplicate: a lighter sheet of glass with the same marks, lying exactly on the original until it lifts
        <g className="fr-ghost" opacity={0} style={{ filter: 'drop-shadow(0 .6px .8px rgba(0,0,0,.18))' }}>
          <path d={m.glass} fill="#FBFBFC" fillOpacity={0.55} />
          <path d={m.glass} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={0.5} />
          {m.marks.filter((k) => !k.free && !k.hidden).map((k, i) => <InkMark key={i} k={{ ...k, cls: undefined }} uid={uid} />)}
        </g>
      )}
    </g>
  )
}

/** A frosted icon as a store drawing (96 × 48 frame, icon in the middle square). */
export const frosted = (id: string): Draw => (p, uid) => (
  <g transform="translate(30 4) scale(1.5)">
    <Frosted id={id} m={ICONS[id].drawing} p={p} uid={uid} />
  </g>
)

export const FROSTED_IDS = Object.keys(ICONS)
export const REFERENCE_IDS = idsOf('reference')
export const KIND_IDS = idsOf('kind')

export const FROSTED: Record<string, Draw> = Object.fromEntries(FROSTED_IDS.map((id) => [id, frosted(id)]))
