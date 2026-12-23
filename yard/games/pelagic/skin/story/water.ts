import { moves, type Box, type Piece } from '../alive.ts'
import { gradient, oval, p, path, sequence } from '../unknowns/kit.ts'
import { frame } from './frame.ts'

// The water of a story's picture, alive: the light that comes down through it, and what hangs in it.

/** Two sheets of light from the surface, each paling as the other comes up. `x` and `spread`: where they come in; `lean`: how far they run to the left on the way down. */
export function shafts(x: number, spread: number, { lean = 420, down = 700, color = '#fffbc4', seen = .42, seed = 17 }: { lean?: number, down?: number, color?: string, seen?: number, seed?: number } = {}): readonly Piece[] {
  const r = sequence(seed), box: Box = [Math.round(x-spread/2-lean-60),-60,Math.round(spread+lean+260),down+60]
  return [0,1].map(half => {
    let d = ''
    for (let i=0; i<4; i++) {
      const u = Math.round(x+((i+.5*half+.3*r())/4-.5)*spread), w = Math.round(18+80*r())
      d += `M${u} -60h${w}L${u+w*2-lean} ${down}H${u-lean}Z`
    }
    const sheet = moves(gradient('shaft',[color+'b0',color+'40',color+'00']) + `<g opacity="${seen}">${path(d,'url(#shaft)')}</g>`,box,
      { ms: 5200, from: 5200*half, back: true, ease: 'ease-in-out', about: [x,-600], steps: [{ seen: .12, turn: -.9 },{ seen: 1, turn: .9 }] })
    // A still picture has the light of one moment.
    return half ? { ...sheet, only: true } : sheet
  })
}

/** Flecks that come up slowly past everything, in `n` crowds, each gone and there again in its own time. `box`: where; `y`: how far they come while they are seen. */
export function flecks(count: number, seed: number, { box = [0,0,frame.w,frame.h], n = 3, y = 130, ms = 11000, color = p.paper }: { box?: Box, n?: number, y?: number, ms?: number, color?: string } = {}): readonly Piece[] {
  const r = sequence(seed), [x0,y0,w,h] = box
  return Array.from({ length: n },(_,i) => {
    let art = ''
    for (let j=0; j<count; j++) { const k = 2+5*r()*r(); art += oval(x0+r()*w,y0+r()*h,k*1.2,k,color,.3+.5*r()) }
    return moves(art,[x0-10,y0-10,w+20,h+20],{ ms, from: ms*i/n, steps: [{ y: y/2, seen: 0 },{ at: .3, y: .2*y, seen: 1 },{ at: .7, y: -.2*y, seen: 1 },{ y: -y/2, seen: 0 }] })
  })
}

/** Bubbles that leave `x`, `y` one after another and go up out of sight, each `up` px in its own time. */
export const rising = (art: (x: number, y: number, r: number) => string, all: readonly (readonly [x: number, y: number, r: number])[], { up = 420, ms = 6200 }: { up?: number, ms?: number } = {}): readonly Piece[] =>
  all.map(([x,y,r],i) => moves(art(x,y,r),[x-r-6,y-r-6,2*r+12,2*r+12],{ ms: ms-90*r, from: (ms-90*r)*(i*.37%1), about: [x,y], steps: [{ y: .45*up, x: -6, seen: 0, size: .6 },{ at: .12, y: .32*up, x: 7, seen: 1, size: .8 },{ at: .4, y: 0, x: -8 , seen: 1 },{ at: .7, y: -.3*up, x: 8, seen: 1 },{ at: 1, y: -.62*up, x: -4, seen: 0, size: 1.1 }] }))
