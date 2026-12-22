// Hands made out of the painted ones. A finger is taken off a painting along its joints and laid down along others; lips, tongues, straps and coils are the painted
// arms bent along a line; claws are teeth, hooks and jaws. Places are shares of the picture. The palm stays where the open plain hand has it.
const TAU = Math.PI * 2;
/** The joints of the painted hands, from the knuckle to the tip, and how far to each side a finger goes. */
export const JOINTS = {
  plain: { hw: 0.056, thumb: [[0.365, 0.615], [0.278, 0.565], [0.209, 0.484], [0.134, 0.415]], index: [[0.415, 0.4275], [0.356, 0.334], [0.305, 0.255], [0.271, 0.1875], [0.259, 0.121]], middle: [[0.4775, 0.4025], [0.461, 0.29], [0.465, 0.184], [0.4675, 0.084], [0.494, 0.0125]], ring: [[0.54, 0.415], [0.581, 0.334], [0.609, 0.2425], [0.6525, 0.159], [0.70, 0.115]], little: [[0.615, 0.496], [0.69, 0.4275], [0.734, 0.365], [0.79, 0.31], [0.82, 0.27]] },
  claw: { hw: 0.078, a: [[0.30, 0.515], [0.185, 0.405], [0.155, 0.31], [0.175, 0.235], [0.225, 0.20], [0.272, 0.216]], b: [[0.48, 0.46], [0.474, 0.29], [0.486, 0.14], [0.505, 0.085], [0.555, 0.03], [0.615, 0.065]], c: [[0.62, 0.55], [0.7675, 0.4525], [0.855, 0.365], [0.874, 0.29], [0.8175, 0.24], [0.711, 0.274]] },
  maw: { hw: 0.078, a: [[0.30, 0.60], [0.20, 0.65], [0.115, 0.655], [0.085, 0.575], [0.15, 0.515]], b: [[0.317, 0.404], [0.176, 0.317], [0.143, 0.23], [0.198, 0.176], [0.257, 0.202]], c: [[0.474, 0.35], [0.465, 0.252], [0.459, 0.143], [0.47, 0.057], [0.50, 0.017]], d: [[0.665, 0.404], [0.763, 0.296], [0.828, 0.241], [0.785, 0.176], [0.73, 0.155]], e: [[0.676, 0.60], [0.807, 0.665], [0.926, 0.622], [0.904, 0.524], [0.835, 0.496]] },
  seam: { hw: 0.055, a: [[0.333, 0.535], [0.213, 0.459], [0.148, 0.404], [0.122, 0.335]], b: [[0.398, 0.415], [0.304, 0.296], [0.283, 0.198], [0.333, 0.104]], c: [[0.478, 0.393], [0.478, 0.252], [0.502, 0.133], [0.522, 0.009]], d: [[0.561, 0.404], [0.637, 0.307], [0.691, 0.23], [0.772, 0.196]], e: [[0.626, 0.589], [0.735, 0.502], [0.833, 0.48], [0.891, 0.42]] },
  clamp: { hw: 0.085, a: [[0.293, 0.665], [0.207, 0.67], [0.148, 0.622], [0.191, 0.567]], b: [[0.315, 0.459], [0.196, 0.393], [0.109, 0.285], [0.141, 0.187], [0.213, 0.148]], c: [[0.496, 0.415], [0.489, 0.285], [0.489, 0.143], [0.522, 0.013]], d: [[0.685, 0.524], [0.793, 0.48], [0.902, 0.383], [0.913, 0.274], [0.843, 0.209]] },
  coil: { hw: 0.052, a: [[0.374, 0.415], [0.276, 0.404], [0.20, 0.383], [0.215, 0.335]], b: [[0.407, 0.263], [0.32, 0.22], [0.265, 0.165], [0.287, 0.104]], c: [[0.472, 0.274], [0.465, 0.143], [0.472, 0.013]], d: [[0.559, 0.274], [0.624, 0.187], [0.715, 0.126]], e: [[0.613, 0.459], [0.711, 0.404], [0.787, 0.35], [0.846, 0.339]] },
  fist: { hw: 0.082, a: [[0.22, 0.483], [0.122, 0.461], [0.089, 0.396], [0.111, 0.33]], b: [[0.361, 0.363], [0.23, 0.287], [0.198, 0.211], [0.274, 0.135]], c: [[0.459, 0.32], [0.404, 0.189], [0.404, 0.08], [0.426, 0.015]], d: [[0.611, 0.33], [0.654, 0.211], [0.654, 0.113], [0.643, 0.059]], e: [[0.709, 0.559], [0.839, 0.504], [0.893, 0.439], [0.904, 0.367]] },
  tongue: { hw: 0.088, a: [[0.32, 0.548], [0.178, 0.602], [0.07, 0.548], [0.07, 0.461], [0.146, 0.45]], b: [[0.396, 0.428], [0.254, 0.32], [0.146, 0.233], [0.20, 0.146], [0.32, 0.189]], c: [[0.537, 0.363], [0.515, 0.233], [0.472, 0.124], [0.515, 0.026], [0.591, 0.08]], d: [[0.646, 0.407], [0.765, 0.298], [0.852, 0.222], [0.82, 0.146], [0.754, 0.167]], e: [[0.678, 0.559], [0.83, 0.591], [0.928, 0.559], [0.939, 0.483], [0.90, 0.461]] },
};
const fingers = ({ hw: _, ...of }) => of, PLAIN = fingers(JOINTS.plain), CLAW = { mid: JOINTS.claw.b };
/** A finger closed round something that stands in front of the palm: those at the sides go round it, one in the middle is seen from its back and is short. */
const closed = (p) => {
  const way = p.slice(1).map(([x, y], i) => [Math.atan2(x - p[i][0], p[i][1] - y), Math.hypot(x - p[i][0], y - p[i][1])]), n = way.length, first = way[0][0], s = Math.sign(first), out = [p[0]], mid = Math.abs(first) < 0.36;
  const start = first + s * Math.max(0, 0.75 - Math.abs(first)) * 0.55, end = -s * 0.62;
  way.forEach(([a, l], i) => { const t = n === 1 ? 0 : i / (n - 1), b = mid ? a * 0.3 : start + (end - start) * t ** 1.25, k = mid ? 0.60 * (1 - t * 0.85) : 0.84, [x, y] = out[i]; out.push([x + Math.sin(b) * l * k, y - Math.cos(b) * l * k]); }); return out;
};
const GRIP = Object.fromEntries(Object.entries(PLAIN).map(([k, p]) => [k, closed(p)]));
/** Folded away, so that something else can stand on the palm. */
const FOLDED = { thumb: [[0.365, 0.615], [0.300, 0.560], [0.300, 0.500], [0.335, 0.470]], index: [[0.415, 0.4275], [0.395, 0.375], [0.388, 0.345], [0.390, 0.335], [0.392, 0.330]], middle: [[0.4775, 0.4025], [0.470, 0.350], [0.468, 0.318], [0.470, 0.308], [0.472, 0.304]], ring: [[0.54, 0.415], [0.553, 0.365], [0.560, 0.335], [0.560, 0.325], [0.560, 0.320]], little: [[0.615, 0.496], [0.645, 0.440], [0.652, 0.405], [0.650, 0.395], [0.648, 0.390]] };

