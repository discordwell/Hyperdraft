import type { Act } from '../palette.ts'
import { flat, living, type Piece } from '../alive.ts'
import { inked, lit } from '../unknowns/kit.ts'
import { act_2, act_2_gloves, act_2_man_o_war, act_2_sea_lion, act_3, act_3_fire_body, act_3_flasher, act_3_holdfast, left } from './acts.ts'
import { end } from './end.ts'
import { frame } from './frame.ts'
import { shelf } from './shelf.ts'

/** A picture of the story: its pieces, each with the way it goes by itself, or a still drawing. */
type Told = () => string | readonly Piece[]
/** The story's pictures by name, under the depth whose outline each is drawn with. */
const told: readonly (readonly [Act, Readonly<Record<string,Told>>])[] = [['blue',shelf],['sparks',{ act_2, 'act_2_boss-1b': act_2_gloves, 'act_2_boss-1c': act_2_sea_lion, 'act_2_boss-1d': act_2_man_o_war }],['bottom',{ act_3, 'act_3_boss-2b': act_3_holdfast, 'act_3_boss-2c': act_3_flasher, 'act_3_boss-2d': act_3_fire_body, left, ...end }]]

function find(id: string) {
  const name = told.some(([,set]) => Object.hasOwn(set,id)) ? id : id.replace(/_boss-.*$/,'')
  const at = told.find(([,set]) => Object.hasOwn(set,name))
  return at && { name, act: at[0], draw: at[1][name]! }
}

/**
 * A picture of the story by its name (`intro_1`, `act_2`, `won`), drawn with the outline of its depth; none for any other. An
 * act begun after another boss than its first may have its own, `act_2_boss-1b`; where it has none it is the act's.
 */
export function storyArt(id: string): string | undefined {
  const it = find(id)
  if (!it) return undefined
  const all = inked(it.act,it.draw)
  return typeof all === 'string' ? all : lit(flat(all))
}

const alive = new Map<string, string | null>()
/** The same picture alive, for a page (alive.ts `living`), in the px of `frame`; null for one that is a still drawing. */
export function storyAlive(id: string): string | null {
  const it = find(id)
  if (!it) return null
  let html = alive.get(it.name)
  if (html === undefined) {
    const all = inked(it.act,it.draw)
    alive.set(it.name,html = typeof all === 'string' ? null : living(it.name,all,frame.w,frame.h))
  }
  return html
}
