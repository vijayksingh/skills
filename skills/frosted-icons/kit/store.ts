import type { ReactNode } from 'react'

/* The two types the renderer shares with Crafting UI's sticker store (src/stickers): a palette of five
   colour slots plus paper, and a drawing as a function of it. Vendored so the kit stands alone. */
export type Palette = { ink: string; body: string; accent: string; light: string; ground: string; paper: string }
/** A drawing. `uid` is unique to each place it is drawn: gradients and clips put it in their ids. */
export type Draw = (p: Palette, uid: string) => ReactNode
