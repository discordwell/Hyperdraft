import { alight, coat, line, oval, p, path, round, shape, stroke } from '../unknowns/kit.ts'
import { moves, together, type Own, type Way } from '../alive.ts'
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
/** It waits, darts at what it cleans twice and backs off. */
const pecks = (ms: number, from: number): Way => ({ ms, from, ease: 'ease-in-out', steps: [{},{ at: .48 },{ at: .56, x: -5 },{ at: .7 },{ at: .75, x: 15 },{ at: .79, x: 3 },{ at: .84, x: 17 },{ at: .9, x: -3 },{}] })
/** A long, crooked walk between teeth, with a pause at either end. */
const walk = (ms: number, from: number, d: number, h: number): Way => ({ ms, from, ease: 'ease-in-out', steps: [
  {},{ at: .16 },{ at: .27, x: d*.24, y: -h*.5 },{ at: .42, x: d*.7, y: h*.4 },
  { at: .53, x: d, y: 0 },{ at: .66, x: d*.72, y: -h*.25 },{ at: .78, x: d*.28, y: h*.3 },{ at: .88, x: d*.08 },{}
] })
/** Never belly up, whichever way its mouth is. */
const heading = (angle: number) => { const a = ((angle+180)%360+360)%360-180; return Math.abs(a) > 90 ? { angle: a > 0 ? a-180 : a+180, flip: true } : { angle: a, flip: false } }

/** A wrasse at work, its mouth along `angle`. */
export const wrasseAt = (x: number, y: number, k: number, angle: number, from = 0): Own => ({
  own: 'wrasse', x: round(x), y: round(y), k, ...heading(angle),
  pieces: together([
    moves(half('rear',-130,74),[-130,-60,76,120],pecks(3700,from),{ ms: 460, from: from+260, back: true, ease: 'ease-in-out', about: [-58,0], steps: [{ turn: -13 },{ turn: 13 }] }),
    moves(half('fore',-60,170),[-62,-60,176,120],pecks(3700,from+190),{ ms: 460, from: from+480, back: true, ease: 'ease-in-out', about: [40,0], steps: [{ turn: 1.8 },{ turn: -1.8 }] }),
  ],walk(11200+round(Math.abs(angle)*31)%2700,from+720,116,13)),
})
const whiskers = 'M28 -22Q66 -64 98 -34M30 -18Q78 -30 100 26'
/** A cleaner shrimp at work: it walks the gum, rocks on its legs, and feels for what is before it. */
export const shrimpAt = (act: Act, x: number, y: number, k: number, angle: number, flip = false, from = 0): Own => ({
  own: 'shrimp', x: round(x), y: round(y), k, angle, flip,
  pieces: together([
    moves(alight('glass_shrimp',act,0,0,200,'#8e1626','#ff8f72') + stroke('M22 -32Q-4 -42 -36 -28Q-62 -20 -82 -4',p.foam,9),[-130,-110,260,220],
      { ms: 7600, from: from+310, back: true, ease: 'ease-in-out', about: [-10,40], steps: [{},{ at: .28, turn: -2.5 },{ at: .52, turn: 3 },{ at: .72, turn: -1.2 },{}] }),
    moves(stroke(whiskers,p.foam,5) + stroke(whiskers,line(),1,.25),[10,-70,110,120],
      { ms: 5300, from: from+930, back: true, ease: 'ease-in-out', about: [28,-20], steps: [{},{ at: .2 },{ at: .3, turn: -9 },{ at: .48, turn: -9 },{ at: .56, turn: 11 },{ at: .7, turn: 11 },{}] }),
  ],walk(13700+round(Math.abs(angle)*23)%1900,from+1500,104,18)),
})
/** A light that comes and goes on a tooth that is done. */
export const shines = (x: number, y: number, r: number, from: number) => moves(shine(x,y,r),[round(x-r),round(y-r),2*r,2*r],{ ms: 4200, from, ease: 'ease-in-out', about: [round(x),round(y)], steps: [{},{ at: .5 },{ at: .62, size: .2, seen: 0 },{ at: .72, size: .2, seen: 0 },{ at: .8, size: 1.35, turn: 20 },{ at: .9 },{}] })
