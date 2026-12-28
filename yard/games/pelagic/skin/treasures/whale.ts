import { p } from '../palette.ts'
import { path } from '../sea.ts'
import { at, body, cord, flat, glint, ridge, ring, rope, spot, trim, type Treasures } from './kit.ts'

// What she had swallowed, or carried in her, and what fell out of her as she went down. Each lies in a box from 0 0 to 100 100.
const boxed = (art: string) => at(-50,-50,art)
const about = (x: number, y: number, angle: number, art: string) => at(x,y,at(-x,-y,art),angle)

// An ear shell from within: the game's three colours run in it, out of its spire.
const bowl = 'M19 58C22 42 38 32 58 29C78 26 88 32 80 51C71 72 45 86 27 77C17 72 17 65 19 58Z'
const abalone = body('M58 8C90 2 101 30 84 61Q67 90 35 92C19 93 5 84 6 66Q9 53 8 47C8 25 35 12 58 8Z') + `<clipPath id="bowl"><path d="${bowl}"/></clipPath>` +
  path(bowl,p.pearl) + '<g clip-path="url(#bowl)">' +
  ridge('M10 62C40 60 34 38 56 33S82 26 90 18',p.drift,16) + ridge('M16 71C48 70 42 50 62 45S84 36 92 29',p.leaf,11) + ridge('M22 82C58 82 51 62 71 56S86 46 94 40',p.heat,13) +
  ridge('M14 66C44 65 38 45 59 40S83 32 91 24',p.foam,3.5) + ridge('M20 76C52 76 46 56 66 50S85 41 93 34',p.foam,3.5) + ridge('M46 84Q64 80 72 66',p.lure,5) + '</g>' + ridge(bowl,p.ink,3) +
  body('M17 69C6 52 21 35 36 36Q50 37 43 49L35 50Q22 52 17 69Z') + ridge('M22 47Q31 37 38 43Q39 48 33 47',p.dusk,3.5) +
  [[78,19,4.6],[63,18,4.2],[49,21,3.8],[36,26.5,3.3],[25,33.5,2.8]].map(([x,y,r]) => spot(x!+.6,y!+1.6,r!,p.foam) + spot(x!,y!,r!,p.ink)).join('') + ridge('M13 58Q14 46 23 39',p.foam,4)

// Withies over bent hoops, net at the end: in by the funnel, and out by the door in the top, which stands open. Nobody is in it.
function pot() {
  const end = 'M4 87V60C4 21 60 21 60 60V87Z', [x,y] = [33,64]
  const slats = ['M36 31L70 21','M54 37L86 28','M61 52L94 43','M62 69L94 60','M62 85L94 75']
  const net = [0,1,2,3,4,5,6,7,8].map(i => { const a = i*2*Math.PI/9+.17, [c,s] = [Math.cos(a),Math.sin(a)]; return `M${(x+7*c).toFixed(1)} ${(y+7*s).toFixed(1)}L${(33+46*c).toFixed(1)} ${(58+46*s).toFixed(1)}` }).join('')
  return flat('M46 30L74 22L93 1L62 5Z',p.deep) + ridge('M54 18L83 11M56 28L77 3',p.cream,2.6) + cord('M46 30L74 22L93 1L62 5Z',p.iris,4) +
    flat('M33 30L68 21C88 21 95 38 95 48V76L62 87Z',p.ink) + slats.map(d => cord(d,'url(#nacre)',5.5)).join('') + cord('M69 21C88 21 94 38 94 48V76','url(#nacre)',5) +
    `<clipPath id="end"><path d="${end}"/></clipPath>` + flat(end,p.deep) + `<g clip-path="url(#end)">${ridge(net,p.cream,2.6) + ridge(ring(x,y,15.5),p.cream,2.6)}</g>` +
    rope(end,p.cream,5) + flat(ring(x,y,7.5),p.ink,2) + ridge(ring(x,y,7.5),p.iris,3.5)
}

// The iron that is thrown at whales: its head turns on a pin once it is in, and does not come out again.
const rust = '#b9643c'
const harpoon = body('M7 72L33 45L11 48Q45 19 93 7L78 37L65 32Q60 53 42 69L26 87L23 78L13 86L15 74Z') + path('M16 71L87 12L62 35Q54 55 39 65L27 80L24 73L18 78Z','#59656e') +
  path('M23 43.5Q33 34 38 34Q43 36 45 29Q53 28 49 37L43 43Z',rust) + spot(57,26,3,rust) + spot(29,64,3.4,rust,2.6) + ridge('M55 21L76 14',p.foam,4) +
  flat(ring(36,56,8.5),p.dusk) + rope('M35 56C56 60 49 89 70 88Q84 87 86 67',p.cream,6) +
  trim('M48 58L55 42L68 40L76 57Q66 65 48 58Z') + flat(ring(61.5,42,7.5,4),p.foam,2) + spot(61.5,42,4,p.plum,2) + ridge('M59 50L58 56M66 49L68 55',p.rose,2.6)

