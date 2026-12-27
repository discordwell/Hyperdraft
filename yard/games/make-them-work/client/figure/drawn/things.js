// Things one holds, sits on and wears always. Each draws itself with the figure's own shapes.
import { add, sub, mul, norm, apply, cross, mix, mixV, dot, clamp } from './math.js'; import { F3 } from './pix.js'
// a box with real corners. X, Y, Z: its own directions
export const slab = (f, part, c, X, Y, Z, w, h, d) => { const k = (y, q) => ({ c: add(c, mul(Y, y)), X, Z, w: w / 2 * q, f: d / 2 * q, b: d / 2 * q, e: 14 }), a = -h / 2, b = h / 2; f.loft(part, [k(a, 0.02), k(a, 1), k(a, 1), k(b, 1), k(b, 1), k(b, 0.02)], 20) }
const words = (lines, w, h) => { const on = new Uint8Array(w * h); for (const [s, y, x] of lines) { let q = x ?? Math.round((w - s.length * 4 + 1) / 2); for (const ch of s) { const g = F3[ch]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') { const a = q + i % 3, b = y + Math.floor(i / 3); if (a >= 0 && a < w && b < h) on[b * w + a] = 1 } q += 4 } } return on }
export const SIGN = { w: 43, h: 19, stick: 60 }
const FRONT = words([['EVERYTHING', 3], ['MUST GO', 11]], SIGN.w, SIGN.h), BACK = words([['MAKE THEM', 3], ['WORK', 11, 16]], SIGN.w, SIGN.h)
// bottom end of the stick and its direction. s: 0 it stands on the ground beside him, 1 it lies on his shoulder. hide: he is behind it
export function signLies(B, N, s, hide = 0) {
  const m = B.base, foot = B.leg[1].sole, S = B.sh[1], stand = { p: add([foot[0], 0.6, foot[2]], apply(m, [23, 0, 3])), d: norm(apply(m, [0.02, 1, -0.04])), g: 47 }
  const grip = add(S, apply(m, [-2, -6.5, 12.5])), over = add(S, apply(m, [-0.5, N.armR * N.delt + 1.6, -1])), d1 = norm(sub(over, grip)), late = { p: sub(grip, mul(d1, 9)), d: d1, g: 9 }
  const front = { p: add([B.pelvis.o[0], 6, B.pelvis.o[2]], apply(m, [0, 0, 16])), d: norm(apply(m, [0, 1, 0.04])), g: 34 }
  const a = { p: mixV(stand.p, late.p, s), d: norm(mixV(stand.d, late.d, s)), g: mix(stand.g, late.g, s) }
  return hide ? { p: mixV(a.p, front.p, hide), d: norm(mixV(a.d, front.d, hide)), g: mix(a.g, front.g, hide) } : a
}
// the hand (or both) on the stick
export const gripOf = (i, s, hide = 0) => (B, N) => {
  const l = signLies(B, N, s, hide), m = B.base, k = i ? 1 : -1, q = Math.max(s * (1 - hide), 0), d = norm(apply(m, [-k * mix(0.25, 0.85, q), 0.3 * q, mix(1, 0.3, q)])), n = norm(apply(m, [-k * mix(1, 0.2, q), 0, -mix(0, 1, q)])), at = add(l.p, mul(l.d, l.g + (hide && !i ? -7 * hide : 0)))
  return { p: sub(at, add(mul(d, 2.7 * N.handS), mul(n, 1.0))), d, n, pole: apply(m, [k * 0.7, -1, -0.5]), curl: 88, thumb: 0.15 }
}
export const sign = (s, back) => (f, N, B, ch) => {
  if (ch.noSign) return
  const { p, d } = signLies(B, N, ch.signUp ?? s, ch.hide ?? 0), r = f.r, len = SIGN.stick - 12 * (ch.hide ?? 0), top = add(p, mul(d, len)), st = r.addPart('stick', { mat: f.mat('wood'), group: 'stick', line: 0.3, thick: 1.5 })
  f.tube(st, [[p, 0.75], [mixV(p, top, 0.5), 0.75], [add(top, mul(d, 4)), 0.75]], B.base[2], { cols: 6 })
  // the board shows its face to us, however it leans: straight letters, each a little higher than the last
  const c = add(top, mul(d, SIGN.h / 2)), t0 = r.turned([0, 0, 0]), q = r.turned(d), slope = clamp(-(q[0] - t0[0]) / Math.max(0.35, q[1] - t0[1]), -0.4, 0.4), cx = Math.round(r.sx(c)), cy = Math.round(r.sy(c)), z = r.sz(c) + 2.5
  f.after.push(() => { const on = back ? BACK : FRONT, W = SIGN.w, H = SIGN.h, m = back ? 'board' : 'sale', t = back ? 'ink' : 'letters', half = W >> 1
    const up = (x) => Math.round(slope * (Math.floor(clamp(x, 0, W - 1) / 4) * 4 + 1 - half))
    for (let x = -1; x <= W; x++) for (let y = -1; y <= H; y++) { const rim = x < 0 || y < 0 || x === W || y === H; if (rim && (x < 0 || x === W) && (y < 0 || y === H)) continue; r.stamp(cx + x - half, cy + y - (H >> 1) - up(x), z, rim ? f.code(m, 0) : on[y * W + x] ? f.code(t, 2) : f.code(m, y === 0 ? 3 : y === H - 1 ? 1 : 2)) } })
}
// the staff tag: red, a photo of the first day, one line. Seven pixels wide when he faces us
const PIC = ['rrrrrrr', 'wwwwwww', 'wbhhhbw', 'whsshhw', 'whesehw', 'wbsssbw', 'wbgggbw', 'wwwwwww', 'wllllww'], KEY = { r: ['tagRed', 2], w: ['tagWhite', 3], b: ['tagBlue', 2], h: ['tagHair', 2], s: ['tagSkin', 2], e: ['tagHair', 0], g: ['tagShirt', 2], l: ['tagHair', 3] }
export const badge = (f, N, B, ch, person) => {
  const tops = person.wear.top, G = tops[tops.length - 1], r = f.r, h = N.chestH + 1.5, deg = G.open ? -(f.gapAt(N, G, h) + 19) : -27, at = (d, l = 0.6) => f.onTop(N, B, G, h, d, ch, l), p = at(deg), o = mul(sub(at(deg, 3), p), 1), t = Math.hypot(o[0], o[1], o[2]) || 1, face = (r.lie ? r.turned(o)[2] - r.turned([0, 0, 0])[2] : o[2]) / t
  if (face < 0.2) return
  if (r.zoom < 0.75) { const x = Math.floor(r.sx(p)), y = Math.floor(r.sy(p)), z = r.sz(p); for (let b = 0; b < 3; b++) for (let a = 0; a < 2; a++) r.put(x + a, y + b, z, f.code(b ? 'tagWhite' : 'tagRed', b ? 3 : 2), 2.6); return }
  const w = face > 0.62 ? 7 : face > 0.4 ? 5 : 3, skip = w === 7 ? [] : w === 5 ? [1, 5] : [1, 2, 4, 5], x0 = Math.floor(r.sx(p)) - (w >> 1), y0 = Math.floor(r.sy(p)) - 3, z = r.sz(p), cols = [0, 1, 2, 3, 4, 5, 6].filter((k) => !skip.includes(k)), near = 2.6
  for (let y = -1; y <= PIC.length; y++) for (let x = -1; x <= w; x++) { const rim = x < 0 || y < 0 || x === w || y === PIC.length; if (rim && (x < 0 || x === w) && (y < 0 || y === PIC.length)) continue; const k = rim ? ['tagHair', 0] : KEY[PIC[y][cols[x]]]; r.put(x0 + x, y0 + y, z, f.code(k[0], k[1]), near) }
}
export const TAG = { tagRed: '#c04a3a', tagWhite: '#e6dfcd', tagBlue: '#a9c0c8', tagHair: '#6d5642', tagSkin: '#d3a083', tagShirt: '#7f9a72', wood: '#a98458', letters: '#e8dcc4', sale: '#c2432f', board: '#ddd2b8', ink: '#4a3f4c' }

// a pile of work, in both hands or on one
export const pile = (n, i = null) => (f, N, B) => {
  const r = f.r, a = B.arm, m = B.base, c0 = i == null ? add(mul(add(a[0].wrist, a[1].wrist), 0.5), add(mul(m[2], 4.5), [0, 0.6, 0])) : add(a[i].wrist, add(mul(a[i].hand.d, 3.6 * N.handS), mul(a[i].hand.n, 1.6))), X = m[0], Z = m[2]
  for (let k = 0; k < n; k++) { const s = ((k * 7) % 3 - 1) * 0.7, c = add(c0, add([0, 1 + k * 2.1, 0], add(mul(X, s), mul(Z, ((k * 5) % 3 - 1) * 0.6)))); slab(f, r.addPart('paper' + k, { mat: f.mat(k % 3 === 1 ? 'folder' : 'paper'), group: 'paper' + k, line: 0.25, tones: [0.2, 0.55, 2] }), c, X, [0, 1, 0], Z, 11, 2, 8.4) }
}
export const chair = (f, N, B) => {
  const r = f.r, m = B.base, o = [B.pelvis.o[0], 0, B.pelvis.o[2]], at = (x, y, z) => add(o, apply(m, [x, y, z])), S = 18, one = (n, l) => r.addPart(n, { mat: f.mat('chair'), group: n, line: 0.4, ...l }), leg = { thick: 1.3 }
  slab(f, one('seat', { mat: f.mat('chairSeat') }), at(0, S - 1, 1.5), m[0], [0, 1, 0], m[2], 18, 2.4, 16); for (const x of [-7.5, 7.5]) { for (const z of [-5.5, 8]) f.tube(one('leg' + x + z, leg), [[at(x, 0.5, z), 0.85], [at(x, S - 2, z), 0.85]], m[2], { cols: 6 }); f.tube(one('post' + x, leg), [[at(x, S - 2, -6), 0.85], [at(x, S + 21, -8), 0.85]], m[2], { cols: 6 }) }
  slab(f, one('rest', { mat: f.mat('chairSeat') }), at(0, S + 17, -7.8), m[0], [0, 1, 0], m[2], 16, 8, 1.6)
}
export const STUFF = { paper: '#e9e4d6', folder: '#d9b45a', chair: '#5a5560', chairSeat: '#8a5f4a' }