const curve = (p, t) => { const n = p.length - 1, i = Math.min(n - 1, Math.max(0, Math.floor(t))), f = t - i, g = (k) => p[Math.max(0, Math.min(n, k))]; return [0, 1].map((k) => { const [a, b, c, d] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3); }); };
/** A line through joints as many short steps: place, way, and which joint it is at. */
const steps = (p, t0 = 0, t1 = p.length - 1, n = 150) => Array.from({ length: n + 1 }, (_, i) => { const t = t0 + ((t1 - t0) * i) / n, [x, y] = curve(p, t), a = curve(p, Math.min(p.length - 1, t + 0.02)), b = curve(p, Math.max(0, t - 0.02)), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return { x, y, tx: (a[0] - b[0]) / l, ty: (a[1] - b[1]) / l, t }; });
const near = (line, x, y) => { let q = line[0], best = 9; for (const s of line) { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < best) { best = d; q = s; } } const dx = x - q.x, dy = y - q.y; return { q, d: Math.sqrt(best), a: dx * q.tx + dy * q.ty, b: dy * q.tx - dx * q.ty }; };
const around = (n, f, from = 0) => Array.from({ length: n }, (_, i) => f(from + (i / n) * TAU, i));

export function painter({ smooth, clamp, S }) {
  const empty = () => ({ w: S, h: S, d: new Uint8ClampedArray(S * S * 4) });
  const pick = (p, x, y, out) => { const u = clamp(x * p.w - 0.5, 0, p.w - 1.001), v = clamp(y * p.h - 0.5, 0, p.h - 1.001), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = (j * p.w + i) * 4, r = p.w * 4; for (let k = 0; k < 4; k++) out[k] = (p.d[o + k] * (1 - f) + p.d[o + 4 + k] * f) * (1 - g) + (p.d[o + r + k] * (1 - f) + p.d[o + r + 4 + k] * f) * g; return out; };
  const put = (on, i, c, a, light = 1, tint) => { const { d } = on, b = d[i + 3] / 255, t = b <= 0 ? 1 : a; for (let k = 0; k < 3; k++) d[i + k] = d[i + k] * (1 - t) + Math.min(255, c[k] * light * (tint ? tint[k] : 1)) * t; d[i + 3] = 255 * (a + b - a * b); };
  const each = (line, r, f) => { let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (const s of line) { x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); } for (let y = Math.max(0, Math.floor((y0 - r) * S)); y < Math.min(S, (y1 + r) * S); y++) for (let x = Math.max(0, Math.floor((x0 - r) * S)); x < Math.min(S, (x1 + r) * S); x++) f((x + 0.5) / S, (y + 0.5) / S, (y * S + x) * 4); };
  /** What is laid over it later is darker beside it. */
  const shade = (on, line, r, much = 0.55) => each(line, r * 2, (x, y, i) => { if (on.d[i + 3] === 0) return; const { d } = near(line, x - 0.006, y - 0.010), s = much * smooth(r * 1.75, r * 0.85, d); for (let k = 0; k < 3; k++) on.d[i + k] *= 1 - s; });
  /** A painted finger along other joints. `size`: how much thicker; `t`: from which joint to which; `light(t)`: turned away it is darker. */
  const finger = (on, src, from, to, { hw = 0.056, size = 1, t = [0, from.length - 1], light = () => 1, tint, steel } = {}) => {
    const line = steps(to, ...t), max = t[1], c = [0, 0, 0, 0], k = typeof size === 'number' ? () => size : size;
    each(line, hw * Math.max(k(t[0]), k(max)) * 1.4, (x, y, i) => {
      const { q, a, b } = near(line, x, y), z = k(q.t), end = q.t >= max - 1e-6, start = q.t <= t[0] + 1e-6; if (!end && !start && Math.abs(a) > 0.03) return; if (start && a < -0.02) return; if (max < from.length - 1 && end && a > 0.01) return;
      const s = near.at?.(from, q.t) ?? steps(from, q.t, q.t, 1)[0], B = b / z, A = end || start ? a / z : 0; if (Math.abs(B) > hw) return;
      pick(src, s.x + s.tx * A - s.ty * B, s.y + s.ty * A + s.tx * B, c); const al = (c[3] / 255) * smooth(hw, hw * 0.9, Math.abs(B)) * (start && t[0] > 0 ? smooth(-0.02, 0, a) : 1); if (al <= 0.003) return;
      const m = light(q.t); if (steel) { const l = (0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2]) / 255, v = 14 + 150 * l ** 2.1; c[0] = v * 0.86; c[1] = v * 0.97; c[2] = v * 1.07; } put(on, i, c, al, m, tint);
    });
  };
  /** A painted arm bent along a line, `half(t 0..1)` wide to each side, `u`: which stretch of the painting. */
  const ribbon = (on, tex, pts, half, { u = [0, 1], tint, light = 1, closed = false } = {}) => {
    const n = pts.length - 1, line = steps(pts, 0, n, 260), c = [0, 0, 0, 0]; let r = 0; for (let i = 0; i <= 20; i++) r = Math.max(r, half(i / 20)); shade(on, line, r, 0.4);
    each(line, r * 1.1, (x, y, i) => { const { q, d, b } = near(line, x, y), t = q.t / n, h = half(t), al = clamp((h - d) * S + 0.5); if (al <= 0) return; const v = clamp(b / h, -1, 1), g = u[0] + (u[1] - u[0]) * (closed ? 1 - Math.abs(2 * t - 1) : t), w = Math.abs(((g % 2) + 2) % 2 - 1); pick(tex, 1 - w, 0.5 + v * 0.47, c); put(on, i, c, al, light * (0.55 + 0.45 * Math.sqrt(1 - v * v * 0.98)), tint); });
  };
  /** The hand without these fingers. */
  const palmOf = (src, joints, keep = 0.45, hw = 0.075) => { const on = empty(), c = [0, 0, 0, 0], lines = joints.map((j) => steps(j)); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = (x + 0.5) / S, Y = (y + 0.5) / S; pick(src, X, Y, c); if (c[3] < 2) continue; let a = 1; for (const l of lines) { const { q, d, a: far } = near(l, X, Y); if (d < hw || (q.t >= l[l.length - 1].t && far > 0)) a = Math.min(a, smooth(keep, keep * 0.45, q.t)); } if (a > 0) put(on, (y * S + x) * 4, c, (c[3] / 255) * a); } return on; };
  const over = (on, top) => { for (let i = 0; i < on.d.length; i += 4) if (top.d[i + 3] > 0) put(on, i, [top.d[i], top.d[i + 1], top.d[i + 2]], top.d[i + 3] / 255); return on; };
  /** The hand with its fingers as `to` says; one that is not in it is gone. */
  const pose = (src, joints, to, { size = 1, hw, dim = 0 } = {}) => {
    const on = empty(), palm = palmOf(src, Object.values(joints));
    for (const [name, from] of Object.entries(joints)) { const t = to[name]; if (!t) continue; const n = from.length - 1, len = (p, i) => Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), short = from.slice(1).map((_, i) => clamp(len(t, i) / len(from, i))), light = (at) => 0.52 + 0.48 * short[Math.min(n - 1, Math.floor(at))] ** 0.7 - dim * (at / n);
      for (let i = n - 1; i >= 0; i--) finger(on, src, from, t, { t: [i === 0 ? 0 : i - 0.12, i + 1], size, hw: hw ?? (name === 'thumb' ? 0.066 : 0.056), light }); }
    return over(on, palm);
  };
  /** The same without joints, for what hangs together: everything drawn in towards the middle the further out it is. */
  const drawn = (src, [cx, cy], turn = 0.8, short = 0.25) => { const on = empty(), c = [0, 0, 0, 0]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = (x + 0.5) / S - cx, Y = cy - (y + 0.5) / S, r = Math.hypot(X, Y), far = smooth(0.12, 0.5, r), a = Math.atan2(X, Y), up = smooth(2.3, 1.5, Math.abs(a)), b = a * (1 + turn * far * up), z = r * (1 + short * far * up); if (Math.abs(b) > Math.PI) continue; const u = cx + Math.sin(b) * z, v = cy - Math.cos(b) * z; if (u < 0 || v < 0 || u > 1 || v > 1) continue; pick(src, u, v, c); if (c[3] > 1) put(on, (y * S + x) * 4, c, c[3] / 255); } return on; };
  /** A painted open hand, closed. */
  const shut = (kind, src, palm) => { const j = JOINTS[kind]; if (j === undefined) return drawn(src, palm); const of = fingers(j); return pose(src, of, Object.fromEntries(Object.entries(of).map(([k, p]) => [k, closed(p)])), { hw: j.hw }); };
  return { empty, pose, finger, ribbon, shade, over, palmOf, shut };
}

