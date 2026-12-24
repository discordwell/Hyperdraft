// The great guns, hers and his: which of them go off at this END, at whom, and the line of each. While Fire is pointed at, and for as long as it is ordered, they lie turned toward the one they hit (scene.aims), and each has one line that ends there.
// (The lead, 2026-12-23, letter 42: "The first press must be SEEN on the ship and not only on the button.")
import { bodies } from './future.js'
import { GOLD, HARM } from './tones.js'

/** The middle of the three bays along a great ship as it is drawn, the foremost first. */
export const BERTHS = [1.4, -0.4, -2.4]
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
/** The muzzle that hits, or the middle one: whoever throws themselves before another is met where they are. */
const lane = ({ lanes, met: [m] }) => lanes.find((l) => m && String(l.cells.at(-1)) === String(m.at)) ?? lanes[lanes.length >> 1]
/** Where the one it hits lies now, on her or on him as they lie now. */
const target = ({ met: [m], lies }, seen) => (m.id === 'me' || m.id === 'him' ? moved(m.at, lies[m.id], seen[m.id]) : bodies(seen).find((b) => b.id === m.id)?.at ?? m.at)
/** For scene.aims: the barrels look at the one that each will hit. Whose ship turns first looks at the place where that one lies when it goes off, as it lies from that bay NOW: the barrels lie as they will lie then. */
export function aims(t, id, all) {
  const { dirs, turns } = t.scene.g, great = t.seen[id]; return all.filter((q) => q.met.length).map((q) => {
    if (!turned(q.lies[id], great)) return { bay: q.bay, at: target(q, t.seen) }
    const l = lane(q), c = great.bays[q.bay], o = c.side === 'port' ? 1 : 3, out = dirs[l.face], fore = dirs[(l.face + o) % turns], d = [q.met[0].at[0] - l.from[0], q.met[0].at[1] - l.from[1]], far = d[0] * out[0] + d[1] * out[1], along = d[0] * fore[0] + d[1] * fore[1], [a, b] = great.facing, k = c.side === 'port' ? -1 : 1
    return { bay: q.bay, at: [c.at[0] + along * a - far * k * b, c.at[1] + along * b + far * k * a] }
  })
}
/** Those of them that go off after their ship has turned: they fire from the outline of where it will lie. */
export const later = (all, great, id) => all.filter((q) => q.met.length && turned(q.lies[id], great)).map((q) => q.bay)
/** One line for each, from its gun to the one it hits. It begins on a hull that one sees, at the bay of that gun: on the ship as it lies there, or on the outline of where it will lie, when it turns first. It ends at the one it hits as that one lies there now, at its ring, its cross or its number.
 *  (The lead, 2026-12-24, letter 53: a stranger lost by three ringed ships, "and nothing said which gun rings which ship". The line of a gun began on empty ground and ended there, where everybody would have gone by then.)
 *  asked: pointed at, and then every muzzle shows how far it comes, from where it goes off. dim: how bright it is, from the one end to the other (signs.js). */
export function lines(t, all, id, after, asked, dim) {
  const { low, high, flat, S } = t.scene, seen = t.seen, great = seen[id], tone = id === 'him' ? HARM : GOLD
  for (const q of all) {
    if (asked) for (const l of q.lanes) if (l.cells.length) { const [a, b] = [flat(l.from), flat(l.cells.at(-1))], d = Math.atan2(b[1] - a[1], b[0] - a[0]), r = S * 0.2; low.line([a, b], 1.6, tone, 0.6, { y: 0.9 }); low.line([-1, 1].map((k) => [b[0] - Math.sin(d) * r * k, b[1] + Math.cos(d) * r * k]), 2.4, tone, 0.8, { y: 0.9 }) }
    if (!q.met.length) continue; const { id: to } = q.met[0], k = dim(id, to)
    const a = flat(after && turned(q.lies[id], great) ? moved([BERTHS[q.bay % 3], great.bays[q.bay].side === 'port' ? -1.3 : 1.3], { at: [0, 0], facing: [1, 0] }, after) : moved(lane(q).from, q.lies[id], great)), end = flat(target(q, seen))
    const d = Math.atan2(end[1] - a[1], end[0] - a[0]), far = Math.hypot(end[0] - a[0], end[1] - a[1]), at = (n) => [a[0] + Math.cos(d) * n, a[1] + Math.sin(d) * n], tip = Math.max(far * 0.4, far - S * (to === 'me' || to === 'him' ? 0.3 : 0.74))
    high.line([a, at(tip - 12)], 6, tone, 0.95 * k, { y: 1.6 }); high.tip(at(tip), d, 24, tone, k, 1.7) // over a rock too, and never behind it
  }
}
