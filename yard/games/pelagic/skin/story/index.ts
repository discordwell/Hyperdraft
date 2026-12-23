import type { Act } from '../palette.ts'
import { inked, type Picture } from '../unknowns/kit.ts'
import { act_2, act_2_gloves, act_3 } from './acts.ts'
import { end } from './end.ts'
import { shelf } from './shelf.ts'

/** The story's pictures by name, under the depth whose outline each is drawn with. */
const told: readonly (readonly [Act, Readonly<Record<string,Picture>>])[] = [['blue',shelf],['sparks',{ act_2, 'act_2_boss-1b': act_2_gloves }],['bottom',{ act_3, ...end }]]

/**
 * A picture of the story by its name (`intro_1`, `act_2`, `won`), drawn with the outline of its depth; none for any other. An
 * act begun after another boss than its first may have its own, `act_2_boss-1b`; where it has none it is the act's.
 */
export function storyArt(id: string): string | undefined {
  const name = told.some(([,set]) => Object.hasOwn(set,id)) ? id : id.replace(/_boss-.*$/,'')
  const at = told.find(([,set]) => Object.hasOwn(set,name))
  return at && inked(at[0],at[1][name]!)
}
