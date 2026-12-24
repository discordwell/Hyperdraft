import { alive, comes, does, hangs, moves, still, type Box, type Deed, type Piece, type Way } from '../alive.ts'
import type { Act } from '../palette.ts'
import { flecks, shafts } from '../story/water.ts'
import { p, stand, standHer, water, type At, type Pose } from './kit.ts'

// What an Unknown's picture is alive with (frame.ts): the water of its act, those who hang in it, and what comes in crowds.

/** How one hangs in the water: `by` px to either side of where it is drawn, once there in `ms`, leaning `turn` degrees; `limbs`: one round of what its limbs do. */
type Hang = { readonly by?: At, readonly ms?: number, readonly from?: number, readonly turn?: number, readonly limbs?: number, readonly blinks?: number }
type Whom = Parameters<typeof stand>[0]
/** The way of one that hangs at `x`, `y`; what lies on it goes the same. */
export const hung = (x: number, y: number, { by = [4,7], ms = 3400, from = 0, turn = .8 }: Hang = {}): Way => hangs(...by,ms,from,turn,[x,y])
/** One of the cast, alive where it is drawn. */
export const who = (id: Whom, act: Act, x: number, y: number, width: number, pose: Pose = {}, how: Hang = {}): Piece =>
  alive(stand(id,act,x,y,width,pose),{ from: 1.7*(how.from ?? 0), ...(how.limbs ? { ms: how.limbs } : {}), ...(how.blinks === undefined ? {} : { blinks: how.blinks }), ways: [hung(x,y,how)] })
/** How one breathes that lies or stands on something at `foot`. */
export const breathes = (x: number, foot: number, ms: number, deep = .012): Way => ({ ms, back: true, ease: 'ease-in-out', about: [x,Math.round(foot)], steps: [{ tall: 1-.8*deep },{ tall: 1+1.2*deep, turn: 30*deep }] })
/** Maren, alive on her arms: she breathes about the foot of her, and what she wears with her (`hers`). */
export const her = (act: Act, x: number, y: number, width: number, pose: Parameters<typeof standHer>[4] = {}): Piece =>
  alive(standHer(act,x,y,width,pose),{ from: 1200, ways: [hers(x,y,width)] })
export const hers = (x: number, y: number, width: number): Way => breathes(x,y+width*.34,3900)
/** What does not move of itself, or is moved whole, and what of the picture it takes. */
export const whole = (art: string, box?: Box, ...ways: readonly Way[]): Piece => ways.length ? moves(art,box,...ways) : still(art,box)
/** What of the picture is within `r` of a point, or of any of some points. */
export const near = (x: number, y: number, r: number): Box => [Math.round(x-r),Math.round(y-r),Math.round(2*r),Math.round(2*r)]
export function around(points: readonly { readonly x: number, readonly y: number }[], r: number): Box {
  const xs = points.map(c => c.x), ys = points.map(c => c.y), [x,y] = [Math.min(...xs)-r,Math.min(...ys)-r]
  return [Math.round(x),Math.round(y),Math.round(Math.max(...xs)+r-x),Math.round(Math.max(...ys)+r-y)]
}
/** A crowd dealt out into `n` lots, each with the drawings it uses (`drawings`) and a way of its own. */
export const lots = (drawings: string, all: readonly string[], n: number, way: (i: number) => readonly Way[], box?: Box): readonly Piece[] =>
  Array.from({ length: n },(_,i) => moves(drawings+all.filter((_,k) => k%n === i).join(''),box,...way(i)))
/** Coming down past everything, `far` px while it is seen, in one of `n` lots that take each other's place. */
export const falls = (far: number, ms: number, n: number, drift = 0) => (i: number): readonly Way[] =>
  [{ ms, from: ms*i/n, steps: [{ y: -far/2, x: -drift/2, seen: 0 },{ at: .18, y: -.32*far, x: -.32*drift, seen: 1 },{ at: .82, y: .32*far, x: .32*drift, seen: 1 },{ y: far/2, x: drift/2, seen: 0 }] }]
