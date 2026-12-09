import type { Act } from './kit'

/* The data an icon is drawn from. Every part is a filled shape; nothing is outlined. */

/** A mark printed on the glass: a filled path, or a round-capped stroke of width `w`. */
export type Ink = {
  d: string
  /** a round-capped stroke this wide; without it the mark is filled */
  w?: number
  /** filled and stroked, for a filled shape with rounded corners (a play triangle) */
  solid?: boolean
  /** a name for a mark that acts on its own: it carries the class fr-m-<cls> */
  cls?: string
  /** drawn on top, outside the glass, so the glass's own act does not carry it (a divider that sweeps across) */
  free?: boolean
  /** drawn in light paper with a soft shadow, for a handle that sits over both layers */
  light?: boolean
  /** hidden until its icon's act brings it in (a check that draws itself) */
  hidden?: boolean
  /** cut to the glass's outline, so it can slide off the edge of the screen and vanish there (a list row swiped open) */
  clip?: boolean
}
/** A back shape, optionally named so it can act on its own: it carries the class fr-b-<cls>. */
export type Shape = string | { d: string; cls: string }
/** A sheet of paper between the back and the glass: hidden at rest, it comes out when the icon acts (a folder's page). */
export type Sheet = { d: string; lines: string[] }
/**
 * What an icon is drawn from: the back's silhouettes, the glass's silhouette, what is printed on the
 * glass, and optional extras (a sheet inside; a ghost: a lighter duplicate of the glass that can lift off).
 */
export type Drawing = { back: Shape[]; glass: string; marks: Ink[]; sheet?: Sheet; ghost?: boolean }

/** One icon: its drawing, and what it does when you point at it, press it and click it. */
export type Icon = {
  id: string
  /** what a reader calls it */
  name: string
  /** the group it is listed under */
  group: 'reference' | 'action' | 'kind' | 'site'
  drawing: Drawing
  /** without one, the glass lifts toward you (LIFT) */
  act?: Act
}
