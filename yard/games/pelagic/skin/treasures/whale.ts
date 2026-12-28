import { p } from '../palette.ts'
import { path } from '../sea.ts'
import { at, body, cord, flat, glint, ridge, ring, rope, spot, trim, type Treasures } from './kit.ts'

// What she had swallowed, or carried in her, and what fell out of her as she went down.

// An ear shell from within: the game's three colours run in it, out of its spire.
function abalone() {
  const bowl = 'M20 32C9 41 -6 37 -12 27C-20 11 -18 -16 -7 -29C4 -41 19 -35 27 -22C38 -3 36 20 20 32Z'
  const run = (d: string, c: string, w: number) => ridge(d,c,w)
  return body('M23 40C8 49 -12 46 -21 37Q-31 35 -29 25Q-38 20 -34 11Q-41 4 -35 -5Q-39 -14 -31 -20Q-32 -30 -22 -33C-10 -49 16 -49 31 -30C46 -8 45 24 23 40Z') +
    `<clipPath id="bowl"><path d="${bowl}"/></clipPath>` + path(bowl,p.pearl) + '<g clip-path="url(#bowl)">' +
    run('M4 44C-14 30 -22 14 -13 -2S-13 -20 -2 -30S20 -40 31 -26',p.drift,14) + run('M10 42C-4 32 -10 20 -3 8S-3 -8 5 -17S24 -22 33 -10',p.leaf,13) + run('M20 38C8 32 3 24 9 15S11 3 18 -2S28 -2 34 6',p.heat,13) +
    ridge('M6 40C-7 28 -14 18 -7 5S-8 -11 2 -21S21 -30 30 -19',p.foam,3.5) + ridge('M14 38C3 30 -3 22 4 12S5 -2 12 -8S26 -11 32 -2',p.foam,3.5) + ridge('M21 27Q19 20 25 14',p.lure,5) + '</g>' + ridge(bowl,p.ink,3) +
    [[-19.5,28,2.6],[-25,16,3.2],[-27.5,3,3.8],[-25.5,-10.5,4.2],[-19,-24,4.6]].map(([x,y,r]) => spot(x!,y!,r!,p.ink)).join('') + ridge('M6 -40Q20 -39 28 -27',p.foam,4)
}

// Net over bent withies, roped to a hoop: in by the funnel, and out by the door in its back, which hangs open. Nobody is in it.
function pot() {
  const dome = 'M-41 34C-45 -8 -25 -30 -3 -30C21 -30 41 -8 38 34Z', [x,y] = [-11,11], cone = Array.from({ length: 8 },(_,i) => { const a = i*Math.PI/4+.2, [c,s] = [Math.cos(a),Math.sin(a)]; return `M${(x+19*c).toFixed(1)} ${(y+19*s).toFixed(1)}L${(x+3+6*c).toFixed(1)} ${(y+1+6*s).toFixed(1)}` }).join('')
  const mesh = [-5,-4,-3,-2,-1,0,1,2,3,4,5].map(i => `M${i*13-24} 40L${i*13+20} -34M${i*13+20} 40L${i*13-24} -34`).join('')
  return `<clipPath id="dome"><path d="${dome}"/></clipPath>` + flat(dome,p.deep) + `<g clip-path="url(#dome)">${ridge(mesh,p.ink,5) + ridge(mesh,p.cream,2.2)}</g>` +
    flat('M12 -27L34 -2L23 7L4 -17Z',p.ink,2) +
    cord('M-40 34C-44 -8 -25 -29 -3 -29C21 -29 40 -8 37 34','url(#nacre)',6) +
    flat(ring(x,y,20),p.deep,3) + ridge(cone,p.cream,2.6) + flat(ring(x+3,y+1,6),p.ink,0) + cord(ring(x,y,20),p.iris,5) +
    rope('M-41 35Q0 45 39 35',p.cream,8) +
    at(17,-24,flat('M0 0L18 17L28 -2L12 -18Z',p.deep,3) + ridge('M4 -6L21 10M8 -12L25 4M6 6L18 -12M12 12L23 -7',p.cream,2) + cord('M0 0L18 17L28 -2L12 -18Z',p.iris,3.5))
}

// The iron that is thrown at whales: its head turns on a pin once it is in, and does not come out again.
const crust = '#b9643c'
const barnacle = flat('M-9 3Q-13 -3 -7 -7Q-3 -13 3 -9Q10 -10 10 -3Q13 4 7 7Q2 13 -3 9Q-10 10 -9 3Z',p.pearl,2.5) + ridge('M-4 -4L-6 -6M5 -4L7 -6M-4 4L-5 6M4 5L5 7',p.dusk,2) + path('M-4 0L0 -4L4 0L0 4Z',p.plum)
const harpoon = trim('M-6 0H6L7 30L9 40L4 36L1 45L-3 37L-7 42Z') + ridge('M-2 22V31',p.foam,3) +
  at(1,-4,body('M-4 -43L16 -8Q20 6 35 15Q22 21 8 14L4 24L-9 20Q-14 -6 -4 -43Z') + path('M-3 -38L14 -7Q18 6 30 15Q20 17 8 11Q0 -8 -3 -38Z',p.dusk).replace('/>',' opacity=".55"/>') +
    flat('M2 -22Q9 -18 10 -8Q15 0 12 6Q6 2 5 -6Q0 -12 2 -22Z',crust,0) + spot(-7,8,3,crust,5) + ridge('M-6 -28Q-9 -16 -9 -10',p.foam,4) + spot(-1,13,4.5,p.ink),20)
