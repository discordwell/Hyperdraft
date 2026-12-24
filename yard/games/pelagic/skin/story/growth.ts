import { along, at, band, blob, coat, line, ring, shape, stroke, type At } from '../scenes/kit.ts'
import { sequence } from '../palette.ts'
import { oval, path } from '../sea.ts'

/** What grows on rock and on bone: each stands on its foot at `x`, `y`, `k` times its own size. */
const { round, cos, sin, PI } = Math

/** A weed `h` high, its top carried `lean` to the side, in leaves two by two. */
export function weed(x: number, y: number, h: number, lean: number, [stem, leaf]: readonly [string, string], a = 1) {
  const spine: At[] = [[x,y],[x-lean*.25,y-h*.35],[x+lean*.3,y-h*.7],[x+lean,y-h]]
  const leaves = along(spine,4).slice(1).map(({ x: u,y: v,t },i) => {
    const s = i%2 ? 1 : -1, l = h*(.26-.12*t), up = l*.62
    return `M${round(u)} ${round(v)}C${round(u+s*l*.3)} ${round(v-up*.1)} ${round(u+s*l*.9)} ${round(v-up*.3)} ${round(u+s*l)} ${round(v-up)}C${round(u+s*l*.5)} ${round(v-up*.8)} ${round(u+s*l*.1)} ${round(v-up*.6)} ${round(u)} ${round(v)}Z`
  }).join('')
  return `<g opacity="${a}">${path(leaves,leaf)}${path(band(spine,h*.016,h*.006),stem)}</g>`
}

/** A branching coral, drawn once in the outline and once in its own colour with a light along it. */
export function coral(x: number, y: number, k: number, color: string, light: string, seed = 3) {
  const r = sequence(seed)
  const by = new Map<number,string>()
  const grow = (u: number, v: number, a: number, l: number, w: number) => {
    const p = u+l*cos(a), q = v+l*sin(a)
    by.set(w,(by.get(w) ?? '') + `M${round(u)} ${round(v)}Q${round((u+p)/2+l*.14*(r()-.5))} ${round((v+q)/2)} ${round(p)} ${round(q)}`)
    if (w <= 7) return
    for (const s of [-1,1]) grow(p,q,a+s*(.3+.32*r()),l*(.68+.2*r()),w-4)
  }
  grow(0,0,-PI/2,58,19)
  const all = [...by]
  return at(x,y,all.map(([w,d]) => stroke(d,line(),w+9)).join('') + all.map(([w,d]) => stroke(d,color,w)).join('') + all.map(([w,d]) => stroke(d,light,round(w*.3),.7)).join(''),0,k)
}

/** A clump of pipes, open at the top. */
export function pipes(x: number, y: number, k: number, color: string, belly: string, mouth: string) {
  return at(x,y,([[-44,96,17],[34,128,20],[-8,164,23],[66,78,15]] as const).map(([u,h,w]) =>
    shape(`M${u-w*.7} 6C${u-w*1.1} ${-h*.4} ${u-w} ${-h*.8} ${u-w} ${-h}H${u+w}C${u+w} ${-h*.8} ${u+w*1.1} ${-h*.4} ${u+w*.7} 6Z`,coat(color,belly),5) + path(ring(u,-h,w,round(w*.42)),mouth,line(),5)).join(''),0,k)
}

/** A soft mound, a brain of furrows on it. */
export function mound(x: number, y: number, k: number, color: string, belly: string) {
  return at(x,y,shape(blob([[-92,8],[-84,-52],[-30,-84],[36,-80],[84,-46],[94,8],[0,20]]),coat(color,belly),5) + stroke('M-66 -20q14 -22 30 -6t30 -14M-34 -56q18 -10 26 6t34 -4M12 -26q18 -14 32 2t30 -10M-50 4q24 -14 44 -4t52 -6',line(),5,.35),0,k)
}

/** A sea star, five arms. */
export function star(x: number, y: number, r: number, color: string, angle = 0) {
  const d = Array.from({ length: 10 },(_,i): At => { const a = i*PI/5-PI/2, q = i%2 ? r*.52 : r*1.25; return [round(q*cos(a)),round(q*sin(a))] })
  return at(x,y,shape(blob(d),coat(color),5) + Array.from({ length: 5 },(_,i) => oval(r*.5*cos(i*2*PI/5-PI/2),r*.5*sin(i*2*PI/5-PI/2),r*.09,r*.09,'#fff6dc')).join(''),angle)
}
