import { stamp } from '../marks.ts'
import { p } from '../palette.ts'
import { at, body, cord, flat, glint, pierced, ridge, ring, spot, trim, type Treasures } from './kit.ts'
import { path } from '../sea.ts'

const warm = body('M-43 14L-21 -21L8 -29L32 -15L41 22L18 34H-28Z') +
  path('M-39 13L-14 -6L24 -8L35 21L9 28L-21 24Z',p.plum) +
  ridge('M-33 20L-12 3L6 17L32 3M-12 3L-19 -14M6 17L4 30',p.heat,5) +
  ridge('M-5 -18Q-14 -27 2 -40M14 -16Q4 -24 21 -35',p.cream,4)

const shard = body('M-22 38L-27 -12L-8 -3L15 -43L25 7L4 29L-2 20Z') + path('M-17 24L7 -13L16 -27L12 9Z',p.ink) +
  spot(1,3,7,p.leaf,9) + glint(2,0,4) + ridge('M-32 -29L-21 -21M-7 -42L-7 -22M39 -15L29 -7',p.glow,5)

// A stomach laid open: three swallowed pebbles, worn smooth, grind in it.
const gizzard = body('M-16 -44H-2Q-1 -31 6 -28C32 -36 46 -16 42 8C38 32 14 42 -6 41C-20 40 -28 34 -32 40L-44 31C-40 22 -36 18 -37 4C-37 -14 -17 -20 -16 -44Z') +
  flat('M-24 2C-20 -14 0 -20 14 -18C30 -16 34 0 28 14C20 30 -2 32 -14 27C-24 23 -27 14 -24 2Z',p.wine) +
  flat(ring(-8,5,12,10),p.paper) + flat(ring(14,-3,11,10),p.drift) + flat(ring(9,17,13,9),p.cream) +
  glint(-12,2,3) + glint(10,-7,3) + glint(4,14,3)

const pebble = spot(0,0,46,p.glow+'2e',42) + spot(0,0,39,p.glow+'4a',35) + body('M-31 4C-33 -24 -4 -31 14 -24C34 -16 35 14 17 23C-4 32 -29 27 -31 4Z') +
  ridge('M-27 9Q2 24 30 0',p.moss,4) + glint(-10,-10,8)

const seaGlass = body('M-38 24Q-46 14 -36 2L-8 -34Q2 -44 12 -32L39 12Q45 26 30 30L-22 33Q-33 33 -38 24Z') +
  path('M-26 17L0 -23L26 15L18 20L-17 22Z',p.glass) + ridge('M-32 11L-4 -27',p.foam,5) + ridge('M-10 14L8 -8M4 14L13 3',p.core)

const hag = pierced('M-36 -16Q-24 -41 2 -40Q32 -39 41 -12Q46 14 27 32Q4 45 -22 35Q-48 20 -36 -16Z' + ring(4,-3,19,18)) +
  ridge('M-9 11Q6 24 21 9Q28 -4 19 -15',p.foam,4) + spot(-25,8,4,p.dusk) + spot(-15,24,3,p.dusk) + spot(30,16,3,p.dusk)

function pumice() {
  let a = body('M-41 6Q-46 -8 -33 -13Q-33 -28 -18 -26Q-11 -39 3 -31Q18 -38 24 -24Q39 -22 37 -7Q47 6 35 15Q33 30 18 27Q6 37 -6 29Q-22 35 -28 22Q-41 20 -41 6Z')
  for (const [x,y,r,hot] of [[-20,-7,8,0],[2,-15,6,1],[21,-9,7,0],[-3,7,9,1],[20,11,6,1],[-24,12,5,1],[8,24,4,0],[-12,-21,3,0],[32,2,3,0],[-14,24,3,0]] as const) {
    a += spot(x,y,r,p.foam) + spot(x-1,y-1.5,r,hot ? p.heat : p.plum,r*.9) + (hot ? spot(x-1,y-3,r*.8,p.cloak,r*.6) : '')
  }
  return a
}

function cracked() {
  const half = body('M-3 -39C-31 -40 -46 -16 -44 7C-42 28 -24 38 -9 35L-16 19L-4 6L-17 -8L-5 -21Z') +
    ridge('M-13 -31L-13 -22L-25 -8L-13 6L-24 18L-19 28',p.lure,5) + ridge('M-22 -30Q-37 -18 -36 2',p.foam)
  return at(-3,0,half,-7) + at(3,1,half,8,1,true) + ridge('M0 -22V-44M0 8V32',p.core,3)
}

