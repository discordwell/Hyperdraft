// Where things are, the same for squares and hexes: every cell is put on a flat plane first.

const TALL = Math.sqrt(3) / 2;

/** The middle of a cell on the plane; neighbours are 1 apart. */
export const flat = (grid, [x, y]) => (grid === 'hex' ? [x + y / 2, y * TALL] : [x, y]);

/** Steps from cell to cell: on squares a corner counts as one. */
export const steps = (grid, [ax, ay], [bx, by]) => {
  const dx = ax - bx, dy = ay - by;
  return grid === 'hex' ? Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dx + dy)) : Math.max(Math.abs(dx), Math.abs(dy));
};

/** Steps between the nearest cells of two bodies. */
export function gap(grid, a, b) {
  let least = Infinity;
  for (const p of a) for (const q of b) least = Math.min(least, steps(grid, p, q));
  return least;
}

export function middle(grid, cells) {
  let x = 0, y = 0;
  for (const c of cells) { const [a, b] = flat(grid, c); x += a; y += b; }
  return [x / cells.length, y / cells.length];
}

export const far = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by);

/** Which way a body looks, as a unit step on the plane. */
export function nose(grid, facing) {
  const [x, y] = flat(grid, facing);
  const n = Math.hypot(x, y) || 1;
  return [x / n, y / n];
}

/** The side of `body` on which a point lies: ahead, abeam or astern of it; a quarter ahead, a quarter astern, half abeam. */
export function sideOf(grid, body, point) {
  const m = middle(grid, body.cells), f = nose(grid, body.facing);
  const d = far(m, point);
  if (d < 1e-6) return 'on it';
  const c = ((point[0] - m[0]) * f[0] + (point[1] - m[1]) * f[1]) / d;
  return c > 0.7072 ? 'ahead' : c < -0.7072 ? 'astern' : 'abeam';
}

/** The foe she is nearest to, and where she stands from it: which side of it, and how near. */
export function placeOf(grid, seen) {
  let near = null, least = Infinity;
  for (const f of seen.foes) { const d = gap(grid, seen.me.cells, f.cells); if (d < least) { least = d; near = f; } }
  if (!near) return null;
  const reach = least <= 2 ? 'alongside' : least <= 5 ? 'near' : 'far';
  return {
    kind: near.kind, reach, at: `${sideOf(grid, near, middle(grid, seen.me.cells))}, ${reach}`,
    shows: sideOf(grid, seen.me, middle(grid, near.cells)),
  };
}

const ARROW = (grid, facing) => { const [x, y] = nose(grid, facing); return '→↘↓↙←↖↑↗'[(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8]; };

/** The board in letters: # her, her bow as an arrow; a foe by its number, its bow as an arrow; small ships by their first letter, hers large.
 * `box`, [x, y, x, y], draws that part of it only. */
export function draw(grid, seen, box) {
  const at = new Map();
  const put = (cells, ch) => { for (const c of cells) at.set(`${c}`, ch); };
  const bow = (b) => { const f = nose(grid, b.facing), on = (c) => { const p = flat(grid, c); return p[0] * f[0] + p[1] * f[1]; }, most = Math.max(...b.cells.map(on)); return b.cells.filter((c) => on(c) > most - 0.01); };
  for (const s of seen.small ?? []) put(s.cells, s.mine ? s.kind[0].toUpperCase() : s.kind[0]);
  for (const f of seen.foes) { put(f.cells, f.id.replace(/\D/g, '').slice(-1) || '?'); if (f.cells.length > 1) put(bow(f), ARROW(grid, f.facing)); }
  put(seen.me.cells, '#'); put(bow(seen.me), ARROW(grid, seen.me.facing));
  const all = [...at.keys()].map((k) => k.split(',').map(Number));
  const [w, h] = seen.size ?? [Math.max(...all.map((c) => c[0])) + 1, Math.max(...all.map((c) => c[1])) + 1];
  const [x0, y0, x1, y1] = box ?? [Math.min(0, ...all.map((c) => c[0])), 0, w - 1, h - 1];
  return Array.from({ length: y1 - y0 + 1 }, (_, y) => (grid === 'hex' ? ' '.repeat(y) : '') + Array.from({ length: x1 - x0 + 1 }, (_, i) => at.get(`${[x0 + i, y0 + y]}`) ?? '·').join(' ')).join('\n');
}
