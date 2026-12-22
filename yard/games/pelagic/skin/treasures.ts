import { p } from './palette.ts'
import { gradient, oval, path } from './sea.ts'
import { stamp } from './marks.ts'

const glint = (x: number,y: number,r = 3) => oval(x,y,r,r*.8,p.foam)
const body = (d: string) => path(d,'url(#nacre)',p.ink,3)
const ridge = (d: string, c = p.paper, width = 3) => path(d,'none',c,width)

function vessel(crack: boolean) {
  const glass = crack
    ? 'M-25 -29H25V-19Q36 -9 33 22Q32 38 0 38T-33 22Q-36 -9 -25 -19Z'
    : 'M-9 -36H9V-20Q29 -13 27 3V30Q27 41 15 41H-15Q-27 41 -27 30V3Q-29 -13 -9 -20Z'
  const y = crack ? -28 : -36
  let a = body(glass)
  a += path('M-23 6Q-8 -2 0 3T23 4V24Q22 33 0 34T-23 24Z',p.deep)
  a += oval(0,5,23,4,p.glass)
  if (!crack) a += body('M-7 -30L-10 -45H10L7 -30Z') + stamp('glow',0,19,24)
  else a += ridge('M19 -24L9 -9L17 -3L5 14L13 21L-5 38',p.ink,4)
  a += oval(0,y,crack ? 29 : 15,6,p.ink) + oval(0,y,crack ? 26 : 13,3,p.paper)
  return a + ridge('M-18 18V-3L-7 -14') + glint(14,-4)
}

function shell(id: string) {
  if (id === 'mussel_shell') {
    return body('M-9 38C-43 -1 -19 -56 14 -37C36 -24 27 16 -9 38Z') +
      ridge('M-8 31Q-26 -12 1 -29M-2 26Q26 -4 16 -24',p.drift) +
      ridge('M-4 34Q31 4 23 -19',p.plum)
  }
  if (id === 'old_shell') {
    return body('M-33 23C-57 -19 5 -60 32 -16Q48 7 25 23L-12 37L-25 28Z') +
      ridge('M-25 26C-9 12 -32 -9 -9 -20C23 -37 41 11 9 16C-12 19 -11 -8 5 -7Q13 -6 10 4',p.plum,5) +
      ridge('M-32 1Q-32 -22 -11 -28')
  }
  let a = body('M0 38L-39 4Q-47 -15 -32 -18Q-30 -33 -14 -30Q0 -45 14 -30Q31 -34 33 -18Q48 -11 40 4Z')
  for (let i=-2; i<=2; i++) a += path(`M-3 31L${i*14} ${Math.abs(i)*6-28}L3 31Z`,p.paper)
  a += body('M-18 36L-12 23H12L18 36Z')
  return a + oval(0,15,14,13,'url(#nacre)') + glint(-4,10,5)
}

function stone(id: string) {
  if (id === 'warm_stone') {
    return body('M-43 14L-21 -21L8 -29L32 -15L41 22L18 34H-28Z') +
      path('M-39 13L-14 -6L24 -8L35 21L9 28L-21 24Z',p.plum) +
      ridge('M-33 20L-12 3L6 17L32 3M-12 3L-19 -14M6 17L4 30',p.heat,5) +
      ridge('M-5 -18Q-14 -27 2 -40M14 -16Q4 -24 21 -35',p.cream,4)
  }
  if (id === 'bright_pebble') {
    return body('M-32 -5C-30 -44 41 -36 34 10C28 44 -35 35 -32 -5Z') +
      ridge('M-28 7Q0 26 31 -1',p.glow,4) + glint(-9,-12,9)
  }
  if (id === 'lantern_shard') {
    return body('M-22 38L-27 -12L-8 -3L15 -43L25 7L4 29L-2 20Z') +
      path('M-17 24L7 -13L16 -27L12 9Z',p.ink) +
      oval(1,3,7,9,p.leaf) + glint(2,0,4) +
      ridge('M-32 -29L-21 -21M-7 -42L-7 -22M39 -15L29 -7',p.glow,5)
  }
  if (id === 'sea_glass') {
    return body('M-40 16Q-43 7 -25 -13Q-2 -38 23 -34Q34 -30 38 -4L24 19Q5 36 -26 30Z') +
      path('M-29 12L-12 -10L20 -23L29 -4L5 15L-26 21Z',p.glass) +
      ridge('M-32 9L-14 -13L17 -25',p.paper,5)
  }
  let a = body('M-41 7L-24 -25L14 -34L38 -12L41 6L18 31L-19 33Z')
  if (id === 'hollow_stone') return a + oval(0,1,18,19,p.paper) + oval(-2,4,17,17,p.plum)
  // Gizzard Stone: three swallowed pebbles worn smooth, in the fold of flesh that grinds with them.
  if (id === 'gizzard_stone') {
    return body('M-31 -22Q-44 20 -14 36Q14 48 34 22Q46 -4 27 -27Q15 -15 -1 -16Q-19 -14 -31 -22Z') +
      ridge('M-22 -11Q-29 14 -11 27M29 -14Q36 6 24 20',p.plum,4) +
      oval(-7,2,13,10,p.ink) + oval(-7,1,11,8,p.paper) +
      oval(14,-1,10,9,p.ink) + oval(14,-2,8,7,p.drift) +
      oval(6,19,14,9,p.ink) + oval(6,18,12,7,p.cream) +
      glint(-11,-2,2) + glint(11,-4,2) + glint(1,16,2)
  }
  if (id === 'pumice') {
    for (let i=0; i<17; i++) {
      const x = Math.round(28*Math.sin(i*7)), y = Math.round(19*Math.cos(i*2))
      a += oval(x,y,3+i%3,3,p.plum,.58)
    }
    return a
  }
  return a
}

