// The face is set pixel by pixel, at places that hang on the head's bone.
import { clamp } from './math.js'
export function drawFace(f, N, B, e, person) {
  const r = f.r, H = B.head, s = N.headS, at = (x, y, z) => { const p = H.at([x * s, y * s, z * s]); return [Math.floor(r.sx(p)), Math.floor(r.sy(p)), r.sz(p)] }
  const yaw = H.yaw * Math.PI / 180, put = (x, y, z, m, t) => r.put(x, y, z, f.code(m, t), 3)
  // eyes
  for (const k of [-1, 1]) {
    const face = Math.cos(yaw + k * 0.42); if (face < 0.12) continue
    const [x, y, z] = at(k * 2.95, 9.0, 6.0), w = face > 0.62 ? 3 : 2, x0 = w === 3 ? x - 1 : yaw > 0 ? x - 1 : x
    const lid = clamp(e.lid * N.lid + (k < 0 ? -e.wink : 0), 0, 1.3), row = (yy, list) => list.forEach((c, i) => c && put(x0 + i, yy, z, c[0], c[1]))
    const L = ['lash', 0], W = ['eye', 3], I = ['iris', 1], S = ['skin', 1]
    const look = Math.round(clamp(e.gx + 0.0, -1, 1)), iris = w === 3 ? 1 + look : look < 0 ? 0 : 1
    const eye = Array.from({ length: w }, (_, i) => (i === iris ? I : W))
    if (lid < 0.22) { row(y, eye.map(() => L)) }
    else if (lid < 0.68) { row(y - 1, eye.map(() => S)); row(y, eye.map((c) => (c === I ? I : lid > 0.42 ? W : L))) }
    else { row(y - 1, eye.map(() => L)); row(y, eye); if (lid > 1.12) row(y + 1, eye) }
    if (N.bags > 0.08) { const yy = y + (lid > 1.12 ? 2 : 1); for (let i = 0; i < w - (w === 3 ? 0 : 1); i++) put(x0 + i, yy, z, 'bags', 2) }
    // brow
    const bw = w === 3 ? 4 : 3, up = N.browY + e.brow + (k > 0 ? e.browL : e.browR), bx = x0 - (k < 0 ? 1 : 0)
    for (let i = 0; i < bw; i++) {
      const inner = k < 0 ? i / (bw - 1) : 1 - i / (bw - 1), a = (N.browA + e.browA) * (inner - 0.35)
      const yy = Math.round(y - 3 - up + a); put(bx + i, yy, z, 'brow', 0)
      if (N.browT > 0.25 + 0.5 * Math.abs(inner - 0.7)) put(bx + i, yy - 1, z, 'brow', inner > 0.4 ? 1 : 2)
    }
  }
  if (!N.noseL) // nose: a shade under the tip and along the far side of the light
  {
    const [x, y, z] = at(0, 6.4 - N.noseDrop, 7.6 + N.nose), side = yaw > 0.2 ? -1 : yaw < -0.2 ? 1 : 0
    put(x, y + 1, z, 'skin', 1)
    if (side) { put(x + side, y + 1, z, 'skin', 1); put(x + side, y, z, 'skin', 1) } else put(x - 1, y + 1, z, 'skin', 1)
  }
  // mouth
  const m = e.mouth, wide = (m.w ?? 1) * N.mouthW, my = N.noseL ? 3.1 : 3.75, gap = N.gap > 0.5 && !Object.keys(m).length
  const c = at(0, my, 6.5), a = at(-wide, my, 6.0), b = at(wide, my, 6.0), n = Math.max(2, b[0] - a[0])
  const sl = N.smile + (m.l ?? 0), sr = N.smile + (m.r ?? 0), open = m.open ?? 0
  for (let i = 0; i <= n; i++) {
    const t = i / n, bend = (t < 0.5 ? sl : sr) * Math.abs(t - 0.5) * 2, yy = Math.round(c[1] - (Math.abs(t - 0.5) > 0.3 ? bend : 0) - (m.arch ?? 0) * (1 - Math.abs(t - 0.5) * 2))
    if (open < 0.5 && m.teeth) { const end = i === 0 || i === n; put(a[0] + i, c[1] - (end ? 1 : 0), c[2], end ? 'lip' : 'eye', end ? 0 : 4); if (!end) put(a[0] + i, c[1] + 1, c[2], 'lip', 0) }
    else if (open < 0.5) put(a[0] + i, yy, c[2], 'lip', (i === 0 || i === n) && n > 3 && !m.hard ? 1 : 0)
    else { const o = Math.round(open), edge = i === 0 || i === n; for (let q = 0; q <= o + 1; q++) { if (edge && (q === 0 || q > o)) continue; put(a[0] + i, yy + q - (o > 2 ? 1 : 0), c[2], q === 0 || q > o ? 'lip' : m.teeth && q === 1 ? 'eye' : 'mouth', q === 0 || q > o ? 1 : m.teeth && q === 1 ? 3 : 0) } }
  }
  if (gap) for (let i = 1; i < n; i++) put(a[0] + i, c[1] + 1, c[2], i < n - 0.5 ? 'mouth' : 'lip', 0)
  if (open < 0.5 && !m.teeth && N.lipShade > 0.3 && N.beard < 0.6) for (let i = 1; i < n; i++) if (i / n > 0.25 && i / n < 0.8) put(a[0] + i, c[1] + 2, c[2], 'skin', 1)
}

