import { alight, at, coat, line, oval, p, path, round, shape, stroke } from '../unknowns/kit.ts'
import type { Act } from '../palette.ts'

/** Those who clean at the cleaners' station. Each has its middle at 0, 0 and its mouth to the right. */

/** A cleaner wrasse, 200 long: pale before and blue behind, with one black stripe that widens to its tail. */
export const wrasse = () => shape('M-34 -24Q-2 -46 44 -22L30 -14H-26Z',coat('#3f86d8','#9fd0f2'),4) + shape('M-40 20Q-4 40 30 20L20 12H-30Z',coat('#3f86d8','#9fd0f2'),4) +
  shape('M-70 -8L-100 -28Q-92 0 -100 28L-70 8Z',coat('#2f6fd0','#7db8f0'),5) +
  shape('M100 2Q92 -8 72 -14Q20 -32 -30 -24Q-62 -18 -80 -11V11Q-62 18 -30 23Q20 30 72 13Q90 8 100 2Z',coat('#4a9be8','#fdf3cf'),5) +
  path('M96 -1Q60 -8 20 -12Q-40 -20 -98 -21Q-93 0 -98 20Q-40 12 20 4Q60 1 96 1Z','#151a2c') + oval(66,-7,9,9,'#f6e58c') + oval(67,-7,5,5,'#151a2c') + oval(69,-9,2,2,p.foam) +
  shape('M22 6Q4 2 -8 20Q12 24 26 14Z',coat('#d6ecfa','#ffffff'),3)

/** A cleaner shrimp, 200 long: red, with a white stripe down its back and long white feelers. */
export function shrimp(act: Act) {
  const body = alight('glass_shrimp',act,0,0,200,'#8e1626','#ff8f72')
  return body + stroke('M22 -32Q-4 -42 -36 -28Q-62 -20 -82 -4',p.foam,9) + stroke('M28 -22Q66 -64 98 -34M30 -18Q78 -30 100 26',p.foam,5) + stroke('M28 -22Q66 -64 98 -34M30 -18Q78 -30 100 26',line(),1,.25)
}
/** The light on a tooth that is done. */
export const shine = (x: number, y: number, r: number) => { const q = round(r*.16); return path(`M${x} ${y-r}Q${x+q} ${y-q} ${x+r} ${y}Q${x+q} ${y+q} ${x} ${y+r}Q${x-q} ${y+q} ${x-r} ${y}Q${x-q} ${y-q} ${x} ${y-r}Z`,p.foam) }
/** A tooth `w` across at its root and `l` long, hanging from 0, 0; one not done yet is yellow, with weed grown on it. */
export function tooth(w: number, l: number, sharp: number, clean: boolean, seed: number) {
  const s = w/2, tip = s*(1-sharp), bend = (seed%3-1)*l*.05
  const d = `M${round(-s)} -12L${round(-tip+bend)} ${round(l*.86)}Q${round(bend)} ${round(l*1.12)} ${round(tip+bend)} ${round(l*.86)}L${round(s)} -12Z`
  if (clean) return shape(d,coat('#efe9d2','#ffffff'),5) + stroke(`M${round(-s*.5)} 6L${round(-tip*.5+bend-2)} ${round(l*.62)}`,p.foam,6,.9)
  return shape(d,coat('#b3a261','#e4d79a'),5) + stroke(`M${round(-s*.7)} 4Q${round(-s*.2)} ${round(l*.34)} ${round(-s*.5)} ${round(l*.5)}M${round(s*.3)} 2Q${round(s*.7)} ${round(l*.2)} ${round(s*.3)} ${round(l*.36)}`,seed%2 ? '#6f8f3e' : '#5a7a4e',9,.85)
}
