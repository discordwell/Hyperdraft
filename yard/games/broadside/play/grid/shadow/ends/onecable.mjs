// ONE CABLE: from turn two, both ships hang on one cable. Whoever turns drags the other around, and the cable cuts every small ship between them. (The owner's side, 24 December 2026; "whatever is between you" in their words, and torpedoes fly on under it.)
// Dragged is: in the turn in which one of the two swings, the other does not go but swings the same way, to port or to starboard as that one does. Whoever swings of their own accord in that turn, or hangs on a Grapple, is not dragged. A swing that was ordered comes a turn later instead.
import { B, D, gripped, her } from '../core.mjs'
import { lose } from '../ships.mjs'
import { them } from '../duel.mjs'

export const RULE = { from: 2 }
/** What lies between the two: three spaces wide, from hull to hull, along the cable from the middle of the one to the middle of the other. One space wide it cut half a ship of hers in a match, for hardly anybody lay on it; three wide 1.5 of them (24 matches of real decks, 24 December 2026). */
export function line(s) {
  const h = s.him, hulls = new Set([...B.cells(her(s)), ...B.cells(her(h))].map(String)), dx = h.x - s.x, dy = h.y - s.y, n = Math.max(Math.abs(dx), Math.abs(dy)), all = new Map()
  for (let i = 1; i < n; i++) for (const [a, b] of [[0, 0], ...D]) { const c = [s.x + Math.round((dx * i) / n) + a, s.y + Math.round((dy * i) / n) + b]; if (!hulls.has(String(c))) all.set(String(c), c) }
  return [...all.values()]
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
