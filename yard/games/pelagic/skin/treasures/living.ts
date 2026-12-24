import { gradient, path } from '../sea.ts'
import { p } from '../palette.ts'
import { HOLD, YOLK } from '../pool/holdfast.ts'
import { at, body, cord, flat, glint, ridge, ring, spot, stretch, trim, type Treasures } from './kit.ts'

const light = '#e9f569'
const halo = (x: number, y: number, r: number, c = light) => gradient('halo',[c+'cc',c+'55',c+'00'],true) + spot(x,y,r,'url(#halo)')

// The edge of the ink is lighter than the ink, so that it shows on dark water.
const splash = 'M-12 -24C-10 -34 -20 -42 -11 -45C-1 -46 -4 -32 4 -27C12 -24 20 -38 30 -32C38 -24 22 -18 24 -8C27 1 44 -6 45 3C44 12 28 6 24 14C21 23 31 29 24 35C15 38 14 24 6 24C-1 24 0 34 -2 40C-5 47 -13 46 -13 38C-13 30 -14 24 -21 22C-29 21 -36 30 -41 23C-44 14 -30 14 -29 5C-29 -4 -44 -4 -42 -13C-39 -21 -29 -12 -23 -15Q-14 -18 -12 -24Z'
const blot = [[38,-41,4],[41,29,5],[-34,-33,4]].map(([x,y,r]) => path(ring(x!,y!,r!),'#734477',p.drift,3)).join('') +
  path(splash,'url(#nacre)',p.drift,4) + ridge('M-17 -3Q-14 -14 -3 -15',p.foam,5) + glint(6,-14,3)

// A big one and a small one on a stone, glassy, so that one sees them breathe: tall, with frilled mouths, and what they squirt goes straight up. Round, and pouring, it was a jug.
const frilled = (rx: number, ry: number) => flat(`M${-rx} 0`+Array.from({ length: 5 },(_,i) => { const on = (k: number, w: number, h: number) => { const a = Math.PI*(1+k/5); return `${(w*rx*Math.cos(a)).toFixed(1)} ${(h*ry*Math.sin(a)).toFixed(1)}` }; return `C${on(i-.35,1.55,3.6)} ${on(i+1.35,1.55,3.6)} ${on(i+1,1,1)}` }).join('')+`Q0 ${2.4*ry} ${-rx} 0Z`,p.iris,2.4) + spot(0,0,rx*.62,p.wine,ry*.7)
const gills = (w: number, top: number, foot: number) => ridge([-1,-.34,.34,1].map(k => `M${k*w*.8} ${top}Q${k*w*1.3} ${(top+foot)/2} ${k*w*.5} ${foot}`).join(''),p.paper,2.4) + ridge(`M${-w} ${top+7}Q0 ${top+12} ${w} ${top+7}M${-w} ${top+16}Q0 ${top+21} ${w} ${top+16}`,p.paper,1.6)
const jet = ridge('M12 -28V-40M12 -38Q5 -49 -2 -37M12 -38Q19 -49 27 -36',p.lure,6) + ridge('M12 -30V-37',p.foam,2) + spot(-3,-28,2.6,p.lure,3.4) + spot(29,-27,2.8,p.lure,3.8) + spot(12,-46,2.4,p.lure)
const squirt = jet + trim('M-44 45Q-42 34 -26 35Q-4 28 18 35Q40 32 44 45Z') +
  at(27,7,body('M-6 31C-15 20 -14 4 -9 -7L-7 -15H7L9 -7C14 4 13 20 5 31Z') + gills(6,0,24) + at(0,-15,frilled(8,3)),13,.86) +
  body('M-16 39C-27 24 -31 6 -23 -8C-28 -13 -31 -16 -31 -21L-19 -27C-15 -21 -9 -18 -3 -18L4 -26H21L18 -11C22 6 16 26 6 39Z') + gills(13,-3,29) +
  at(-25,-24,frilled(8,3.4),-27) + at(12.5,-26,frilled(9,3.4)) + ridge('M-22 -1Q-25 9 -20 21',p.foam,4.5)

const rod = halo(24,6,24) + cord('M-32 44C-40 -8 -22 -42 6 -40C24 -38 28 -24 25 -8','url(#nacre)',7) + ridge('M-32 34C-36 -4 -20 -34 2 -36',p.pink,2) +
  trim('M-43 37L-36 31L-31 35L-25 31L-20 39L-25 46H-38Z') + flat(ring(24,6,14),light) + spot(22,3,8,p.foam) + cord('M15 17L9 26M24 20V31M33 17L39 26',p.rose,2)

