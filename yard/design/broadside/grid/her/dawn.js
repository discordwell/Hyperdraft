// dawn.js: her part in the first lamp (../pieces/dawn.js), and nothing of the fights. Night until the morning has come to a place; her lights burn cold and go out there; whoever slept
// comes out to her rim, her terraces, the shores of her lake and the roof of her bridge. A district that was put out in the fight stays dark until the morning has reached it.
import { crowd } from '../pieces/crowd.js'
import { DECK, LAKE, STACKS, STEM, STEPS, half } from './body.js'
import { lin, U } from './skin.js'

const M = 1 / 20, STACK = STACKS[2], BRIDGE = { x: -860, y: 1826, z: 34, w: 310 }
/** where the eye ends: beyond her stern and to starboard, about a kilometer and a half from the nearest stone of her. Close by she is plain blocks; from there her towns are a grain, her walls are windows, and her bridge stands before the lamp */
export const eyes = { first: { x: -142, y: 46, z: 72, yaw: 1.22, pitch: -0.33, fov: 56 } /* the first look: over her town, under the great wall */, high: { x: -207, y: 63, z: 87, yaw: 1.19, pitch: -0.07, fov: 53 } }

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

const FIGHT = {}, LIGHTS = { uSunC: [[0, '#ffc28a', 4.6], [1, '#ffc28a', 4.6]], uSky: [[0, '#5f78b4', 0.035], [0.5, '#5b78c8', 0.42], [1, '#8090d0', 0.62]], uLow: [[0, '#40508a', 0.020], [0.5, '#4a5aa0', 0.26], [1, '#a08aa0', 0.50]] } // her sun and what comes from the sky and from the ice, by how light it is
const mix = (name, k) => { const l = LIGHTS[name], i = l.findIndex(([at]) => at >= k), [b, cb, kb] = l[Math.max(1, i)], [a, ca, ka] = l[Math.max(1, i) - 1], f = Math.min(1, Math.max(0, (k - a) / (b - a))); return lin(ca, ka).lerp(lin(cb, kb), f) }
/** m: what the first lamp says at this instant, null when it is over */
export function dawn(p, m) {
  if (m && !p.dawn) { for (const n in LIGHTS) FIGHT[n] = U[n].value.clone(); p.put = [...p.children, ...p.sway.children].filter((c) => c !== p.sway && c !== p.body && c.visible); for (const c of p.put) c.visible = false /* what the fight has put on her, at the size of the board */; p.lip ??= crowd({ x: STACK.x * M, y: (STACK.y + 292) * M, z: STACK.z * M, R: 95 * M, from: -2.0, to: 1.0 }); p.sway.add(p.lip) }
  if (!m && p.dawn) { for (const n in LIGHTS) U[n].value.copy(FIGHT[n]); for (const c of p.put) c.visible = true; p.lip.removeFromParent(); U.uHouse.value = 1; for (const g of p.guns) g.flash = g.glow = g.open = 0 }
  const was = p.dawn; p.dawn = m; if (!m) return
  for (const n in LIGHTS) U[n].value.copy(mix(n, m.glow)); U.uHouse.value = m.house; p.lip.come(m, U.uTime.value)
  // her gates sound with the part of her they are in: open as long as she breathes, bright while it speaks
  for (const g of p.guns) { const j = Math.min(6, Math.max(0, Math.floor((3500 - g.x) / 1000))), a = m.age(j), on = a >= 0 && a < 0.78 ? 1 : 0; if (on && !g.sung && was) g.flash = 0.8; g.sung = on; g.say = [a < 0 ? 0 : m.guns, on, on * 0.8] }
}
