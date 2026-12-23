import { calmer, image, living } from '../alive.ts'
import { coats } from '../profile.ts'
import { sequence, type Act } from '../palette.ts'
import { blob, coat, inked, shape, stroke, type At } from '../scenes/kit.ts'
import { asSheIs } from '../unknowns/kit.ts'
import { frame } from './frame.ts'
import { restArt, restPieces, type Part } from './rest.ts'
import { shopArt, shopPieces } from './shop.ts'
import { bound, hoop, stones } from './things.ts'
import { treasureArt, treasurePieces } from './treasure.ts'

const acts: readonly Act[] = ['blue','sparks','bottom']
type Size = { readonly w: number, readonly h: number }
/** What is drawn, in a picture `w` by `h`. */
export type Drawing = Size & { readonly body: string }

/** The proportions of the page's own window, for a picture that reaches its every side: 1000 high, less on a phone, where all is drawn larger. */
const filled = ({ w, h }: Size): Size => { const high = h < 480 ? 700 : 1000; return { w: Math.round(high*w/h), h: high } }
const filling = (size: Size, art: (w: number, h: number) => string): Drawing => { const f = filled(size); return { ...f, body: art(f.w,f.h) } }

/**
 * The picture of a place she stops at, by its name: `rest-1`, `rest-1-full`, `rest-1-sleep`, `rest-1-empty`; `shop-1`, `treasure-1`;
 * none for any other.
 */
export function stopArt(name: string): ((size: Size) => Drawing) | undefined {
  const rest = /^rest-([123])(-full)?(?:-(sleep|practise|asleep|empty))?$/.exec(name)
  if (rest) {
    const body = restArt(acts[Number(rest[1])-1]!,(rest[3] ?? 'whole') as Part,rest[2] !== undefined)
    return () => ({ ...frame, body })
  }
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

/** The stones of each act's yard, back and belly. */
const lies = { blue: [['#7c9a72','#c5d79a'],['#8aa35f','#d3dd98'],['#5f8a78','#a9cfa8']], sparks: [['#6f63a0','#b9aee0'],['#8a7ab4','#d3c8ee'],['#5a4f8e','#a094d0']], bottom: [['#8d8399','#d8d0dc'],['#a79db2','#efe8ee'],['#746a84','#bdb3c6']] } as const
/** A row of flat stones, one under each of `n` who lie `every` apart, and small ones between (client/yard.tsx), as a picture's address: `STONES_HIGH` high, and `every` / 4 out at each end. */
export const STONES_HIGH = 64
export function stonesArt(act: number, n: number, every: number, row = 0): string {
  const depth = acts[act-1] ?? 'blue', out = every/4, w = n*every+2*out
  // Laid flat: they are lain on.
  const one = (x: number, size: number, y: number, seed: number) => `<g transform="translate(${x} ${y}) scale(1 .6)">${stones([[0,0],[1,0]],1,size,[lies[depth][seed%3]!],seed)}</g>`
  const all = () => Array.from({ length: n+1 },(_,i) => one(out+i*every,Math.min(78,every*.48),34,3+i+17*row)).join('') + Array.from({ length: n },(_,i) => one(out+(i+.5)*every,Math.min(122,every*.76),30,20+i+31*row)).join('')
  return image(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${STONES_HIGH}" width="${w}" height="${STONES_HIGH}">${coats(inked(depth,all))}</svg>`)
}

/** The broad stones a card's words are written on, back and belly of their top, and their side. Light, for they are read. */
const slabs = { blue: ['#eef2d2','#cfdda6','#7f9a5f'], sparks: ['#efe9fa','#cdc1e6','#7f70ad'], bottom: ['#f4eef1','#d6cbd6','#8d8199'] } as const
/** A broad flat stone, `w` by `h`, that one lies on with its card's words beside it (client/slab.tsx), as a picture's address. No two of one page have the same edge (`seed`). */
export function slabArt(act: number, w: number, h: number, seed: number): string {
  const depth = acts[act-1] ?? 'blue', [back,belly,side] = slabs[depth], r = sequence(seed), pad = 4, deep = 7
  const [a,b] = [w/2-pad,(h-deep)/2-pad]
  // An oval that has almost become a rectangle, so that the words have its corners.
  const edge = (y: number) => blob(all.map(([u,v]): At => [Math.round(w/2+u),Math.round(pad+b+v+y)]))
  const all = Array.from({ length: 22 },(_,i): At => { const t = i*Math.PI/11+.07, [c,s] = [Math.cos(t),Math.sin(t)], q = 1.02-.045*r(); return [a*q*Math.sign(c)*Math.abs(c)**.3,b*q*Math.sign(s)*Math.abs(s)**.34] })
  const art = () => shape(edge(deep),side,4) + shape(edge(0),coat(back,belly),4) + stroke(`M${Math.round(w*.1)} ${pad+9}Q${Math.round(w*.3)} ${pad+5} ${Math.round(w*.5)} ${pad+8}`,'#fff',4,.7)
  return image(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none" stroke-linejoin="round">${coats(inked(depth,art))}</svg>`)
}
