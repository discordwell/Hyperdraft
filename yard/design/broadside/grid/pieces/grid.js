// grid.js: a road ruled in squares or in hexes. board.at(col, row) is the middle of a place in the world, board.next(col, row, dir) the place beside it.
import * as T from 'three'
import { film, Paint } from '../../../../games/broadside/client/board/look/road.js'
export function squares(act, cols, rows, S = 4) {
  const G = new T.Group(), w = cols * S / 2, h = rows * S / 2, m = S * 0.22, p = new Paint({ order: -40, y: 0.02 }), b = S * 0.09
  G.add(film(act, [[[-w - m, -h - m], [w + m, -h - m], [w + m, h + m], [-w - m, h + m]]], { thick: 1.2 }))
  for (let i = 0; i <= cols; i++) p.stroke([[i * S - w, -h], [i * S - w, h]], { w: S * 0.011, k: i % cols ? 0.42 : 0.9 }); for (let j = 0; j <= rows; j++) p.stroke([[-w, j * S - h], [w, j * S - h]], { w: S * 0.011, k: j % rows ? 0.42 : 0.9 })
  for (let i = 1; i < cols; i++) for (let j = 1; j < rows; j++) { const x = i * S - w, z = j * S - h; p.stroke([[x - b, z], [x + b, z]], { w: S * 0.016, k: 0.9 }); p.stroke([[x, z - b], [x, z + b]], { w: S * 0.016, k: 0.9 }) }
  G.add(p.done()); return { group: G, S, cols, rows, kind: 'squares', wide: 2 * (w + m), deep: 2 * (h + m), at: (c, r) => [(c + 0.5) * S - w, (r + 0.5) * S - h], dirs: 4, step: Math.PI / 2 }
}
/** S: from one flat side to the other. Flat sides look up and down the road, so a ship can go straight along a row */
export function hexes(act, cols, rows, S = 4) {
  const G = new T.Group(), R = S / Math.sqrt(3), dz = R * 1.5, w = (cols + 0.5) * S / 2, h = ((rows - 1) * dz + 2 * R) / 2, m = S * 0.22, p = new Paint({ order: -40, y: 0.02 })
  const at = (c, r) => [(c + 0.5 + (r & 1) * 0.5) * S - w, r * dz + R - h], done = new Set()
  G.add(film(act, [[[-w - m, -h - m], [w + m, -h - m], [w + m, h + m], [-w - m, h + m]]], { thick: 1.2 }))
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const [x, z] = at(c, r), q = (i) => { const a = (i + 0.5) * Math.PI / 3; return [x + Math.cos(a) * R, z + Math.sin(a) * R] }; for (let i = 0; i < 6; i++) { const a = q(i), b = q(i + 1), k = `${(a[0] + b[0]).toFixed(1)},${(a[1] + b[1]).toFixed(1)}`; if (!done.has(k)) { done.add(k); p.stroke([a, b], { w: S * 0.012, k: 0.62 }) } } }
  G.add(p.done()); return { group: G, S, cols, rows, kind: 'hexes', wide: 2 * (w + m), deep: 2 * (h + m), at, dirs: 6, step: Math.PI / 3 }
}
