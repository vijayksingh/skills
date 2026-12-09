import { LIFT } from './kit'
import type { Icon } from './types'
import { icon as i_folder } from '../examples/folder'
import { icon as i_play } from '../examples/play'
import { icon as i_replay } from '../examples/replay'
import { icon as i_copy } from '../examples/copy'
import { icon as i_compare } from '../examples/compare'
import { icon as i_sound } from '../examples/sound'
import { icon as i_slow } from '../examples/slow'
import { icon as i_volume_i } from '../examples/volume-i'
import { icon as i_volume_ii } from '../examples/volume-ii'
import { icon as i_standards } from '../examples/standards'

/* ─────────────────────────────────────────────────────────
 * THE FROSTED ICONS — one file per icon (here, the approved examples in ../examples) (its drawing, what it
 * means, and its act), listed here. To add one, follow the skill
 * .claude/skills/frosted-icons, add its file, and add it to this list.
 * ───────────────────────────────────────────────────────── */

export const ICON_LIST: Icon[] = [i_folder, i_play, i_replay, i_copy, i_compare, i_sound, i_slow, i_volume_i, i_volume_ii, i_standards]
export const ICONS: Record<string, Icon> = Object.fromEntries(ICON_LIST.map((i) => [i.id, i]))
export const actOf = (id: string) => ICONS[id]?.act ?? LIFT
export const idsOf = (group: Icon['group']) => ICON_LIST.filter((i) => i.group === group).map((i) => i.id)

export { play, type IconState } from './kit'
export type { Icon, Drawing } from './types'
