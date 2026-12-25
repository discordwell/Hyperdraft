// ball.js: the quarter through which the Wrecking Ball at a great ship's bow will come, as the rules tell it in the turns played ahead (the event `sweep`): in this turn, or in the next one while a swing is ordered or pointed at.
// Whom it hits this turn has the number that every hit has (signs.js). His great ship has the ball and its number here when it will be hit in the next turn; for the small ones the quarter alone is drawn. Filled is this turn, a rim alone the next, as everything on the board (signs.js).
import { bodies } from './future.js'
import { icon } from './icons.js'
import { dated } from './signs.js'
import { DARK, HERS } from './tones.js'

export function balls(t, future) {
  const { low, flat, S, UP, unit } = t.scene
  for (const [i, turn] of future.turns.entries()) for (const e of turn.events) if (e.t === 'sweep' && e.id === 'me') {
    const k = i ? 0.75 : 1, all = new Set(e.cells.map(String)), pointed = /^(wheel|tugs)/.test(t.over ?? '')
    for (const c of e.cells) {
      const [x, z] = flat(c); if (!i || pointed) low.poly(t.scene.poly(c), HERS, i ? 0.08 : 0.2, 0.5)
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (!all.has(String([c[0] + a, c[1] + b]))) { const side = a ? [[x + a * S / 2, z - S / 2], [x + a * S / 2, z + S / 2]] : [[x - S / 2, z + b * S / 2], [x + S / 2, z + b * S / 2]]; low.line(side, 5.4 * unit, DARK, 0.4 * k, { y: 1.1 }); low.line(side, 2.4 * unit, HERS, k, { y: 1.2 }) }
    }
    if (i) for (const h of turn.events) if (h.t === 'hit' && h.by === 'ball' && h.to === 'him' /* of the small ones every second had moved on by then */) { const q = bodies(turn.before).find((b) => b.id === h.to), [x, z] = flat(h.cell); if (q) t.tag([x, z, UP], 8, dated(1, icon('ball', h.n ?? h.dmg, { on: true })), 'next hers swept') }
  }
}
