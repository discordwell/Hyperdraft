// close.js: how she is seen away from the board, and nothing of the fights: from close by, in the first look (../pieces/firstlook.js), and from very far off before the wall (../pieces/wall.js).
import { DECK, LAKE, STEM, STEPS, half } from './body.js'
import { lin, U } from './skin.js'

const M = 1 / 20, BRIDGE = { x: -860, y: 1826, z: 34, w: 310 }
/** where the first look begins: over her town, under the great wall */
export const eyes = { first: { x: -142, y: 46, z: 72, yaw: 1.22, pitch: -0.33, fov: 56 } }

/** The first look (../pieces/firstlook.js): she is on her board as the fight has her, and is seen from close by. k: 1 there, 0 where the board's eye stands; null: it is over */
export function near(p, k) {
  U.uClose.value = k ?? 0 // no cloud and no steam from close by: they come while the eye rises
  if (k === null) { if (!p.away) return; for (const c of p.away) c.visible = true; for (const n in LIGHTS) U[n].value.copy(FIGHT[n]); p.away = null; return }
  if (!p.away) { for (const n in LIGHTS) FIGHT[n] = U[n].value.clone(); p.away = [...p.children, ...p.sway.children].filter((c) => c !== p.sway && c !== p.body && c.visible); for (const c of p.away) c.visible = false }
  U.uSunC.value.copy(FIGHT.uSunC).multiplyScalar(1 - 0.94 * k); U.uSky.value.copy(FIGHT.uSky).multiplyScalar(1 - 0.35 * k); U.uLow.value.copy(FIGHT.uLow).multiplyScalar(1 - 0.35 * k) // down there it is night
}

/** [door, place], in units of the table */
export function folk() {
  const l = [], seed = { v: 7 }, r = () => { seed.v = (seed.v * 16807) % 2147483647; return seed.v / 2147483647 }, put = (a, b) => l.push([a.map((v) => v * M), b.map((v) => v * M)]), side = () => (r() < 0.4 ? -1 : 1)
  for (let i = 0; i < 3400; i++) { const s = side(), x = -STEM + 60 + r() * (2 * STEM - 160), h = half(x); if (h < 60) continue; put([x + (r() - 0.5) * 90, 388, s * (h - 26)], [x, 388, s * (h + 8 - r() * r() * 26)]) } // her rim, all the way round
  for (const [w, a, b, y] of STEPS) for (let i = 0; i < (b - a) * 0.8; i++) { const s = side(), x = a + r() * (b - a); put([x, y + 1, s * (w - 40)], [x + (r() - 0.5) * 40, y + 1, s * (w - 5 - r() * r() * 22)]) }
  for (let i = 0; i < 1500; i++) { const s = side(), x = -2700 + r() * 4600; put([x, DECK + 2, s * 520], [x + (r() - 0.5) * 60, DECK + 2, s * (486 + r() * 28)]) } // her two avenues
  for (let i = 0; i < 1100; i++) { const a = r() * 6.283, k = 1.03 + r() * r() * 0.10; put([LAKE[0] + Math.cos(a) * LAKE[2] * 1.2, DECK + 2, Math.sin(a) * LAKE[3] * 1.2], [LAKE[0] + Math.cos(a) * LAKE[2] * k, DECK + 2, Math.sin(a) * LAKE[3] * k]) }
  for (let i = 0; i < 420; i++) { const z = BRIDGE.z + (r() * 2 - 1) * BRIDGE.w; put([BRIDGE.x - 50, BRIDGE.y + 1, z], [BRIDGE.x + 56 - r() * r() * 60, BRIDGE.y + 1, z + (r() - 0.5) * 30]) }
  return l
}

const FIGHT = {}, LIGHTS = { uSunC: ['#e6f2ff', 4.0, 4.0], uSky: ['#8aa8d8', 0.17, 0.24], uLow: ['#7f9ccc', 0.09, 0.15] } // her sun and what comes from the sky and from the ice: before the wall has opened, and after
/** Before the wall she is told how it stands with her, and no longer follows the fight. m: { glow: how much light there is round her, house: how bright her lamps burn, guns: how full those to port, age(x): the seconds since the one at x spoke, below 0 for not yet }. null: the fight again */
export function wall(p, m) {
  if (m && !p.wall) { for (const n in LIGHTS) FIGHT[n] = U[n].value.clone(); p.put = [...p.children, ...p.sway.children].filter((c) => c !== p.sway && c !== p.body && c.visible); for (const c of p.put) c.visible = false /* what the fight has put on her, at the size of the board */ }
  if (!m && p.wall) { for (const n in LIGHTS) U[n].value.copy(FIGHT[n]); for (const c of p.put) c.visible = true; U.uHouse.value = 1; for (const g of p.guns) g.flash = g.glow = g.open = 0 }
  const was = p.wall; p.wall = m; if (!m) return
  for (const n in LIGHTS) { const [c, a, b] = LIGHTS[n]; U[n].value.copy(lin(c, a + (b - a) * m.glow)) } U.uHouse.value = m.house
  for (const g of p.guns) { const port = g.side === 'port', a = port ? m.age(g.x * M) : -1, on = a >= 0 && a < 0.6; if (on && !g.sung && was) g.flash = 1; g.sung = on; g.say = [port ? 1 : 0, on ? 1 : port ? m.guns * 0.7 : 0, on ? 0.8 : 0] }
}
