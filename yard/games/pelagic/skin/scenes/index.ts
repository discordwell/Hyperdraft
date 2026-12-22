import type { Colour } from '../../mechanics/types.ts'
import { drift } from './drift.ts'
import { glow } from './glow.ts'
import { heat } from './heat.ts'
import type { Scenes } from './kit.ts'
import { pairs } from './pairs.ts'

const tricks: Scenes = { ...glow, ...drift, ...heat, ...pairs }

/** The picture drawn for this one card, by its id; none for a card nobody has drawn yet. */
export function sceneOf(id: string, colours: readonly Colour[]): string | undefined {
  return tricks[id]?.()
}