/** The hands that are not painted, on the painted palm, open and shut: `make[kind](shut)`. */
export function hands({ P, plain, claw, dark, pale, metal, lit, grade, S, ball }) {
  const copy = (p) => ({ ...p, d: p.d.slice() }), X = 0.468, whole = (s) => (s ? P.pose(plain, PLAIN, GRIP) : copy(plain)), folded = () => P.pose(plain, PLAIN, FOLDED);
  /** One of the claw's nails, from its root at (x, y) out to a tip, bent to `side`. */
  const nail = (on, x, y, tx, ty, { size = 1, bend = 0.25, steel = false } = {}) => { const dx = tx - x, dy = ty - y; P.finger(on, claw, CLAW.mid, [[x - dx, y - dy], [x - dx * 0.5, y - dy * 0.5], [x, y], [x + dx * 0.33 - dy * bend * 0.7, y + dy * 0.33 + dx * bend * 0.7], [x + dx * 0.72 - dy * bend * 0.8, y + dy * 0.72 + dx * bend * 0.8], [tx, ty]], { t: [2.35, 5], size, hw: 0.075, steel }); };
  return {
    // The fingers end in needles, and draw a thread after them.
    // Two fingers stand, and hold a strap of hide between them.
    sling: (s) => {
      const a = s ? [[0.415, 0.4275], [0.350, 0.345], [0.330, 0.255], [0.335, 0.170], [0.350, 0.100]] : [[0.415, 0.4275], [0.342, 0.340], [0.285, 0.245], [0.245, 0.160], [0.225, 0.085]], b = s ? [[0.615, 0.496], [0.650, 0.400], [0.650, 0.300], [0.630, 0.205], [0.605, 0.130]] : [[0.615, 0.496], [0.690, 0.405], [0.735, 0.305], [0.765, 0.210], [0.785, 0.125]];
      const on = P.pose(plain, PLAIN, { ...FOLDED, index: a, little: b }, {}), at = (p) => [p[3][0] * 0.55 + p[4][0] * 0.45, p[3][1] * 0.55 + p[4][1] * 0.45], l = at(a), r = at(b), low = s ? 0.33 : 0.29;
      P.ribbon(on, dark, [l, [l[0] + (0.48 - l[0]) * 0.35, l[1] + (low - l[1]) * 0.72], [0.485, low], [r[0] + (0.49 - r[0]) * 0.35, r[1] + (low - r[1]) * 0.72], r], (t) => 0.022 + 0.032 * Math.sin(Math.PI * t) ** 1.5, { u: [0, 0.9], light: 1.5 });
      for (const p of [l, r]) for (const k of [-0.016, 0.012]) P.ribbon(on, dark, [[p[0] - 0.036, p[1] + k + 0.006], [p[0], p[1] + k + 0.012], [p[0] + 0.036, p[1] + k + 0.002]], () => 0.0125, { u: [0, 0.3], light: 1.6 }); return on;
    },
    hook: (s) => { const on = folded(); nail(on, X, 0.42, s ? 0.60 : 0.66, s ? 0.10 : 0.06, { size: 2.1, bend: s ? 0.62 : 0.42, steel: true }); return P.over(on, P.palmOf(plain, Object.values(PLAIN), 0.3)); },
    jaw: (s) => { const on = folded(), w = s ? 0.045 : 0.15; for (const k of [-1, 1]) { const p = [[X + k * 0.03, 0.46], [X + k * (0.06 + w * 0.5), 0.33], [X + k * (0.02 + w), 0.20], [X + k * w * 0.72, 0.07]]; for (let i = 0; i < 6; i++) { const [x, y] = curve(p, 0.7 + i * 0.42); nail(on, x, y, x - k * (0.075 - i * 0.006), y - 0.02, { size: 0.40, bend: -k * 0.15 }); } P.ribbon(on, dark, p, (t) => 0.056 * (1 - t) ** 0.55 + 0.012, { u: [0, 1], light: 1.4 }); } return on; },
    // Skin between the fingers.
    // The eye lies in the back of the hand, with lids of its own skin.
    eye: (s) => { let on = whole(s); const cx = X, cy = 0.425, rx = 0.098, ry = s ? 0.018 : 0.060; on = lit(on, [{ on: ball(cx * S, cy * S, rx * S, ry * S), ramp: 'bone', thick: 40, light: 1.25, rough: 0.25, tint: [1, 0.95, 0.92] }, ...(s ? [] : [{ on: ball(cx * S, cy * S, 0.046 * S, 0.046 * S), thick: 10, light: 1.0, rough: 1.4, tint: [1.0, 0.78, 0.42] }, { on: ball(cx * S, cy * S, 0.013 * S, 0.038 * S), light: 0.02 }, { on: ball((cx - 0.018) * S, (cy - 0.020) * S, 0.009 * S), glow: [236, 242, 246] }])]); const ring = [[cx - rx * 1.08, cy], [cx - rx * 0.55, cy - ry * 0.92], [cx, cy - ry * 1.10], [cx + rx * 0.55, cy - ry * 0.92], [cx + rx * 1.08, cy]], low = ring.map(([x, y]) => [x, 2 * cy - y]); for (const [p, w] of [[low, 0.017], [ring, 0.024]]) P.ribbon(on, pale, p, (t) => w * (0.35 + 0.65 * Math.sin(Math.PI * t)), { u: [0.1, 0.5], tint: [1.02, 0.84, 0.82] }); return on; },
    gun: (s) => { let on = folded(); for (const k of [-1, 1]) P.ribbon(on, metal, [[X + k * 0.038, 0.47], [X + k * 0.043, 0.28], [X + k * (s ? 0.040 : 0.052), s ? 0.10 : 0.04]], (t) => 0.037 - 0.009 * t + (t > 0.9 ? 0.008 : 0), { u: [0.0, 0.8], light: 1.1 }); on = lit(on, [-1, 1].map((k) => ({ on: ball((X + k * (s ? 0.040 : 0.052)) * S, (s ? 0.088 : 0.028) * S, 0.024 * S, 0.012 * S), light: 0.04 }))); return P.over(on, P.palmOf(plain, Object.values(PLAIN), 0.3)); },
    // Scutes side by side, as pale as bone.
    shield: (s) => { const on = whole(1), w = s ? 0.55 : 1; for (const k of [-2, 2, -1, 1, 0]) P.ribbon(on, grade(copy(dark), 'bone', 0.82, 0.62, 1.5), [[X + k * 0.030, 0.585], [X + k * 0.105 * w, 0.42], [X + k * 0.115 * w, 0.24], [X + k * 0.062 * w, 0.06 + Math.abs(k) * 0.045]], (t) => 0.020 + 0.058 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.86)) ** 0.8 * (0.72 + 0.28 * w), { u: [0.1 + k * 0.13, 0.75 + k * 0.13] }); return on; },
    bell: (s) => { let on = P.over(P.empty(), P.palmOf(plain, Object.values(PLAIN), 0.3)); const top = s ? 0.13 : 0.12, r = s ? 0.12 : 0.30; P.ribbon(on, pale, [[X, 0.52], [X, 0.38], [X, 0.25], [X, top]], (t) => 0.078 + (r - 0.078) * t ** 2.6, { u: [0, 0.8] }); on = lit(on, [{ on: ball(X * S, top * S, r * 0.97 * S, r * 0.24 * S), ramp: 'flesh', light: 0.16, tint: [1.4, 0.6, 0.6] }]); const ring = around(12, (a) => [X + Math.cos(a) * r * 0.97, top + Math.sin(a) * r * 0.24]); P.ribbon(on, dark, [...ring, ring[0]], () => (s ? 0.016 : 0.021), { u: [0, 1.6], closed: true, light: 1.5 }); return on; },
  };
}
