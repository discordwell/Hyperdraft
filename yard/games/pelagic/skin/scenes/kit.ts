import { hers, p, outline, sequence, type Act } from '../palette.ts'
import type { Animal } from '../figures.ts'
import { portrait } from '../profile.ts'
import { gradient, oval, path } from '../sea.ts'

/**
 * One card's window, its water included: 1600 by 800. A card in the hand shows a strip of it, cut from the middle and no
 * taller than y 60 to 740, so the one big shape lies across the middle.
 */
export type Scene = () => string
export type Scenes = Readonly<Record<string,Scene>>
export type At = readonly [x: number, y: number]

const { round } = Math
const hex = (c: string) => c.slice(1)

/** The animals' own enamel (profile.ts `coats`), for what is drawn here: light from the upper left, `belly` at the foot. */
export const coat = (color: string, belly = '') => `url(#coat${hex(color)}${belly && hex(belly)})`
/** Light that dies away to nothing at its edge. `scene` lays down the gradient. */
const fade = (color: string) => `url(#fade${hex(color)})`
export const glow = (x: number, y: number, w: number, h: number, color: string, a = 1) => oval(x,y,w,h,fade(color),a)

/** The light that stands over the vents, and what is left of it at dusk; `scene` takes one for its shafts. */
export const fireLight = '#ffef9a', lilac = '#b59cf0'

