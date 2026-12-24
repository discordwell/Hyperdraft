// beside.js: she goes to the side and not ahead (the card Sidestep). Her whole flank comes on like a wall. A row of engines along her far edge burns
// for a good while before anything of her moves; then the row on the near edge burns against it, and she comes to rest. (The order of 2026-12-24.)
import { smooth } from './look.js'
import { HERS } from './line.js'

/** the engines of one edge, seven in a row, in her own frame: [along her, how low, how far out] */
const ROW = [-150, -106, -62, -18, 26, 70, 114].map((x) => [x, -13, HERS.side(x) - 3])
/** which row burns, and how strongly, when q of the way is over: above 0 the one that pushes, below 0 the one that catches her */
export const burnt = (q) => smooth(0, 0.07, q) * (1 - smooth(0.46, 0.58, q)) - 0.8 * smooth(0.6, 0.7, q) * (1 - smooth(0.92, 1, q))
/** how far she lies over: her keel is pushed first and her decks come after it, and at the end the other way round */
export const leans = (q) => -0.045 * Math.sin(2 * Math.PI * q)
/** The other great ship lies in her way and is taken along: how much of that is over when e of her own way is. from: at what part of her way she touches it. Until then nothing of it moves */
export const taken = (from, e) => (from < 1 ? Math.max(0, (e - from) / (1 - from)) : e)
/** where her side presses into that of q when f of her way is over, as both are seen now: every time somewhere else along him */
export function touches(q, p, f) {
  const a = -q.rotation.y, c = Math.cos(a), n = Math.sin(a), x = 70 - 150 * f, z = 52 * (Math.sign((p.position.z - q.position.z) * c - (p.position.x - q.position.x) * n) || 1)
  return [q.position.x + x * c - z * n, q.position.z + x * n + z * c]
}
/** Draws the row that burns. k: `burnt`, times the side she goes to; at: a place on her in the world; flame, flick: as all her engines have them (ship.js) */
export function engines(k, at, flame, flick) {
  const out = -Math.sign(k), f = Math.abs(k); if (f < 0.03) return
  ROW.forEach(([x, y, z], i) => { const n = f * flick(i + 9); for (const d of [-8, 8]) flame(at(x + d, y, out * z), at(x + d, y - 4, out * (z + 10 + 58 * n)), 5.6, n) })
}