// A flat one, for the inside of a coat. The oil in it is so thick that it stands as it stood.
const flask = trim('M41 18L40 4Q50 0 60 4L59 18Z') + spot(47,10,2,p.rose,1.6) + spot(54,12,2,p.rose,1.6) + body('M39 18H61V27C78 29 84 37 84 50V80Q84 92 72 92Q50 86 28 92Q16 92 16 80V50C16 37 22 29 39 27Z') +
  path('M23 69L77 44V78Q77 84 70 84Q50 79 30 84Q23 84 23 78Z',p.lemon) + about(50,56.5,-24.8,spot(50,56.5,29.4,p.heat,5.6) + ridge('M29 55Q39 52.4 56 53',p.foam,2.6)) + ridge('M57 77Q70 77 71 62',p.heat,4) +
  rope('M37 24Q50 29 63 24',p.cream,6) + ridge('M25 52Q25 38 36 35',p.foam,5) + glint(70,36,3)

const blue = { iris: '#4f9fd6', light: '#9fd8f2' }
const eye = body(ring(50,50,42)) + ridge('M13 59Q23 60 28 67M16 68Q22 68 25 74M19 30Q26 31 29 36',p.pink,2.5) +
  flat(ring(60,47,22),blue.iris) + ridge(Array.from({ length: 12 },(_,i) => { const a = i*Math.PI/6, on = (r: number) => `${(60+r*Math.cos(a)).toFixed(1)} ${(47+r*Math.sin(a)).toFixed(1)}`; return `M${on(12)}L${on(17)}` }).join(''),blue.light,3.5) +
  spot(61,47,10.5,p.pupil) + spot(53,38,6,p.foam,5) + spot(68,55,2.6,p.foam) + ridge('M23 30Q31 18 44 15',p.foam,5) + ridge('M60 86Q78 80 85 64',p.dusk,3)

// Somebody had his fish painted into the lid.
const chain = 'M15 30L11 23M16 16L26 11M36 10L48 13M56 18L61 23'
const minutes = Array.from({ length: 12 },(_,i) => { const a = i*Math.PI/6, on = (r: number) => `${(36+r*Math.cos(a)).toFixed(1)} ${(63+r*Math.sin(a)).toFixed(1)}`; return `M${on(i%3 ? 17.5 : 16)}L${on(19)}` }).join('')
const watch = ridge(chain,p.ink,10) + ridge(chain,p.iris,5) + ridge('M11 23L16 16M26 11L36 10M48 13L56 18',p.ink,3.5) +
  about(71,37,25,body(ring(71,37,24,32)) + flat(ring(71,37,18,25),p.wine,2) + flat('M55 32Q64 16 78 29L85 24L84 40L78 36Q65 47 55 32Z',p.pink,1.8) + spot(63,31,2.4,p.ink) + ridge('M67 28L72 29',p.foam,2.5)) +
  about(36,63,-28,flat(ring(36,24,7),p.iris) + spot(36,24,3,p.ink) + path('M30 28H42V34H30Z',p.iris) + body('M36 32C54 32 67 45 67 63Q67 72 64 77L59 78L58 84Q51 94 36 94C18 94 5 81 5 63S18 32 36 32Z') +
    flat(ring(36,63,23),p.paper,2) + ridge('M13 48Q17 41 24 39',p.foam) + ridge(minutes,p.rose,2.6) + ridge('M28 56L36 63L47 54',p.ink,3.8) + spot(36,63,3.5,p.ink))

export const ofTheWhale: Treasures = {
  abalone: { tint: p.pink, shade: p.rose, art: boxed(abalone) },
  crab_pot: { tint: p.iris, shade: p.grouper, art: at(-48,-46,pot(),0,.97) },
  harpoon_head: { tint: '#abb8be', shade: '#59656e', trim: p.cream, art: boxed(harpoon) },
  oil_flask: { tint: p.glass, trim: p.pink, angle: 9, art: boxed(flask) },
  glass_eye: { tint: p.foam, shade: p.lilac, art: boxed(eye) },
  pocket_watch: { tint: p.iris, shade: p.grouper, art: boxed(watch) },
}
