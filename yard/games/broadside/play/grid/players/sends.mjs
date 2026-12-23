// Where a ship that is out could be sent, a short list with a reason each. All keys of a turn are far too many: five ships with sixty places each.
// G: the rules, as small.mjs has them: grid, lineOf, course, cell, cellsOf, fid, B, W, CARDS, FOES.

const near = (a, b, x, y) => Math.abs(a - x) + Math.abs(b - y)

/** What this turn looks like from her: who is aimed at her and along which cells, where she will lie after this turn and after the next. */
export function look(G, s) {
  const g = G.grid(s), black = G.course(s), at = { ...s, x: black.x, y: black.y, face: black.face, helm: s.helm && s.helm.in === 2 ? { ...s.helm, in: 1 } : null }, then = G.course(at)
  const lines = [], hit = new Set()
  for (const f of s.foes) if (f.aims && G.FOES[f.kind].reach) for (const l of [G.lineOf(f, g)].flat()) if (l.v === 1) { lines.push({ f, cells: l.cells }); const b = bayOf(G, s, l.x, l.y, f.face); if (b >= 0) hit.add(b) }
  return { g, black, then, lines, hit, torps: s.torps.filter((p) => !p.mine) }
}
/** The bay of hers that a shot flying along `way` meets at [x, y]; -1 for her bow and her stern. */
export function bayOf(G, s, x, y, way) { const [dx, dy] = G.B.dirs[s.face], t = (x - s.x) * dx + (y - s.y) * dy, rel = (way - s.face + 4) % 4; return rel % 2 ? (rel === 1 ? 0 : 3) + G.bayAt(t) : -1 }

/** [{ key, why }] for ship p. `see`: what look() gave for this state. '' stays: as it is, where it is. */
export function sendings(G, s, p, see) {
  const K = G.shipOf(p.kind), go = K.go, id = `s${p.id}`, out = [{ key: '', why: 'stays' }], had = new Set(), { g, black, then } = see
  const add = (key, why) => { if (!had.has(key)) { had.add(key); out.push({ key: `send:${id}:${key}`, why }) } }
  const place = (x, y, why) => { if (x >= 0 && y >= 0 && x < G.W && y < G.H && near(x, y, p.x, p.y) <= go && !g[y * G.W + x]) add(`c${x + (s.ox ?? 0)},${y + (s.oy ?? 0)}`, why) }
  const works = K.works || K.takes, empty = K.once && !p.load
  for (const f of s.foes) {
    const cells = G.cellsOf(f), far = Math.min(...cells.map(([x, y]) => near(x, y, p.x, p.y)))
    if (far > go + 1) continue
    if ((works && !empty) || K.holds) add(G.fid(f), 'beside it')
    if (K.shoves) { // from every side: what the shove does with it is what counts
      const z = G.FOES[f.kind].wide, n = G.FOES[f.kind].size >= 8 ? 1 : K.shoves
      G.B.dirs.forEach(([dx, dy]) => {
        const to = cells.map(([x, y]) => [x + dx * n, y + dy * n]), into = to.some(([x, y]) => black.swept[y * G.W + x]) ? 'into her black' : to.some(([x, y]) => then.swept[y * G.W + x]) ? 'to where she lies next' : f.aims ? 'off its line' : ''
        if (into) for (let i = 0; i < z; i++) place(dx ? (dx > 0 ? f.x - 1 : f.x + z) : f.x + i, dy ? (dy > 0 ? f.y - 1 : f.y + z) : f.y + i, into)
      })
    }
  }
  for (const { cells } of see.lines) { let best = null, far = 99; for (const [x, y] of cells) { const d = near(x, y, p.x, p.y); if (d < far && !g[y * G.W + x]) { far = d; best = [x, y] } } if (best) place(...best, 'in the line') }
  for (const t of see.torps) { if (p.kind === 'fighters') { if (near(t.x, t.y, p.x, p.y) <= go) add(`s${t.id}`, 'takes it out') } else { const [dx, dy] = G.B.dirs[t.face]; for (const i of [1, 2]) place(t.x + dx * i, t.y + dy * i, 'in its way') } }
  if (empty || p.fuel <= 2 || p.hull < K.hull) for (let b = 0; b < 6; b++) if (!s.bays[b]) add(`b${b}`, 'home')
  if (!K.works || empty || p.hull < K.hull) for (const o of [-3, 3]) { const [x, y] = G.cell(s, -1, o); place(x, y, 'beside her') }
  return out
}
