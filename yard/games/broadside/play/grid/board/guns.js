// The great guns, hers and his: which of them go off at this END, at whom, and the line of each. While Fire is pointed at, and for as long as it is ordered, they lie turned toward the one they hit (scene.aims), and each has one line that ends there.
// (The lead, 2026-12-23, letter 42: "The first press must be SEEN on the ship and not only on the button.")
import { GOLD, HARM } from './tones.js'

/** Of the turn as it goes: one entry for each gun of that great ship that goes off, [{ bay, lanes, met }]. lanes: what each of its muzzles passes, as the rules say it. met: whom it hits, first of all the one it stops at, [{ id, at, hits, gone }]. */
export function volley(turn, id) {
  const all = new Map(); let g = null
  for (const e of turn?.events ?? []) {
    if (e.t === 'gun') { g = e.id === id ? all.get(e.bay) ?? { bay: e.bay, card: e.card, lanes: [], met: [] } : null; if (g) { all.set(e.bay, g); g.lanes.push(e) } continue }
    const who = e.t === 'hit' ? e.by === g?.card && e.to : e.t === 'gone' && e.why === 'destroyed' && e.id !== id /* whoever fires does not break by it: with a mine at her bow Fire said "She breaks" (act 1 by hand, 2026-12-23) */ && e.id; if (!g || !who) { g = null; continue }
    let m = g.met.find((q) => q.id === who); if (!m) g.met.push(m = { id: who, at: e.cell ?? e.at, hits: [], gone: false }); if (e.t === 'hit') m.hits.push(e); else m.gone = true
  }
  return [...all.values()]
}
/** The muzzle that hits, or the middle one: whoever throws themselves before another is met where they are. */
const lane = ({ lanes, met: [m] }) => lanes.find((l) => m && String(l.cells.at(-1)) === String(m.at)) ?? lanes[lanes.length >> 1]
/** For scene.aims: the place each will hit, as it lies from that bay NOW. They go off when she has gone ahead or swung, and the barrels look the way they will look then. */
export function aims(t, great, all) {
  const { dirs, turns } = t.scene.g; return all.filter((q) => q.met.length).map((q) => {
    const l = lane(q), c = great.bays[q.bay], o = c.side === 'port' ? 1 : 3, out = dirs[l.face], fore = dirs[(l.face + o) % turns], d = [q.met[0].at[0] - l.from[0], q.met[0].at[1] - l.from[1]], far = d[0] * out[0] + d[1] * out[1], along = d[0] * fore[0] + d[1] * fore[1], [a, b] = great.facing, k = c.side === 'port' ? -1 : 1
    return { bay: q.bay, at: [c.at[0] + along * a - far * k * b, c.at[1] + along * b + far * k * a] }
  })
}
/** One line for each, from her rail to the one it hits. asked: pointed at, and then every muzzle shows how far it comes. */
export function lines(t, all, his, asked) {
  const { low, flat, S } = t.scene, tone = his ? HARM : GOLD
  for (const q of all) {
    if (asked) for (const l of q.lanes) if (l.cells.length) { const [a, b] = [flat(l.from), flat(l.cells.at(-1))], d = Math.atan2(b[1] - a[1], b[0] - a[0]), r = S * 0.2; low.line([a, b], 1.6, tone, 0.6, { y: 0.9 }); low.line([-1, 1].map((k) => [b[0] - Math.sin(d) * r * k, b[1] + Math.cos(d) * r * k]), 2.4, tone, 0.8, { y: 0.9 }) }
    if (!q.met.length) continue; const l = lane(q), a = flat(l.from), end = flat(q.met[0].at), d = Math.atan2(end[1] - a[1], end[0] - a[0]), far = Math.hypot(end[0] - a[0], end[1] - a[1]), at = (k) => [a[0] + Math.cos(d) * k, a[1] + Math.sin(d) * k], tip = Math.max(far * 0.6, far - S * 0.3) // it ends at the near side of the thing, and its cross or its number lies on the thing
    low.line([a, at(tip - 12)], 6, tone, 0.95, { y: 1.2 }); low.tip(at(tip), d, 24, tone, 1, 1.3)
  }
}
