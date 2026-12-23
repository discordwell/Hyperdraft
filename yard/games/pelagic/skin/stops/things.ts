import { p, sequence } from '../palette.ts'
import { at as put, blob, coat, line, shape, stroke, type At } from '../scenes/kit.ts'
import { oval, path } from '../sea.ts'
import { lamp, trail } from '../unknowns/kit.ts'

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
  return put(round(u!*width),round(v!*width),oval(0,0,k,round(k*.86),p.marenLight) + stroke(`M${-k} ${round(-k*.1)}Q0 ${round(k*.9)} ${k} ${round(-k*.1)}`,line(),round(k*.26)))
}).join(''),angle)
