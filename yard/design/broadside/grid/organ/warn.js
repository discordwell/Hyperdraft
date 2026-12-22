// warn.js: how a warning is painted where she is. Gold is hers, so it may not be warm, and it may not be only a tint, because her lamps shine through one.
/** slanting bars across a convex cell: p is a Paint of the board, pts the corners */
export function hatch(p, pts, color, k, y, { every = 9, w = 3.2 } = {}) {
  const n = [Math.SQRT1_2, Math.SQRT1_2], at = pts.map(([x, z]) => x * n[0] + z * n[1]), lo = Math.floor(Math.min(...at) / every), hi = Math.ceil(Math.max(...at) / every)
  for (let i = lo; i <= hi; i++) { const cut = []; for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[(j + 1) % pts.length], u = at[j] - i * every, v = at[(j + 1) % pts.length] - i * every; if (u * v < 0) { const q = u / (u - v); cut.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]) } } if (cut.length === 2) p.line(cut, w, color, k, { y }) }
}
