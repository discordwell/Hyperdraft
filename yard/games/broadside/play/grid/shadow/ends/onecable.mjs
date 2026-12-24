// ONE CABLE: from turn two, both ships hang on one cable. Whoever turns drags the other around, and the cable cuts every small ship between them. (The owner's side, 24 December 2026; "whatever is between you" in their words, and torpedoes fly on under it.)
// Dragged is: in the turn in which one of the two swings, the other does not go but swings the same way, to port or to starboard as that one does. Whoever swings of their own accord in that turn, or hangs on a Grapple, is not dragged. A swing that was ordered comes a turn later instead.
import { B, D, gripped, her, say } from '../core.mjs'
import { budge, lose } from '../ships.mjs'
import { them } from '../duel.mjs'

/** from: the turn in which it hangs between them. winds: from the turn on in which it gets shorter, a space for each of them when a turn ends, until they lie side by side. Without that both stood and swung: of 24 matches 11 went past turn twelve and the longest took 32, with it 2 and 13; of 40 later ones 12 and 40, with it 3 and 14, for the same 3.6 of her hull. She has a way to swing as often as without it (24 December 2026). */
export const RULE = { from: 2, winds: 6 }
/** What lies between the two: three spaces wide, from hull to hull, along the cable from the middle of the one to the middle of the other. One space wide it cut half a ship of hers in a match, for hardly anybody lay on it; three wide 1.5 of them (24 matches of real decks, 24 December 2026). */
export function line(s) {
  const h = s.him, hulls = new Set([...B.cells(her(s)), ...B.cells(her(h))].map(String)), dx = h.x - s.x, dy = h.y - s.y, n = Math.max(Math.abs(dx), Math.abs(dy)), all = new Map()
  for (let i = 1; i < n; i++) for (const [a, b] of [[0, 0], ...D]) { const c = [s.x + Math.round((dx * i) / n) + a, s.y + Math.round((dy * i) / n) + b]; if (!hulls.has(String(c))) all.set(String(c), c) }
  return [...all.values()]
}
/** The space by which the cable draws whoever lies at `a` nearer to whoever lies at `b`: along the longer way, by where both lay as the turn began, for that is what everybody can know before it. */
const nearer = (a, b) => { const x = b.x - a.x, y = b.y - a.y; return Math.abs(x) >= Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)] }
const cuts = (s, on) => { for (const p of s.ships.slice()) if (p.card !== 'claw' && on.has(`${p.x},${p.y}`)) lose(s, p, 'cut') }
export const onecable = {
  swings(s) {
    s.him.lay = nearer(s, s.him); if (s.turn < RULE.from) return
    const a = s.helm?.in === 0, b = s.him.helm?.in === 0; if (a === b) return
    const [by, other] = a ? [s.helm.by, s.him] : [s.him.helm.by, s]; if (!gripped(other)) other.helm = { by, in: 0, drag: 1, then: other.helm }
  },
  drags(s, his, n) { if (s.turn + n - 1 < RULE.from) return 0; const o = !!s.chair === his ? s.him : s; return o.helm?.in === n && !gripped(o) ? o.helm.by : 0 },
  moved(s) { if (s.turn < RULE.from) return; if (s.turn >= RULE.winds) { const [x, y] = s.him.lay, held = (id) => say({ t: 'held', id, by: 'cable' }); if (!budge(s, [x, y], 'cable')) held('me'); if (!s.over && !them(s, () => budge(s, [-x, -y], 'cable'))) held('him') } const on = new Set(line(s).map(String)); cuts(s, on); them(s, () => cuts(s, on)) },
  pulls: (s, at, his, was = at) => (his === null || s.turn + 1 < RULE.winds ? [0, 0] : nearer(was, was.other ?? (!!s.chair === his ? s.him : s))),
  /** way: where to it draws her when this turn ends; him the other way. null: it does not yet. */
  tells: (s) => ({ from: RULE.from, line: s.turn < RULE.from ? null : line(s), way: s.turn < RULE.winds ? null : nearer(s, s.him), signs: [{ id: 'winds', ...(s.turn < RULE.winds ? { turns: RULE.winds - s.turn + 1 } : { n: 1 }) }] }),
}