// One arm has it, and holds it well away.
const rag = 'M-22 -14L-14 -27L-4 -21L5 -31L13 -20L27 -22L22 -8L31 2L20 9L22 23L8 19L-1 28L-9 18L-24 19L-19 6L-30 -3Z'
const suckers = [[21,46],[11,38],[0,34],[-11,27],[-20,18],[-25,8],[-27,-2]].map(([x,y],i) => spot(x!,y!,4.4-i*.4,p.cream)).join('')
const scrap = halo(6,-9,38) + at(6,-11,flat(rag,light) + stretch(path(rag,p.foam),.55,.55)) +
  body('M34 53C22 34 0 34 -12 22C-24 11 -26 -4 -18 -15Q-13 -23 -20 -27Q-28 -29 -33 -18C-46 4 -42 27 -24 38C-12 45 -4 46 2 53Z') + suckers + spot(-34,-37,3,light) + spot(40,-34,4,light) + spot(41,8,3,light)

const { sin, cos, PI } = Math
const r1 = (n: number) => Math.round(n*10)/10

/** A male's own arm, kept rolled up in a pouch by his eye: two turns and a half of it, thick at the end that was his and a point in the middle. */
const roll = (() => {
  const from = -.35*PI, turns = 2.45*2*PI, n = 74
  // `u` runs from the middle out; the turns lie against each other.
  const mid = (u: number) => 4+31.5*u**1.1, half = (u: number) => 1.3+7.6*u**.8
  const on = (u: number, off: number) => { const a = from+turns*u, r = mid(u)+off*half(u); return [r1(1+r*cos(a)),r1(1+r*sin(a))] as const }
  const side = (off: number) => Array.from({ length: n+1 },(_,i) => on(i/n,off))
  const [ex,ey] = on(1,0), arm = [...side(1),...side(-1).reverse()].map(([x,y],i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')+'Z'
  const cups = Array.from({ length: 21 },(_,i) => { const u = .13+.85*((i+.5)/21)**.62, [x,y] = on(u,-.42), k = .42*half(u); return flat(ring(x,y,r1(k)),HOLD.cup,1.6) + spot(x,y,r1(k*.42),HOLD.rim) }).join('')
  const sheen = Array.from({ length: 30 },(_,i) => on(.6+.36*i/29,.5)).map(([x,y],i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')
  return flat(ring(1,1,35),HOLD.deep) + body(arm) + ridge(sheen,'#e9a5a0',2.6) + cups + at(ex,ey,flat(ring(0,0,9.4,5.6),HOLD.warm) + spot(0,0,3,HOLD.cup,1.8),(from+turns)*180/PI) + glint(-23,-14,2.8)
})()

/** The jelly out of Mother Holdfast's arms: its middle eaten, and its bell opening and closing all the same. */
const yellow = (() => {
  const frill = Array.from({ length: 11 },(_,i) => -36+7.2*i)
  const threads = frill.map((x,i) => cord(`M${r1(x)} ${r1(9+7*cos(x/37*1.5))}q${r1(3*sin(i*2.1))} ${9+i%3*3} ${r1(-x*.1+4*sin(i*1.3))} ${17+i*5%11}`,i%2 ? YOLK.sting : YOLK.vein,2.6)).join('')
  const dome = 'M-41 9C-43 -17 -25 -37 0 -38C25 -37 43 -17 41 9C38 17 32 11 28 17C24 22 19 14 14 19C9 24 5 16 0 20C-5 24 -9 16 -14 19C-19 22 -24 15 -28 17C-33 19 -38 16 -41 9Z'
  const ribs = [-29,-19.5,-9.5,0,9.5,19.5,29].map(x => ridge(`M${r1(x*.42)} -31Q${r1(x*1.05)} -14 ${x} 11`,YOLK.vein,2)).join('')
  // The yolk hangs in the middle with three bites out of it.
  const middle = 'M-17 -8C-17 -20 -9 -26 0 -26C10 -26 17 -19 17 -9L10 -11Q8 -3 1 -5Q-1 4 -8 1Q-10 7 -13 3Q-17 -1 -17 -8Z'
  return halo(0,-6,46,'#ffcf52') + threads + body(dome) + ribs + flat(middle,YOLK.yolk,2.6) + ridge('M10 -11Q8 -3 1 -5Q-1 4 -8 1',YOLK.heart,2.6) + spot(-6,-17,4.6,'#ffd873',3.4) + ridge('M-32 -9Q-28 -25 -13 -31',p.foam,4) + glint(-34,-1,2.4)
})()

export const living: Treasures = {
  rolled_up_arm: { tint: '#c25a6c', shade: HOLD.hide, angle: -12, art: roll },
  yellow_bell: { tint: YOLK.bell, shade: '#e8a83c', angle: 9, art: yellow },
  blot: { tint: '#8d5695', shade: '#5b3368', art: blot },
  squirt: { tint: p.glass, shade: '#5d8f9c', trim: p.grouper, art: squirt },
  glims_rod: { tint: p.rose, trim: p.pink, art: rod },
  scrap_of_glims_light: { tint: p.pink, shade: p.rose, art: scrap },
}