/** There, fainter, and there again. */
export const pulses = (least: number, ms: number, from = 0): Way => ({ ms, from, back: true, ease: 'ease-in-out', steps: [{ seen: 1 },{ at: .4, seen: .5+least/2 },{ seen: least }] })

/** The act's water, with what moves in it: light from above, and what hangs or falls. */
export function open(act: Act, how: Parameters<typeof water>[1], light = .2): readonly Piece[] {
  const more = act === 'blue' ? [...shafts(1050,1500,{ seen: light }), ...flecks(12,71,{ n: 2, y: 90, ms: 13900 })]
    : act === 'sparks' ? flecks(13,71,{ n: 2, y: -80, ms: 15700, color: '#d9cbf6' }) : flecks(20,71,{ n: 3, y: -150, ms: 17900, color: p.pearl })
  return [still(water(act,how)), ...more.map(piece => ({ ...piece, only: true as const }))]
}

// ---- what is seen as she takes a way ----------------------------------------------------------------------------------------

/** Ways by their number in the story, each with its own. */
type By<T> = Readonly<Record<number, T>>
/** How long one gathers itself before it moves, in ms. */
const GATHERS = 90
/** One that has another posture from the moment it has gathered itself: it is `was`, about its foot at `about`, and then what each way makes of it. */
export function becomes(was: readonly Piece[], about: At, into: By<readonly Piece[]>, at = GATHERS): readonly Piece[] {
  const ways = Object.entries(into)
  return [does(was,Object.fromEntries(ways.map(([way]): [string, Deed] => [way,{ ms: at, about, steps: [{ seen: 1 },{ at: .98, tall: .93, seen: 1 },{ tall: .93, seen: 0 }] }]))),
    ...ways.map(([way,pieces]) => comes(pieces,{ [way]: { at, ms: 300, about, ease: 'ease-out', steps: [{ tall: .93, seen: 0 },{ at: .02, tall: .95, seen: 1 },{ at: .4, tall: 1.045, seen: 1 },{ seen: 1 }] } }))]
}
/** Gone to where it is `x` and `y` px from where it was, in one push. */
export const goes = (x: number, y: number, ms: number, at = 0, more: Partial<NonNullable<Piece['deeds']>[string]['steps'][number]> = {}, about?: At): Deed =>
  ({ at, ms, ease: 'cubic-bezier(.3,.1,.25,1)', ...(about ? { about } : {}), steps: [{ ...(more.seen === undefined ? {} : { seen: 1 }) },{ x, y, ...more }] })
/** Something small that is there as it sets out from `x`, `y`, goes by way of `over` px above the straight way to `to`, and is had there. */
export const had = (x: number, y: number, to: At, ms: number, at = 0, over = 0): Deed => {
  const [u,v] = [to[0]-x,to[1]-y]
  return { at, ms, about: [x,y], ease: 'linear', steps: [{ seen: 0 },{ at: .04, seen: 1 },{ at: .3, x: .22*u, y: .22*v-.8*over, seen: 1 },{ at: .62, x: .6*u, y: .6*v-over, seen: 1 },{ at: .92, x: .95*u, y: .95*v-.1*over, size: .8, seen: 1 },{ x: u, y: v, size: .35, seen: 0 }] }
}
/** It swallows, or springs, about its foot. */
export const gulps = (about: At, at: number, ms = 340): Deed => ({ at, ms, about, steps: [{},{ at: .3, tall: .92 },{ at: .62, tall: 1.05 },{}] })
/** It goes out, or it lights up. */
export const fades = (to: number, ms: number, at = 0): Deed => ({ at, ms, steps: [{ seen: 1 },{ seen: to }] })
export const lights = (to: number, ms: number, at = 0): Deed => ({ at, ms, ease: 'ease-out', steps: [{ seen: 0 },{ seen: to }] })
export { comes, does }
