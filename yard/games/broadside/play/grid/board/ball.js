// ball.js: the quarter through which the Wrecking Ball at a great ship's bow will come, as the rules tell it in the turns played ahead (the event `sweep`): in this turn, or in the next one while a swing is ordered or pointed at.
// Whom it hits this turn has the number that every hit has (signs.js). Whom it would hit in the next turn, as things stand, has the ball and its number here.
import { bodies } from './future.js'
import { icon } from './icons.js'
import { EDGE, HERPANE } from './tones.js'

export function balls(t, future) {
  const { low, flat, S, UP } = t.scene
  for (const [i, turn] of future.turns.entries()) for (const e of turn.events) if (e.t === 'sweep' && e.id === 'me') {
    const k = i ? 0.75 : 1, all = new Set(e.cells.map(String)), pointed = /^(wheel|tugs)/.test(t.over ?? '')
    for (const c of e.cells) {
      const [x, z] = flat(c); low.poly(t.scene.poly(c), HERPANE, (pointed ? 0.5 : 0.34) * k, 0.5)
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (!all.has(String([c[0] + a, c[1] + b]))) low.line(a ? [[x + a * S / 2, z - S / 2], [x + a * S / 2, z + S / 2]] : [[x - S / 2, z + b * S / 2], [x + S / 2, z + b * S / 2]], 2.4, EDGE, k, { y: 1.2, dash: 8 })
    }
    if (i) for (const h of turn.events) if (h.t === 'hit' && h.by === 'ball') { const q = bodies(turn.before).find((b) => b.id === h.to), [x, z] = flat(h.cell); if (q) t.tag([x, z, UP], 8, `${icon('ball', h.n ?? h.dmg, { on: true })}`, 'then swept') }
  }
}
