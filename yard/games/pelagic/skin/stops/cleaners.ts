import { coat, cos, line, oval, p, path, PI, round, sequence, shape, sin, stand, stroke } from '../unknowns/kit.ts'
import { alive, moves, type Own, type Piece, type Way } from '../alive.ts'
import type { Act } from '../palette.ts'

/** Those who clean at the cleaners' station. Each has its middle at 0, 0 and its mouth to the right. */

/** A cleaner wrasse, 200 long: pale before and blue behind, with one black stripe that widens to its tail. */
export const wrasse = () => shape('M-34 -24Q-2 -46 44 -22L30 -14H-26Z',coat('#3f86d8','#9fd0f2'),4) + shape('M-40 20Q-4 40 30 20L20 12H-30Z',coat('#3f86d8','#9fd0f2'),4) +
  shape('M-70 -8L-100 -28Q-92 0 -100 28L-70 8Z',coat('#2f6fd0','#7db8f0'),5) +
  shape('M100 2Q92 -8 72 -14Q20 -32 -30 -24Q-62 -18 -80 -11V11Q-62 18 -30 23Q20 30 72 13Q90 8 100 2Z',coat('#4a9be8','#fdf3cf'),5) +
  path('M96 -1Q60 -8 20 -12Q-40 -20 -98 -21Q-93 0 -98 20Q-40 12 20 4Q60 1 96 1Z','#151a2c') + oval(66,-7,9,9,'#f6e58c') + oval(67,-7,5,5,'#151a2c') + oval(69,-9,2,2,p.foam) +
  shape('M22 6Q4 2 -8 20Q12 24 26 14Z',coat('#d6ecfa','#ffffff'),3)

/** The light on a tooth that is done. */
export const shine = (x: number, y: number, r: number) => { const q = round(r*.16); return path(`M${x} ${y-r}Q${x+q} ${y-q} ${x+r} ${y}Q${x+q} ${y+q} ${x} ${y+r}Q${x-q} ${y+q} ${x-r} ${y}Q${x-q} ${y-q} ${x} ${y-r}Z`,p.foam) }
/** A tooth `w` across at its root and `l` long, hanging from 0, 0; one not done yet is yellow, with weed grown on it. */
export function tooth(w: number, l: number, sharp: number, clean: boolean, seed: number) {
  const s = w/2, tip = s*(1-sharp), bend = (seed%3-1)*l*.05
  const d = `M${round(-s)} -12L${round(-tip+bend)} ${round(l*.86)}Q${round(bend)} ${round(l*1.12)} ${round(tip+bend)} ${round(l*.86)}L${round(s)} -12Z`
  if (clean) return shape(d,coat('#efe9d2','#ffffff'),5) + stroke(`M${round(-s*.5)} 6L${round(-tip*.5+bend-2)} ${round(l*.62)}`,p.foam,6,.9)
  return shape(d,coat('#b3a261','#e4d79a'),5) + stroke(`M${round(-s*.7)} 4Q${round(-s*.2)} ${round(l*.34)} ${round(-s*.5)} ${round(l*.5)}M${round(s*.3)} 2Q${round(s*.7)} ${round(l*.2)} ${round(s*.3)} ${round(l*.36)}`,seed%2 ? '#6f8f3e' : '#5a7a4e',9,.85)
}

/** What of the wrasse its tail is, and what the rest: cut where the stripe is widest, one a little over the other. */
const half = (id: string, x: number, w: number) => `<clipPath id="${id}"><path d="M${x} -70H${x+w}V70H${x}Z"/></clipPath><g clip-path="url(#${id})">${wrasse()}</g>`
/** Never belly up, whichever way its mouth is. */
const heading = (angle: number) => { const a = ((angle+180)%360+360)%360-180; return Math.abs(a) > 90 ? { angle: a > 0 ? a-180 : a+180, flip: true } : { angle: a, flip: false } }

/** Where one works for a while: how far from its own place, along its mouth's way and beside it, how it turns there, and how long it stays, in ms. */
export type Stay = readonly [x: number, y: number, turn: number, ms: number]
/** A cleaner's round: from one tooth to the next, at each a peck or two, a look at it, and a peck again. The moments of its pecks, as parts of the round, are when something comes loose. */
function rounds(stays: readonly Stay[], from: number, seed: number) {
  const r = sequence(seed), steps: { t: number, x: number, y: number, turn: number }[] = [], pecks: { t: number, stay: number }[] = []
  let t = 0
  stays.forEach(([x,y,turn,ms],stay) => {
    const end = t+ms
    steps.push({ t, x, y, turn })
    for (t += 300; t < end-700; ) {
      for (let n = 1+Math.floor(2.4*r()); n > 0 && t < end-500; n--) {
        const deep = 11+7*r()
        steps.push({ t, x: x-4, y, turn }, { t: t += 110, x: x+deep, y: y+4*(r()-.5), turn: turn+5*(r()-.5) }, { t: t += 130, x: x+1, y, turn })
        pecks.push({ t: t-130, stay })
        t += 60+120*r()
      }
      t += 700+1500*r()
    }
    t = Math.max(t,end)
    steps.push({ t, x: x-2, y, turn })
    // It backs off before it turns to the next.
    const [u,v] = stays[(stay+1)%stays.length]!
    if (stays.length > 1) steps.push({ t: t += 420, x: x-26, y: y+.12*(v-y), turn: turn+(v > y ? 9 : -9) })
    t += 380+5*Math.hypot(u-x,v-y)
  })
  const [x,y,turn] = stays[0]!
  steps.push({ t, x, y, turn })
  const way: Way = { ms: Math.round(t), from, ease: 'ease-in-out', steps: steps.map(s => ({ ...s, at: s.t/t })) }
  return { way, pecks: pecks.map(p => ({ ...p, t: p.t/t })) }
}

