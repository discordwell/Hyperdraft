// The open shell a find is told on, on every page that has finds: beside one that was beaten, at the old octopus's door and in
// the shop (client/lying.tsx, client/shop.tsx). One half of a broad clam from within: its lip in waves, light where one reads.
import { image } from '../alive.ts'
import { sequence, type Act } from '../palette.ts'
import { coats } from '../profile.ts'
import { coat, inked, shape, stroke } from '../scenes/kit.ts'

const acts: readonly Act[] = ['blue','sparks','bottom']
/** Its back, its lip and what is within, deeper water by deeper water. */
const tones = {
  blue: { back: '#a77fb6', deep: '#7d5a90', lip: '#e8bfd3', within: ['#fffaf0','#f9e3ea'] },
  sparks: { back: '#9a7fc4', deep: '#6d559c', lip: '#dcc6ee', within: ['#fdf8ff','#ebdff6'] },
  bottom: { back: '#a48daa', deep: '#77627f', lip: '#e3cfdc', within: ['#fdf8f6','#efe2ea'] },
} as const

const { round } = Math
/** Its outline `in_` px within `w` by `h`: nearly straight above, in waves at its sides and below, as many as give each its `wave` px. */
function lip(w: number, h: number, in_: number, wave: number, r: () => number): string {
  const [l, t, right, b] = [in_, in_+3, w-in_, h-in_-5], corner = Math.min(26,(b-t)*.3)
  const down = Math.max(1,round((b-t-2*corner)/wave)), along = Math.max(3,round((right-l-2*corner)/wave))
  const out = () => round((6+3*r())*10)/10
  let d = `M${l+corner} ${t}Q${round(w*.3)} ${t-3} ${round(w*.5)} ${t-2}T${right-corner} ${t}Q${right+2} ${t} ${right} ${t+corner}`
  const side = (b-t-2*corner)/down, step = (right-l-2*corner)/along
  for (let i = 0; i < down; i++) d += `q${out()} ${round(side/2)} 0 ${side.toFixed(1)}`
  d += `Q${right+3} ${b+3} ${right-corner} ${b}`
  for (let i = 0; i < along; i++) d += `q${round(-step/2)} ${out()+2} ${(-step).toFixed(1)} 0`
  d += `Q${l-3} ${b+3} ${l} ${b-corner}`
  for (let i = 0; i < down; i++) d += `q${-out()} ${round(-side/2)} 0 ${(-side).toFixed(1)}`
  return `${d}Q${l-2} ${t} ${l+corner} ${t}Z`
}

/** One of them, `w` by `h`, as a picture's address; no two of one page have the same lip (`seed`). */
export function shellArt(act: number, w: number, h: number, seed: number): string {
  const depth = acts[act-1] ?? 'blue', c = tones[depth], wave = w < 300 ? 30 : 44
  const line = (in_: number) => lip(w,h,in_,wave,sequence(seed))
  // The folds run from each dip of the lip a little way in.
  const [from, to] = [7+Math.min(26,(h-22)*.3),w-7-Math.min(26,(h-22)*.3)], along = Math.max(3,round((to-from)/wave))
  const folds = Array.from({ length: along+1 },(_,i) => { const x = from+(to-from)*i/along; return `M${x.toFixed(1)} ${h-13}L${(x+(w/2-x)*.035).toFixed(1)} ${h-24}` }).join('')
  const art = () => `<g transform="translate(0 4)">${shape(line(5),c.deep,3.4)}</g>` + shape(line(5),c.back,3.4) + shape(line(12),c.lip,1.6) + shape(line(16),coat(c.within[0],c.within[1]),0) +
    stroke(folds,c.back,2.2,.55) + stroke(`M${round(w*.09)} 24Q${round(w*.26)} 19 ${round(w*.46)} 21`,'#fff',3.4,.9)
  return image(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none" stroke-linejoin="round" stroke-linecap="round">${coats(inked(depth,art))}</svg>`)
}
