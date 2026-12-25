// still.js: Wait for It on the board. While its card is held or pointed at, and in the turn in which they wait, whatever of theirs stands has a bar before it and one behind it: it goes neither on nor back. So has a shot that is told already. In the turn after that two points lie before each: it does everything twice.
import { bodies } from './future.js'
import { HERS, THEIRS } from './tones.js'

/** v: the state as it is drawn. The bars are hers, for the order is; what they do twice is theirs. */
export function still(t, rules, v) {
  const { scene: { low, flat, S, unit } } = t, id = t.held ?? t.near ?? t.focus, card = !t.busy && id && v.hand?.find((c) => c.uid === id && /^wait/.test(c.id)), who = v.wait ?? (card && rules.waiting(t.state)); if (!who && !v.twice) return
  const at = ([x, z], q, far, w) => { const c = Math.cos(q), n = Math.sin(q); return [-w, w].map((o) => [x + c * far - n * o, z + n * far + c * o]) }
  const all = bodies(v), wide = (b) => (Math.sqrt(b.cells.length) * S) / 2
  if (who) {
    const ids = new Set(who.ids); for (const b of all) if (ids.has(b.id)) { const w = wide(b), q = t.scene.face(b.face); for (const s of [-1, 1]) low.line(at(flat(b.at), q, s * w * 0.98, w * 0.66), 5 * unit, HERS, 0.95, { y: 1.6 }) }
    for (const c of v.him?.bays ?? []) if (who.bays.includes(c.bay)) { const q = t.scene.face(v.him.face) + (c.bay < 3 ? -1 : 1) * Math.PI / 2; low.line(at(flat(c.at), q, S * 1.02, S * 0.36), 5 * unit, HERS, 0.95, { y: 1.6 }) }
    for (const c of v.falls ?? []) if (who.falls.includes(c.id)) { const l = c.cells.map(flat), a = l[0], b = l.at(-1), q = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const [p, s] of [[a, -1], [b, 1]]) low.line(at(p, q, s * S * 0.62, S * 0.66), 5 * unit, HERS, 0.95, { y: 1.6 }) }
  } else { const ids = new Set(rules.waiting(t.state).ids); for (const b of all) if (ids.has(b.id)) { const w = wide(b), q = t.scene.face(b.face); for (const k of [1.05, 1.45]) { const [[x0, z0], [x1, z1]] = at(flat(b.at), q, w * k, 0); low.tip([(x0 + x1) / 2, (z0 + z1) / 2], q, 11, THEIRS, 0.9, 1.6) } } }
}