function cairn() {
  const slab = (y: number, w: number, h: number, x: number, c: typeof body) => c(`M${x-w} ${y}Q${x-w+1} ${y-h} ${x-w*.4} ${y-h}L${x+w*.5} ${y-h-1}Q${x+w} ${y-h+1} ${x+w} ${y+1}Q${x+w-3} ${y+h} ${x+w*.3} ${y+h-1}L${x-w*.6} ${y+h}Q${x-w-1} ${y+h-2} ${x-w} ${y}Z`)
  return slab(34,42,10,0,body) + slab(13,31,10,-4,trim) + slab(-7,22,9,4,body) + slab(-24,14,8,-1,trim) + slab(-38,8,6,2,body) +
    ridge('M-30 31H-12M-22 10H-8M-9 -10H3',p.foam)
}

// It lies in the sand before anybody has laid one: a rough stone that shines, the mark of its mana on it.
const rays = [0,1,2,3,4,5,6].map(i => { const a = Math.PI*(1.04+.92*i/6), on = (r: number) => `${Math.round(r*Math.cos(a))} ${Math.round(4+r*Math.sin(a))}`; return `M${on(36)}L${on(i%2 ? 43 : 47)}` }).join('')
const nodule = spot(0,0,42,p.leaf+'33') + ridge(rays,p.leaf,5) + body('M-31 22L-28 -10L-10 -25L14 -22L30 -2L31 24Z') +
  flat('M-28 -10L-10 -25L14 -22L6 -12L-17 -6Z',p.pearl,2) + flat('M14 -22L30 -2L31 24L18 26L6 -12Z',p.dusk,2) + stamp('glow',-5,7,27) +
  flat('M-47 32Q-34 18 -18 22Q0 16 18 22Q36 18 47 32Q46 42 0 43Q-46 42 -47 32Z',p.cream) + ridge('M-34 33Q-20 28 -8 33M10 34Q24 28 36 34',p.rose)

// Whales make it round the squid beaks they cannot digest, and it still smells.
const beak = (x: number, y: number, angle: number, k = 1) => at(x,y,flat('M-8 10Q-11 -8 10 -15Q3 -4 5 0Q10 3 6 10Z',p.plum) + ridge('M-4 4Q-4 -4 2 -9',p.lilac),angle,k)
const ambergris = cord('M4 -26C-8 -34 14 -38 5 -46M20 -20C10 -28 32 -32 23 -41',p.lure,3) + beak(-36,-6,-64) +
  body('M-34 27Q-47 14 -36 1Q-39 -13 -25 -15Q-19 -29 -4 -24Q10 -32 21 -20Q35 -20 35 -6Q46 4 40 16Q38 31 22 32Q10 42 -5 36Q-22 41 -34 27Z') +
  ridge('M-31 21Q-12 40 12 28T37 10M-37 7Q-34 14 -28 13',p.rose,5) + ridge('M-2 -15Q14 -20 26 -8',p.iris,5) +
  beak(-19,7,-4) + beak(2,6,4) + beak(23,3,12) + ridge('M-29 -4Q-27 -10 -20 -11',p.foam,4)

function amber() {
  const drop = body('M4 -44C10 -29 36 -14 37 11C37 32 20 42 0 42C-22 42 -38 30 -37 9C-36 -14 -4 -24 4 -44Z')
  let fish = flat('M-24 14Q-20 3 -9 5Q-4 14 -9 23Q-20 24 -24 14Z',p.plum,1) + ridge('M-9 14H20M20 14L28 5M20 14L28 23',p.plum,4) + spot(-17,12,3,p.heat)
  for (const x of [-1,7,15]) fish += ridge(`M${x} ${x/4+5}V${23-x/4}`,p.plum,4)
  return drop + at(0,0,fish,-14) + ridge('M-28 4Q-24 -10 -8 -19',p.foam,5) + glint(18,33,3)
}

const pearls = body(ring(15,-14,24)) + body(ring(-14,14,27)) + ridge('M-35 20Q-26 36 -8 34',p.lure,4) + ridge('M31 -20Q34 -6 24 2',p.glass,4) +
  glint(-23,4,7) + glint(7,-23,6)

export const stones: Treasures = {
  warm_stone: { tint: p.heat, angle: -14, art: warm },
  lantern_shard: { tint: p.leaf, angle: -14, art: shard },
  gizzard_stone: { tint: p.pink, shade: p.rose, art: gizzard },
  bright_pebble: { tint: p.glow, shade: p.light, angle: -10, art: pebble },
  sea_glass: { tint: p.glass, art: seaGlass, angle: 8 },
  hollow_stone: { tint: p.drift, art: hag },
  pumice: { tint: p.belly, art: pumice() },
  cracked_stone: { tint: p.lilac, art: cracked() },
  cairn: { tint: p.drift, trim: p.grouper, art: cairn() },
  manganese_heart: { tint: p.lilac, art: nodule },
  ambergris: { tint: p.cream, art: ambergris },
  bit_of_amber: { tint: p.lemon, shade: p.rose, angle: 10, art: amber() },
  twin_pearl: { tint: p.pearl, art: pearls },
}
