import type { Act } from '../palette.ts'
import { inked, type Picture } from '../unknowns/kit.ts'
import { act_2, act_3 } from './acts.ts'
import { end } from './end.ts'
import { shelf } from './shelf.ts'

/** The story's pictures by name, under the depth whose outline each is drawn with. */
const told: readonly (readonly [Act, Readonly<Record<string,Picture>>])[] = [['blue',shelf],['sparks',{ act_2 }],['bottom',{ act_3, ...end }]]

/** A picture of the story by its name (`intro_1`, `act_2`, `won`), drawn with the outline of its depth; none for any other. */
export function storyArt(id: string): string | undefined {
  const at = told.find(([,set]) => Object.hasOwn(set,id))
  return at && inked(at[0],at[1][id]!)
}
