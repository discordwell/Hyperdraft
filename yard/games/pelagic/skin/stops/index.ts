import { calmer, living } from '../alive.ts'
import type { Act } from '../palette.ts'
import { inked } from '../scenes/kit.ts'
import { asSheIs } from '../unknowns/kit.ts'
import { fallenArt } from './fallen.ts'
import { frame } from './frame.ts'
import { restArt, restPieces, type Part } from './rest.ts'
import { shopArt, shopPieces } from './shop.ts'
import { bound, hoop } from './things.ts'
import { treasureArt, treasurePieces } from './treasure.ts'

const acts: readonly Act[] = ['blue','sparks','bottom']
type Size = { readonly w: number, readonly h: number }
/** What is drawn, in a picture `w` by `h`. */
export type Drawing = Size & { readonly body: string }

/** The proportions of the page's own window, for a picture that reaches its every side: 1000 high, less on a phone, where all is drawn larger. */
const filled = ({ w, h }: Size): Size => { const high = h < 480 ? 700 : 1000; return { w: Math.round(high*w/h), h: high } }
const filling = (size: Size, art: (w: number, h: number) => string): Drawing => { const f = filled(size); return { ...f, body: art(f.w,f.h) } }

/**
 * The picture of a place she stops at, by its name: `rest-1`, `rest-1-full`, `rest-1-sleep`, `rest-1-empty`; `shop-1`, `treasure-1`; or
 * `fallen-` and the key of a hunt, for where its hunter went down (a key of no hunt still has its act's), with `-aside` where
 * cards stand between the two of them; none for any other.
 */
export function stopArt(name: string): ((size: Size) => Drawing) | undefined {
  const rest = /^rest-([123])(-full)?(?:-(sleep|practise|asleep|empty))?$/.exec(name)
  if (rest) {
    const body = restArt(acts[Number(rest[1])-1]!,(rest[3] ?? 'whole') as Part,rest[2] !== undefined)
    return () => ({ ...frame, body })
  }
  const [, hunt, depth, aside] = /^fallen-((?:a|boss-)([123]).*?)(-aside)?$/.exec(name) ?? []
  if (hunt) return size => filling(size,(w,h) => fallenArt(hunt,acts[Number(depth)-1]!,w,h,aside !== undefined))
  const [, kind, act] = /^(shop|treasure)-([123])$/.exec(name) ?? []
  const wide = kind && { shop: shopArt, treasure: treasureArt }[kind]
  if (wide) return size => filling(size,(w,h) => wide(acts[Number(act)-1]!,w,h))
  return undefined
}

/** The last few places drawn alive: a page asks for its own again each time it is drawn, and the slope for those she can go to. */
const made = new Map<string, string>(), KEPT = 4
/**
 * The same picture alive, for a page (alive.ts `living`), `w` by `h` in its own px; null for one that is a still drawing.
 * Lively, it goes as it is drawn; else slower and less far. `lost`: how much of her arms is without strength (skin/arms.ts `lostOf`).
 */
export function stopAlive(name: string, size: Size, level: 'light' | 'lively' = 'lively', lost = 0): (Size & { readonly html: string }) | null {
  const [, kind, act, full] = /^(shop|rest|treasure)-([123])(-full)?$/.exec(name) ?? []
  if (!kind) return null
  const f = kind === 'rest' ? frame : filled(size), of = `${name} ${f.w} ${f.h} ${level} ${lost}`, depth = acts[Number(act)-1]!
  if (!made.has(of)) {
    const all = asSheIs(lost,() => kind === 'rest' ? restPieces(depth,full !== undefined) : (kind === 'shop' ? shopPieces : treasurePieces)(depth,f.w,f.h))
    for (const old of [...made.keys()].slice(0,1-KEPT)) made.delete(old)
    made.set(of,living(name,level === 'light' ? calmer(all) : all,f.w,f.h))
  }
  return { w: f.w, h: f.h, html: made.get(of)! }
}

/** Half of a hoop of the act's yard (things.ts `hoop`), `rx` and `ry` to its sides, with `room` round it for its thickness. */
export function hoopArt(act: number, rx: number, ry: number, near: boolean, room = 22): string {
  const depth = acts[act-1] ?? 'blue'
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-rx-room} ${-ry-room} ${2*(rx+room)} ${2*(ry+room)}">${inked(depth,() => hoop(0,0,rx,ry,near,bound[depth]))}</svg>`
}
