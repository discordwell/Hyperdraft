// Things one holds, sits on and wears always. Each draws itself with the figure's own shapes.
import { add, sub, mul, norm, apply, cross, mix, mixV, dot, clamp } from './math.js'; import { F3 } from './pix.js'
// a box with real corners. X, Y, Z: its own directions
export const slab = (f, part, c, X, Y, Z, w, h, d) => { const k = (y, q) => ({ c: add(c, mul(Y, y)), X, Z, w: w / 2 * q, f: d / 2 * q, b: d / 2 * q, e: 14 }), a = -h / 2, b = h / 2; f.loft(part, [k(a, 0.02), k(a, 1), k(a, 1), k(b, 1), k(b, 1), k(b, 0.02)], 20) }
const words = (lines, w, h) => { const on = new Uint8Array(w * h); for (const [s, y, x] of lines) { let q = x ?? Math.round((w - s.length * 4 + 1) / 2); for (const ch of s) { const g = F3[ch]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') { const a = q + i % 3, b = y + Math.floor(i / 3); if (a >= 0 && a < w && b < h) on[b * w + a] = 1 } q += 4 } } return on }
export const SIGN = { w: 43, h: 19, stick: 63 }
const FRONT = words([['EVERYTHING', 3], ['MUST GO', 11]], SIGN.w, SIGN.h), BACK = words([['MAKE THEM', 3], ['WORK', 11, 16]], SIGN.w, SIGN.h)
// bottom end of the stick and its direction. s: 0 it stands on the ground beside him, 1 it lies on his shoulder. hide: he is behind it
export function signLies(B, N, s, hide = 0) {
  const m = B.base, S = B.sh[1], low = add([B.pelvis.o[0], B.pelvis.o[1] - 3.5, B.pelvis.o[2]], apply(m, [15, 0, 10])), stand = { p: low, d: norm([0.07, 1, -0.03]), g: 9 }
  const grip = add(S, apply(m, [2.5, -10, 9])), over = add(S, apply(m, [5.0, N.armR * N.delt + 2.2, 1.5])), d1 = norm(sub(over, grip)), late = { p: sub(grip, mul(d1, 9)), d: d1, g: 9 }
  const front = { p: add([B.pelvis.o[0], 6, B.pelvis.o[2]], apply(m, [0, 0, 26])), d: norm(apply(m, [0, 1, 0.02])), g: 34 }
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
  const c = add(top, mul(d, SIGN.h / 2)), t0 = r.turned([0, 0, 0]), q = r.turned(d), slope = clamp(-(q[0] - t0[0]) / Math.max(0.35, q[1] - t0[1]), -0.4, 0.4), lean = Math.abs(slope) < 0.14 ? 0 : slope, cx = Math.round(r.sx(c)), cy = Math.round(r.sy(c)), z = Math.max(r.sz(c), r.sz(add(top, mul(d, 4)))) + 2.5
  f.signLost = 0; f.after.push(() => { const on = back ? BACK : FRONT, W = SIGN.w, H = SIGN.h, m = back ? 'board' : 'sale', t = back ? 'ink' : 'letters', half = W >> 1
    const up = (x) => Math.round(lean * (Math.floor(clamp(x, 0, W - 1) / 4) * 4 + 1 - half))
    for (let x = -1; x <= W; x++) for (let y = -1; y <= H; y++) { const rim = x < 0 || y < 0 || x === W || y === H; if (rim && (x < 0 || x === W) && (y < 0 || y === H)) continue; r.stamp(cx + x - half, cy + y - (H >> 1) - up(x), z, rim ? f.code(m, 0) : on[y * W + x] ? f.code(t, 2) : f.code(m, y === 0 ? 3 : y === H - 1 ? 1 : 2)); if (!rim && on[y * W + x] && !r.has(cx + x - half, cy + y - (H >> 1) - up(x), f.code(t, 2))) f.signLost++ } })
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
export const chair = (f, N, B, kind = 'chair') => {
  if (kind === 'bus') return busSeat(f, N, B)
  const r = f.r, m = B.base, o = [B.pelvis.o[0], 0, B.pelvis.o[2]], at = (x, y, z) => add(o, apply(m, [x, y, z])), S = 18, one = (n, l) => r.addPart(n, { mat: f.mat('chair'), group: n, line: 0.4, ...l }), leg = { thick: 1.3 }
  slab(f, one('seat', { mat: f.mat('chairSeat') }), at(0, S - 1, 1.5), m[0], [0, 1, 0], m[2], 18, 2.4, 16); for (const x of [-7.5, 7.5]) { for (const z of [-5.5, 8]) f.tube(one('leg' + x + z, leg), [[at(x, 0.5, z), 0.85], [at(x, S - 2, z), 0.85]], m[2], { cols: 6 }); f.tube(one('post' + x, leg), [[at(x, S - 2, -6), 0.85], [at(x, S + 21, -8), 0.85]], m[2], { cols: 6 }) }
  slab(f, one('rest', { mat: f.mat('chairSeat') }), at(0, S + 17, -7.8), m[0], [0, 1, 0], m[2], 16, 8, 1.6)
}
// two of the bus's own seats would be too many: one, with a high back
const busSeat = (f, N, B) => { const m = B.base, o = [B.pelvis.o[0], 0, B.pelvis.o[2]], at = (x, y, z) => add(o, apply(m, [x, y, z - (B.away ?? 0)])), one = (n, mat, l) => f.r.addPart(n, { mat: f.mat(mat), group: n, line: 0.4, ...l }), back = norm(apply(m, [0, 1, -0.16]))
  slab(f, one('seat', 'busSeat'), at(0, 15.5, 1), m[0], [0, 1, 0], m[2], 23, 6, 18); slab(f, one('foot', 'steelSeat'), at(0, 6.5, 0), m[0], [0, 1, 0], m[2], 15, 12, 7); slab(f, one('rest', 'busSeat'), add(at(0, 36, -9.5), [0, 0, 0]), m[0], back, norm(apply(m, [0, 0.16, 1])), 23, 40, 4.4); slab(f, one('grip', 'steelSeat'), at(0, 58, -13), m[0], back, m[2], 17, 3, 3) }
export const STUFF = { busSeat: '#7a4a5c', steelSeat: '#8b9098', paper: '#e9e4d6', folder: '#d9b45a', chair: '#5a5560', chairSeat: '#8a5f4a' }

// What he carries: an old rucksack, and on it the ribbon of everybody he has signed. ribbons: how many, or their colours by name
export const RIBBONS = { ribbon0: '#c23f36', ribbon1: '#e9b43c', ribbon2: '#4a63b8', ribbon3: '#e8e0d0', ribbon4: '#4f9a6a', ribbon5: '#c8688c', ribbon6: '#e07f3a', ribbon7: '#6fb3cf' }
export const rucksack = (ribbons) => (f, N, B, ch, person) => {
  if (ch.lie || ch.seat > 0.4) return
  const r = f.r, a = B.at(N.chestH - 1), m = a.m, tops = person.wear.top, G = tops[tops.length - 1], back = -(f.topRing(N, B, G, N.chestH - 2, ch).b), at = (x, y, z) => add(a.o, add(mul(m[0], x), add(mul(m[1], y), mul(m[2], back + z)))), one = (n, mat, o) => r.addPart(n, { mat: f.mat(mat), group: n, line: 0.4, tones: [0.12, 0.62, 2], ...o })
  f.tube(one('pack', 'pack'), [[at(0, -14, -4.6), 9.4, 5.2], [at(0, -8, -6.6), 10.8, 7.2], [at(0, 0, -6.4), 10.4, 7], [at(0, 5.4, -4.8), 8.8, 5.4]], m[2], { cols: 14, e: 2.8 })
  f.tube(one('flap', 'packDark'), [[at(0, 2.4, -7.6), 10.4, 6.2], [at(0, 6.6, -5.6), 9.2, 5.6], [at(0, 8.4, -4), 6.4, 3.8]], m[2], { cols: 14, e: 2.6 }); for (const s of [-1, 1]) f.tube(one('side' + s, 'packDark'), [[at(s * 10.6, -11, -6), 2.4, 3.6], [at(s * 11, -5, -6.6), 2.4, 3.8]], m[2], { cols: 10, e: 2.8 }); f.tube(one('front', 'packDark'), [[at(0, -11, -13), 6.4, 2], [at(0, -4.5, -13.6), 6.4, 2]], m[2], { cols: 10, e: 3 })
  // the ribbons hang from its side and swing a little behind him
  const n = Array.isArray(ribbons) ? ribbons.length : ribbons, name = (i) => (Array.isArray(ribbons) ? ribbons[i] : 'ribbon' + (i % 8)), sw = ch.sway
  for (let i = 0; i < Math.min(n, 14); i++) { const s = i % 4 === 3 ? 1 : -1, x = s * (12.8 + (i % 2) * 0.5), z = -3.4 - (i % 5) * 2.3, L = 12 + ((i * 7) % 5) * 2.2, p = at(x, -4.4 + (i % 3) * 0.7, z), q = add(p, add([0, -L, 0], mul(sw, 0.5 + (i % 3) * 0.3))); f.tube(one('ribbon ' + i, name(i), { thick: 1.6, line: 0.15, weak: true, tones: [-0.1, 0.8, 2] }), [[p, 0.8, 0.5], [add(add(p, mul(sub(q, p), 0.5)), mul(m[0], s * (0.4 + (i % 2) * 0.5))), 0.9, 0.5], [q, 0.9, 0.5]], m[2], { cols: 6, e: 4 }) }
  // the straps, over whatever he wears
  f.after.push(() => { const c = f.code('strapD', 2), d = f.code('strapD', 1); for (const s of [-1, 1]) for (const k of r.zoom > 1.4 ? [0, 3, 6, 9] : [0, 7]) r.stroke([[N.shoulderH - 0.6, 56], [N.shoulderH - 3.6, 42], [N.chestH - 1, 40], [N.waistH + 2, 56], [N.waistH - 1, 86]].map(([h, q]) => f.onTop(N, B, G, h, s * (q + k), ch, 0.5)), k === 0 ? d : c, 2.2, G.name) })
}

// The staff cards of whoever he has signed, on their lanyards over his near shoulder, fanned like a hand of cards. They are set
// pixel by pixel, for six of them have to be told apart on a man of 105 pixels (the fight) and still be colours on one of 56
// (the map). cards: [{ band, skin, hair, shirt }] as names of colours, the oldest first; the last six are seen.
export const SEEN = 6
export const LANYARDS = { lanWhite: '#f1ead9', lanLine: '#8b8378', lanInk: '#1b1315' }
export const lanyards = (cards) => (f, N, B, ch, person) => {
  if (ch.lie > 0.3) return
  const r = f.r, tops = person.wear.top, G = tops[tops.length - 1], sw = ch.sway ?? [0, 0, 0], L = cards.slice(-SEEN), n = L.length, big = r.zoom > 1.4, small = r.zoom < 0.75
  const on = (h, d, l = 0.8) => f.onTop(N, B, G, h, d, ch, l), mid = -30, hang = -24, low = N.waistH + (big ? 1.6 : small ? -0.5 : -1) + 5 * clamp((ch.seat ?? 0) * 2), o = sub(on(low, hang, 3), on(low, hang, 0)), face = o[2] / (Math.hypot(...o) || 1); if (face < 0.15) return
  // a card: how wide and high without its edge, and how far the next one lies
  const [w, h, far] = big ? [6, 8, 5] : small ? (n > 3 ? [1, 3, 2] : [2, 3, 3]) : [3, 6, 4], q = add(on(low, hang, 1.6), mul(sw, 0.5)), X = r.sx(q), Y = r.sy(q), z = Math.max(r.sz(q), r.sz(on(low - 4, hang, 1)), r.sz(on(low - 8, hang, 1))) + 2.2, side = clamp(face * 1.15), wide = side < 0.6 ? Math.max(1, w - (big ? 2 : 1)) : w
  // they hang before the belly and not in it, and stay on his front, however he is turned: as far as one sees it, and closer together when that is little
  const seen = []; for (let d = -80; d <= 60; d += 10) { const a = on(low, d, 0.4), b = sub(on(low, d, 2), a); if (b[2] > 0.25 * Math.hypot(...b)) seen.push(r.sx(a)) }
  const x0 = Math.min(X, ...seen) + wide / 2, x1 = Math.max(X, ...seen) - wide / 2 + 0.5, step = Math.max(side > 0.6 ? (big ? 4 : small ? 2 : 3) : 1, Math.min(Math.round(far * side), n > 1 ? Math.floor((x1 - x0) / (n - 1)) : far)), half = (n - 1) / 2 * step, C = clamp((X - x0 - half) / Math.max(0.01, x1 - x0 - 2 * half)) * Math.max(0, x1 - x0 - 2 * half) + x0 + half
  const dot = (x, y, name, tone, zz = z) => { if (x < 0 || y < 0 || x >= r.W || y >= r.H) return; const i = y * r.W + x; if (r.part[i] && zz < r.idz[i] - 0.01) return; r.idx[i] = f.code(name, tone); r.idz[i] = zz }
  const at = L.map((_, i) => { const m = i - (n - 1) / 2; return { x: Math.round(C + m * step - wide / 2), y: Math.round(Y - (big ? 0.55 : small ? 0 : 0.34) * m * m) + (small && i % 2 ? 1 : 0) } })
  // the bands: together on the shoulder, apart where the cards hang
  const lines = L.map((c, i) => { const m = i - (n - 1) / 2, k = big ? 1.5 : 0.8, p = [on(N.shoulderH - 0.4, mid * 1.5), on(N.shoulderH - 4, mid * 1.3), on(N.chestH - 1, mid * 1.05, 1.2)].map((v, j) => [r.sx(v) - 0.5 + m * k * (0.7 + j * 0.15) * side, r.sy(v) - 0.5, r.sz(v)]); p.push([at[i].x + wide / 2 - 0.5, at[i].y - 1, z]); return p })
  const run = (p, put) => { for (let j = 1; j < p.length; j++) { const [ax, ay, az] = p[j - 1], [bx, by, bz] = p[j], k = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)))); for (let t = 0; t <= k; t++) put(Math.round(ax + (bx - ax) * t / k), Math.round(ay + (by - ay) * t / k), az + (bz - az) * t / k) } }
  const over = (x, y, zz, name, tone) => { const i = y * r.W + x; if (x < 0 || y < 0 || x >= r.W || y >= r.H || !r.part[i] || zz + 2.4 < r.idz[i]) return; r.idx[i] = f.code(name, tone) }
  if (!small) lines.forEach((p) => run(p, (x, y, zz) => { over(x - 1, y, zz, 'lanInk', 0); over(x + 1, y, zz, 'lanInk', 0); if (big) over(x + 2, y, zz, 'lanInk', 0) }))
  lines.forEach((p, i) => run(p, (x, y, zz) => { over(x, y, zz, L[i].band, 2); if (big) over(x + 1, y, zz, L[i].band, 3) }))
  // the cards, the newest in front
  at.forEach(({ x, y }, i) => { const c = L[i], zz = z + i * 0.05
    if (small) { for (let a = 0; a < wide; a++) { dot(x + a, y, c.band, 2, zz); dot(x + a, y + 1, 'lanWhite', 2, zz); dot(x + a, y + 2, 'lanWhite', 2, zz) } return }
    for (let b = -1; b <= h; b++) for (let a = -1; a <= wide; a++) { const edge = a < 0 || b < 0 || a === wide || b === h; if (edge && (a < 0 || a === wide) && (b < 0 || b === h)) continue
      const m = wide >> 1, in_ = big && b > 1 && b < 6 && a > 0 && a < wide - 1
      if (edge) dot(x + a, y + b, 'lanInk', 0, zz)
      else if (b < 2) dot(x + a, y + b, c.band, 2, zz)
      else if (in_) dot(x + a, y + b, b === 2 ? c.hair : b === 5 ? c.shirt : c.skin, 2, zz)
      else if (!big && a === m && b < 5) dot(x + a, y + b, b === 2 ? c.hair : c.skin, 2, zz)
      else dot(x + a, y + b, 'lanWhite', 2, zz) } })
}
