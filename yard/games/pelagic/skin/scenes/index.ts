import type { Colour } from '../../mechanics/types.ts'
import { stamp } from '../marks.ts'
import { shots as a } from '../shots/a.ts'
import { shots as own } from '../shots/own.ts'
import { drift } from './drift.ts'
import { glow } from './glow.ts'
import { places } from './ground.ts'
import { heat } from './heat.ts'
import { hers } from './hers.ts'
import type { Scenes } from './kit.ts'
import { pairs } from './pairs.ts'

/** The tricks, and the followers of the first deck. */
const cards: Scenes = { ...glow, ...drift, ...heat, ...pairs, ...hers, ...own, ...a }

/** The picture drawn for this one card, by its id; none for a follower whose picture comes later (shots/index.ts) and for a card nobody has drawn yet. A source carries its marks, all a phone's hand shows of its colours, inside what the tallest card's picture leaves of the sides. */
export function sceneOf(id: string, colours: readonly Colour[]): string | undefined {
  const place = places[id]?.()
  return place === undefined ? cards[id]?.() : place + colours.map((c,i) => stamp(c,1205-186*i,640,170)).join('')
}

/** Whether `sceneOf` has this card's picture. */
export const isDrawn = (id: string) => Object.hasOwn(places,id) || Object.hasOwn(cards,id)
