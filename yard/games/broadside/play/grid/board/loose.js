// loose.js: a gun of hers that is out as a ship (Loose Cannon): whom it would strike if she fired now, in the green of all that hers do, and the button that loads it again where it lies. What it does once Fire is ordered is an arrow like that of every other ship (plan.js).
import { bodies } from './future.js'
import { icon } from './icons.js'
import { HERS } from './tones.js'

/** Which of the three it is, by the card of the gun: ../pieces/models.js. */
export const looseOf = (gun) => ({ long: 'cannonLong', close: 'cannonClose' })[String(gun.id ?? gun).replace(/2$/, '')] ?? 'cannon'

/** now: the board as it is seen. fired: this turn as it goes with Fire, or null where nobody can order it. */
export function loose(t, now, fired) {
  const { low, flat, S, unit } = t.scene, body = new Map(bodies(now).map((b) => [b.id, b]))
  for (const q of now.ships) if (q.mine !== false && q.gun && q.cell && q.id !== t.held) {
    const at = flat(q.cell), key = `load:${q.id}`
    if (t.seen.ships.find((p) => p.id === q.id)?.gun?.load) t.tag([at[0], at[1] + S * 0.62], 0, `<button data-key="${key}" aria-label="Load the gun out there">${icon('load', null, { on: true })}</button>`, 'chip empty loads') // it stays while it is pointed at, and the board is shown with the gun loaded
    if (!q.load || !q.gun.waits || now.me.fires || t.over === 'fire') continue
    t.outline(low, [q.cell], HERS, 0.8, { w: 2.4 * unit, dash: 7 * unit, y: 1.5 }) // loaded, and it waits: as the spaces before a gun in its bay
    const w = fired?.events.find((e) => e.t === 'work' && e.id === q.id), to = w && body.get(w.to); if (!to) continue
    const near = to.cells.map(flat).sort((a, b) => Math.hypot(a[0] - at[0], a[1] - at[1]) - Math.hypot(b[0] - at[0], b[1] - at[1]))[0], d = Math.atan2(near[1] - at[1], near[0] - at[0]), on = (k) => [at[0] + Math.cos(d) * S * k, at[1] + Math.sin(d) * S * k]
    low.line([on(0.3), on(0.74)], 3.4 * unit, HERS, 0.95, { y: 1.6, dash: 7 * unit }); low.tip(on(0.92), d, 19, HERS, 1, 1.7); t.tag(on(0.6), 6, `${w.n}`, 'work gun')
  }
}
