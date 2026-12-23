// line.js: the two great ships from above, each in one place for all who ask how far something is from its side: the ring (field.js) and whoever lies beside it (../pieces/boats.js).
// Bow to +x, starboard +z. Both are as long and as wide as the rules want it, and both have their bays at the same places.
const outline = (LINE) => {
  // each stretch of it as a line: which way is out, and how far out it lies
  const walls = [...LINE.slice(1).map((b, i) => { const a = LINE[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; return [...n, n[0] * a[0] + n[1] * a[1]] }), [-1, 0, -LINE[0][0]], [1, 0, LINE.at(-1)[0]]]
  return { LINE,
    /** half as wide as it is at x; -1: there is nothing of it there */
    side: (x) => { const i = LINE.findIndex(([a]) => a >= x); if (i < 0 || (!i && x < LINE[0][0])) return -1; if (!i) return LINE[0][1]; const [a, b] = [LINE[i - 1], LINE[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) },
    /** how far from its side a place is, x along it and z across: below 0 it is in it. For a shader: float name(vec2) */
    beside: (x, z) => Math.max(...walls.map(([a, b, d]) => a * x + b * Math.abs(z) - d)),
    glsl: (name) => `float ${name}(vec2 q){ q.y = abs(q.y); return ${walls.reduce((s, [a, b, d]) => { const f = `dot(q, vec2(${a.toFixed(5)}, ${b.toFixed(5)})) - ${d.toFixed(3)}`; return s ? `max(${s}, ${f})` : f }, '')}; }` }
}
export const HERS = outline([[-178, 38], [-172, 50], [-160, 58], [118, 58], [142, 43], [160, 25], [176, 5]])
export const HIS = outline([[-180, 34], [-150, 56], [118, 56], [180, 14]])
/** the middles of the bays, numbered as the rules number them: 0, 1, 2 port from the bow, 3, 4, 5 starboard; and how wide a mouth is, half */
export const BAYS = [-1, 1].flatMap((s) => [84, -14, -112].map((x) => ({ x, s }))), MOUTH = 22
