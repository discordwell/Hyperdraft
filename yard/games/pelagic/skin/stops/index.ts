import type { Act } from '../palette.ts'
import { restArt, type Part } from './rest.ts'

const acts: readonly Act[] = ['blue','sparks','bottom']

/** The picture of a place she stops at, by its name: `rest-1`, `rest-1-full`, `rest-1-sleep`; none for any other. */
export function stopArt(name: string): string | undefined {
  const rest = /^rest-([123])(-full)?(?:-(sleep|practise|asleep))?$/.exec(name)
  if (rest) return restArt(acts[Number(rest[1])-1]!,(rest[3] ?? 'whole') as Part,rest[2] !== undefined)
  return undefined
}
