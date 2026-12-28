import type { Piece } from '../alive.ts'
import type { Animal } from '../figures.ts'
import type { Place } from '../places.ts'
import { outline, p, sequence, type Act } from '../palette.ts'
import type { Motion } from '../poses.ts'
import { eyeOf, placement, profile, type Held } from '../profile.ts'
import type { Knot } from '../sculpt.ts'
import { spent } from '../cephalopods.ts'
import { at, band, blob, coat, food as morsel, glow, line, ring, stroke, type At } from '../scenes/kit.ts'
import { gradient, oval, path, planes, sea } from '../sea.ts'
import { frame } from './frame.ts'

/** The picture an Unknown opens on (frame.ts). Only the water, and what swims off into it, goes on beyond x 1340. */
const { w: W, h: H } = frame
export type Picture = () => readonly Piece[]

const { round, hypot, atan2, cos, sin, PI } = Math

/** Lays down the soft lights a drawing asks for (scenes/kit.ts `glow`). */
export function lit(body: string) {
  const fades = new Set([...body.matchAll(/url\(#fade([a-f0-9]{6})\)/g)].map(m => m[1]!))
  return [...fades].map(c => gradient('fade'+c,['#'+c,'#'+c+'9c','#'+c+'00'],true)).join('') + body
}

type Water = {
  /** Where the light lies: its middle and its half width and height. */
  pool: readonly [x: number, y: number, w: number, h: number]
  /** The rock far off, and how much of it is seen. */
  far?: readonly [kind: Place, seen: number]
  /** The dark that gathers at the foot, and at the top on the way down: from nothing to all of it. */
  foot?: number, top?: number
  /** How strong the pool of light is, and its colour where it is not lime. */
  shine?: number, light?: string
}
const night = { blue: ['#123a33','#2e2a52'], sparks: ['#1d1536','#150f2a'], bottom: ['#2a2145','#4a3f66'] } as const

/** The act's own water with its light, as the introduction paints it. */
export function water(act: Act, { pool: [x,y,w,h], far, foot = .8, top = 0, shine = act === 'blue' ? .72 : .5, light }: Water) {
  const [above,below] = night[act]
  return `<g transform="scale(1.225 1.25)">${sea(act)}` +
    (far ? `<g opacity="${far[1]}">${planes(act,far[0]).far}</g>` : '') + '</g>' +
    gradient('dark',[below+'00',below+'66',below]) + gradient('dusk',[above,above+'99',above+'00']) +
    path(`M0 0H${W}V${H}H0Z`,'url(#dark)').replace('/>',` opacity="${foot}"/>`) +
    (top ? path(`M0 0H${W}V${H}H0Z`,'url(#dusk)').replace('/>',` opacity="${top}"/>`) : '') +
    (light ? glow(x,y,w,h,light,shine) : oval(x,y,w,h,'url(#pool)',shine))
}

/** The line round a figure as fine on a big one as on a small one, `k` the size it is drawn at. */
export const fineLine = (k: number) => round(10*Math.min(6,Math.max(3.4,5*k))/k)/10
const outlined = (body: string, k: number) => body.replace('stroke-width="5"',`stroke-width="${fineLine(k)}"`)
type Stand = { flip?: boolean, angle?: number }
/** Whether the lids of one are down: all the way, or half. */
export type Lid = 'shut' | 'half'
/** A lid over each eye of a drawing that is in sight, a little darker than the skin round it: with a light of its own on it, Maren's was a nose over a smile. */
export const lids = (eyes: ReturnType<ReturnType<typeof profile>['eyes']>, lid: Lid) => eyes.map(({ x, y, r, color }) => {
  const k = round((lid === 'half' ? 11.5 : 12.6)*r)/10, q = (n: number) => round(10*n*k)/10
  return at(round(x),round(y),lid === 'half' ? path(`M${-k} ${q(.1)}C${q(-.9)} ${q(-1.2)} ${q(.9)} ${q(-1.2)} ${k} ${q(.1)}Q0 ${q(-.16)} ${-k} ${q(.1)}Z`,darker(color),line(),1.2)
    : path(ring(0,0,k),darker(color)) + stroke(`M${-k} ${q(.2)}Q0 ${q(1.1)} ${k} ${q(.2)}`,line(),Math.max(2.4,q(.2))))
}).join('')
const darker = (c: string) => '#' + [1,3,5].map(i => round(.9*parseInt(c.slice(i,i+2),16)).toString(16).padStart(2,'0')).join('')
/** One of the cast as it stands in a picture: who, how it is held, where its drawing is put and at what size; `edge`: the depth whose outline it has, where that is not its own. */
export type Stood = { readonly id: Animal, readonly act: Act, readonly held: Held, readonly put: string, readonly k: number, readonly edge?: Act }
export const drawn = ({ id, act, held, put, k, edge = act }: Stood, lid?: Lid, ink?: string) => {
  const art = profile(id,act,false,held)
  return `<g transform="${put}">${ink ? art.shadow(ink) : outlined(edge === act ? art.body : art.body.replaceAll(outline[act],outline[edge]),k)}${lid ? lids(art.eyes(),lid) : ''}</g>`
}
export type Pose = Held & Stand
/** Where one of the cast stands, `width` across. */
export function stand(id: Animal, act: Act, x: number, y: number, width: number, { flip = false, angle = 0, ...held }: Pose = {}): Stood {
  const art = profile(id,act,false,held)
  return { id, act, held, put: placement(art,x,y,width,9999,flip,angle), k: width/art.w/art.scale }
}
/** One of the cast, `width` across, in any posture its figure can hold. */
export const actor = (id: Animal, act: Act, x: number, y: number, width: number, { lid, ...pose }: Pose & { lid?: Lid | undefined } = {}) => drawn(stand(id,act,x,y,width,pose),lid)
/** The eye of one drawn so by `actor`, shut in sleep: a lid of its own colour with the lashes' line across it. */
export function asleep(id: Animal, act: Act, x: number, y: number, width: number, color: string, { flip = false, angle = 0 }: Stand = {}) {
  const see = eyeOf(id)!, art = profile(id,act), h = width*art.h/art.w, r = round(see.r*h*1.2)
  return at(x,y,at(round(see.x*width),round(see.y*h),oval(0,0,r,r,color) + stroke(`M${-r} 0Q0 ${round(r*1.1)} ${r} 0`,line(),round(r*.28))),angle,1,flip)
}
/** A drawing with every colour of it made another by `by`, its coats' own names too. */
const recoloured = (art: string, by: (c: string) => string) => art.replace(/(#|coat)([\da-f]{6})([\da-f]{6})?/gi,(_,name: string, back: string, belly?: string) => name+by(back)+(belly ? by(belly) : ''))
const part = (c: string, i: number) => parseInt(c.slice(i,i+2),16)
/** A drawing of one whose colours have gone out of it: all but its outline, the act's `edge`, is so far on the way to `to`. */
export const drained = (art: string, edge: string, to = '#ece8e2', far = .8) => recoloured(art,c => '#'+c === edge.toLowerCase() ? c : [0,2,4].map(i => round(part(c,i)*(1-far)+part(to,i+1)*far).toString(16).padStart(2,'0')).join(''))
/** A drawing made of light: every colour of it by how bright it is, from `deep` to `bright`. */
export function lightened(art: string, deep: string, bright: string) {
  const by = (c: string) => {
    const t = (.3*part(c,0)+.6*part(c,2)+.1*part(c,4))/255
    return [1,3,5].map(i => round(part(deep,i)*(1-t)+part(bright,i)*t).toString(16).padStart(2,'0')).join('')
  }
  return recoloured(art,by)
}
/** One of the cast made of light. */
export const alight = (id: Animal, act: Act, x: number, y: number, width: number, deep: string, bright: string, pose: Held & Stand = {}) => lightened(actor(id,act,x,y,width,pose),deep,bright)
/** Its outline alone, in one colour. */
export function shade(id: Animal, act: Act, x: number, y: number, width: number, color: string, { flip = false, angle = 0, ...held }: Held & Stand = {}) {
  const art = profile(id,act,false,held)
  return `<g transform="${placement(art,x,y,width,9999,flip,angle)}">${art.shadow(color)}</g>`
}

/** Where each of Maren's arms leaves her body, and how thick it is there (cephalopods.ts `maren`). Her fifth is a stump on the Bottom. */
const root: readonly Knot[] = [[-8,0,-5,6],[-6,-5,1,8],[-3,-4,-8,6],[10,-3,-7,7],[14,-1,-1,6],[11,-4,6,7],[9,-3,11,7],[0,-3,11,8]]
/** An arm laid by hand: the points of the picture it goes through, each with its half width there, and whether it lies before her body. */
export type Laid = { readonly to: readonly (readonly [x: number, y: number, r?: number])[], readonly front?: boolean }
type Hers = { arms?: Readonly<Record<number,Laid>>, stump?: boolean, grown?: boolean } & Stand & Partial<Motion>
/** How much of her eight arms is without strength on the page that is being drawn (skin/arms.ts `lostOf`). */
let lost = 0
/** What `draw` draws of her is drawn as she is with so much of her arms gone: every page of a run. The title's, the story's and the cards' Maren is whole. */
export function asSheIs<T>(n: number, draw: () => T): T {
  const was = lost
  lost = n
  try { return draw() } finally { lost = was }
}
/** Where Maren stands, `width` across as she is at rest, her body in the same place whatever her arms do; with `stump`, the arm gone that she goes down to the Bottom without; with `grown`, that arm grown again. */
export function standHer(act: Act, x: number, y: number, width: number, { arms = {}, flip = false, angle = 0, stump = false, grown = false, ...held }: Hers = {}): Stood {
  const who = stump ? 'bottom' : grown ? 'sparks' : act, rest = profile('maren',grown ? who : act), k = width/rest.w, a = angle*PI/180, side = flip ? -1 : 1
  const reach = Object.fromEntries(Object.entries(arms).map(([i,{ to, front = false }]) => {
    const [rx,ry,rz,r0] = root[Number(i)]!
    const knots: Knot[] = [[rx,ry,front ? 14 : rz,r0],...to.map(([u,v,r = 0],n): Knot => {
      const dx = u-x, dy = v-y, c = (dx*cos(a)+dy*sin(a))*side, d = dy*cos(a)-dx*sin(a), t = (n+1)/to.length
      return [round(rest.x+c/k),round(rest.y-d/k),front ? 20 : rz,r ? r/k : round(10*(r0*(1-t)+.7*t))/10]
    })]
    return [i,knots]
  }))
  const eight = lost ? { eight: spent(lost) } : {}, pose = { ...held, reach, ...eight }, art = profile('maren',who,false,pose)
  const u = (art.x-rest.x)*k*side, v = (rest.y-art.y)*k, z = round(1000*k/art.scale)/1000
  return { id: 'maren', act: who, held: pose, put: `translate(${round(x)} ${round(y)}) rotate(${angle}) translate(${round(u)} ${round(v)}) scale(${flip ? `-${z} ` : ''}${z})`, k: z, edge: act }
}
/** Maren as `standHer` puts her; with `ink`, her outline alone in that colour. */
export const octopus = (act: Act, x: number, y: number, width: number, { ink, ...pose }: Hers & { ink?: string } = {}) => drawn(standHer(act,x,y,width,pose),undefined,ink)

/** The rock she stands on: its lit top along `edge`, its body falling away under it to the foot of the picture. */
export function ledge(act: Act, edge: readonly At[], id = 'rock') {
  const [lip,body,deep] = ({ blue: ['#a9b663','#4f7a52','#1c4438'], sparks: ['#9d88ab','#5f4d6e','#2b2142'], bottom: ['#e6dfe6','#a596b3','#5d5170'] } as const)[act]
  const top = edge.map(([x,y],i) => i ? `T${x} ${y}` : `M${x} ${y}Q${round((x+edge[1]![0])/2)} ${y-14} `).join('').replace(' T',' ')
  const [x0] = edge[0]!, [x1] = edge.at(-1)!
  return gradient(id,[lip,body,deep]) + path(`${top}V${H+20}H${x0}Z`,`url(#${id})`) + stroke(top,act === 'blue' ? p.core : p.pearl,7,act === 'sparks' ? .4 : .7)
}
export const fine = 5
export const faint = (art: string, a: number) => `<g opacity="${a}">${art}</g>`
/** A morsel of what falls, its outline as fine as the figures'. */
export const food = (x: number, y: number, r: number) => at(x,y,morsel(0,0,round(r/.7)),0,.7)
export const lamp = (x: number, y: number, r: number, color: string = p.glow) =>
  glow(x,y,r*4.4,r*4.4,color,.6) + glow(x,y,r*2,r*2,color) + oval(x,y,r,r,p.foam)

/** Points along a smooth line, evenly, each with the way the line runs there in degrees and how far along it is. */
export function trail(points: readonly At[], n: number) {
  const fineSteps = 24, all: { x: number, y: number, d: number }[] = []
  let d = 0
  for (let j=0; j<points.length-1; j++) {
    const [a,b,c,e] = [points[Math.max(0,j-1)]!,points[j]!,points[j+1]!,points[Math.min(points.length-1,j+2)]!]
    for (let i=0; i<fineSteps; i++) {
      const t = i/fineSteps
      const f = (k: 0|1) => .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t*t+(3*b[k]-a[k]-3*c[k]+e[k])*t*t*t)
      const x = f(0), y = f(1), last = all.at(-1)
      if (last) d += hypot(x-last.x,y-last.y)
      all.push({ x, y, d })
    }
  }
  let k = 0
  return Array.from({ length: n },(_,i) => {
    const want = d*i/Math.max(1,n-1)
    while (k < all.length-2 && all[k+1]!.d < want) k++
    const a = all[k]!, b = all[k+1]!, t = Math.min(1,(want-a.d)/(b.d-a.d || 1))
    const turn = atan2(b.y-a.y,b.x-a.x)
    return { x: a.x+(b.x-a.x)*t, y: a.y+(b.y-a.y)*t, turn, angle: round(turn*180/PI), t: i/Math.max(1,n-1) }
  })
}
/** Whether something that swims this way would lie on its back, so that it is drawn the other way about. */
const over = (angle: number) => Math.abs(((angle+180)%360+360)%360-180) > 90
/** `art` by its id, nose along `angle` and never belly up. */
export const swim = (id: string, x: number, y: number, k: number, angle: number, a = 1) =>
  over(angle) ? use(id,x,y,k,angle-180,true,a) : use(id,x,y,k,angle,false,a)
export const use = (id: string, x: number, y: number, k = 1, angle = 0, flip = false, a = 1) =>
  `<use href="#${id}"${a === 1 ? '' : ` opacity="${round(a*100)/100}"`} transform="translate(${round(x)} ${round(y)})${angle ? ` rotate(${round(angle)})` : ''} scale(${flip ? round(-k*100)/100+' ' : ''}${round(k*100)/100})"/>`
/** One of the cast drawn a second time in a picture, its ids set apart from the first one's. */
export const again = (art: string, name: string) => art.replace(/( id="|href="#|url\(#)(?!coat|fade)/g,`$1${name}-`)
export const define = (id: string, art: string) => `<defs><g id="${id}">${art}</g></defs>`

export { at, band, blob, coat, cos, glow, gradient, oval, p, path, ring, round, sequence, sin, stroke, PI, type At }
export { bubbles, inked, line, shape } from '../scenes/kit.ts'