// ---- near by: the same numbers, painted on the head itself, so that it holds at any turn, lying down too ---------------
const mix2 = (a, b, t) => a + (b - a) * t
export function drawFaceNear(f, N, B, e) {
  const r = f.r, H = B.head, s = N.headS, { W, idx, part, parts } = r, px = 1 / (r.zoom * s), C = (m, t) => f.code(m, t)
  const lid = clamp(e.lid * N.lid, 0, 1.45), open = lid < 0.22 ? 0 : lid * 1.12, fury = e.fury ?? 0, m = e.mouth, mw = (m.w ?? 1) * N.mouthW * 1.12, mopen = m.open ?? (N.gap > 0.25 && !Object.keys(m).length ? N.gap * 0.9 : 0), sl = N.smile * 0.6 + (m.l ?? 0), sr = N.smile * 0.6 + (m.r ?? 0)
  const thin = (t) => Math.max(t, px * 0.55), gx = e.gx * 0.62, gy = (e.gy ?? 0) * 0.42
  const dark = C('lash', 0), white = C('eye', 3), shadeWhite = C('eye', 2), iris = C('iris', 2), pupil = C('lash', 0), brow = C('brow', 0), browLight = C('brow', 1), skin1 = C('skin', 1), skin0 = C('skin', 0), lip = C('lip', 1), lip2 = C('lip', 2), inside = C('mouth', 0), tongue = C('mouth', 2), bag = C('bags', 2), shine = C('eye', 4)
  const at = (x, y) => {
    const a = Math.abs(x), k = x < 0 ? -1 : 1
    // brows
    { const t = (a - 1.05) / 3.7, up = N.browY * 0.8 + e.brow * 0.8 + (k > 0 ? e.browL : e.browR) * 0.8
      if (t > 0 && t < 1) { const y0 = (N.heavy ? 11.0 + Math.max(0, lid - 1) * 3.1 : 11.15) + up - (N.browA + e.browA) * 0.55 * (0.62 - t) - fury * (1 - t) * (N.heavy ? 0.85 : 1.35) + Math.sin(t * 2.6) * 0.35 * (1 - fury * 0.6), th = thin((0.46 + N.browT * (N.heavy ? 0.32 : 0.4) + fury * 0.1) * (1 - t * (N.heavy ? 0.25 : 0.55))); if (Math.abs(y - y0) < th) return !N.heavy && y - y0 > th * 0.3 && N.browT > 0.2 ? browLight : brow } }
    if (fury > 0.3) { if (Math.abs(a - 0.55) < px * 0.6 && y > 9.9 && y < 11.6) return skin1; if (a < 1.6 && Math.abs(y - 13.3 + a * 0.12) < px * 0.55) return skin1 }
    if (N.heavy) { // one flat dark stroke over the top third, the pupil hangs on it; a crease above, a bag below
      const u = (a - 2.95) / 1.85, v = y - 9.0; if (Math.abs(u) < 1.2) {
        const c = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), wide = clamp(lid, 0, 1.5), big = Math.max(0, wide - 1), hi = (wide < 0.2 ? -0.55 : -0.62 + wide * 1.12 - fury * 0.2 * Math.max(0, 0.2 - u)) - big * 0.8 * u * u + big * 0.25, lo = (-0.95 - big * 0.5) * c ** 0.7 - 0.05
        if (wide < 0.2 && e.laugh) { if (Math.abs(v + 0.1 - 0.75 * c) < thin(0.26) && Math.abs(u) < 1.08) return dark }
        else if (v > hi - 0.02 && v < hi + Math.max(big > 0.2 ? 0.26 : 0.42, px * 1.05) && Math.abs(u) < 1.12) return dark
        else if (wide >= 0.2 && v <= hi && v > lo && Math.abs(u) < 1) { const ix = x - k * 2.95 - gx, iy = v - mix2(hi - 0.5, 0, Math.min(1, big * 2.4)) - (big ? gy : Math.min(0, gy)), d = Math.hypot(ix * 0.95, iy); if (Math.hypot(ix - 0.3, iy - 0.3) < Math.max(0.2, px * 0.55)) return shine; return d < (big > 0.2 ? 0.48 : 0.78) ? pupil : big > 0.2 && d < 0.95 ? iris : v > hi - 0.34 ? shadeWhite : white }
        if (v > hi + 1.0 && v < hi + 1.0 + px * 1.05 && Math.abs(u) < 0.95 && !(wide < 0.2)) return skin1
        if (N.bags > 0.08 && v <= lo && v > lo - 0.35 - 0.85 * N.bags * c && Math.abs(u) < 0.98) return bag
        if (v <= lo && v > lo - thin(0.12) * 1.7 && Math.abs(u) < 0.9) return skin1 }
    }
    // eyes
    else { const u = (a - 2.95) / 1.72, v = y - 8.95; if (Math.abs(u) < 1.16) {
      const c = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))), hi = open * 1.05 * c ** 0.8 - 0.1 - fury * 0.35 * Math.max(0, -u), lo = -0.62 * c * Math.min(1, open * 1.2) - 0.12
      if (!open) { if (Math.abs(v + (e.laugh ? -0.55 * c + 0.35 : 0.35 * c) + 0.1 * u * u) < thin(0.27) && Math.abs(u) < 1.1) return dark }
      else {
        if (Math.abs(u) < 1.08 && v >= hi - 0.05 && v < hi + thin(0.3) * (1.5 + 0.5 * u)) return dark
        if (v < hi && v > lo && Math.abs(u) < 1) { const ix = x - k * 2.95 - gx, iy = v - 0.12 - gy, d = Math.hypot(ix, iy); if (Math.hypot(ix - 0.3, iy - 0.32) < Math.max(0.2, px * 0.5)) return shine; if (d < 0.4) return pupil; if (d < 0.82) return iris; return v > hi - 0.38 ? shadeWhite : white }
        if (v <= lo && v > lo - thin(0.12) * 1.7 && Math.abs(u) < 0.9) return skin1
        if (v > hi + 0.7 && v < hi + 0.7 + px * 1.05 && Math.abs(u) < 0.85) return skin1
      }
      if (N.bags > 0.08 && v < -0.95 && v > -1.3 - 0.8 * N.bags * c && Math.abs(u) < 0.95) return bag } }
    // nose
    if (!N.noseL) { const y0 = 5.85 - N.noseDrop; if (Math.abs(a - 0.62) < thin(0.3) && Math.abs(y - y0) < thin(0.24)) return skin0; if (a < 1.5 && y < y0 + 0.1 && y > y0 - 0.45) return skin1; if (Math.abs(a - 1.45) < thin(0.16) && y > y0 && y < y0 + 1.0) return skin1 }
    // the fold from the nose to the corner of the mouth, when it works
    { const w = Math.max(0, m.crease ?? (sl + sr > 1.4 || fury > 0.4 ? 1 : 0)); if (w && y > 3.6 && y < 6.2 && Math.abs(a - (1.75 + (6.2 - y) * 0.42 + mw * 0.12)) < px * 0.62) return skin1 }
    // mouth
    { const t = x / mw; if (Math.abs(t) < 1.06) {
      const side = t < 0 ? sl : sr, c = (N.noseL ? 3.0 : 3.72) + side * 0.75 * t * t - fury * 0.18, lift = 1 - Math.min(1, t * t)
      if (mopen > 0.4) { const hi = c + 0.22 * mopen * lift, lo = c - (0.62 * mopen + 0.25) * lift ** 0.75; if (y < hi + thin(0.2) && y > lo - thin(0.2)) { if (y > hi - 0.02 || y < lo + 0.02) return y > hi ? lip : lip; if (m.teeth && y > hi - Math.min(1.0, 0.42 * mopen + 0.25)) return m.grit && (Math.abs((x * 1.25) % 1) < px * 0.7) ? shadeWhite : white; if (!m.grit && y < lo + 0.42 * mopen * lift) return tongue; return m.grit ? white : inside } }
      else { if (Math.abs(y - c) < thin(0.2)) return inside; if (y < c && y > c - 0.62 * lift - 0.2 && Math.abs(t) < 0.72) return N.beard < 0.5 || true ? lip2 : 0 }
      if (y < c - 1.5 - mopen * 0.6 && y > c - 1.5 - mopen * 0.6 - px * 1.1 && Math.abs(t) < 0.45 && N.beard < 0.4) return skin1 } }
    return 0
  }
  for (let i = 0; i < idx.length; i++) { const p = part[i]; if (!p || (parts[p].name !== 'head' && parts[p].name !== 'nose')) continue; if (((idx[i] - 1) & 7) === 0 && idx[i] && r.ln[i] === 2) continue
    const q = r.place(i), d = [q[0] - H.o[0], q[1] - H.o[1], q[2] - H.o[2]], h = H.m.map((a) => (a[0] * d[0] + a[1] * d[1] + a[2] * d[2]) / s); if (h[2] < 0.5) continue
    const c = at(h[0], h[1]); if (c) idx[i] = c }
}
// far off: two dots, a line of brow, a mouth
export function drawFaceFar(f, N, B, e) {
  const r = f.r, H = B.head, s = N.headS, put = (x, y, z, c, dx = 0, dy = 0) => { const p = H.at([x * s, y * s, z * s]); r.put(r.sx(p) - 0.5 + dx, r.sy(p) - 0.5 + dy, r.sz(p), c, 1.4) }, big = r.zoom > 0.55
  for (const k of [-1, 1]) { put(k * 2.9, 9, 6, f.code('lash', 0)); if (big) { put(k * 2.7, 11.4 + e.brow * 0.5, 6.4, f.code('brow', e.browA > 0.8 ? 0 : 1), 0, e.browA > 0.8 ? 0 : 0); if (e.browA > 0.8) put(k * 1.4, 10.6, 6.6, f.code('brow', 0)) } }
  const m = e.mouth, c = m.teeth ? f.code('eye', 3) : f.code('lip', 0); for (const x of big ? [-1, 0.6] : [0]) put(x, 4, 6.6, c)
}
