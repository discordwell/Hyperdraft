// The patch of sea floor the settings lie in (client/bed.tsx): its sand, the snail in a groove, the crab, the star, and the
// clam that is open or shut. In the title's manner: an ink line, flat colour, a soft light from above.
import { p, sequence } from './palette.ts'

const pic = (w: number, h: number, body: string, more = ''): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${more}>${body}</svg>`
const fill = (d: string, color: string, ink = 2.6): string => `<path d="${d}" fill="${color}" stroke="${p.ink}" stroke-width="${ink}" stroke-linejoin="round"/>`
const run = (d: string, color: string, w: number, more = ''): string => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`
const cord = (d: string, color: string, w: number, ink = 3): string => run(d,p.ink,w+ink)+run(d,color,w)
const eye = (x: number, y: number, r: number): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.ink}"/><circle cx="${x-r*.3}" cy="${y-r*.35}" r="${r*.35}" fill="#fff"/>`

/** The sand, from its lit top to its foot, and what is dug in it. */
export const sand = { lit: '#eadfae', top: '#d3c890', foot: '#b3a76e', dug: '#8c8356', deep: '#6d6743', grain: '#a0955f' } as const

const { round } = Math
/** The top of the sand across a page: it swells and falls, lit along its edge, with a few things that lie there. 1600 by 120, stretched as wide as the page. */
export const crest = (() => {
  const edge = 'M0 62C140 24 300 30 470 52S800 92 960 60S1300 18 1450 40S1560 58 1600 52'
  return pic(1600,120,`<path d="${edge}V121H0Z" fill="${sand.top}"/>` + run(edge,p.ink,4) + `<g transform="translate(0 5)">${run(edge,sand.lit,6)}</g>`,' preserveAspectRatio="none"')
})()
/** Grains, ripples and small stones, 520 by 420, one beside another. */
export const grains = (() => {
  const r = sequence(29)
  let s = ''
  for (let i = 0; i < 26; i++) {
    const x = round(20+440*r()), y = round(16+390*r()), long = round(30+52*r())
    s += `<path d="M${x} ${y}q${long/2} -5 ${long} 0q${-long/2} -2 ${-long} 0Z" fill="${i%3 ? sand.grain : sand.lit}" opacity="${i%3 ? .45 : .6}"/>`
  }
  for (let i = 0; i < 40; i++) s += `<circle cx="${round(520*r())}" cy="${round(420*r())}" r="${(1+1.4*r()).toFixed(1)}" fill="${sand.dug}" opacity=".5"/>`
  return pic(520,420,s)
})()

/** A snail on its way to the right, 62 by 50, its foot at the bottom. */
export const snail = pic(62,50,
  fill('M3 46Q10 36 24 38Q38 40 42 31Q45 21 52 24Q59 29 54 39Q49 47 36 47Z','#e9c98f') +
  cord('M52 26L57 13','#e9c98f',2.2,2.8) + cord('M47.4 25L46 12','#e9c98f',2.2,2.8) + eye(57.4,11.4,3) + eye(46,10.6,3) + run('M51 36Q54 36 55 33',p.ink,1.8) +
  fill('M6 28A17 17 0 1 1 40 28Q40 42 22 42Q7 42 6 28Z','#b8607e') + run('M23 27Q26 21 30 26Q32 35 22 35Q12 34 13.4 24Q17 14 27 16',p.pink,3.4) + run('M11 18Q15 13 21 12.6','#f6dbe5',2.6))
/** The same drawn into its shell, while there is nothing to hear. */
export const asleep = pic(62,50,
  fill('M8 42Q22 36 38 41Q42 47 34 47H12Q6 47 8 42Z','#e9c98f') +
  fill('M6 28A17 17 0 1 1 40 28Q40 43 22 43Q7 43 6 28Z','#a0597a') + run('M23 27Q26 21 30 26Q32 35 22 35Q12 34 13.4 24Q17 14 27 16','#d9a3bb',3.4))
