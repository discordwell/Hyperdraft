// line.js: her outline from above, in one place for all who ask how far something is from her side: the ice (../organ/look.js), the plates that heap up along her (../pieces/plates.js), whoever lies beside her (../pieces/boats.js).
// Bow to +x, starboard +z. Her sides run straight nearly all of her length, and the bow is a wedge: the best thing on her, it was built to go through ice before anybody put a gun on her.
export const LINE = [[-178, 38], [-172, 50], [-160, 58], [118, 58], [142, 43], [160, 25], [176, 5]], WIDE = 58
/** half as wide as she is at x; -1: there is nothing of her there */
export const side = (x) => { const i = LINE.findIndex(([a]) => a >= x); if (i < 0 || (!i && x < LINE[0][0])) return -1; if (!i) return LINE[0][1]; const [a, b] = [LINE[i - 1], LINE[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) }
// each stretch of it as a line: which way is out, and how far out it lies
const WALLS = [...LINE.slice(1).map((b, i) => { const a = LINE[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l]; return [...n, n[0] * a[0] + n[1] * a[1]] }), [-1, 0, -LINE[0][0]], [1, 0, LINE.at(-1)[0]]]
/** how far from her side a place is, x along her and z across: below 0 it is in her */
export const beside = (x, z) => Math.max(...WALLS.map(([a, b, d]) => a * x + b * Math.abs(z) - d))
/** the same for a shader: float beside(vec2) */
export const BESIDE = `float beside(vec2 q){ q.y = abs(q.y); return ${WALLS.reduce((s, [a, b, d]) => { const f = `dot(q, vec2(${a.toFixed(5)}, ${b.toFixed(5)})) - ${d.toFixed(3)}`; return s ? `max(${s}, ${f})` : f }, '')}; }`
