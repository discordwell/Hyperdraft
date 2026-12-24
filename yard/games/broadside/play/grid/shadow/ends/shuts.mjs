// HE SHUTS: every turn he pushes plates of ice into the room between the two great ships. They are rubble like any other: a shot and a torpedo end there, a small ship hides in it, a swing into it costs hull, and a bow breaks it for nothing.
// Where a great ship has gone, hers or his, the lane stays open (`s.wake`). Where the next plates come to lie is settled when the turn begins, and seen.
import { B, gripped, grid, IN, lying, pace, say, W } from '../core.mjs'

/** So many plates a turn, so many spaces wide each of them, and so far from the line between the two one may still lie. */
const MANY = 3, WIDE = 2, ASIDE = 6
/** His bow has pushed ice all the way: so many of its plates are gone when he meets her. */
const WORN = 2

/** Where the two will lie when this turn is over, as things stand: their middles and their cells. A sealed swing is not in it. (Not `course`: whoever looks ahead comes to places where one of them has left the window.) */
const stands = (h) => { const by = h.helm?.in === 1 && !gripped(h) ? h.helm.by : 0, go = by ? 0 : pace(h), [dx, dy] = B.dirs[h.face], at = [h.x + go * dx, h.y + go * dy]; return { at, cells: B.cells({ shape: 'her', at, face: B.mod(h.face + by) }) } }
const reach = (cells, i) => [Math.min(...cells.map((c) => c[i])), Math.max(...cells.map((c) => c[i]))]
const cellsOf = ([x, y]) => Array.from({ length: WIDE * WIDE }, (_, i) => [x + (i % WIDE), y + Math.floor(i / WIDE)])

/** The next plates, as places on the open board and not in the window, for that moves: in the room between them, a row across the line from one to the other, the middle of it first. Where the two lie side by side with no room for a plate, none comes. */
function plans(s) {
  const a = stands(s), b = stands(s.him), gap = [0, 1].map((i) => { const [p, q] = reach(a.cells, i), [u, v] = reach(b.cells, i); return p > v ? [v + 1, p - 1] : u > q ? [q + 1, u - 1] : [0, -1] }), i = gap[0][1] - gap[0][0] >= gap[1][1] - gap[1][0] ? 0 : 1, [lo, hi] = gap[i], mid = (lo + hi + 1) / 2
  const open = new Set(s.wake), ice = new Set(s.rubble), hers = lying(s).lies, his = lying(s.him).lies, all = [], off = [s.ox, s.oy]
  const free = ([x, y]) => { const n = y * W + x; return IN(x, y) && !open.has(n) && !ice.has(n) && !hers[n] && !his[n] }
  for (let t = lo; t + WIDE - 1 <= hi; t++) if ((t + off[i]) % WIDE === 0) {
    const k = (t + WIDE / 2 - a.at[i]) / (b.at[i] - a.at[i] || 1), line = a.at[1 - i] + k * (b.at[1 - i] - a.at[1 - i])
    for (let o = Math.floor(line - ASIDE); o <= line + ASIDE; o++) if ((o + off[1 - i]) % WIDE === 0) { const at = i ? [o, t] : [t, o], far = Math.abs(o + WIDE / 2 - 0.5 - line); if (cellsOf(at).every(free)) all.push([far + 2 * Math.abs(t + WIDE / 2 - mid), at]) }
  }
  return all.sort((p, q) => p[0] - q[0] || p[1][0] - q[1][0] || p[1][1] - q[1][1]).slice(0, MANY).map(([, [x, y]]) => [x + s.ox, y + s.oy])
}
const told = (s) => (s.him.bound?.plates ?? []).flatMap((at) => cellsOf([at[0] - s.ox, at[1] - s.oy])).filter(([x, y]) => IN(x, y))
const looks = (s) => { s.him.bound = { ...s.him.bound, plates: plans(s) } }

export const shuts = {
  begins(s) { s.him.worn = WORN; looks(s) },
  turns: looks,
  /** Nobody is hit by it: where somebody lies by now that part of a plate stays away. */
  moved(s) { const g = grid(s), mines = new Set(s.torps.map((p) => p.y * W + p.x)), at = told(s).filter(([x, y]) => { const n = y * W + x; return !g[n] && !mines.has(n) && !s.wake.includes(n) }); if (!at.length) return; s.rubble = [...s.rubble, ...at.map(([x, y]) => y * W + x)]; say({ t: 'plates', at }) },
  tells: (s) => { const n = (s.him.bound?.plates ?? []).length; return { cells: told(s), signs: n ? [{ id: 'ices', n }] : [] } },
}
