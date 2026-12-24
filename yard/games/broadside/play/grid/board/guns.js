// guns.js: which of the great guns go off at this END, hers and his, and at whom their barrels look. While Fire is pointed at, and for as long as it is ordered, hers lie turned toward the one they hit (scene.aims). What they do is drawn like every other blow (signs.js).
// (The lead, 2026-12-23, letter 42: "The first press must be SEEN on the ship and not only on the button.")
import { bodies } from './future.js'
export { BERTHS } from './glass.js'

const FACES = [[1, 0], [0, 1], [-1, 0], [0, -1]], pose = (g) => g && { at: g.at, facing: g.facing }, turned = (a, b) => String(a.facing) !== String(b.facing)
/** A place on a great ship while it lay as `was`, there where it is on her or him as `is`. */
const moved = ([x, y], { at, facing: [a, b] }, { at: [p, q], facing: [u, v] }) => { const [dx, dy] = [x - at[0], y - at[1]], along = dx * a + dy * b, side = dy * a - dx * b; return [p + along * u - side * v, q + along * v + side * u] }

/** Of the turn as it goes: one entry for each gun of that great ship that goes off, [{ bay, lanes, met }]. lanes: what each of its muzzles passes, as the rules say it. met: whom it hits, first of all the one it stops at, [{ id, at, hits, gone }]. lies: where the two great ships are at that moment, for some go off before those have gone and some after. */
export function volley(turn, id) {
  const all = new Map(), lies = { me: pose(turn?.before.me), him: pose(turn?.before.him) }; let g = null
  for (const e of turn?.events ?? []) {
    if (/^(go|turn|shove)$/.test(e.t) && lies[e.id] && e.at) lies[e.id] = { at: e.at, facing: FACES[e.face] ?? lies[e.id].facing }
    if (e.t === 'gun') { g = e.id === id ? all.get(e.bay) ?? { bay: e.bay, card: e.card, lanes: [], met: [], lies: { ...lies } } : null; if (g) { all.set(e.bay, g); g.lanes.push(e) } continue }
    const who = e.t === 'hit' ? e.by === g?.card && e.to : e.t === 'gone' && e.why === 'destroyed' && e.id !== id /* whoever fires does not break by it: with a mine at her bow Fire said "She breaks" (act 1 by hand, 2026-12-23) */ && e.id; if (!g || !who) { g = null; continue }
    let m = g.met.find((q) => q.id === who); if (!m) g.met.push(m = { id: who, at: e.cell ?? e.at, hits: [], gone: false }); if (e.t === 'hit') m.hits.push(e); else m.gone = true
  }
  return [...all.values()]
}
/** Where the one it hits lies now, on her or on him as they lie now. */
const target = ({ met: [m], lies }, seen) => (m.id === 'me' || m.id === 'him' ? moved(m.at, lies[m.id], seen[m.id]) : bodies(seen).find((b) => b.id === m.id)?.at ?? m.at)
/** For scene.aims: the barrels look at the one that each will hit. Those that go off after their ship has come round lie at rest on it, and look from the pale one (`later`). */
export const aims = (t, id, all) => all.filter((q) => q.met.length && !turned(q.lies[id], t.seen[id])).map((q) => ({ bay: q.bay, at: target(q, t.seen) }))
/** Those of them that go off after their ship has turned: [{ bay, at }], at: whom they hit, there where that one lies then. They fire from the pale body. */
export const later = (all, great, id) => all.filter((q) => q.met.length && turned(q.lies[id], great)).map((q) => ({ bay: q.bay, at: q.met[0].at }))
/** How far each of them comes, from where it goes off: only while Fire is pointed at. */
export function lanes(t, all, tone) { const { low, flat, S, unit } = t.scene; for (const q of all) for (const l of q.lanes) if (l.cells.length) { const [a, b] = [flat(l.from), flat(l.cells.at(-1))], d = Math.atan2(b[1] - a[1], b[0] - a[0]), r = S * 0.2; low.line([a, b], 1.6 * unit, tone, 0.6, { y: 0.9 }); low.line([-1, 1].map((k) => [b[0] - Math.sin(d) * r * k, b[1] + Math.cos(d) * r * k]), 2.4 * unit, tone, 0.8, { y: 0.9 }) } }
