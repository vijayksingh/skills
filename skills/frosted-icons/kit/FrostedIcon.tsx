import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { Palette } from './store'
import { actOf, play, type IconState } from './index'
import { frosted } from './renderer'

/*
  A frosted icon that acts. The drawing comes from the sticker store; this
  only tracks its state (from the pointer, or held for a review strip)
  and plays its act for the new state (src/stickers/frosted).

  The state is worked out, never stored: off when disabled, else on when
  selected (a press inside a selected icon still shows), else press while
  the pointer is down on it, else hover while it is over it, else rest.
*/

export function FrostedIcon({
  id,
  palette,
  size,
  selected = false,
  disabled = false,
  hold,
  slow = 1,
  title,
  className = 'block',
}: {
  id: string
  palette: Palette
  size: number | string
  selected?: boolean
  disabled?: boolean
  /** hold the icon in one state, with no pointer and no motion (a review strip) */
  hold?: IconState
  /** stretch time for review: 1 is real time */
  slow?: number
  title?: string
  className?: string
}) {
  const uid = 'f' + useId().replace(/[^\w-]/g, '')
  const ref = useRef<SVGSVGElement>(null)
  const [over, setOver] = useState(false)
  const [down, setDown] = useState(false)
  const state: IconState = hold ?? (disabled ? 'off' : down && over ? 'press' : selected ? 'on' : over ? 'hover' : 'rest')
  const last = useRef<IconState>('rest')

  // a press that ends anywhere ends the press
  useEffect(() => {
    if (!down) return
    const up = () => setDown(false)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [down])

  useLayoutEffect(() => {
    if (!ref.current || state === last.current) return
    play(ref.current, actOf(id), state, { slow, instant: !!hold })
    last.current = state
  }, [state, id, slow, hold])

  return (
    <svg
      ref={ref}
      viewBox="30 4 36 36"
      width={size}
      height={size}
      className={`overflow-visible ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ opacity: state === 'off' ? 0.4 : 1, transition: 'opacity 150ms' }}
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      onPointerDown={() => setDown(true)}
    >
      {frosted(id)(palette, uid)}
    </svg>
  )
}
