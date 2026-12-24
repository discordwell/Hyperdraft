// seam.js: what stays open (the card No Time to Weld). A side of a great ship has one long tear along it, still hot from the blow, for as long as its armor stays used up; a small foe keeps the hole that was torn in it (`bite` in ../pieces/boats.js). Out of both come the last sparks.
// Where it is open the rules say: `open` in ../shadow/rules.mjs, by side of a great ship, and how much more it takes on a small one. (The order of 2026-12-24.)
import * as T from 'three'
import { rnd } from '../pieces/hulls.js'
import { INK } from '../pieces/palette.js'
import { HERS } from './line.js'
import { calm } from './weight.js'

const EVERY = 0.62, LIFE = 0.34, V = (x, y, z) => new T.Vector3(x, y, z)
/** The places of a tear, one overlapping the next: along a side beside the bays, for in a bay nobody would see it, and across an end. */
const PLACES = { port: along(-1), starboard: along(1), bow: across(138), stern: across(-160) }
function along(s) { return Array.from({ length: 6 }, (_, i) => ({ x: -88 + i * 34 + 8 * rnd(i, 3), z: s * (29 + 6 * rnd(i, 4)), r: 17 + 6 * rnd(i, 5) })) }
function across(x) { return Array.from({ length: 4 }, (_, i) => ({ x: x + 12 * rnd(i, 6), z: -34 + i * 22, r: 13 + 4 * rnd(i, 7) })) }
const wide = (p) => p.build?.line?.side ?? HERS.side, places = (p) => Object.keys(p.open ?? {}).flatMap((side) => PLACES[side]).map((q) => { const w = wide(p)(q.x) - q.r * 0.6; return { ...q, z: Math.max(-w, Math.min(w, q.z)) } })
/** The tears of great ship p as its paint takes them (scars.js, fresh): they glow, and breathe a little. */
export const tears = (p, clock) => places(p).map((q, i) => ({ ...q, hot: calm ? 0.7 : 0.62 + 0.3 * Math.sin(clock * 1.7 + i * 0.8) }))
/** A few sparks fly out of one place, and after a while out of another. p: a great ship or a small one. */
export function sparks(p, clock, light) {
  if (!p.open || calm || !p.visible) return
  const great = typeof p.open === 'object', seed = p.id % 41, t = clock / EVERY + rnd(seed, 1), n = Math.floor(t), u = (t - n) * EVERY / LIFE; if (u > 1) return
  const all = great ? places(p) : [{ x: p.bite?.[0] ?? 0, z: p.bite?.[1] ?? 0 }], q = all[Math.floor(rnd(n, seed) * all.length)]; if (!q) return
  const from = p.sway.localToWorld(V(q.x, great ? 30 : 5, q.z)), far = (great ? 30 : 17) * (0.7 + 0.6 * rnd(n, 2)), w = great ? 2.2 : 1.5
  light.glow(from, great ? 11 : 7, INK.fire, 1 - u)
  for (let i = 0; i < 4; i++) { const a = rnd(i, n) * Math.PI * 2, at = (k) => V(from.x + Math.cos(a) * far * k, from.y + 14 * k - 20 * k * k, from.z + Math.sin(a) * far * k), k = 1 - (1 - u) ** 2; light.streak(at(k * 0.6), at(k), w, INK.fire, 1 - u, 0.2) }
}
