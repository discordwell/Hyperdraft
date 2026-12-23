// cells.js: squares and hexes as plain numbers, with no picture in it, so that a toy's rules may use it too.
// A cell is [x, y]. Squares: x to the right, y down. Hexes stand on a point, in straight rows: x to the right, y down and half a cell to the right (axial).
// face 0 looks to the right, and each step more turns clockwise: a quarter on squares (0..3), a sixth on hexes (0..5).
const H = Math.sqrt(3) / 2
export const SQUARE = {
  kind: 'square', turns: 4, deg: 90, dirs: [[1, 0], [0, 1], [-1, 0], [0, -1]],
  at: ([x, y]) => [x, y], near: (X, Z) => [Math.round(X), Math.round(Z)],
  /** an offset from a ship's first cell, when she has turned this often */
  spin: ([x, y], n) => { for (let i = ((n % 4) + 4) % 4; i > 0; i--) [x, y] = [-y, x]; return [x + 0, y + 0] },
  corners: [[0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5]], // edge i, from corner i to the next, looks along dirs[i]
  far: ([a, b], [c, d]) => Math.abs(a - c) + Math.abs(b - d),
  field: (w, h) => Array.from({ length: w * h }, (_, i) => [i % w, Math.floor(i / w)]),
}
export const HEX = {
  kind: 'hex', turns: 6, deg: 60, dirs: [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]],
  at: ([x, y]) => [x + y / 2, y * H],
  near: (X, Z) => { const y = Z / H, x = X - y / 2, z = -x - y; let a = Math.round(x), b = Math.round(y); const c = Math.round(z), da = Math.abs(a - x), db = Math.abs(b - y), dc = Math.abs(c - z); if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c; return [a + 0, b + 0] },
  spin: ([x, y], n) => { for (let i = ((n % 6) + 6) % 6; i > 0; i--) [x, y] = [-y, x + y]; return [x + 0, y + 0] },
  corners: Array.from({ length: 6 }, (_, i) => { const a = (i * 60 - 30) * Math.PI / 180; return [Math.cos(a) / (2 * H), Math.sin(a) / (2 * H)] }),
  far: ([a, b], [c, d]) => (Math.abs(a - c) + Math.abs(b - d) + Math.abs(a + b - c - d)) / 2,
  /** h rows of w cells, every other row half a cell to the right */
  field: (w, h) => Array.from({ length: w * h }, (_, i) => { const y = Math.floor(i / w); return [i % w - Math.floor(y / 2), y] }),
}
export const gridOf = (kind) => (kind === 'hex' ? HEX : SQUARE)
export const keyOf = ([x, y]) => `${x},${y}`
export const step = (g, [x, y], face, n = 1) => { const [a, b] = g.dirs[((face % g.turns) + g.turns) % g.turns]; return [x + a * n, y + b * n] }
/** the cells of a ship whose first cell lies at `at`; shape: her cells when she looks along face 0 */
export const place = (g, shape, at, face) => shape.map((c) => { const [x, y] = g.spin(c, face); return [at[0] + x, at[1] + y] })
/** n cells in a straight line, beginning with the one after `from` */
export const line = (g, from, face, n) => Array.from({ length: n }, (_, i) => step(g, from, face, i + 1))
/** the middle of some cells, in lengths of a cell */
export const middle = (g, cells) => { let X = 0, Z = 0; for (const c of cells) { const [x, z] = g.at(c); X += x; Z += z } return [X / cells.length, Z / cells.length] }
/** the edges some cells have in common with none of the others: { cell, face } */
export const rim = (g, cells) => { const has = new Set(cells.map(keyOf)); return cells.flatMap((cell) => g.dirs.map((_, face) => ({ cell, face })).filter(({ face }) => !has.has(keyOf(step(g, cell, face))))) }
