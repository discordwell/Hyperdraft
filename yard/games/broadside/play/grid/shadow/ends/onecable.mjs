// ONE CABLE: from turn two, both ships hang on one cable. Whoever turns drags the other around, and the cable cuts every small ship between them. (The owner's side, 24 December 2026; "whatever is between you" in their words, and torpedoes fly on under it.)
// Dragged is: in the turn in which one of the two swings, the other does not go but swings the same way, to port or to starboard as that one does. Whoever swings of their own accord in that turn, or hangs on a Grapple, is not dragged. A swing that was ordered comes a turn later instead.
import { B, gripped, her } from '../core.mjs'
import { lose } from '../ships.mjs'
import { them } from '../duel.mjs'

export const RULE = { from: 2 }
/** The cells under the cable, from hull to hull. */
export function line(s) {
  const h = s.him, hulls = new Set([...B.cells(her(s)), ...B.cells(her(h))].map(String)), dx = h.x - s.x, dy = h.y - s.y, n = Math.max(Math.abs(dx), Math.abs(dy)), out = []
  for (let i = 1; i < n; i++) { const c = [s.x + Math.round((dx * i) / n), s.y + Math.round((dy * i) / n)]; if (!hulls.has(String(c))) out.push(c) }
  return out
}
const cuts = (s, on) => { for (const p of s.ships.slice()) if (p.card !== 'claw' && on.has(`${p.x},${p.y}`)) lose(s, p, 'cut') }
export const onecable = {
  swings(s) {
    if (s.turn < RULE.from) return
    const a = s.helm?.in === 0, b = s.him.helm?.in === 0; if (a === b) return
    const [by, other] = a ? [s.helm.by, s.him] : [s.him.helm.by, s]; if (!gripped(other)) other.helm = { by, in: 0, drag: 1, then: other.helm }
  },
  drags(s, his, n) { if (s.turn + n - 1 < RULE.from) return 0; const o = !!s.chair === his ? s.him : s; return o.helm?.in === n && !gripped(o) ? o.helm.by : 0 },
  moved(s) { if (s.turn < RULE.from) return; const on = new Set(line(s).map(String)); cuts(s, on); them(s, () => cuts(s, on)) },
  tells: (s) => ({ from: RULE.from, line: s.turn < RULE.from ? null : line(s) }),
}
