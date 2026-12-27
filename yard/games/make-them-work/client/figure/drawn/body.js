// A person as numbers: bones first, then the skin and the clothes as lofts round them.
import { add, sub, mul, dot, cross, norm, len, mix, mixV, mixM, apply, times, forward, turn, tilt, clamp, smooth, curve, hash } from './math.js'
import { palette, ramp } from './colour.js'
import { drawFace, drawFaceNear, drawFaceFar } from './face.js'
import { blank } from './pose.js'
import { gripOf, chair, pile } from './things.js'
const REST = blank()
export const SEAT = 24.5

const PI = Math.PI
const sgnPow = (s, e) => (e === 2 ? s : Math.sign(s) * Math.abs(s) ** (2 / e))

export class Figure {
  constructor(raster) { this.r = raster; this.phases = new WeakMap() }

  // ---- shapes -------------------------------------------------------------
  // rings: {c, X, Z, w, f, b, e} from below upwards (or along the limb); gap: half the opening at the front, in degrees
  loft(part, rings, cols = 14, open = false) {
    const P = new Float32Array(rings.length * cols * 3)
    rings.forEach((k, r) => {
      const g = open ? (k.gap || 0) * PI / 180 : 0
      for (let c = 0; c < cols; c++) {
        const th = open ? g + (2 * PI - 2 * g) * c / (cols - 1) : -PI + 2 * PI * c / cols
        const u = k.bump ? k.bump(th) : 0, s = sgnPow(Math.sin(th), k.e || 2) * (k.w + u), q = Math.cos(th), t = sgnPow(q, k.e || 2) * ((q > 0 ? k.f : k.b) + u), i = (r * cols + c) * 3, up = k.lift ? k.lift(th) : 0, Y = up ? cross(k.Z, k.X) : null
        P[i] = k.c[0] + k.X[0] * s + k.Z[0] * t; P[i + 1] = k.c[1] + k.X[1] * s + k.Z[1] * t; P[i + 2] = k.c[2] + k.X[2] * s + k.Z[2] * t; if (up) { P[i] += Y[0] * up; P[i + 1] += Y[1] * up; P[i + 2] += Y[2] * up }
      }
    })
    this.r.net(P, rings.length, cols, !open, part)
  }
  // pts: [place, radius, front?, back?]; front: which way the front of the limb looks
  tube(part, pts, front, { cols = 10, start = true, end = true, e = 2 } = {}) {
    const n = pts.length, rings = []
    for (let i = 0; i < n; i++) {
      const T = norm(sub(pts[Math.min(n - 1, i + 1)][0], pts[Math.max(0, i - 1)][0]))
      let Z = sub(front, mul(T, dot(front, T))); if (len(Z) < 0.05) Z = sub([0, 1, 0.3], mul(T, T[1] + 0.3 * T[2])); Z = norm(Z)
      const X = cross(T, Z), [c, w, f = w, b = f] = pts[i]
      rings.push({ c, X, Z, w, f, b, e, T })
    }
    const cap = (k, d) => [[0.55, 0.8], [0.92, 0.35]].map(([a, s]) => ({ ...k, c: add(k.c, mul(k.T, d * a * Math.min(k.w, k.f))), w: k.w * s, f: k.f * s, b: k.b * s }))
    if (start) rings.unshift(...cap(rings[0], -1).reverse())
    if (end) rings.push(...cap(rings[rings.length - 1], 1))
    this.loft(part, rings, cols)
  }
  ik(a, target, l1, l2, pole) {
    let d = sub(target, a), D = len(d); const T = norm(d)
    if (D > l1 + l2 - 0.05) { D = l1 + l2 - 0.05; target = add(a, mul(T, D)) }
    D = Math.max(D, Math.abs(l1 - l2) + 0.3)
    const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x))
    const p = norm(sub(pole, mul(T, dot(pole, T))))
    return { mid: add(add(a, mul(T, x)), mul(p, y)), end: target }
  }
  mat(name) { const i = this.mats.indexOf(name); if (i >= 0) return i; this.mats.push(name); return this.mats.length - 1 }
  code(name, tone) { return this.mat(name) * 8 + tone + 1 }

  // ---- bones --------------------------------------------------------------
  // Where hips and head lie between two pixels when he only stands there. In a pose they move by whole pixels away from that, so
  // nothing swims; over the days that place itself creeps, so that no stop shifts all of him at once.
  phase(N) { let p = this.phases.get(N); if (!p) { const b = this.bones(N, REST, null), f = (x) => x - Math.floor(x), r = this.r; this.phases.set(N, (p = [f(r.sx(b.raw[0])), f(r.sy(b.raw[0])), f(r.sx(b.raw[1])), f(r.sy(b.raw[1]))])) } return p }
  bones(N, ch, ph = this.phase(N)) {
    const r = this.r, snap = (p, a, b) => { if (!ph || r.lie || r.zoom !== 1) return p; const x = r.sx(p), y = r.sy(p); return [p[0] + Math.round(x - a) + a - x, p[1] - (Math.round(y - b) + b - y), p[2]] }
    const B = { raw: [] }, yaw = N.yaw + ch.yaw
    B.base = turn(yaw)
    const stood = N.ankle + (N.thigh + N.shin) * (1 - N.slack) + (N.straight ?? 0) + ch.dip, hipY = mix(stood, SEAT + N.butt * 0.4, ch.seat)
    const at = (x, y, z) => apply(B.base, [x, y, z])
    let o = at(ch.hipX, hipY, N.hipFwd + ch.hipZ); o = add(o, [ch.x, 0, 0]); B.raw[0] = o; o = snap(o, ph?.[0], ph?.[1])
    B.pelvis = { o, m: times(times(times(B.base, turn(ch.hipYaw)), tilt(ch.hipRoll)), forward(N.pelTilt + ch.pel)) }
    // spine
    const H = [0, N.waistH, N.chestH, N.shoulderH - 2, N.neckH], bend = [0, N.bendLow + ch.bend * 0.4, N.bendMid + ch.bend * 0.4 , N.bendUp + ch.bend * 0.2 - ch.breath * 2.2]
    const seg = [B.pelvis.m]
    for (let i = 1; i < 4; i++) seg.push(times(times(times(seg[i - 1], turn(ch.twist / 3)), tilt(ch.side / 3)), forward(bend[i])))
    const pos = [B.pelvis.o]; for (let i = 1; i < 5; i++) pos.push(add(pos[i - 1], mul(seg[i - 1][1], H[i] - H[i - 1])))
    const jm = [seg[0], mixM(seg[0], seg[1], 0.5), mixM(seg[1], seg[2], 0.5), mixM(seg[2], seg[3], 0.5), seg[3]]
    B.at = (h) => {
      if (h <= 0) { const k = clamp(-h / 14), y = norm(mixV(jm[0][1], [0, 1, 0], k)); return { o: add(pos[0], mul(y, h)), m: jm[0] } }
      for (let i = 1; i < 5; i++) if (h <= H[i] || i === 4) { const t = (h - H[i - 1]) / (H[i] - H[i - 1]); return { o: mixV(pos[i - 1], pos[i], t), m: mixM(jm[i - 1], jm[i], clamp(t)) } }
    }
    B.chest = { o: pos[3], m: seg[2] }
    // shoulders
    B.sh = [-1, 1].map((s, i) => {
      const c = ch.sh[i]
      return add(B.at(N.shoulderH - 3).o, apply(seg[2], [s * N.shW, N.shUp + c.up + ch.breath * 1.1, N.shFwd + c.fwd]))
    })
    // neck and head: the head keeps its own direction, whatever the back does
    const nb = B.at(N.neckH - 1), hy = N.yaw + N.headYaw + Math.round((ch.yaw + ch.twist * 0.5 + ch.headYaw) / 5) * 5
    const nf = N.neckF + ch.neckF, nd = apply(turn(yaw + ch.twist), [Math.sin(-ch.headRoll * 0.4 * PI / 180), Math.cos(nf * PI / 180), Math.sin(nf * PI / 180)])
    const top = add(nb.o, mul(nd, N.neckL))
    const hm = times(times(turn(hy), tilt(Math.round(ch.headRoll / 4) * 4)), forward(N.headPitch + Math.round(ch.headPitch / 4) * 4))
    let ho = sub(top, apply(hm, [0, 3.2, -1.6]))
    B.raw[1] = ho; ho = snap(ho, ph?.[2], ph?.[3])
    B.neck = [nb.o, top]; B.head = { o: ho, m: hm, yaw: hy, at: (p) => add(ho, apply(hm, p)) }
    // legs
    B.leg = [-1, 1].map((s, i) => {
      const f = ch.foot[i], hip = add(B.pelvis.o, apply(B.pelvis.m, [s * N.hipW, -2, 0]))
      const fy = s * N.footOut + f.yaw, sole = at(s * N.stance + f.x, f.lift, f.z), fm = times(times(B.base, turn(fy)), forward(f.pitch))
      const ankle = add(add(sole, [ch.rootX || 0, 0, 0]), apply(fm, [0, N.ankle, 0]))
      const k = this.ik(hip, ankle, N.thigh, N.shin, apply(times(B.base, turn(fy * 0.8 + s * N.kneeOut)), [0, 0.12, 1]))
      return { hip, knee: k.mid, ankle: k.end, fm, sole: sub(k.end, apply(fm, [0, N.ankle, 0])) }
    })
    return B
  }
  // the bare outline of the trunk at a height over the hips
  trunk(N, h) {
    const hang = N.hang ? (h < N.bellyH ? 0.62 : 1.15) : 1, bump = (c, w) => Math.exp(-(((h - c) / (w * hang)) ** 2)) // a belly that hangs: full below, easy above
    const w = curve([[-8, N.hipsW - 0.6], [-2, N.hipsW], [N.waistH - 1, N.waistW], [N.chestH, N.chestW], [N.shoulderH - 4, N.chestW * 0.96], [N.shoulderH - 0.5, N.chestW * 0.74], [N.neckH - 0.6, N.neckR + 1.2], [N.neckH + 1, N.neckR + 0.2]], h) + N.belly * 0.42 * bump(N.bellyH, 5.5)
    const f = curve([[-8, 4.4], [-2, 5.2], [N.waistH - 1, 5.0], [N.chestH, 5.4 + N.chestD], [N.shoulderH - 4, 5.0 + N.chestD * 0.8], [N.shoulderH - 0.5, 3.8], [N.neckH + 1, N.neckR]], h) + N.belly * bump(N.bellyH, 5.2)
    const b = curve([[-8, 5.0], [-3, 5.6 + N.butt], [N.waistH - 1, 4.6], [N.chestH + 1, 5.6 + N.back], [N.shoulderH - 2, 5.2 + N.back * 0.8], [N.neckH + 1, N.neckR + 0.4]], h)
    return { w, f, b }
  }

  // ---- clothes --------------------------------------------------------------
  topRing(N, B, g, h, ch) {
    const o = this.trunk(N, Math.max(h, -4)), off = g.off
    let { w, f, b } = o
    // cloth hangs from the widest place above it
    for (let k = Math.max(h, 0) + 2; k < N.chestH + 3; k += 2.5) { const q = this.trunk(N, k); w = Math.max(w, q.w * g.hang + w * (1 - g.hang)); f = Math.max(f, q.f * g.hang + f * (1 - g.hang)); b = Math.max(b, q.b * g.hang * 0.9 + b * (1 - g.hang * 0.9)) }
    const k = this.lower = clamp((N.shoulderH - 4 - h) / 16), rib = g.rib && h < -g.hem + 2.2 ? -g.rib : 0
    w += off + g.loose * k * 0.8 + rib; f += off + g.loose * k + rib; b += off + g.loose * k * 0.9 + rib
    if (h < 1) { const d = clamp((1 - h) / 4) * 0.9; w += d * 0.6; f += d; b += d * 0.5 }
    // cloth that is too large hangs in slack folds, drawn up at the sides
    const A = g.bag * clamp((N.chestH + 1 - h) / 8) * clamp((h + g.hem - 1) / 3), B2 = g.bag * 0.35 * clamp((h - N.chestH + 4) / 4)
    const bump = g.bag > 0.02 ? (th) => { const a = Math.abs(th + 0.25); return A * 0.62 * Math.sin(1.05 * h - 2.6 * a + 1.0) * (0.55 + 0.45 * Math.cos(th * 1.5 + 0.6)) + B2 * Math.sin(h * 0.9 + 3.2 * a) } : null
    const a = B.at(h)
    let c = a.o
    if (h < -3) { const d = clamp((-3 - h) / 28); const e = g.flare ? clamp((-3 - h) / 7) : 0; w += g.flare * d + e * 1.8; f += g.flare * d * 0.8 + e * 1.6; b += g.flare * d + e * 0.6; c = add(c, mul(ch.sway, d)); }
    const m = h < 0 ? mixM(a.m, B.base, clamp(-h / 10)) : a.m
    const ride = g.ride ? g.ride * clamp(1 - (h + g.hem) / 8) : 0
    return { c, X: m[0], Z: m[2], w, f, b, e: 2.3, h, bump, lift: ride ? (th) => ride * Math.max(0, Math.cos(th)) ** 0.7 : null }
  }
  gapAt(N, g, h) { return !g.open ? 0 : Math.max(0, curve([[-g.hem, g.gapLow], [0, g.gapMid], [N.chestH, g.gapTop], ...(g.zipTo ? [[N.neckH - g.zipTo, g.gapTop]] : []), [N.neckH, g.gapNeck ?? g.gapTop + 8]], h)) }
  // the place on the outside of a garment
  onTop(N, B, g, h, deg, ch, lift = 0.25) {
    const k = this.topRing(N, B, g, h, ch), t = deg * PI / 180, s = sgnPow(Math.sin(t), k.e) * (k.w + lift), q = Math.cos(t), z = sgnPow(q, k.e) * ((q > 0 ? k.f : k.b) + lift)
    return add(add(k.c, add(mul(k.X, s), mul(k.Z, z))), k.lift ? mul(cross(k.Z, k.X), k.lift(t)) : [0, 0, 0])
  }
  top(N, B, g, ch, outer) {
    const r = this.r, mat = this.mat(g.mat), rings = [], neck = N.neckH - (g.neckDrop ?? 0.6)
    const hs = []; for (let h = -g.hem; h < N.shoulderH - 3; h += h < -8 ? 2.4 : 1.2) hs.push(h); hs.push(N.shoulderH - 3, N.shoulderH - 1.4, N.shoulderH, neck)
    for (const h of hs) rings.push({ ...this.topRing(N, B, g, h, ch), gap: this.gapAt(N, g, h) })
    const inside = g.open ? r.addPart(g.name + ' inside', { mat: this.mat(g.lining || g.mat), bias: -0.55, group: g.name }) : 0
    const p = r.addPart(g.name, { mat, group: g.name, inside, line: g.open ? 0.35 : 0.8, hard: false, paint: g.paint, tones: g.tones || [0.32, 0.8, 2] })
    this.loft(p, rings, g.open ? 26 : 20, !!g.open)
    if (g.rib) {
      const q = r.addPart(g.name + ' rib', { mat: this.mat(g.ribMat || g.mat), group: g.ribs ? 'hem' : g.name, bias: g.ribs ? 0 : -0.22, tones: g.tones, line: g.ribs ? 0.15 : 0.7, weak: !!g.ribs, paint: g.ribs && r.zoom > 1.4 ? (u) => ((u * 46) % 1 < 0.3 ? { tone: 1 } : null) : null })
      this.loft(q, [-g.hem - 0.9, -g.hem + 0.3, -g.hem + 1.2].map((h) => { const k = this.topRing(N, B, g, Math.max(h, -g.hem), ch); return { ...k, c: add(k.c, [0, h < -g.hem ? -0.9 : 0, 0]), w: k.w + 0.35, f: k.f + 0.35, b: k.b + 0.35, gap: this.gapAt(N, g, h) } }), g.open ? 26 : 20, !!g.open)
    }
    if (!g.noSleeves) this.sleeves(N, B, g); else if (g.bareArms) this.bareArms(N, B, g)
    if (g.collar) this.collar(N, B, g, ch)
    if (g.hood) {
      const at = (d, h, out) => { const k = B.at(h), t = d * PI / 180, u = this.trunk(N, N.neckH); return add(k.o, add(mul(k.m[0], Math.sin(t) * (u.w + out)), mul(k.m[2], Math.cos(t) * (Math.cos(t) > 0 ? u.f + out * 0.8 : u.b + out)))) }
      const q = r.addPart(g.name + ' hood', { mat, group: g.name + ' hood', line: 0.5, tones: g.ribs ? g.tones : undefined }), pts = []
      for (let d = 28; d <= 332; d += 19) { const back = (1 - Math.cos((d - 0) * PI / 180)) / 2; pts.push([at(d, N.neckH - 1.6 + back * (0.6 + g.hood * 0.9), 0.7 + back * g.hood * 1.3), 1.0 + back * g.hood, 1.2 + back * g.hood * 1.3]) }
      this.tube(q, pts, [0, 1, 0], { cols: 8 })
    }
  }
  sleeves(N, B, g) {
    const r = this.r, L = g.sleeve ?? 1
    B.arm.forEach((a, i) => {
      const nm = 'arm' + i, p = r.addPart(nm + g.name, { mat: this.mat(g.sleeveMat || g.mat), group: g.name + (L < 0.6 ? 's' : ''), line: 1.7, tones: g.tones || [0.32, 0.8, 2], inside: 0, paint: g.sleevePaint ? g.sleevePaint(i, N.armU + N.armF, r.zoom) : null })
      const R1 = N.armR + g.off * 0.75 + g.loose * 0.25, R2 = N.foreR + g.off * 0.75 + g.loose * 0.4, pts = []
      const along = (t) => (t <= 0.5 ? mixV(a.sh, a.elbow, t * 2) : mixV(a.elbow, a.wrist, t * 2 - 1))
      const bendP = mul(norm(sub(a.elbow, mixV(a.sh, a.wrist, 0.5))), 0.5)
      const ts = L < 0.6 ? [0, 0.08, 0.2, 0.32, L * 0.95] : Array.from({ length: 25 }, (_, k) => k * 0.04).filter((t) => t <= Math.min(L, 0.96))
      for (const t of ts) {
        let rad = t < 0.5 ? mix(R1 * (t < 0.06 ? N.delt : t < 0.12 ? 1 + (N.delt - 1) * 0.9 : 1), (R1 + R2) / 2, clamp((t - 0.1) / 0.4)) : mix((R1 + R2) / 2, R2, (t - 0.5) * 2)
        let c = along(t); if (t > 0.42 && t < 0.58) c = add(c, mul(bendP, -0.7))
        // too long a sleeve gathers above the wrist and in the elbow
        const w = g.bag * (L < 0.6 ? 0 : (t > 0.6 ? 1 : 0.4)) * Math.sin(t * 46 + i * 2)
        const heap = g.push ? g.push * clamp((t - (L - 0.16)) / 0.1) : 0, q = L < 0.6 ? 0 : g.bag * (0.35 + 0.65 * clamp((t - 0.3) / 0.3))
        pts.push([add(c, mul(B.base[2], w * 0.2)), rad + heap * (0.75 + 0.35 * Math.sin(t * 70)) + w * 0.2 + (t > 0.6 ? g.bag * 0.25 : 0), undefined, undefined, q > 0.02 ? (th) => q * 0.5 * Math.sin(t * 40 + th * (i ? 1.8 : -1.8) + i) : null])
      }
      if (L < 0.6) pts[pts.length - 1][1] += 0.5
      const over = L > 0.9 ? g.over || 0 : 0, od = a.hand ? norm(add(mul(norm(sub(a.wrist, a.elbow)), 0.5), mul(a.hand.d, 0.5))) : [0, -1, 0]; for (let q = 1; q <= over; q++) pts.push([add(a.wrist, mul(od, q)), R2 * 1.02 + 0.2])
      this.tube(p, pts, B.base[2], { cols: 10, end: false })
      if (L < 0.9) { // the bare arm that comes out of a short sleeve
        const q = r.addPart(nm + 'bare', { mat: this.mat('skin'), group: 'bare' + i, line: 0.6 }), k = []
        for (let t = L - 0.1; t < 0.97; t += 0.06) { let c = along(t); if (t > 0.42 && t < 0.58) c = add(c, mul(bendP, -0.7)); k.push([c, t < 0.5 ? mix(N.armR * 0.94, (N.armR + N.foreR) / 2, clamp(t * 2)) : curve([[0.5, (N.armR + N.foreR) / 2], [0.62, N.foreR * 1.12], [1, N.foreR * 0.78]], t)]) }
        this.tube(q, k, B.base[2], { cols: 10, start: false })
      }
      if (L > 0.6 && g.cuff !== 0) {
        const q = r.addPart(nm + g.name + ' cuff', { mat: this.mat(g.ribMat || g.mat), group: g.ribs ? 'cuff' + i : g.name, bias: g.ribs ? 0 : -0.18, tones: g.ribs ? g.tones : undefined, line: g.ribs ? 0.15 : 0.8, paint: g.ribs && r.zoom > 1.4 ? (u) => ((u * 14) % 1 < 0.3 ? { tone: 1 } : null) : null }), d = over ? od : norm(sub(a.wrist, a.elbow)), e = add(along(Math.min(L, 0.95)), mul(d, over)), cr = (g.cuff || 0) + (g.push ? mix(N.foreR, (N.armR + N.foreR) / 2 + 0.5, clamp((0.95 - L) / 0.3)) : N.foreR) + g.off * 0.6
        this.tube(q, [[sub(e, mul(d, g.ribs ? 1.6 : 0.6)), cr], [add(e, mul(d, 1.5)), cr * 0.96]], B.base[2], { cols: 10 })
      }
    })
  }
  bareArms(N, B) {
    B.arm.forEach((a, i) => { const bend = mul(norm(sub(a.elbow, mixV(a.sh, a.wrist, 0.5))), -0.35), k = []; for (let t = 0; t < 0.97; t += 0.05) { const c = t <= 0.5 ? mixV(a.sh, a.elbow, t * 2) : mixV(a.elbow, a.wrist, t * 2 - 1); k.push([t > 0.42 && t < 0.58 ? add(c, bend) : c, curve([[0, N.armR * N.delt], [0.1, N.armR * N.delt * 1.04], [0.24, N.armR], [0.5, (N.armR + N.foreR) / 2 * 0.94], [0.62, N.foreR * 1.12], [1, N.foreR * 0.78]], t)]) }
      this.tube(this.r.addPart('arm' + i + 'bare', { mat: this.mat('skin'), group: 'bare' + i, line: 0.7 }), k, B.base[2], { cols: 10 }) })
  }
  collar(N, B, g, ch) {
    const q = this.r.addPart(g.name + ' collar', { mat: this.mat(g.collarMat || g.mat), group: g.name + ' collar', line: 0.4, tones: g.ribs ? g.tones : undefined, inside: this.r.addPart(g.name + ' collar inside', { mat: this.mat(g.lining || g.mat), group: g.name + ' collar', bias: -0.5 }) })
    const k = B.at(N.neckH - 1), u = this.trunk(N, N.neckH - 0.4), H = g.collar, o = g.collarOut ?? 1
    const ring = (y, out, gap) => ({ c: add(k.o, mul(k.m[1], y)), X: k.m[0], Z: k.m[2], w: u.w + out, f: u.f + out, b: u.b + out, gap, e: 2 })
    this.loft(q, [ring(-0.8, 0.4 + g.off * 0.4, g.collarGap ?? 24), ring(H * 0.5, 0.3 + o * 0.4 + g.off * 0.3, (g.collarGap ?? 24) + 4), ring(H, 0.3 + o + g.off * 0.3, (g.collarGap ?? 24) + 12)], 18, true)
  }
  // what the hoodie does not cover
  gut(N, B) {
    const r = this.r, rings = []; for (let h = -4; h <= 11; h += 1) { const u = this.trunk(N, h), bare = this.trunk({ ...N, belly: 0 }, h), k = clamp((h + 3.4) / 2.4), a = B.at(h); rings.push({ c: a.o, X: a.m[0], Z: a.m[2], w: mix(bare.w - 1, u.w - 0.1, k), f: mix(bare.f - 1, u.f, k), b: u.b - 0.4, e: 2.1 }) }
    this.loft(r.addPart('gut', { mat: this.mat('skin'), group: 'gut', line: 0.4, tones: [0.1, 0.8, 2] }), rings, 20)
    this.after.push(() => { const a = B.at(N.bellyH - 0.6), p = add(a.o, add(mul(a.m[0], -0.4), mul(a.m[2], this.trunk(N, N.bellyH - 0.6).f + 0.2))); r.put(r.sx(p) - 0.5, r.sy(p) - 0.5, r.sz(p), this.code('skin', 1), 2, 'gut'); if (r.zoom > 1.4) r.put(r.sx(p) - 0.5, r.sy(p) - 1.5, r.sz(p), this.code('skin', 1), 2, 'gut') })
  }
  pants(N, B, g) {
    const r = this.r, m = this.mat(g.mat), sag = g.sag, rings = []
    const tones = g.tones || [0.26, 0.82, 2], p = r.addPart('pants', { mat: m, group: 'pants', tones })
    for (const h of [-9 - sag, -7 - sag, -4, -1, 2, N.waistH - 3, ...(g.high ? [N.waistH - 3 + g.high] : [])]) { const u = this.trunk(g.under ? { ...N, belly: 0 } : N, Math.max(h, -7)), a = B.at(h), k = h < -6 ? 0.8 : 1, low = g.under ? g.under * clamp((h + 6) / 8) : 0; rings.push({ lift: low ? (th) => -low * Math.max(0, Math.cos(th)) : null, c: a.o, X: a.m[0], Z: a.m[2], w: (u.w + g.off * 0.6) * k, f: (u.f - (g.under ? 0 : N.belly * 0.45) + g.off * 0.6) * k, b: (u.b + g.off * 0.7) * k, e: 2.2 }) }
    this.loft(p, rings, 16)
    B.leg.forEach((l, i) => {
      const q = r.addPart('leg' + i, { mat: m, group: 'pants', line: 2.2, tones, paint: g.paintMat ? (u) => (Math.abs(u - (i ? 0.75 : 0.25)) < 0.06 ? { mat: this.mat(g.paintMat) } : null) : g.legPaint ? g.legPaint(i, N.thigh + N.shin, r.zoom) : g.crease ? (u, v) => (Math.abs(u - 0.5) < 0.035 && v > 0.12 ? { l: 0.5 } : null) : g.paint }), pts = [], fr = apply(l.fm, [0, 0, 1])
      const R = [[0, N.thighR * 0.8], [0.2, N.thighR * 0.98 + g.thigh], [0.42, N.thighR * 0.8 + g.knee], [0.5, N.kneeR + g.knee], [0.62, N.calfR + g.knee * 0.9], [0.8, N.calfR * 0.86 + g.hem], [1, N.ankleR + g.hem]]
      const end = add(l.ankle, mul(norm(sub(l.ankle, l.knee)), g.long)), shin = len(sub(end, l.knee))
      for (let t = 0; t <= 1.001; t += 0.033) {
        const c = t <= 0.5 ? mixV(l.hip, l.knee, t * 2) : mixV(l.knee, end, t * 2 - 1); let rad = curve(R, t)
        // too long: it gathers over the shoe
        const low = clamp((t - 0.7) / 0.22), w = (g.bag * low * Math.sin(t * 50 + i * 1.7) + g.bag * 0.4 * (t > 0.4 && t < 0.6 ? Math.sin(t * 40) : 0))
        const back = t > 0.5 ? (t - 0.5) * 2 * (1 - (t - 0.5) * 2) * 4 * -0.5 : 0
        const kn = g.bag * Math.exp(-(((t - 0.52) / 0.12) ** 2)), up = g.bag * clamp((0.35 - t) / 0.25)
        pts.push([add(c, mul(fr, w * 0.3 + back)), rad + w * 0.35, rad * 1.04 + w * 0.4, undefined, g.bag > 0.02 ? (th) => 0.42 * g.bag * low * Math.sin(t * 44 + th * (i ? 2.2 : -2.2)) + kn * 0.45 * Math.sin(t * 60 - th * 2) + up * 0.4 * Math.sin(t * 30 + (i ? -2.4 : 2.4) * th) : null])
      }
      if (g.short) {
        const z = r.addPart('shin' + i, { mat: this.mat('skin'), group: 'shin' + i, line: 0.5, bias: 0.02 }), bare = pts.filter((_, k) => k * 0.033 > g.short - 0.12).map(([c, , ], k, all) => { const t = 1 - (all.length - 1 - k) * 0.033, w = curve([[0.3, N.thighR * 0.84], [0.46, N.kneeR], [0.52, N.kneeR * 0.94], [0.66, N.calfR], [0.86, N.ankleR * 0.95], [1, N.ankleR * 0.9]], t); return [c, w, w * 1.03] })
        this.tube(z, bare, fr, { cols: 12, start: false, end: false }); pts.length = Math.floor(g.short / 0.033) + 1
        const sk = r.addPart('sock' + i, { mat: this.mat(g.sock || 'sock'), group: 'sock' + i, line: 0.4 }), d = norm(sub(l.ankle, l.knee)); this.tube(sk, [[sub(l.ankle, mul(d, 3.4)), N.ankleR + 0.25], [add(l.ankle, mul(d, 1)), N.ankleR + 0.35]], fr, { cols: 10 })
      }
      this.tube(q, pts, fr, { cols: 14, end: false })
      if (g.cuff) { const d = norm(sub(l.ankle, l.knee)); this.tube(r.addPart('legcuff' + i, { mat: this.mat(g.cuffMat || g.mat), group: 'legcuff', line: 0.6, bias: g.cuffBias ?? 0.1 }), [[sub(end, mul(d, g.cuff)), N.ankleR + g.hem + 0.5], [add(end, mul(d, 0.2)), N.ankleR + g.hem + 0.5]], fr, { cols: 12 }) }
      if (g.pads) { const k = r.addPart('pad' + i, { mat: this.mat(g.padMat), group: 'pad', line: 0.3 }), d = norm(sub(l.ankle, l.hip)), c = add(l.knee, mul(fr, N.kneeR + g.knee - 1.2)); this.tube(k, [[sub(c, mul(d, 2.6)), 2.4, 1.6], [c, 3, 2.2], [add(c, mul(d, 2.6)), 2.4, 1.6]], fr, { cols: 8 }) }
    })
    if (g.cords > 0.3) this.after.push(() => { const top = 1.6 - (g.under || 0); for (const [x, l] of [[-1.5, 8], [1.5, 6.4]]) { const a = B.at(0), bare = { ...N, belly: 0 }, p = (y) => add(B.at(y).o, add(mul(a.m[0], x), mul(a.m[2], this.trunk(bare, Math.max(y, -7)).f + 1.6))); r.stroke([p(top), p(top - l)], this.code('string', 3), 3, 'pants'); if (r.zoom > 1.4) r.stroke([p(top - l), p(top - l - 0.8)], this.code('string', 2), 3, 'pants') } })
    if (g.belt) { const q = r.addPart('belt', { mat: this.mat(g.beltMat), group: 'belt', line: 0.4 }); this.loft(q, [N.waistH - 4.6, N.waistH - 2.8].map((h) => { const u = this.trunk(N, h), a = B.at(h); return { c: a.o, X: a.m[0], Z: a.m[2], w: u.w + 0.9, f: u.f - N.belly * 0.45 + 1, b: u.b + 0.9, e: 2.2 } }), 16) }
  }
  // the bib of the overalls and its two straps, over what he wears on his chest
  bib(N, B, over, g, ch) {
    const at = (h, d, l = 0.5) => this.onTop(N, B, over, h, d, ch, l), rows = [], cols = 9, H0 = 1, H1 = N.chestH + 1.5, part = this.r.addPart('bib', { mat: this.mat(g.mat), group: 'bib', line: 0.25 })
    for (let i = 0; i <= 7; i++) { const h = H0 + (H1 - H0) * i / 7, w = mix(46, 33, i / 7); for (let c = 0; c < cols; c++) rows.push(...at(h, -w + 2 * w * c / (cols - 1))) }
    this.r.net(new Float32Array(rows), 8, cols, false, part)
    for (const s of [-1, 1]) this.tube(this.r.addPart('strap' + s, { mat: this.mat(g.mat), group: 'strap', line: 0.25, thick: 1.2 }), [[at(H1 - 1, s * 28), 1.3, 0.5], [at(N.shoulderH - 3, s * 36), 1.3, 0.5], [at(N.shoulderH - 0.6, s * 50), 1.3, 0.5], [at(N.shoulderH - 0.8, s * 110), 1.3, 0.5]], B.base[2], { cols: 8, e: 4 })
    this.after.push(() => { const c = this.code(g.seam, 2); this.r.stroke([at(H1 - 0.6, -29), at(H1 - 0.6, 29)], c, 1.6, 'bib'); this.r.stroke([at(H1 - 5, -16), at(H1 - 5, 16), at(H1 - 10, 14), at(H1 - 10, -14), at(H1 - 5, -16)], c, 1.6, 'bib'); for (const s of [-1, 1]) this.r.stroke([at(H1 - 1, s * 28)], this.code(g.brass, 3), 3) })
  }
  shoes(N, B, g) {
    const r = this.r, k = N.foot / 12.5
    B.leg.forEach((l, i) => {
      const at = (x, y, z) => add(l.sole, apply(l.fm, [x * k, y, z * k])), X = l.fm[0], Y = l.fm[1]
      const loft = (part, list, y0) => {
        // rings along the foot: from heel to toe. The ring's front is up.
        this.tube(part, list.map(([z, w, h, lo = y0]) => [at(0, (h + lo) / 2, z), w * k, (h - lo) / 2]), Y, { cols: 10, e: 2.6 })
      }
      const s = g.sole, t = g.toe, u = r.addPart('shoe' + i, { mat: this.mat(g.mat), group: 'shoe' + i, line: 0.9, tones: g.tones, paint: g.paint })
      if (g.low) { // a slipper: nothing round the heel but a sock
        this.tube(r.addPart('sock' + i, { mat: this.mat(g.bareHeel ? 'skin' : 'sock'), group: 'sock' + i, line: 0.5 }), [[at(0, s + 1.6, -1.6), 2.1 * k, 1.9], [at(0, s + 4, -0.8), 2.3 * k, 2.4], [add(l.ankle, mul(norm(sub(l.knee, l.ankle)), 3)), 2.3]], X, { cols: 10 })
        loft(u, [[0.2, 2.5, 4.2 + s, s * 0.5], [2.2, 2.9, 4.4 + s, s * 0.5], [4.4, 3.1, 3.9 + s, s * 0.5], [6.8, 3.0, 3.4 + s, s * 0.5], [8, 2.5, 2.6 + s, s * 0.5]], 0)
      } else loft(u, [[-3.0, 2.1, 5 + s, s * 0.5], [-1.2, 2.6, 5.6 + s, s * 0.5], [1.4, 2.6, 5.2 + s, s * 0.5], [3.6, 2.7, 3.9 + s + t * 0.3, s * 0.5], [6, 3.0, 2.7 + s + t, s * 0.5], [8, 2.6, 2.2 + s + t * 1.1, s * 0.5]], 0)
      const q = r.addPart('sole' + i, { mat: this.mat(g.soleMat), group: 'sole' + i, line: 0.6, noShadow: true, noInner: !g.rows, tones: [-9, -0.12, 2] })
      loft(q, [[-3.3, 2.3, s + 0.3], [0, 2.7, s + 0.2], [3.5, 2.9, s + 0.2], [6, 3.3, s + 0.2], [8.4, 2.8, s + 0.4]], 0)
      if (g.shaft > 1.2) { const d = norm(sub(l.knee, l.ankle)), fr = l.fm[2]; this.tube(r.addPart('shaft' + i, { mat: this.mat(g.mat), group: 'shoe' + i, line: 0.9, tones: g.tones }), [[add(l.ankle, mul(d, -1.5)), 2.9 + g.wide * 0.4], [add(l.ankle, mul(d, g.shaft * 0.5)), 3.0 + g.wide * 0.8], [add(l.ankle, mul(d, g.shaft)), 3.1 + g.wide]], fr, { cols: 12, start: false, end: false })
        this.tube(r.addPart('rim' + i, { mat: this.mat(g.rimMat || g.mat), group: 'rim' + i, line: 0.5, bias: 0.1 }), [[add(l.ankle, mul(d, g.shaft - 0.8)), 3.4 + g.wide], [add(l.ankle, mul(d, g.shaft + 0.5)), 3.4 + g.wide]], fr, { cols: 12 }) }
      if (g.rows && r.zoom > 1.4) this.after.push(() => { const c = this.code(g.mat, 1), x = i ? 1 : -1; r.stroke([at(x * 2.7, s + 3.8, 0.6), at(x * 3.0, s + 2.0, 2.2), at(x * 3.2, s + 1.0, 4.8)], c, 1.2, 'shoe' + i) })
      if (g.laces) this.after.push(() => { for (const [z, y] of g.rows && g.shaft > 2.4 ? [[3.0, 5.0 + g.shaft * 0.55], [3.2, 5.6], [3.4, 3.6]].slice(r.zoom > 1.4 ? 0 : 1) : g.rows && r.zoom > 1.4 ? [[1.2, 5.4], [2.6, 4.8], [4.0, 4.1]] : [[2.2, 5.0], [3.9, 4.1]]) r.stroke([at(-1.1, y + s + t * 0.3, z), at(1.1, y + s + t * 0.3, z)], this.code(g.laces, 3), 1.6) })
    })
  }

  // ---- hands ----------------------------------------------------------------
  hands(N, B, ch, glove) {
    const r = this.r, K = N.handS, both = glove, fx = r.turned(B.base[2])[0] - r.turned([0, 0, 0])[0], lit = N.faceLit ? 1 - 2 * smooth(clamp(-fx / 0.6)) : 1, bias = 0.04 + (1 - lit) * 0.1 // as on the face, and a little more: so few pixels are soon all dark
    B.arm.forEach((a, i) => {
      glove = both && both.only != null && both.only !== i ? null : both
      const h = a.hand, D = h.d, Nn = h.n, S = mul(cross(D, Nn), i === 0 ? 1 : -1), m = this.mat(glove ? glove.mat : 'skin')
      const at = (x, y, z) => add(a.wrist, add(mul(D, x * K), add(mul(S, y * K), mul(Nn, z * K))))
      const c = h.curl, part = r.addPart('hand' + i, { mat: m, lit, group: 'hand' + i, line: 0.7, bias })
      const c1 = c * PI / 180 * 0.8, c2 = c * PI / 180 * 1.7, base = 3.5, f1 = 1.9, f2 = 1.7
      const p1 = [base + Math.cos(c1) * f1, Math.sin(c1) * f1], p2 = [p1[0] + Math.cos(c2) * f2, p1[1] + Math.sin(c2) * f2]
      this.tube(part, [[at(-0.6, 0, 0), 1.3 * K, 1.1 * K], [at(1.4, 0.1, 0), 1.8 * K, 1.15 * K], [at(base, 0, 0), 1.9 * K, 1.1 * K]], Nn, { cols: 8 })
      const fm = glove && glove.fingerless ? this.mat('skin') : m
      const fp = r.addPart('fingers' + i, { mat: fm, lit, group: 'hand' + i, line: 2, bias })
      const off = h.point ? -0.45 : 0, wd = h.point ? 1.3 : 1.75
      if (r.zoom > 1.5) for (let q = h.point ? 1 : 0; q < 4; q++) { // near by one sees four fingers
        const y = 1.35 - q * 0.9, w = 0.62 - (q === 3 ? 0.08 : 0), s = q === 0 || q === 3 ? 0.9 : 1, k = r.addPart('finger' + i + q, { mat: fm, lit, group: 'finger' + i + q, line: 0.35, weak: true, bias })
        this.tube(k, [[at(base - 0.4, y, 0), w * K], [at(base + (p1[0] - base) * s, y, p1[1] * s), w * K], [at(base + (p2[0] - base) * s, y, p2[1] * s), w * 0.85 * K]], Nn, { cols: 7 })
      } else this.tube(fp, [[at(base - 0.3, off, 0), wd * K, 0.95 * K], [at(p1[0], off, p1[1]), wd * K, 0.9 * K], [at(p2[0], off, p2[1]), wd * 0.8 * K, 0.75 * K]], Nn, { cols: 8 })
      if (h.point) this.tube(r.addPart('index' + i, { mat: fm, lit, group: 'hand' + i, line: 2, thick: 1.5 }), [[at(base - 0.4, 1.2, 0), 0.8 * K], [at(base + 2, 1.2, 0.1), 0.75 * K], [at(base + 3.8, 1.2, 0.3), 0.7 * K]], Nn, { cols: 6 })
      const th = h.thumb ?? 0.6
      this.tube(r.addPart('thumb' + i, { mat: fm, lit, group: 'thumb' + i, line: 0.5, weak: true, thick: 1.25 }), [[at(0.9, 1.3, 0.4), 0.9 * K], [at(2.4, 1.9 + th * 0.7, 0.8 + (1 - th) * 0.6), 0.85 * K], [at(3.9, 1.7 + th * 1.4, 1.0 + (1 - th) * 1.1), 0.7 * K]], Nn, { cols: 6 })
      if (glove && glove.cuff) { const d = norm(sub(a.wrist, a.elbow)); this.tube(r.addPart('glovecuff' + i, { mat: this.mat(glove.cuffMat || glove.mat), group: 'glovecuff' + i, line: 0.5, bias: 0.05 }), [[sub(a.wrist, mul(d, glove.cuff)), N.foreR + glove.wide], [add(a.wrist, mul(d, 0.5)), N.foreR + glove.wide * 0.6]], B.base[2], { cols: 10 }) }
      if (h.prop) this.prop(h.prop, a, at, i)
    })
  }
  prop(name, a, at, i) {
    const r = this.r
    if (name === 'phone') {
      const q = r.addPart('phone', { mat: this.mat('phone'), group: 'phone', line: 0.2, noShadow: true, thick: 1.4, tones: [0.0, 0.62, 2] })
      const c = at(4.6, 0.2, 1.7), D = norm(sub(at(1, 0, 0), at(0, 0, 0)))
      this.tube(q, [[sub(c, mul(D, 3.0)), 2.1, 0.75], [add(c, mul(D, 4.2)), 2.1, 0.75]], norm(sub(at(0, 0, 1), at(0, 0, 0))), { cols: 8, e: 5 })
    }
  }

  // ---- head -------------------------------------------------------------------
  headShape(N) {
    const j = N.jawW, c = N.chinW, f = N.chinF, k = N.cheek, u = N.jowl
    return [
      [-0.7 + N.chinY, 1.0 + c * 0.6, 5.0 + f, 2.2], [0.3 + N.chinY, 2.2 + c + u * 0.7, 6.0 + f, 0.6 - u], [1.8, 3.7 + j * 0.7 + c * 0.4 + u, 6.3 + f * 0.7, -1.4 - u], [3.6, 4.9 + j + u * 0.7, 6.5 + f * 0.2, -3.0 - u * 0.5], [5.6, 5.7 + j * 0.6 + k * 0.6, 6.5, -4.4],
      [7.6, 6.2 + k, 6.4, -5.8], [9.4, 6.35 + k * 0.4, 6.1, -6.6], [11.4, 6.5, 6.6 + N.browR, -7.1], [13.6, 6.5, 6.6, -7.3], [15.6, 5.8, 5.6, -6.5], [17.3, 4.0, 3.6, -4.6], [18.3, 1.6, 1.2, -2.2]]
  }
  head(N, B, person, ch) {
    const r = this.r, H = B.head, sh = this.headShape(N), scale = N.headS
    const beard = N.beard, rows = sh.length, m = this.mat('skin')
    // The light stands at the right, and whoever walks to the left had their whole face in the dark, as if it were another skin.
    // With N.faceLit it goes with the head: nothing changes as long as they look to the right (hands.md D3)
    const o0 = r.turned([0, 0, 0]), fx = r.turned(H.m[2])[0] - o0[0], lit = N.faceLit ? 1 - 2 * smooth(clamp(-fx / 0.6)) : 1
    const part = r.addPart('head', { mat: m, lit, group: 'head', line: 1.4, tones: N.heavy ? [0.02, 0.86, 2] : [0.24, 0.74, 2], paint: (u, v) => this.beard(N, u, v * 18.9 - 0.7) })
    // rings at even heights, so that v tells the height
    const S = [], n = 15
    for (let i = 0; i < n; i++) {
      const y = -0.7 + N.chinY * (1 - i / (n - 1)) + (19 - N.chinY * 0) * i / (n - 1) * 1, yy = Math.min(y, 18.3)
      const at = (k) => curve(sh.map((q) => [q[0], q[k]]), yy), w = at(1), zf = at(2), zb = at(3)
      S.push({ c: H.at([0, yy * scale, (zf + zb) / 2 * scale]), X: H.m[0], Z: H.m[2], w: w * scale, f: (zf - zb) / 2 * scale, b: (zf - zb) / 2 * scale, e: 2.25 })
    }
    this.loft(part, S, 20)
    const at = (x, y, z) => H.at([x * scale, y * scale, z * scale])
    const nose = r.addPart('nose', { mat: m, lit, group: N.noseL ? 'nose' : 'head', line: N.noseL ? 0.9 : 9, weak: true, noInner: true, noShadow: !!N.noseL, tones: N.heavy ? [0.02, 0.9, 2] : undefined, paint: N.noseL ? (u, v) => (v > 0.52 ? { mat: this.mat('nosetip') } : null) : null })
    if (N.noseL) this.tube(nose, [[at(0, 11.2, 5.6), 0.7, 0.6], [at(0, 9.6, 5.9 + N.noseL * 0.16), 0.9 + N.noseL * 0.16, 0.8], [at(0, 7.6, 6.0 + N.noseL * 0.4), 0.9 + N.noseL * 0.42, 0.95], [at(0, 6.1, 6.1 + N.noseL * 0.5), 1.0 + N.noseL * 0.52, 1.25], [at(0, 5.4, 6.0 + N.noseL * 0.42), 0.8 + N.noseL * 0.42, 1.05]], H.m[0], { cols: 9 })
    else this.tube(nose, [[at(0, 9.6, 6.0), 0.6], [at(0, 8, 6.9 + N.nose * 0.5), 0.8], [at(0, 6.6 - N.noseDrop, 7.6 + N.nose), 1.15]], H.m[2], { cols: 8 })
    const E = N.ear ?? 1, ears = N.oneEar ? [N.oneEar] : [-1, 1]; for (const s of ears) this.tube(r.addPart('ear' + s, { mat: m, lit, group: 'ear' + s, line: E > 1.1 ? 0.2 : 0.8, bias: E > 1.1 ? 0.12 : -0.05 }), [[at(s * (6.4 + (E - 1) * 1.2), 8.4 - 1.8 * E, -1.0), 0.7 * E, (E > 1.1 ? 1.1 : 0.9) * E], [at(s * (6.9 + (E - 1) * 2.4), 8.4, -1.2), 0.8 * E, (E > 1.1 ? 1.75 : 1.35) * E], [at(s * (6.8 + (E - 1) * 2.4), 8.4 + 1.6 * E, -1.5), 0.6 * E, (E > 1.1 ? 1.5 : 1.1) * E]], H.m[2], { cols: 8 })
    if (E > 1.1) this.after.push(() => { for (const s of ears) if (r.zoom > 1.4) r.stroke([at(s * 8.7, 10.6, -0.4), at(s * 8.9, 10.2, -1.9), at(s * 8.9, 8.8, -2.1), at(s * 8.7, 7.6, -1.2)], this.code('skin', 1), 6, 'ear' + s); else r.stroke([at(s * 8.6, 9.4, -1.2), at(s * 8.4, 8.0, -1.1)], this.code('skin', 1), 6, 'ear' + s) })
    // neck
    const [a, b] = B.neck, nr = N.neckR
    this.tube(r.addPart('neck', { mat: m, lit, group: 'neck', line: 1, bias: -0.1, paint: (u, v) => (N.neckBeard > 0.02 && u > 0.3 && u < 0.8 && v > 0.45 && hash(Math.floor(u * 26), Math.floor(v * 9)) < N.neckBeard ? { mat: this.mat('stubble') } : null) }), [[sub(a, mul(norm(sub(b, a)), 1.5)), nr * 1.15], [mixV(a, b, 0.35), nr], [b, nr * 0.98, nr * 1.0], [H.at([0, 4.5, -2.4]), nr * 0.95]], B.base[2], { cols: 12 })
  }
  // beard on the head: u round (0.5 is the front), y height over the chin
  beard(N, u, y) {
    const a = Math.abs(u - 0.5) * 2, q = N.beard
    if (y > 8.5 || a > 0.72) return null
    // where hair grows: under a line from the ear to the corner of the mouth, round the mouth, over the lip
    const line = a > 0.2 ? mix(4.6, 8.2, clamp((a - 0.2) / 0.36)) - N.beardLow : 3.0, lip = y > 4.2 && y < 5.4 && a < 0.2 && a > 0.0
    const inBeard = y < line && !(a < 0.13 && y > 2.2 && y < 4.4) || lip
    if (!inBeard) return null
    const fine = Math.max(1, this.r.zoom * 0.85), spot = hash(Math.floor(u * 34 * fine), Math.floor(y * 1.25 * fine) + 7)
    const full = lip ? N.moustache : q
    if (spot < full) return { mat: this.mat('beard'), l: -0.05 }
    if (spot < full + N.stubble) return { mat: this.mat('stubble') }
    return null
  }
  hair(N, B, person) {
    const h = person.hair; if (!h) return
    const r = this.r, H = B.head, s = N.headS, C = [0, 11.0, -0.4], cols = 26, rows = 9, P = new Float32Array(cols * rows * 3)
    const az = (tab, a) => { const x = Math.abs(a) / PI * 4, i = Math.min(3, Math.floor(x)), t = smooth(x - i); return mix(tab[i], tab[i + 1], t) }
    for (let i = 0; i < rows; i++) for (let c = 0; c < cols; c++) {
      const th = -PI + 2 * PI * c / cols, side = th > 0 ? 1 : -1, t = i / (rows - 1)
      const ext = az(h.ext, th) + (h.part || 0) * side * (Math.abs(th) < 1.6 ? Math.cos(th) : 0), pol = ext * (1 - t) * PI / 180
      const y = Math.cos(pol), q = Math.sin(pol), dx = Math.sin(th) * q, dz = Math.cos(th) * q
      const R = 1 / Math.sqrt((dx / 6.6) ** 2 + (y / 7.2) ** 2 + (dz / (dz > 0 ? 6.8 : 7.2)) ** 2)
      const edge = smooth(clamp(t * 3.4 + 0.12)), strand = 1 + h.strand * Math.sin(c * 2.4 + i * 0.5) * (1 - t * 0.8)
      let T = mix(az(h.thick, th), h.top, smooth(t)) * edge * strand + 0.25
      const p = H.at([(C[0] + dx * (R + T)) * s, (C[1] + y * (R + T)) * s, (C[2] + dz * (R + T) - h.back * smooth(t) * 0.6) * s]), k = (i * cols + c) * 3
      P[k] = p[0]; P[k + 1] = p[1]; P[k + 2] = p[2]
    }
    const m = this.mat('hair'), part = r.addPart('hair', { mat: m, group: 'hair', line: 0.7, tones: h.tones || [0.3, 0.8, 2], paint: h.streaks && r.zoom > 1.4 ? (u, v) => { const q = (u * 19 + Math.sin(v * 5 + u * 9) * 0.3) % 1; return v < 0.8 && q < 0.2 ? { l: -0.35 } : v > 0.25 && v < 0.62 && q > 0.45 && q < 0.8 ? { l: 0.16 } : null } : null })
    r.net(P, rows, cols, true, part)
    h.locks.forEach((k, i) => {
      const q = r.addPart('lock' + i, { mat: m, group: 'lock' + i, line: k.line ?? 0.45, weak: true, tones: h.tones || [0.3, 0.8, 2], thick: 1.2 }), n = 7, pts = []
      for (let j = 0; j < n; j++) { const t = j / (n - 1), u = 1 - t, b = [0, 1, 2].map((d) => u * u * u * k.p[0][d] + 3 * u * u * t * k.p[1][d] + 3 * u * t * t * k.p[2][d] + t * t * t * k.p[3][d]); const rad = curve([[0, k.r[0]], [0.5, k.r[1]], [1, k.r[2]]], t); pts.push([H.at(mul(b, s)), rad, rad * (k.flat ?? 0.8)]) }
      this.tube(q, pts, H.m[2], { cols: 8 })
    })
  }

  // where the joints would be, without drawing: tells whether a new drawing is worth it
  plan(person, ch) {
    const B = this.bones(person.N, ch); this.arms(person.N, B, ch, person)
    const pts = [B.pelvis.o, B.chest.o, B.head.o, B.head.at([0, 9, 7])]
    for (const a of B.arm) pts.push(a.elbow, a.wrist, add(a.wrist, mul(a.hand.d, 6))); for (const l of B.leg) pts.push(l.knee, l.ankle, add(l.ankle, mul(l.fm[2], 7)))
    return pts
  }
  // ---- the whole --------------------------------------------------------------
  // person: { N numbers, colours {name: lab}, contrast {name: k}, wear: {top[], pants, shoes, gloves, head, extra[]}, hair }
  draw(person, ch) {
    const { N } = person, r = this.r, keep = [r.lie, r.at0]
    if (ch.lie) { const k = ch.lie / 90; r.lie = tilt(ch.lie); r.at0 = [46 * k, 7.5 * Math.sin(k * PI / 2), 0] }
    r.begin(); this.mats = ['skin', 'hair']; this.after = []
    const B = (this.B = this.bones(N, ch)); this.arms(N, B, ch, person)
    const W = person.wear
    if (!person.bust) { this.pants(N, B, W.pants); this.shoes(N, B, W.shoes); if (N.belly > 0.25 && person.gut) this.gut(N, B) }
    W.top.forEach((g, i) => { if (g.skip) return; const over = W.top[i + 1]; this.top(N, B, over && !over.keepUnder ? { ...g, noSleeves: true } : g, ch) })
    this.hands(N, B, ch, W.gloves); if (W.bib) this.bib(N, B, W.top[1] || W.top[0], W.bib, ch); this.head(N, B, person, ch); this.hair(N, B, person)
    for (const e of W.extra || []) e.draw?.(this, N, B, ch, person)
    if (ch.chair) { B.away = (1 - ch.seat) * 17; chair(this, N, B, ch.chair) }
    if (ch.hold) (typeof ch.hold === 'function' ? ch.hold : pile(ch.hold[1], ch.hold[2]))(this, N, B, ch, person)
    if (person.pack) person.pack(this, N, B, ch, person)
    if (person.sign) person.sign(this, N, B, ch, person)
    r.resolve()
    for (const f of this.after) f()
    ;(r.zoom > 1.5 ? drawFaceNear : r.zoom < 0.8 ? drawFaceFar : drawFace)(this, N, B, ch.face, person)
    for (const g of W.top) if (g.detail) g.detail(this, N, B, g, ch)
    for (const e of W.extra || []) if (e.after) e.after(this, N, B, ch, person)
    if (person.loops) person.loops(this, N, B, ch, person)
    if (person.after) person.after(this, N, B, ch, person)
    ;[r.lie, r.at0] = keep
    const all = (person.palette ||= { ...palette(person.colours, person.contrast), ...Object.fromEntries(Object.entries(person.apart || {}).map(([k, v]) => [k, ramp(v)])) }) // apart: colours that are not his and must not change his
    return this.mats.map((m) => { if (!all[m]) throw new Error('no colour for ' + m); return all[m] })
  }
  arms(N, B, ch, person) {
    const outer = person.wear.top[person.wear.top.length - 1]
    // where the outside of the trunk lies at a height, for hands that lie on it
    B.surface = (h, deg, lift = 1.4) => this.onTop(N, B, outer, h, deg, ch, lift)
    B.arm = [0, 1].map((i) => {
      const s = i ? 1 : -1, sh = B.sh[i], base = B.chest.m
      const L = N.armU + N.armF
      const hd = norm(apply(times(B.base, forward(0)), [s * (N.armOut + ch.sh[i].out), -1, N.armFwd + ch.sh[i].swing]))
      const rest = { p: add(sh, mul(hd, L * (1 - N.elbow))), pole: apply(base, [s * 0.75, -0.1, -1]), d: norm(add(hd, mul(B.base[2], 0.12))), n: apply(base, [-s * (1 - N.palmBack), 0, -N.palmBack - 0.1]), curl: N.curl, thumb: 0.3 }
      let t = rest
      let want = ch.arm[i]
      if (person.sign && !ch.noSign && (i === 1 || ch.hide > 0)) { // the sign's hand
        const busy = i === 1 && want ? want.w : 0, up = person.shoulder // while he needs both hands it stays where it is, in the crook of his arm
        if (busy < 0.5 && !(i === 0 && want)) want = { w: i ? 1 - busy * 2 : ch.hide, at: gripOf(i, up, ch.hide ?? 0) }
      }
      if (want && want.w > 0.001) {
        const g = want.at(B, N, this), w = want.w, arc = Math.sin(PI * w) * 3.5
        const out = apply(base, [s * 0.5, 0, 1])
        t = { p: add(mixV(rest.p, g.p, w), mul(out, arc)), pole: norm(mixV(norm(rest.pole), norm(g.pole || rest.pole), w)), d: norm(mixV(rest.d, norm(g.d), w)), n: norm(mixV(norm(rest.n), norm(g.n), w)), curl: mix(rest.curl, g.curl ?? 30, w), thumb: mix(0.3, g.thumb ?? 0.4, w), point: w > 0.6 && g.point, prop: w > (g.propFrom ?? 0.35) && g.prop }
      }
      const k = this.ik(sh, t.p, N.armU, N.armF, t.pole)
      const n = norm(sub(t.n, mul(t.d, dot(t.n, t.d))))
      return { sh, elbow: k.mid, wrist: k.end, hand: { d: t.d, n, curl: t.curl, thumb: t.thumb, point: t.point, prop: t.prop } }
    })
  }
}