const line = rope('M-6 9C-14 -2 -30 0 -32 12S-22 26 -24 36',p.cream,5,p.grouper) + ridge('M-24 38L-29 44M-24 38L-23 46M-24 38L-18 43',p.ink,5) + ridge('M-24 38L-29 44M-24 38L-23 46M-24 38L-18 43',p.cream,2)

// A flat one, for the inside of a coat. The oil in it is so thick that it stands as it stood.
const flask = trim('M-8 -46H8L6 -30H-6Z') + body('M-11 -32H11V-24C28 -22 34 -14 34 0V30Q34 42 22 42Q0 36 -22 42Q-34 42 -34 30V0C-34 -14 -28 -22 -11 -24Z') +
  path('M-27 1C-27 -11 -20 -16 -7 -17H7C20 -16 27 -11 27 1V28Q27 34 20 34Q0 29 -20 34Q-27 34 -27 28Z',p.deep) +
  path('M-27 17Q-12 20 0 8T27 -8V28Q27 34 20 34Q0 29 -20 34Q-27 34 -27 28Z',p.heat) + ridge('M-26 17Q-12 20 0 8T26 -8',p.foam,4) + ridge('M-19 27Q0 22 19 27',p.iris,4) +
  rope('M-10 -27Q0 -23 10 -27',p.cream,6) + ridge('M-22 4Q-23 -8 -13 -11',p.foam,5)

const blue = { iris: '#4f9fd6', light: '#9fd8f2' }
const eye = body(ring(0,0,42)) + ridge('M-37 9Q-27 10 -22 17M-34 18Q-28 18 -25 24M-31 -20Q-24 -19 -21 -14',p.pink,2.5) +
  flat(ring(10,-3,22),blue.iris) + ridge(Array.from({ length: 12 },(_,i) => { const a = i*Math.PI/6, at = (r: number) => `${(10+r*Math.cos(a)).toFixed(1)} ${(r*Math.sin(a)-3).toFixed(1)}`; return `M${at(12)}L${at(17)}` }).join(''),blue.light,3.5) +
  spot(11,-3,10.5,p.pupil) + spot(3,-12,6,p.foam,5) + spot(18,5,2.6,p.foam) + ridge('M-27 -20Q-19 -32 -6 -35',p.foam,5) + ridge('M10 36Q28 30 35 14',p.dusk,3)

// Somebody had his fish painted into the lid.
function watch() {
  const fish = flat('M-14 0Q-3 -11 6 -2L14 -9V9L6 2Q-3 11 -14 0Z',p.heat,2) + spot(-7,-1.4,1.8,p.ink)
  const face = [0,1,2,3].map(i => { const a = i*Math.PI/2; return `M${(10+16*Math.cos(a)).toFixed(1)} ${(14+16*Math.sin(a)).toFixed(1)}L${(10+20*Math.cos(a)).toFixed(1)} ${(14+20*Math.sin(a)).toFixed(1)}` }).join('')
  const links = [[36,-24,40],[43,-31,-10],[41,-41,-50],[31,-43,-100]].map(([x,y,a]) => at(x!,y!,ridge(ring(0,0,3.4,5.6),p.ink,6.5) + ridge(ring(0,0,3.4,5.6),p.iris,2.6),a!)).join('')
  return links + at(-18,-18,body(ring(0,0,25)) + flat(ring(0,0,18),p.wine,2) + at(0,0,fish,-8)) +
    body('M27 -15L35 -20L40 -13L33 -7Z') + body('M10 -17C28 -17 41 -3 41 14Q41 22 36 25Q30 28 31 36Q22 45 10 45C-7 45 -21 31 -21 14S-7 -17 10 -17Z') +
    flat(ring(9,13,22),p.paper,2) + ridge(face,p.plum,3.5) + ridge('M9 13L-1 5M9 13L19 6',p.ink,4) + spot(9,13,3,p.ink) + ridge('M-15 9Q-12 -5 0 -10',p.foam,3) + ridge('M34 27L29 26',p.plum,3)
}

export const ofTheWhale: Treasures = {
  abalone: { tint: p.pink, shade: p.rose, angle: 16, art: abalone() },
  crab_pot: { tint: p.iris, shade: p.grouper, art: at(0,1,pot(),0,.95) },
  harpoon_head: { tint: '#c2c9cc', shade: '#5d6772', trim: p.dusk, angle: 18, art: at(1,1,harpoon + line + at(15,7,barnacle,10,.86),0,1.06) },
  oil_flask: { tint: p.glass, trim: p.cream, angle: 12, art: flask },
  glass_eye: { tint: p.foam, shade: p.lilac, art: eye },
  pocket_watch: { tint: p.iris, shade: p.grouper, art: watch() },
}
