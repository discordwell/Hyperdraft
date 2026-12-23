import { p, sequence } from '../palette.ts'
import { at as put, blob, coat, glow, line, shape, stroke, type At } from '../scenes/kit.ts'
import { oval, path } from '../sea.ts'
import { lamp, trail } from '../unknowns/kit.ts'
import { moves, still, type Piece, type Way } from '../alive.ts'
import { weed } from '../story/growth.ts'

/** What stands in the places she stops at. Each has its middle or its foot at 0, 0. */
const { round, cos, sin, PI } = Math
const turned = (r: number, a: number): At => [round(r*cos(a)),round(r*sin(a))]

/** A stoppered bottle with a light in it, as Maren carries one. */
export const bottle = lamp(0,20,26) + path('M-14 -34H14V-14Q34 -4 34 16V44Q34 56 22 56H-22Q-34 56 -34 44V16Q-34 -4 -14 -14Z',p.glass+'99',p.ink,5) + oval(0,24,17,17,p.foam) + path('M-13 -50H13V-34H-13Z','#9b927d',p.ink,5) + stroke('M-23 14V38',p.foam,6,.9)

/** Half a scallop's shell standing on its hinge, `r` high: `n` ribs opened from `from` to `to` (in turns of a half circle). */
export function fan(r: number, n: number, color: string, belly: string, rib: string, from = -.94, to = -.06) {
  const at = (i: number, k = 1) => turned(r*k,PI*(from+(to-from)*i/n))
  let edge = `M${round(-r*.13)} 0L${at(0).join(' ')}`, ribs = ''
  for (let i=0; i<n; i++) edge += `Q${at(i+.5,1.13).join(' ')} ${at(i+1).join(' ')}`
  for (let i=1; i<n; i++) ribs += `M0 0L${at(i,.985).join(' ')}`
  const arc = (k: number) => Array.from({ length: n },(_,i) => `${i ? '' : `M${at(0,k).join(' ')}`}Q${at(i+.5,k*1.1).join(' ')} ${at(i+1,k).join(' ')}`).join('')
  return shape(edge + `L${round(r*.13)} 0Z`,coat(color,belly),6) + path(arc(.84),'none','#fff6e6',11).replace('/>',' opacity=".5"/>') + path(arc(.6),'none','#fff6e6',9).replace('/>',' opacity=".38"/>') + stroke(ribs,rib,5,.6)
}
/** The lower half of a great clam, seen from the front: a bowl `r` to each side and `d` deep, its lip in waves at 0. */
export function bowl(r: number, d: number, n: number, color: string, belly: string, rib: string) {
  const wave = (i: number): At => [round(-r+2*r*i/n),0]
  let lip = `M${-r} 0`, ribs = ''
  for (let i=0; i<n; i++) lip += `Q${round(-r+2*r*(i+.5)/n)} ${i%2 ? -36 : 40} ${wave(i+1).join(' ')}`
  for (let i=1; i<n; i++) { const [x] = wave(i); ribs += `M${x} 4Q${round(x*.92)} ${round(d*.6)} ${round(x*.36)} ${round(d*.96)}` }
  return shape(`${lip}C${r} ${round(d*.62)} ${round(r*.6)} ${d} 0 ${d}S${-r} ${round(d*.62)} ${-r} 0Z`,coat(color,belly),6) + stroke(ribs,rib,6,.55) +
    stroke(`M${round(-r*.86)} ${round(d*.5)}Q0 ${round(d*1.02)} ${round(r*.86)} ${round(d*.5)}`,'#fff6e6',9,.3) + stroke(lip,'#fffbe9',8,.8)
}
/** What the hoops of each act's yard are bound in. */
export const bound = { blue: ['#fff3d8','#e8743a'], sparks: ['#efe6ff','#5fd9c0'], bottom: ['#fff6e4','#c8463f'] } as const
/** Half of a hoop bound in two colours, hung edge on: the side away from the eye, or the near one something goes through behind. */
export function hoop(x: number, y: number, rx: number, ry: number, near: boolean, colors: readonly [string, string]) {
  const d = `M${x} ${y-ry}A${rx} ${ry} 0 0 ${near ? 1 : 0} ${x} ${y+ry}`
  return path(d,'none',line(),34) + path(d,'none',colors[0],22) + path(d,'none',colors[1],22).replace('/>',' stroke-dasharray="34 34"/>') + path(d,'none','#fff',5).replace('/>',' opacity=".35"/>')
}
/** A round stone on each end of a bar, `r` to each side of the middle. */
export function barbell(r: number, stone: number, [back, belly]: readonly [string, string], bar: string) {
  const end = (s: number) => shape(`M${s*r-stone} 0a${stone} ${round(stone*1.04)} 0 1 0 ${2*stone} 0a${stone} ${round(stone*1.04)} 0 1 0 ${-2*stone} 0Z`,coat(back,belly),6) + stroke(`M${round(s*r-stone*.5)} ${round(-stone*.4)}q${round(stone*.3)} ${round(-stone*.34)} ${round(stone*.72)} ${round(-stone*.26)}`,'#fff',7,.5)
  return stroke(`M${-r-stone-16} 0H${r+stone+16}`,line(),30) + stroke(`M${-r-stone-16} 0H${r+stone+16}`,bar,18) + end(-1) + end(1)
}
/** A row of stones laid along a line, `size` or so across, no two alike. */
export function stones(points: readonly At[], n: number, size: number, colors: readonly (readonly [string, string])[], seed = 7) {
  const r = sequence(seed)
  return trail(points,n).map(({ x,y,angle },i) => {
    const k = .72+.5*r(), long = size*.62*k, high = size*(.4+.14*r())*k, [back,belly] = colors[i%colors.length]!
    const edge = blob(Array.from({ length: 8 },(_,k): At => { const a = k*PI/4, q = .92+.22*r(); return [round(long*q*cos(a)),round(high*q*sin(a))] }))
    return put(round(x),round(y),shape(edge,coat(back,belly),5) + stroke(`M${round(-long*.5)} ${round(-high*.42)}Q${round(-long*.1)} ${round(-high*.74)} ${round(long*.36)} ${round(-high*.5)}`,'#fff',5,.32),angle+round((r()-.5)*16))
  }).join('')
}
/** Maren's two eyes shut in sleep, on her drawn `width` across at `x`, `y` (unknowns/kit.ts `octopus`). */
export const lids = (x: number, y: number, width: number, angle: number) => put(x,y,[[.037,-.137,.046],[.2,-.17,.034]].map(([u,v,r]) => {
  const k = round(r!*width)
  return put(round(u!*width),round(v!*width),oval(0,0,k,round(k*.86),'#b98aa8') + stroke(`M${-k} ${round(-k*.1)}Q0 ${round(k*.9)} ${k} ${round(-k*.1)}`,line(),round(k*.26)))
}).join(''),angle)
/** A weed (story/growth.ts) on its foot at `x`, `y`, that leans with the water and back, more the longer it is. */
export function swaying(x: number, y: number, h: number, lean: number, colors: readonly [string, string], ms: number, a = 1): Piece {
  const half = round(h*.5+Math.abs(lean)), far = 2+420/(h+60)
  return moves(weed(x,y,h,lean,colors,a),[x-half,round(y-1.12*h-20),2*half,round(1.12*h+30)],{ ms, from: ms*.4, back: true, ease: 'ease-in-out', about: [x,y], steps: [{ lean: -far, turn: -far/3 },{ lean: 1.2*far, turn: far/2.4 }] })
}
/** Her lamp on its cord, hung at `x` from `top`, its light a little stronger and a little weaker; out while she sleeps. */
export function hanging(x: number, top: number, y: number, cord: string, light: string | null, rx = 330, ry = 300): readonly Piece[] {
  const all = stroke(`M${x} ${top}V${y-50}`,line(),10) + stroke(`M${x} ${top}V${y-50}`,cord,5) + put(x,y,bottle,6,1.2)
  return [...(light ? [moves(glow(x,y+20,rx,ry,light,.75),[x-rx-10,y+10-ry,2*rx+20,2*ry+20],{ ms: 3100, back: true, ease: 'ease-in-out', about: [x,y+20], steps: [{ seen: 1 },{ at: .4, seen: .8, size: .98 },{ at: .7, seen: .92 },{ seen: .74, size: .97 }] })] : []),
    moves(all,[x-130,top-10,260,y-top+190],{ ms: 4700, from: 2000, back: true, ease: 'ease-in-out', about: [x,top], steps: [{ turn: -1.3 },{ turn: 1.5 }] })]
}