/** What comes off a tooth under a cleaner's mouth at `x`, `y`: it goes slowly down, this way and that, and is gone. */
const loose = (x: number, y: number, seed: number, { ms, from }: Way, peck: number, bits: readonly [string, string]) => {
  const r = sequence(seed), art = Array.from({ length: 4 },(_,i) => oval(round(x+22*(r()-.5)),round(y+22*(r()-.5)),round(3+4*r()),round(3+3*r()),bits[i%2]!)).join(''), side = r() > .5 ? 1 : -1, takes = 3400/ms
  const after = (k: number) => Math.min(.999,peck+k*takes)
  return moves(art,[round(x)-20,round(y)-20,40,40],{ ms, ...(from === undefined ? {} : { from }), about: [round(x),round(y)], steps: [{ seen: 0, size: .4 },{ at: peck, seen: 0, size: .4 },{ at: after(.04), seen: 1, y: 6 },{ at: after(.3), seen: 1, x: 14*side, y: 44, turn: 50*side },{ at: after(.65), seen: .8, x: -6*side, y: 104, turn: 120*side },{ at: after(1), seen: 0, x: 10*side, y: 160, turn: 190*side },{ seen: 0, y: 160 }] })
}
type Work = { readonly stays?: readonly Stay[], readonly from?: number, readonly seed?: number, /** What it takes off the teeth here. */ readonly bits?: readonly [string, string] }

/** A wrasse at work, its mouth along `angle`, and what it takes off under it. */
export function wrasseAt(x: number, y: number, k: number, angle: number, { stays = [[0,0,0,7300]], from = 0, seed = 5, bits }: Work = {}): readonly (Piece | Own)[] {
  const { way, pecks } = rounds(stays,from,seed), a = angle*PI/180, head = heading(angle), side = head.flip ? -1 : 1
  const off = bits ? stays.flatMap(([u,v],i) => {
    const first = pecks.find(p => p.stay === i)
    return first ? [loose(x+k*((100+u)*cos(a)-side*v*sin(a)),y+k*((100+u)*sin(a)+side*v*cos(a)),seed+i,way,first.t,bits)] : []
  }) : []
  return [{
    own: 'wrasse', x: round(x), y: round(y), k, ...head,
    pieces: [
      moves(half('rear',-130,74),[-130,-60,76,120],way,{ ms: 460, from, back: true, ease: 'ease-in-out', about: [-58,0], steps: [{ turn: -13 },{ turn: 13 }] }),
      moves(half('fore',-60,170),[-62,-60,176,120],way,{ ms: 460, from, back: true, ease: 'ease-in-out', about: [40,0], steps: [{ turn: 1.8 },{ turn: -1.8 }] }),
    ],
  },...off]
}
const whiskers = 'M28 -22Q66 -64 98 -34M30 -18Q78 -30 100 26'
/** Where a shrimp goes along the gum, and how long it stays there, in ms: the first is where it is drawn. */
export type Walk = readonly (readonly [x: number, ms: number])[]
/** It goes in short steps, each a little up and down, and leans the way it goes. */
function walked(walk: Walk, from: number): Way {
  const steps: { t: number, x: number, y?: number, turn?: number }[] = []
  let t = 0
  walk.forEach(([x,ms],i) => {
    steps.push({ t, x }, { t: t += ms, x })
    const [to] = walk[(i+1)%walk.length]!, n = Math.max(1,Math.round(Math.abs(to-x)/15))
    for (let s=1; s<=n; s++) steps.push({ t: t += 130, x: x+(to-x)*(s-.4)/n, y: -5, turn: to > x ? 2 : -2 }, { t: t += 170, x: x+(to-x)*s/n })
  })
  return { ms: Math.round(t), from, ease: 'ease-in-out', steps: steps.map(s => ({ ...s, at: s.t/t })) }
}
/** A cleaner shrimp at work: its legs go, it rocks on them, and its feelers go over what is before it. */
export const shrimpAt = (act: Act, x: number, y: number, k: number, angle: number, { flip = false, from = 0, walk = [[0,1000]] }: { readonly flip?: boolean, readonly from?: number, readonly walk?: Walk } = {}): Own => {
  const ways = [walked(walk,from),{ ms: 1700+from%700, from, back: true, ease: 'ease-in-out', about: [-10,40], steps: [{ turn: -2.5 },{ turn: 3 }] }] as const
  return {
    own: 'shrimp', x: round(x), y: round(y), k, angle, flip,
    pieces: [
      alive(stand('glass_shrimp',act,0,0,200),{ ms: 2300+from%900, from, blinks: 0, light: ['#8e1626','#ff8f72'], ways }),
      moves(stroke('M22 -32Q-4 -42 -36 -28Q-62 -20 -82 -4',p.foam,9),[-100,-60,140,80],...ways),
      moves(stroke(whiskers,p.foam,5) + stroke(whiskers,line(),1,.25),[10,-70,110,120],...ways,{ ms: 620+from%130, from, back: true, ease: 'ease-in-out', about: [28,-20], steps: [{ turn: -9 },{ turn: 11 }] }),
    ],
  }
}
/** A light that comes and goes on a tooth that is done. */
export const shines = (x: number, y: number, r: number, ms: number, from: number) => moves(shine(x,y,r),[round(x-r),round(y-r),2*r,2*r],{ ms, from, ease: 'ease-in-out', about: [round(x),round(y)], steps: [{},{ at: .12 },{ at: .18, size: .2, seen: 0 },{ at: .86, size: .2, seen: 0 },{ at: .92, size: 1.35, turn: 20 },{ at: .96 },{}] })
