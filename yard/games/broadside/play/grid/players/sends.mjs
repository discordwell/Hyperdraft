// Where a ship that is out could be sent, a short list with a reason each. All keys of a turn are far too many: five ships with sixty places each.
// G: the rules as game.mjs gives them. The rules have a list of their own (`worth` in ../shadow/rules.mjs), made of `see` and `legal`: right for a page, a hundred times too slow for a search. This one asks for more: whom she comes down on next turn, and where they mean to go.
import { haulings, loads } from './hauls.mjs'

const near = (a, b, x, y) => Math.abs(a - x) + Math.abs(b - y)

/** The cells she sweeps in the turn after this one, from where this one leaves her. By then the window has gone with her (follow in ../shadow/core.mjs), and in this one she may lie outside: so it is reckoned in the middle of a window and told in the places of this one. What she sweeps outside is left out, for nobody lies there. */
function after(G, s, black) {
  const { W, IN, MIDDLE: [mx, my] } = G, dx = black.x - mx, dy = black.y - my, swept = new Uint8Array(W * G.H)
  const to = G.course({ ...s, x: mx, y: my, face: black.face, dash: 0, helm: s.helm && s.helm.in === 2 ? { ...s.helm, in: 1 } : null, mass: s.mass && [s.mass[0] - dx, s.mass[1] - dy] })
  for (let n = 0; n < swept.length; n++) if (to.swept[n]) { const x = (n % W) + dx, y = Math.floor(n / W) + dy; if (IN(x, y)) swept[y * W + x] = 1 }
  return { swept }
}
/** What this turn looks like from her: who is aimed at her and along which cells, where she will lie after this turn and after the next. */
export function look(G, s) {
  const g = G.grid(s), black = G.course(s), then = after(G, s, black)
  const lines = [], hit = new Set()
  const meets = (f, l) => { if (l?.v !== 1) return; lines.push({ f, cells: l.cells }); const b = bayOf(G, s, l.x, l.y, f.face); if (b >= 0) hit.add(b) }
  for (const f of s.foes) if (f.aims && G.FOES[f.kind].reach) for (const l of G.lineOf(f, g, s)) meets(f, l)
  for (const c of s.chains) if (c.row != null && c.in === 1) { const f = s.foes.find((q) => q.id === c.by); if (f) meets(f, G.lineOf(f, g, s)[c.row]) } // a Railgun's shot that falls this turn
  return { g, black, then, lines, hit, torps: s.torps.filter((p) => !p.mine && p.kind === 'torpedo') }
}
/** The bay of hers that a shot flying along `way` meets at [x, y]; -1 for her bow and her stern. */
export function bayOf(G, s, x, y, way) { const [dx, dy] = G.B.dirs[s.face], t = (x - s.x) * dx + (y - s.y) * dy, rel = (way - s.face + 4) % 4; return rel % 2 ? (rel === 1 ? 0 : 3) + G.bayAt(t) : -1 }