/**
 * Who lives in the longest of the pipes that stand at `x`, `y` (story/growth.ts `pipes`, `k` as large, of `pipe`'s colours):
 * a small fish that looks out now and then, back and belly, or the plume of a worm that comes out slowly and is gone at once.
 */
export function lodger(x: number, y: number, k: number, pipe: readonly [string, string], who: readonly [string, string] | 'plume', from = 0): readonly Piece[] {
  const [u,v] = [round(x-8*k),round(y-164*k)], box = [u-50,v-80,100,170] as const, here = (art: string) => put(u,v,art,0,k)
  const fish = who === 'plume' ? '' : shape('M-15 60V-6C-15 -30 15 -30 15 -6V60Z',coat(...who),4) + stroke('M-9 -26Q-14 -38 -20 -38M9 -26Q14 -38 20 -38',line(),4) + stroke('M-6 4Q0 9 6 4',line(),4) + [-7,8].map(e => oval(e,-14,7,7,line()) + oval(e,-14,5.4,5.4,p.foam) + oval(e-1.6,-14,2.8,2.8,line())).join('')
  const plume = who === 'plume' ? shape('M-9 60V-4C-22 -14 -20 -46 0 -56C20 -46 22 -14 9 -4V60Z',coat('#a5313f','#ee7b72'),4) + stroke('M0 -48V10M0 -36L-10 -28M0 -36L10 -28M0 -22L-13 -14M0 -22L13 -14',line(),3,.5) : ''
  const looks: Way = who === 'plume'
    ? { ms: 18700, from, ease: 'ease-in-out', about: [u,v], steps: [{ y: 0 },{ at: .3, turn: 3 },{ at: .56, turn: -3 },{ at: .6, y: 0 },{ at: .612, y: 66*k },{ at: .72, y: 66*k },{ at: .9, y: 8*k, turn: 2 },{ y: 0 }] }
    : { ms: 22300, from: from+9400, ease: 'ease-in-out', about: [u,v], steps: [{ y: 52*k },{ at: .5, y: 52*k },{ at: .53, y: 20*k },{ at: .6, y: 20*k },{ at: .63, y: 0 },{ at: .7, y: 0, turn: -6 },{ at: .74, y: 2*k, turn: 7 },{ at: .84, y: 2*k, turn: 7 },{ at: .852, y: 52*k },{ y: 52*k }] }
  // The pipe's near side again, over who is in it.
  return [{ ...moves(here(fish+plume),box,looks), only: true }, { ...still(here(shape('M-16 170C-25 98 -23 33 -23 0A23 10 0 0 0 23 0C23 33 25 98 16 170Z',coat(...pipe),5)),[u-50,v-20,100,round(200*k)]), only: true }]
}
