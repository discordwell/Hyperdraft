import { inked } from '../unknowns/kit.ts'
import { end } from './end.ts'
import { shelf } from './shelf.ts'

/** A picture of the story by its name (`intro_1`, `won`), drawn with the outline of its depth; none for any other. */
export function storyArt(id: string): string | undefined {
  if (Object.hasOwn(shelf,id)) return inked('blue',shelf[id as keyof typeof shelf])
  if (Object.hasOwn(end,id)) return inked('bottom',end[id as keyof typeof end])
  return undefined
}
