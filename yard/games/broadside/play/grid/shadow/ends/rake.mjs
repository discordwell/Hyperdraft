// THE RAKE: an ice harvester with a huge arm on each side that crushes whatever it flies over. Break one arm off in a single turn, and it can only turn to that side. (The owner's side, 24 December 2026, in these words.)
// Under an arm is: the two bays from his bow on, three spaces out from his hull. It crushes as he goes and as he swings, and not while he lies still: whoever lay under it has struck by then. Over her great ship it goes as well, and she loses hull for it, once a turn. Torpedoes and mines lie lower. His own ships he lets through.
// With both arms gone he is level again and turns to either side.
import { B, D, W, breaks, cell, her, loses, say, swings } from '../core.mjs'
import { guarded, lose } from '../ships.mjs'

/** breaks: so much has to reach the side of an arm in one turn, armor counted in; a bow that goes into that side does it too. takes: so much hull an arm that goes over her great ship costs her in a turn, past any armor. */
export const RULE = { breaks: 8, takes: 2 }
const ALONG = [-1, 0, 1, 2, 3], OUT = [2, 3, 4], SIDES = ['port', 'starboard']
/** The cells under the arms that he still has: arms is [port, starboard]. */
export const under = (h, arms = h.bound.arms) => arms.flatMap((on, i) => (on ? ALONG.flatMap((t) => OUT.map((o) => cell(h, t, i ? o : -o))) : []))
/** The cells an arm passes over in one space or one swing, as numbers. face: how he lay before it. */
function passes(h, by) {
  const [dx, dy] = D[h.face], was = by ? { ...h, face: (h.face - by + 4) % 4 } : { ...h, x: h.x - dx, y: h.y - dy }, a = under(was), b = under(h), hull = new Set(B.nums(her(h))), all = by ? [] : [...a, ...b]
  if (by) a.forEach(([x, y], i) => { const [p, q] = [x - h.x, y - h.y], [u, v] = [b[i][0] - h.x, b[i][1] - h.y]; for (let k = 0; k <= 12; k++) { const c = Math.cos(k * Math.PI / 24), n = Math.sin(k * Math.PI / 24); all.push([Math.round(h.x + p * c + u * n), Math.round(h.y + q * c + v * n)]) } })
  return new Set(all.filter(([x, y]) => x >= 0 && x < W && y >= 0).map(([x, y]) => y * W + x).filter((n) => !hull.has(n)))
}
export const rake = {
  begins(s) { s.him.bound = { arms: [1, 1] } },
  went(s, was, by) {
    const h = s.him, on = passes(h, by), last = h.bound.over?.turn === s.turn ? h.bound.over : { cells: [], hers: 0 }, hers = B.nums(her(s)).filter((n) => on.has(n)); h.bound = { ...h.bound, over: { turn: s.turn, cells: [...new Set([...last.cells, ...on])], hers: last.hers || +!!hers.length } }
    if (hers.length && !last.hers && !guarded(s, null, RULE.takes, 'arm')) { const n = hers[hers.length >> 1]; say({ t: 'hit', by: 'arm', to: 'me', cell: [n % W, Math.floor(n / W)], bay: -1, dmg: loses(s, RULE.takes), n: RULE.takes, stopped: 0, his: 1 }) }
    for (const p of s.ships.slice()) if (p.card !== 'claw' && on.has(p.y * W + p.x)) lose(s, p, 'crushed')
    breaks(s, (n) => on.has(n))
  },
  struck(s, side, n) {
    const h = s.him, i = SIDES.indexOf(side); if (!h.bound.arms[i] || n < RULE.breaks) return
    const arms = h.bound.arms.map((on, j) => (j === i ? 0 : on)), { by, ...rest } = h.bound; h.bound = arms.some(Boolean) ? { ...rest, arms, by: [i ? 1 : -1] } : { ...rest, arms }
    if (h.helm && !swings(h, h.helm.by)) h.helm = null
  },
  shuns(s) { const on = new Set(under(s.him).map(String)); return (x, y) => on.has(`${x},${y}`) },
  /** sweeps: every cell that an arm passes over when this turn ends. */
  tells(s, a) {
    const { arms } = s.him.bound, last = a?.after.him?.bound.over
    return { arms, sweeps: last?.turn === s.turn ? last.cells.map((n) => [n % W, Math.floor(n / W)]) : [], signs: arms.some(Boolean) ? [{ id: 'arm', n: RULE.breaks }] : [] }
  },
}
