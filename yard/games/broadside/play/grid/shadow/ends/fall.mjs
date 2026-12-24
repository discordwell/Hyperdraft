// FREE FALL: he holds on at the very edge and does not move. Everything else falls one space toward him when a turn ends: her ship with all that goes with her, every torpedo and every mine, his too.
import { B, D, IN, RULES, W, grid, her, say } from '../core.mjs'
import { budge, run, sid } from '../ships.mjs'

/** So many spaces it is at the end of this turn: one; from the turn on in which any other captain leaves two, and one more every four turns, for nobody gets away from here. */
const spaces = (turn) => (turn < RULES.lasts ? 1 : 2 + Math.floor((turn - RULES.lasts) / 4))
const reaches = (cells, i) => [Math.min(...cells.map((c) => c[i])), Math.max(...cells.map((c) => c[i]))]
/** The space it falls from these cells: along the longer way to his hull h, across her bow or his where both are as long. [0, 0] where no more than `least` spaces lie between them. */
function toward(h, cells, least) {
  const his = B.cells(her(h)), [x, y] = [0, 1].map((i) => { const [a, b] = reaches(cells, i), [c, d] = reaches(his, i); return a > d ? d - a : b < c ? c - b : 0 })
  return Math.abs(x) + Math.abs(y) <= least ? [0, 0] : Math.abs(x) >= Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)]
}
/** A great ship comes to lie at his side and stops there; a torpedo falls onto him. */
const herWay = (h, at) => toward(h, B.cells({ shape: 'her', at: [at.x, at.y], face: at.face }), 1), small = (h, p) => toward(h, [[p.x, p.y]], 0)

/** One space for everybody. The nearest to him first, so that nobody falls onto somebody who is about to fall as well. */
function falls(s) {
  const w = herWay(s.him, s), far = (p) => Math.abs(p.x - s.him.x) + Math.abs(p.y - s.him.y); if (w[0] || w[1]) budge(s, w, 'fall')
  for (const p of s.torps.slice().sort((a, b) => far(a) - far(b) || a.id - b.id)) {
    const [dx, dy] = s.torps.includes(p) && !s.over ? small(s.him, p) : [0, 0]; if (!dx && !dy) continue
    if (p.kind === 'mine') { const x = p.x + dx, y = p.y + dy; if (IN(x, y) && !grid(s)[y * W + x]) { p.x = x; p.y = y; say({ t: 'shove', id: sid(p), at: [x, y], by: 'fall' }) } continue }
    const { face, turns } = p; p.face = D.findIndex(([a, b]) => a === dx && b === dy); p.turns = 0; run(s, p, 1); p.face = face; p.turns = turns
  }
}
export const fall = {
  begins(s) { s.him.bound = { go: 0, by: [], firm: 1 } },
  moved(s) { for (let i = 0; i < spaces(s.turn) && !s.over; i++) falls(s) },
  pulls(s, at, his) {
    if (his) return [0, 0]
    const h = s.chair ? s : s.him, to = { ...at }; for (let i = spaces(s.turn + 1); i > 0; i--) { const [dx, dy] = his === null ? small(h, to) : herWay(h, to); to.x += dx; to.y += dy } return [to.x - at.x, to.y - at.y]
  },
  tells: (s) => ({ falls: spaces(s.turn), more: RULES.lasts }),
}