function bone(id: string) {
  if (id === 'picked_bones') {
    let a = ''
    for (let i=0; i<5; i++) {
      const y = i*13-29
      a += body(`M-5 ${y}q-28 -12 -33 -24q-1 20 33 32H6q28 -9 26 -31q-5 16 -37 23Z`)
    }
    return a+body('M-6 -38H4L10 38H-3Z')
  }
  if (id === 'jawbone') return body('M-39 -13L-26 -1L-27 -27L-16 1L-10 -21L-5 4L4 -21L6 4L18 -15L17 5L37 -13Q-1 59 -39 -13Z')
  if (id === 'cuttlebone') return body('M-6 -41C30 -31 27 21 0 43C-19 17 -28 -29 -6 -41Z') +
    ridge('M-5 -30L1 29M-12 -11L-3 -3L9 -16M-9 1L-1 9L12 -4',p.opal,2)
  if (id === 'crab_claw') return body('M-11 39Q-42 0 -14 -36Q-11 -12 2 -11L20 -40Q36 -5 13 31Z') +
    ridge('M-14 1Q-19 17 -7 28')
  if (id === 'boss_1_keepsake') return body('M-16 -41L14 -34L6 -25L12 -14L-8 43Z') +
    ridge('M-9 -31L-7 20')
  return body('M-35 -17Q-30 -46 -15 -37Q0 -32 19 -39Q37 -40 32 -15Q20 -16 18 -4Q16 30 -19 44Q-9 17 -21 -10Z') +
    path('M-29 -21Q-28 -37 -15 -33Q0 -27 19 -34Q31 -35 27 -21Q-1 -13 -29 -21',p.lilac) +
    ridge('M10 -7Q9 18 -12 35')
}

function keepsake(id: string) {
  if (id.endsWith('shell')) return shell(id)
  if (id === 'glass_bottle' || id === 'cracked_jar') return vessel(id === 'cracked_jar')
  if (/bone|chip|tooth|claw|boss_1/.test(id)) return bone(id)
  if (id === 'blot') return stamp('ink',0,0,86,p.plum) + glint(-2,-21,6)
  if (id === 'squirt') return body('M-26 35Q-34 -2 -17 -19L-21 -38H-4L-1 -20L18 -32L26 -22L16 -10Q42 26 21 35Z') +
    oval(-13,-37,9,4,p.wine) + ridge('M-13 -10Q-22 16 -12 22')
  if (id === 'boss_2_keepsake') return ridge('M-17 -39Q7 -38 7 -12',p.dusk,8) +
    oval(6,10,25,28,'url(#nacre)') + oval(2,6,18,20,p.heat) + glint(-4,-1,9)
  if (id === 'comb_of_light') {
    let a = body('M-26 26Q-48 -37 3 -33Q41 -30 33 17L5 37Z')
    for (let i=-2; i<=2; i++) a += oval(12*i,0,4,26-Math.abs(i)*4,i%2 ? p.glow : p.heat)
    return a
  }
  if (id === 'sunken_log') return body('M-38 -13L-9 -18L4 -32L15 -31L11 -16L36 -12V16Q0 28 -38 15Z') +
    oval(-34,1,10,16,p.plum) + oval(-33,0,6,9,p.dusk) + ridge('M-17 8Q0 14 26 7',p.scale)
  return stone(id)
}

const colors: Record<string,string> = {
  squirt: p.pink, old_shell: p.cream, mussel_shell: p.plum, glass_bottle: p.glass,
  warm_stone: p.heat, bright_pebble: p.glow, lantern_shard: p.leaf, sea_glass: p.glass,
  crab_claw: p.pink, gizzard_stone: p.pink, sunken_log: p.grouper, pumice: p.lilac, shark_tooth: p.paper,
}
export function treasure(id: string) {
  const tint = colors[id] ?? p.drift
  const fill = gradient('nacre',[p.foam,tint,p.dusk,p.plum],true)
    .replace('<radialGradient','<radialGradient cx=".39" cy=".29" r=".77"')
  const angle = id.endsWith('shell') ? 19 : id.includes('boss') ? 28 : -14
  return fill + `<g transform="translate(50 50) rotate(${angle})">${keepsake(id)}</g>`
}