/** A small crab that goes sideways, 62 by 50. */
export const crab = pic(62,50,
  ['M17 36L7 40L4 46','M20 40L12 45','M45 36L55 40L58 46','M42 40L50 45'].map((d) => cord(d,'#d9663f',2.6)).join('') +
  cord('M15 28Q6 24 7 15','#d9663f',3.4) + cord('M47 28Q56 24 55 15','#d9663f',3.4) +
  fill('M7 17Q0 12 4 4Q6 8 9 9Q10 5 13 4Q15 13 7 17Z','#ef8a5c',2.2) + fill('M55 17Q62 12 58 4Q56 8 53 9Q52 5 49 4Q47 13 55 17Z','#ef8a5c',2.2) +
  fill('M12 33Q13 20 31 20Q49 20 50 33Q48 43 31 43Q14 43 12 33Z','#e2734a') + run('M18 27Q24 23.6 32 24','#f9b58e',2.8) +
  cord('M25 21V15','#e2734a',1.8,2.4) + cord('M37 21V15','#e2734a',1.8,2.4) + eye(25,13,3.2) + eye(37,13,3.2) + run('M27 34Q31 37 35 34',p.ink,1.8))
/** A sea star that walks, 56 by 50. */
export const star = pic(56,50,
  fill('M28 3Q32 4 34 16Q46 14 51 18Q53 22 41 29Q47 42 43 46Q38 48 28 38Q18 48 13 46Q9 42 15 29Q3 22 5 18Q10 14 22 16Q24 4 28 3Z','#f0a04a') +
  run('M28 9V17M44 19.6L36 22M39 41L33 32M17 41L23 32M12 19.6L20 22','#fbd59a',2.8,' stroke-dasharray=".1 4.4"') + eye(24,24,2.4) + eye(32,24,2.4) + run('M25.6 29Q28 31 30.4 29',p.ink,1.6))

const ribs = (y: number, up: number): string => [-40,-26,-13,0,13,26,40].map((x) => `M${70+x*.34} ${y}Q${70+x*.86} ${y-up*.5} ${70+x*1.18} ${y-up*(1-Math.abs(x)/150)}`).join('')
/** A clam, 140 by 100, open: the light is on in it, on its pearl. */
export const open = pic(140,100,
  `<ellipse cx="70" cy="90" rx="62" ry="8" fill="${sand.dug}" opacity=".7"/>` +
  fill('M12 50Q10 8 70 5Q130 8 128 50Q100 60 70 60Q40 60 12 50Z','#b98fc6') + fill('M20 49Q22 17 70 14Q118 17 120 49Q98 56 70 56Q42 56 20 49Z','#f7dfe9',1.6) + run(ribs(54,36),'#e2b7cd',2) +
  `<ellipse cx="70" cy="56" rx="40" ry="26" fill="#fff6c8" opacity=".55"/>` +
  fill('M10 58Q70 74 130 58Q128 92 70 94Q12 92 10 58Z','#c9a2d4') + run('M30 70Q34 82 42 87M52 74Q54 84 58 89M88 74Q86 84 82 89M110 70Q106 82 98 87','#9d74ae',2.4) +
  fill('M12 58Q40 48 70 49Q100 48 128 58Q100 71 70 71Q40 71 12 58Z','#efb9cf',2) + `<circle cx="70" cy="51" r="12.5" fill="#fffdf4" stroke="${p.ink}" stroke-width="2.4"/><circle cx="65.6" cy="46.6" r="3.6" fill="#fff"/>` + run('M62.6 57Q70 62.6 77 57','#cfd6e6',2.4))
/** The same, shut. */
export const shut = pic(140,100,
  `<ellipse cx="70" cy="90" rx="62" ry="8" fill="${sand.dug}" opacity=".7"/>` +
  fill('M10 64Q12 92 70 94Q128 92 130 64Z','#8d6d9c') +
  fill('M8 65Q8 32 70 29Q132 32 132 65Q124 71 115 64Q106 72 96 65Q86 73 76 66Q64 73 54 66Q44 73 34 65Q24 71 8 65Z','#a883b6') + run([-40,-26,-13,0,13,26,40].map((x) => `M${70+x*.3} 35Q${70+x*.95} 44 ${70+x*1.25} 60`).join(''),'#7f5f8f',2.4) + run('M24 48Q34 38 54 35','#d3b6de',3))