/** [{ key, why }] for ship p. see: what look() gave for this state. '' stays: as it is, where it is. */
export function sendings(G, s, p, see, T = {}) {
  if (p.sent) return [{ key: '', why: 'stays' }]
  if (p.back) { s = G.recalled(s, p); p = s.ships.find((q) => q.id === p.id) } // as a turn begins it has gone on to whom it worked on: where else it could go is reckoned from where it was
  const K = G.shipOf(p.card), id = `send:s${p.id}`, out = [{ key: '', why: 'stays' }], had = new Set(), { g, black, then } = see, to = G.ways(s, p), { W, H } = G
  const add = (key, why) => { if (!had.has(key)) { had.add(key); out.push({ key: `${id}:${key}`, why }) } }
  const place = (x, y, why) => { if (x >= 0 && y >= 0 && x < W && y < H && to.has(y * W + x)) { add(`c${x + s.ox},${y + s.oy}`, why); return true } return false }
  /** The nearest it can come to a place. */
  const by = (x, y, why, far = 2) => { let best = -1, d = far + 1; for (const [n] of to) { const q = near(n % W, (n - (n % W)) / W, x, y); if (q < d) { d = q; best = n } } if (best >= 0) place(best % W, (best - (best % W)) / W, why) }
  const empty = K.once && !p.load
  for (const f of s.foes) {
    const cells = G.cellsOf(f), z = G.FOES[f.kind].wide, close = Math.min(...cells.map(([x, y]) => near(x, y, p.x, p.y))); if (close > K.go + 1) continue
    if (p.on !== f.id && ((K.works && !empty) || K.holds || (K.takes && G.sizeOf(f) <= K.upto) || K.robs)) add(G.fid(f), 'beside it')
    if (K.pulls) add(`${G.fid(f)}:pull`, 'pulls it along')
    if (K.shoves) G.B.dirs.forEach(([dx, dy]) => { // from every side: what the shove does with it is what counts
      const n = G.sizeOf(f) >= 8 ? 1 : K.shoves, at = cells.map(([x, y]) => [x + dx * n, y + dy * n]), into = at.some(([x, y]) => black.swept[y * W + x]) ? 'into her black' : at.some(([x, y]) => then.swept[y * W + x]) ? 'to where she lies next' : f.aims ? 'off its line' : ''
      if (into) for (let i = 0; i < z; i++) if (place(dx ? (dx > 0 ? f.x - 1 : f.x + z) : f.x + i, dy ? (dy > 0 ? f.y - 1 : f.y + z) : f.y + i, into)) break
    })
    if (!K.fly && f.to && !f.held && cells.some(([x, y]) => black.swept[y * W + x] || then.swept[y * W + x])) by(f.to.x, f.to.y, 'where it means to go', 1) // whom she comes down on, and who has no way out
    if (K.lures) by(f.x, f.y, 'before it', 9)
  }
  if (s.him) { // a match (chairs.mjs): beside each bay of his, before and behind him, and at his ships
    if (K.lures) { const h = G.next(s.him, s), q = G.next(s, s); by(...G.cell(h, 0, G.rel(h, q.x, q.y)[1] < 0 ? -3 : 3), 'before his guns', 99); by(...G.cell(q, 0, G.rel(q, h.x, h.y)[1] < 0 ? -3 : 3), 'between them', 99) } // his guns go off at it while it lies on the side they fire to, no farther from him than she does: it has to come along, every turn
    if (K.lays) { const h = G.next(s.him, s); for (const [t, o] of [[5, 0], [5, -2], [5, 2]]) by(...G.cell(h, t, o), 'before his bow', 99) } // there it lies in his way, and what it leaves behind when it is sent on lies there too
    if (K.works || K.takes || K.shoves || K.robs || (K.once && !empty)) {
      let any = false; for (const where of G.WHERE) { const at = G.besideHim(s, where, to, p); if (at) any = true; if (at && !at.there) add(`him:${where}`, 'beside him') }
      if (!any) { const h = G.next(s.him, s), side = T.side && G.faces(s)?.side; for (const [t, o] of side ? [[0, side === 'port' ? -2 : 2]] : [[-4, 0], [0, -2], [0, 2]]) by(...G.cell(h, t, o), 'toward him', 99); if (T.press && !K.fly) { const [t, o] = G.rel(s, p.x, p.y), [, q] = G.rel(s, h.x, h.y); if (Math.abs(t) <= 3 && o * q < 0) for (const e of [-4, 4]) by(...G.cell(s, e, o < 0 ? -1 : 1), 'round her', 99) } } // too far for one turn: behind where he lies next, or beside it; and from the other side of her own hull round one end of it
    }
    if ((K.works && !empty) || K.takes || K.shoves) for (const q of G.ships(s, 0)) if (near(q.x, q.y, p.x, p.y) <= K.go + 1) add(`s${q.id}`, 'at his ship')
  }
  if (K.hauls) { out.push(...haulings(G, s, p, see).map(({ key, why }) => ({ key: `${id}:${key}`, why }))); for (const [x, y] of loads(G, s)) if (near(x, y, p.x, p.y) > K.go + 1) by(x, y, 'toward what it takes along', 99) }
  if (K.guards) for (const q of s.ships) if (q !== p && !G.shipOf(q.card).guards && q.card !== 'claw') add(`s${q.id}`, 'guards it') // she herself is the space beside her, below
  for (const { cells } of see.lines) { let best = null, far = 99; for (const [x, y] of cells) { const d = near(x, y, p.x, p.y); if (d < far && to.has(y * W + x)) { far = d; best = [x, y] } } if (best) place(...best, 'in the line') }
  for (const t of see.torps) if (K.clears) { if (near(t.x, t.y, p.x, p.y) <= K.go + 1) add(`s${t.id}`, 'takes it out') } else { const [dx, dy] = G.B.dirs[t.face]; for (const i of [1, 2]) if (place(t.x + dx * i, t.y + dy * i, 'in its way')) break }
  if (!K.stays && (empty || (p.fuel !== null && p.fuel <= 2) || p.hull < K.hull || (T.home && s.him))) { const far = (b) => near(...G.cell(s, [2, 0, -2][b % 3], b < 3 ? -2 : 2), p.x, p.y), [b] = [0, 1, 2, 3, 4, 5].filter((b) => !s.bays[b]).sort((a, b) => far(a) - far(b)); if (b !== undefined && far(b) <= K.go + 1) add(`b${b}`, 'home') } // by whichever: it is in the hand at once
  if (empty && K.beside) for (const o of K.beside > 1 ? [-2, 2, -3, 3] : [-2, 2]) for (const t of [2, 0, -2]) by(...G.cell(s, t, o), 'loads beside her', 1)
  if (K.mends) for (const q of s.ships) if (q !== p) by(q.x, q.y, 'beside them')
  if (K.guards) for (const o of [-2, 2]) by(...G.cell(s, 0, o), 'guards her', 9)
  if ((!K.works && !K.guards) || empty || p.hull < K.hull || K.lays) for (const o of [-3, 3]) for (const t of K.lays ? [3, -2] : [-1]) by(...G.cell(s, t, o), 'beside her', 1)
  return out
}
/** After Hit and Run: where each ship that has done its work could go once more, every key a list of its own like lays() of game.mjs. */
export function seconds(G, s, T) { const l = s.ships.filter((p) => p.done && !p.sent); if (!l.length) return []; const see = look(G, s); return l.flatMap((p) => sendings(G, s, p, see, T).filter((q) => q.key).map((q) => [q.key])) }