export function scene(water: readonly string[], art: string, light: string = p.light) {
  // An animal drawn several times in one scene is defined once, under its one id.
  const known = new Set<string>()
  const once = art.replace(/<defs><g id="[\w-]+">.*?<\/g><\/defs>/gs, (d) => known.has(d) ? '' : (known.add(d), d))
  const body = '<path fill="url(#water)" d="M0 0H1600V800H0Z"/>' + once
  const fades = new Set([...body.matchAll(/url\(#fade([a-f0-9]{6})\)/g)].map(m => m[1]!))
  return gradient('water',[...water]) + gradient('beam',[light+'99',light+'33',light+'00']) +
    [...fades].map(c => gradient('fade'+c,['#'+c,'#'+c+'9c','#'+c+'00'],true)).join('') + body
}

/** Shafts of light from the surface, leaning as in the skin's own water. */
export function beams(x: number, spread: number, n = 7, lean = 260, seed = 71) {
  const r = sequence(seed)
  let d = ''
  for (let i=0; i<n; i++) {
    const u = round(x+(r()-.5)*spread), w = round(20+90*r())
    d += `M${u} 0h${w}L${u+w*2-lean} 620H${u-lean}Z`
  }
  return path(d,'url(#beam)').replace('/>',' opacity=".5"/>')
}

export const edge = 14
let ink: string = p.ink
/** Draws `art` with the outline of one depth: green water, violet dusk or the grey of the vents. */
export function inked<T>(act: Act, art: () => T): T {
  const before = ink
  ink = outline[act]
  const drawn = art()
  ink = before
  return drawn
}
export const line = () => ink
export const shape = (d: string, fill: string, width = edge) => path(d,fill,ink,width)
export const stroke = (d: string, color: string, width: number, a = 1) =>
  path(d,'none',color,width).replace('/>',` stroke-linecap="round"${a === 1 ? '' : ` opacity="${a}"`}/>`)
/** A line with a body and an outline: a rope, a rod, a thread. */
export const cord = (d: string, color: string, width: number) => stroke(d,ink,width+edge*1.6) + stroke(d,color,width)
export const at = (x: number, y: number, art: string, angle = 0, k = 1, flip = false) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${flip ? -k : k} ${k})">${art}</g>`
export const ring = (x: number, y: number, rx: number, ry = rx) =>
  `M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`

/** A smooth closed outline round these points. */
export function blob(points: readonly At[]) {
  const mid = (a: At, b: At): At => [round((a[0]+b[0])/2),round((a[1]+b[1])/2)]
  const start = mid(points.at(-1)!,points[0]!)
  let from = start, d = `M${start[0]} ${start[1]}q`
  for (const [i,a] of points.entries()) {
    const to = mid(a,points[(i+1)%points.length]!)
    d += [a[0]-from[0],a[1]-from[1],to[0]-from[0],to[1]-from[1]].map(v => round(v)).map((v,k) => v < 0 || (!k && !i) ? `${v}` : ` ${v}`).join('')
    from = to
  }
  return d + 'Z'
}

/** The points of a smooth line through these, each with the direction across it. */
export function along(points: readonly At[], steps = 5) {
  const out: { x: number, y: number, u: number, v: number, t: number }[] = []
  const n = points.length-1
  for (let i=0; i<=n*steps; i++) {
    const j = Math.min(n-1,Math.floor(i/steps)), t = i/steps-j
    const [a,b,c,d] = [points[Math.max(0,j-1)]!,points[j]!,points[j+1]!,points[Math.min(n,j+2)]!]
    const at = (k: 0|1) => .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)
    const slope = (k: 0|1) => (c[k]-a[k])+2*(2*a[k]-5*b[k]+4*c[k]-d[k])*t+3*(3*b[k]-a[k]-3*c[k]+d[k])*t*t
    const dx = slope(0), dy = slope(1), len = Math.hypot(dx,dy) || 1
    out.push({ x: at(0), y: at(1), u: -dy/len, v: dx/len, t: i/(n*steps) })
  }
  return out
}

/** A band that narrows from `r0` to `r1` along a smooth line, with round ends; `shift` lays it to one side of the line. */
export function band(points: readonly At[], r0: number, r1: number, shift = 0) {
  const spine = along(points)
  const left: At[] = [], right: At[] = []
  for (const { x,y,u,v,t } of spine) {
    const r = r0+(r1-r0)*t, s = shift*r
    left.push([x+u*(r+s),y+v*(r+s)])
    right.push([x-u*(r-s),y-v*(r-s)])
  }
  return blob([...left,...right.reverse()])
}

export const flesh = { back: hers.back, light: hers.pale, dark: hers.deep, cup: hers.ring }
/** One of Maren's arms: `cups` says on which side of it the suckers sit. */
export function arm(points: readonly At[], r0: number, r1: number, cups: 1 | -1 | 0 = 1, skin = flesh) {
  let a = shape(band(points,r0,r1),skin.back) + path(band(points,r0*.34,r1*.34,-1.5*(cups || 1)),skin.light)
    .replace('/>',' opacity=".55"/>')
  if (!cups) return a
  const spine = along(points,20)
  const rows = new Map<number,string>()
  // Two rows of them, the cups of one between those of the other, as the arms of the animal itself have (cephalopods.ts `suckers`).
  let next = 0, gone = 0, outer = true
  for (const [i,s] of spine.entries()) {
    const before = spine[i-1]
    if (before) gone += Math.hypot(s.x-before.x,s.y-before.y)
    const r = (r0+(r1-r0)*s.t)*.3
    if (gone < next || r < 4) continue
    next = gone+r*1.3
    const width = 4*round(r/2), off = cups*r*(outer ? 2.35 : .25)
    outer = !outer
    rows.set(width,(rows.get(width) ?? '') + `M${round(s.x+s.u*off)} ${round(s.y+s.v*off)}h0`)
  }
  for (const [w,d] of rows) a += path(d,'none',skin.cup,w) + (w > 18 ? path(d,'none',skin.dark,round(w*.42)) : '')
  return `<g stroke-linecap="round">${a}</g>`
}

export function eye(x: number, y: number, r: number, look: At = [0,0], iris: string = p.iris) {
  return oval(x,y,r*1.16,r*1.16,ink) + oval(x,y,r,r,iris) + oval(x+look[0]*r,y+look[1]*r,r*.76,r*.76,p.pupil) +
    oval(x+(look[0]-.28)*r,y+(look[1]-.3)*r,r*.24,r*.2,p.foam)
}
/** Maren's eye, a bar across a gold ball. `lid` is how far it is shut. */
export function marenEye(x: number, y: number, r: number, angle: number, lid: number) {
  const top = round(r*(2*lid-1))
  return at(x,y,oval(0,0,r*1.3,r*1.24,ink) + oval(0,0,r*1.18,r*1.12,flesh.back) + oval(0,0,r,r,hers.amber) + oval(r*.04,r*.06,r*.86,r*.85,hers.gold) +
    path(blob([[-r*.8,-r*.06],[-r*.3,-r*.2],[r*.3,-r*.2],[r*.8,-r*.06],[r*.6,r*.24],[0,r*.3],[-r*.6,r*.24]]),p.pupil) +
    oval(-r*.34,-r*.4,r*.19,r*.15,p.foam) + oval(r*.4,r*.44,r*.08,r*.07,p.foam) +
    (lid > 0 ? shape(`M${round(-r*1.14)} ${top}Q0 ${round(top-r*.24)} ${round(r*1.14)} ${top}Q${round(r*.9)} ${round(-r*1.24)} 0 ${round(-r*1.24)}T${round(-r*1.14)} ${top}Z`,flesh.back,round(r*.12)) : ''),angle)
}
export function freckles(points: readonly At[], r: number, color = flesh.dark, a = .5) {
  return path(points.map(([x,y],i) => ring(x,y,round(r*(.6+.2*(i%3))),round(r*(.5+.2*(i%2))))).join(''),color)
    .replace('/>',` opacity="${a}"/>`)
}
/** A morsel of what falls, as the fight draws the food: a pale pearl. */
export const food = (x: number, y: number, r: number, color: string = p.cream) =>
  oval(x,y,r+edge*.55,r+edge*.55,ink) + oval(x,y,r,r,coat(color,'#f3c9d6')) + oval(x-r*.3,y-r*.36,r*.24,r*.18,p.foam)
/** The same with the water it fell through still drawn out above it. */
export const falling = (x: number, y: number, r: number, tail: number, color?: string) =>
  path(`M${x-round(r*.8)} ${y}Q${x-round(r*.3)} ${y-round(tail*.6)} ${x} ${y-tail}Q${x+round(r*.3)} ${y-round(tail*.6)} ${x+round(r*.8)} ${y}Z`,p.paper+'70') + food(x,y,r,color)
const bubble = (x: number, y: number, r: number) =>
  path(ring(x,y,r),p.foam+'2e',p.foam,Math.max(4,round(r*.14))) + oval(x-r*.36,y-r*.4,r*.22,r*.15,p.foam)
export const bubbles = (...all: readonly (readonly [x: number, y: number, r: number])[]) => all.map(b => bubble(...b)).join('')

/**
 * A plain fish swimming to the right, 360 from its nose to its tail, for one that is nobody of the cast. A dead one has its eye
 * crossed out, as in the fight.
 */
export const swimmer = (skin: string, belly: string, fin: string, dead = false) =>
  shape('M-118 0L-190 -62Q-160 0 -190 62ZM-60 -58Q-10 -120 50 -72Z',fin,11) + shape('M-130 0C-90 -84 20 -104 104 -62Q164 -28 168 4Q160 34 100 58C20 92 -90 76 -130 0Z',coat(skin,belly),11) +
  stroke('M34 -40Q10 0 34 42',ink,9,.7) + shape('M-10 14Q-60 30 -70 66Q-20 70 14 34Z',fin,9) + stroke('M160 18Q136 30 118 24',ink,9) +
  (dead ? oval(90,-14,32,32,ink) + oval(90,-14,26,26,p.belly) + stroke('M75 -29L105 1M105 -29L75 1',ink,11) : eye(92,-16,27,[.1,-.1]))

/** A star of `n` points: a blow landing. */
export function burst(x: number, y: number, n: number, far: number, near: number, turn = 0) {
  let d = ''
  for (let i=0; i<2*n; i++) {
    const a = Math.PI*i/n+turn, r = i%2 ? near : far*(i%4 ? .78 : 1)
    d += `${i ? 'L' : 'M'}${round(x+r*Math.cos(a))} ${round(y+r*Math.sin(a))}`
  }
  return d + 'Z'
}

/** The ground across the foot of the picture, its top edge at `y`. */
export const ground = (y: number, top: string, foot: string, id = 'bed') => gradient(id,[top,foot]) +
  path(`M0 ${y}q230 -24 455 0t586 -8t559 8V800H0Z`,`url(#${id})`)

/** A follower or a foe out of the cast. */
export const animal = (id: Animal, act: Act, x: number, y: number, width: number, angle = 0, flip = false) =>
  portrait(id,act,x,y,width,width,flip,angle)
/** Only its dark outline against the light. */
export const shadow = (id: Animal, act: Act, x: number, y: number, width: number, color: string, angle = 0, flip = false) =>
  portrait(id,act,x,y,width,width,flip,angle,color)
export { gradient, oval, path, p, sequence }
