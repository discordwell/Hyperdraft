import type { Act } from '../palette.ts'
import { fallenArt } from './fallen.ts'
import { frame } from './frame.ts'
import { restArt, type Part } from './rest.ts'
import { shopArt } from './shop.ts'
import { treasureArt } from './treasure.ts'

const acts: readonly Act[] = ['blue','sparks','bottom']
type Size = { readonly w: number, readonly h: number }
/** What is drawn, in a picture `w` by `h`. */
export type Drawing = Size & { readonly body: string }

/** The proportions of the page's own window, for a picture that reaches its every side: 1000 high, less on a phone, where all is drawn larger. */
const filling = ({ w, h }: Size, art: (w: number, h: number) => string): Drawing => {
  const high = h < 480 ? 700 : 1000, wide = Math.round(high*w/h)
  return { w: wide, h: high, body: art(wide,high) }
}

/**
 * The picture of a place she stops at, by its name: `rest-1`, `rest-1-full`, `rest-1-sleep`; `shop-1`, `treasure-1`; or
 * `fallen-` and the key of a hunt, for where its hunter went down (a key of no hunt still has its act's); none for any other.
 */
export function stopArt(name: string): ((size: Size) => Drawing) | undefined {
  const rest = /^rest-([123])(-full)?(?:-(sleep|practise|asleep))?$/.exec(name)
  if (rest) {
    const body = restArt(acts[Number(rest[1])-1]!,(rest[3] ?? 'whole') as Part,rest[2] !== undefined)
    return () => ({ ...frame, body })
  }
  const [, hunt, depth] = /^fallen-((?:a|boss-)([123]).*)$/.exec(name) ?? []
  if (hunt) return size => filling(size,(w,h) => fallenArt(hunt,acts[Number(depth)-1]!,w,h))
  const [, kind, act] = /^(shop|treasure)-([123])$/.exec(name) ?? []
  const wide = kind && { shop: shopArt, treasure: treasureArt }[kind]
  if (wide) return size => filling(size,(w,h) => wide(acts[Number(act)-1]!,w,h))
  return undefined
}
