// Bodies in, pixel art out. Shapes are drawn SS times finer; every pixel then takes the part that covers most of it,
// one of a few flat tones, and an outline. Nothing here knows what a man is.
import { clamp } from './math.js'

export const SS = 4
const LX = 0.40, LY = 0.62, LZ = 0.675

export class Raster {
  // zoom: pixels to one unit of the rig. pitch: how far one looks down. lie: a turn of all that is drawn (three axes), for people who do not stand.
  constructor(W, H, ground, { zoom = 1, pitch = 5, x = W / 2 } = {}) {
    Object.assign(this, { W, H, ground, SW: W * SS, SH: H * SS, zoom, X: x, lie: null, at0: null, CP: Math.cos(pitch * Math.PI / 180), SP: Math.sin(pitch * Math.PI / 180) })
    const n = this.SW * this.SH, m = W * H
    this.zb = new Float32Array(n); this.pb = new Uint8Array(n)
    this.nb = new Float32Array(n * 3); this.ub = new Float32Array(n * 2)
    this.part = new Uint8Array(m); this.mat = new Uint8Array(m); this.z = new Float32Array(m)
    this.n = new Float32Array(m * 3); this.u = new Float32Array(m * 2); this.tone = new Uint8Array(m)
    this.idx = new Uint16Array(m)     // material * 8 + tone + 1, 0 is nothing
    this.idz = new Float32Array(m)    // how near what is drawn there lies
    this.tmp = new Uint8Array(m); this.cov = new Float32Array(m); this.who = new Uint8Array(m); this.ln = new Uint8Array(m)
    this.V = new Float32Array(4096 * 8)
    this.begin()
  }
  begin() { this.x0 = this.y0 = 1e9; this.x1 = this.y1 = -1e9; this.zb.fill(-1e9); this.pb.fill(0); this.parts = [null]; this.byName = {} }
  // o: mat, group (parts of one group have no line between them unless far apart), line (depth step that makes a line), thick (weight of thin things), paint, bias, inside, lit (1: the light comes from the right as on everything, -1: from the left)
  addPart(name, o) { this.parts.push({ name, group: name, line: 1.3, thick: 1, bias: 0, ...o }); return (this.byName[name] = this.parts.length - 1) }
  turned(p) { const m = this.lie; if (!m) return p; const o = this.at0 || [0, 0, 0]; return [o[0] + m[0][0] * p[0] + m[1][0] * p[1] + m[2][0] * p[2], o[1] + m[0][1] * p[0] + m[1][1] * p[1] + m[2][1] * p[2], o[2] + m[0][2] * p[0] + m[1][2] * p[1] + m[2][2] * p[2]] }
  sx(p) { return this.X + this.turned(p)[0] * this.zoom }
  sy(p) { p = this.turned(p); return this.ground - (p[1] * this.CP - p[2] * this.SP) * this.zoom }
  sz(p) { p = this.turned(p); return (p[2] * this.CP + p[1] * this.SP) * this.zoom }
  // back from a pixel to the place on the body
  place(i) {
    const { W, zoom: k, CP, SP, lie: m } = this, x = (i % W + 0.5 - this.X) / k, v = (this.ground - Math.floor(i / W) - 0.5) / k, d = this.z[i] / k, y = v * CP + d * SP, z = d * CP - v * SP
    if (!m) return [x, y, z]
    const o = this.at0 || [0, 0, 0], q = [x - o[0], y - o[1], z - o[2]]; return m.map((a) => a[0] * q[0] + a[1] * q[1] + a[2] * q[2])
  }
  // A net of rows x cols points (flat array, three numbers each). closed: the last column joins the first.
  net(P, rows, cols, closed, part, vscale = 1) {
    const V = this.V, o = this.parts[part], two = o.inside, { zoom: Z, CP, SP } = this
    if (this.lie) for (let i = 0; i < P.length; i += 3) { const q = this.turned([P[i], P[i + 1], P[i + 2]]); P[i] = q[0]; P[i + 1] = q[1]; P[i + 2] = q[2] }
    const nc = closed ? cols : cols
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      const cl = closed ? (c + cols - 1) % cols : Math.max(0, c - 1), cr = closed ? (c + 1) % cols : Math.min(cols - 1, c + 1)
      const a = (r * cols + cl) * 3, b = (r * cols + cr) * 3, d = (Math.max(0, r - 1) * cols + c) * 3, e = (Math.min(rows - 1, r + 1) * cols + c) * 3
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[e] - P[d], vy = P[e + 1] - P[d + 1], vz = P[e + 2] - P[d + 2]
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l
      const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], k = i * 8
      V[k] = (this.X + x * Z) * SS; V[k + 1] = (this.ground - (y * CP - z * SP) * Z) * SS; V[k + 2] = (z * CP + y * SP) * Z
      if (V[k] < this.x0) this.x0 = V[k]; if (V[k] > this.x1) this.x1 = V[k]; if (V[k + 1] < this.y0) this.y0 = V[k + 1]; if (V[k + 1] > this.y1) this.y1 = V[k + 1]
      V[k + 3] = nx; V[k + 4] = ny * CP - nz * SP; V[k + 5] = nz * CP + ny * SP
      V[k + 6] = c / nc; V[k + 7] = (r / Math.max(1, rows - 1)) * vscale
    }
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < (closed ? cols : cols - 1); c++) {
      const c2 = closed ? (c + 1) % cols : c + 1, wrap = closed && c2 === 0
      const a = r * cols + c, b = r * cols + c2, d = a + cols, e = b + cols
      this.tri(a, b, d, part, two, wrap ? 1 : 0); this.tri(b, e, d, part, two, wrap ? 2 : 0)
    }
  }
  tri(i, j, k, part, two, wrap) {
    const V = this.V; i *= 8; j *= 8; k *= 8
    const ax = V[i], ay = V[i + 1], bx = V[j], by = V[j + 1], cx = V[k], cy = V[k + 1]
    let area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
    const back = area > 0
    if (Math.abs(area) < 1e-6 || (back && !two)) return
    const pid = back ? two : part, f = back ? -1 : 1
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(this.SW - 1, Math.floor(Math.max(ax, bx, cx) - 0.5))
    const y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(this.SH - 1, Math.floor(Math.max(ay, by, cy) - 0.5))
    const inv = 1 / area
    // u runs on past the seam
    let ui = V[i + 6], uj = V[j + 6], uk = V[k + 6]
    if (wrap === 1) uj += 1; if (wrap === 2) { ui += 1; uj += 1 }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5
      const w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) * inv, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) * inv, w2 = 1 - w0 - w1
      if (w0 < 0 || w1 < 0 || w2 < 0) continue
      const z = w0 * V[i + 2] + w1 * V[j + 2] + w2 * V[k + 2], q = y * this.SW + x
      if (z <= this.zb[q]) continue
      this.zb[q] = z; this.pb[q] = pid
      this.nb[q * 3] = f * (w0 * V[i + 3] + w1 * V[j + 3] + w2 * V[k + 3])
      this.nb[q * 3 + 1] = f * (w0 * V[i + 4] + w1 * V[j + 4] + w2 * V[k + 4])
      this.nb[q * 3 + 2] = f * (w0 * V[i + 5] + w1 * V[j + 5] + w2 * V[k + 5])
      this.ub[q * 2] = w0 * ui + w1 * uj + w2 * uk; this.ub[q * 2 + 1] = w0 * V[i + 7] + w1 * V[j + 7] + w2 * V[k + 7]
    }
  }
  // From fine to pixels: who has most of a pixel gets it. Whether anything is there at all is asked of the pixel and a little of
  // its four neighbours, so that the outline runs on calmly instead of following every wrinkle.
  resolve() {
    const { W, H, SW, pb, zb, nb, ub, parts, cov, who } = this, ids = [], full = SS * SS
    const count = this.count || (this.count = new Float32Array(256))
    this.part.fill(0); this.idx.fill(0); this.idz.fill(-1e9); this.z.fill(-1e9); cov.fill(0); who.fill(0)
    // only where something was drawn, and two pixels round it
    const X0 = this.X0 = Math.max(1, Math.floor(this.x0 / SS) - 2), X1 = this.X1 = Math.min(W - 1, Math.ceil(this.x1 / SS) + 2), Y0 = this.Y0 = Math.max(1, Math.floor(this.y0 / SS) - 2), Y1 = this.Y1 = Math.min(H - 1, Math.ceil(this.y1 / SS) + 2)
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
      const base = y * SS * SW + x * SS; ids.length = 0; let sum = 0
      for (let b = 0; b < SS; b++) for (let a = 0; a < SS; a++) {
        const p = pb[base + b * SW + a]; if (!p) continue
        if (!count[p]) ids.push(p)
        const w = parts[p].thick; count[p] += w; sum += w
      }
      if (!ids.length) continue
      let best = ids[0]
      for (const p of ids) if (count[p] > count[best]) best = p
      for (const p of ids) count[p] = 0
      const i = y * W + x; cov[i] = Math.min(1.6, sum / full); who[i] = best
      let n = 0, nx = 0, ny = 0, nz = 0, z = 0, u = 0, v = 0
      for (let b = 0; b < SS; b++) for (let a = 0; a < SS; a++) {
        const q = base + b * SW + a; if (pb[q] !== best) continue
        n++; nx += nb[q * 3]; ny += nb[q * 3 + 1]; nz += nb[q * 3 + 2]; z += zb[q]; u += ub[q * 2]; v += ub[q * 2 + 1]
      }
      const l = Math.hypot(nx, ny, nz) || 1
      this.z[i] = z / n; this.n[i * 3] = nx / l; this.n[i * 3 + 1] = ny / l; this.n[i * 3 + 2] = nz / l
      this.u[i * 2] = u / n; this.u[i * 2 + 1] = v / n
    }
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
      const i = y * W + x; if (!who[i]) continue
      const c = cov[i], s = parts[who[i]].thick > 1 ? c : c * 0.6 + 0.1 * (Math.min(1, cov[i - 1]) + Math.min(1, cov[i + 1]) + Math.min(1, cov[i - W]) + Math.min(1, cov[i + W]))
      if (s >= 0.5) this.part[i] = who[i]
    }
    for (let i = 0; i < W * H; i++) if (!this.part[i]) this.z[i] = -1e9
    this.tidyEdge(); this.shade(); this.tidyTones(); this.lines()
  }
  // Take off single pixels that stick out of the outline, fill single dents.
  tidyEdge() {
    const { W, H, part } = this
    for (let pass = 0; pass < 2; pass++) for (let y = this.Y0; y < this.Y1; y++) for (let x = this.X0; x < this.X1; x++) {
      const i = y * W + x, l = part[i - 1], r = part[i + 1], u = part[i - W], d = part[i + W], n = !!l + !!r + !!u + !!d
      if (part[i] && n <= 1 && this.parts[part[i]].thick <= 1) { part[i] = 0; this.z[i] = -1e9 }
      else if (!part[i] && n >= 3) { const j = l ? i - 1 : i + 1; const k = part[j] ? j : u ? i - W : i + W; this.copy(k, i) }
      else if (part[i] && part[i] !== l && part[i] !== r && part[i] !== u && part[i] !== d && this.parts[part[i]].thick <= 1) {
        // a lone pixel of one part among others goes to its neighbour
        const j = l && l === r ? i - 1 : u && u === d ? i - W : l ? i - 1 : r ? i + 1 : i - W
        if (part[j]) this.copy(j, i)
      }
    }
  }
  copy(a, b) { this.part[b] = this.part[a]; this.z[b] = this.z[a]; for (let k = 0; k < 3; k++) this.n[b * 3 + k] = this.n[a * 3 + k]; this.u[b * 2] = this.u[a * 2]; this.u[b * 2 + 1] = this.u[a * 2 + 1] }
  shade() {
    const { W, H, part, n, z, parts } = this, reach = Math.round(4 * Math.max(0.7, this.zoom)), deep = 16 * this.zoom
    for (let y = this.Y0; y < this.Y1; y++) for (let x = this.X0; x < this.X1; x++) {
      const i = y * W + x, p = part[i]; if (!p) continue
      const o = parts[p]; let fixed = 0
      let l = n[i * 3] * LX * (o.lit ?? 1) + n[i * 3 + 1] * LY + n[i * 3 + 2] * LZ + o.bias
      // what lies nearer, up towards the light, throws a shadow of a few pixels
      if (!o.noShadow) for (let k = 1; k <= reach; k++) {
        const xx = x + (k > 2 ? k >> 2 || 1 : 0) * ((o.lit ?? 1) < 0 ? -1 : 1), yy = y - k; if (yy < 0 || xx >= W || xx < 0) break
        const q = part[yy * W + xx]; if (!q) continue
        const dz = z[yy * W + xx] - z[i]
        if (parts[q].group !== o.group && dz > 0.6 + k * 0.45 && dz < deep) { l -= 0.42; break }
      }
      this.mat[i] = o.mat
      if (o.paint) { const c = o.paint(this.u[i * 2], this.u[i * 2 + 1], x, y, l); if (c) { if (c.mat != null) this.mat[i] = c.mat; if (c.l) l += c.l; if (c.tone) fixed = c.tone } }
      const t = o.tones || [0.3, 0.74, 2]
      this.tone[i] = fixed || (l < t[0] ? 1 : l < t[1] ? 2 : l < t[2] ? 3 : 4)
    }
  }
  // Inside one part and stuff, a tone never stands alone.
  tidyTones() {
    const { W, H, part, mat, tone, tmp } = this, c = new Uint8Array(5)
    for (let pass = 0; pass < 3; pass++) {
      tmp.set(tone)
      for (let y = this.Y0; y < this.Y1; y++) for (let x = this.X0; x < this.X1; x++) {
        const i = y * W + x, p = part[i]; if (!p) continue
        c.fill(0); let same = 0, all = 0, side = 0
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
          if (!a && !b) continue
          const j = i + b * W + a; if (part[j] !== p || mat[j] !== mat[i]) continue
          all++; c[tone[j]]++; if (tone[j] === tone[i]) { same++; if (!a || !b) side++ }
        }
        if (all >= 3 && (same <= 1 || side === 0 || (same <= 2 && all >= 7))) { let b = 1; for (let t = 1; t < 5; t++) if (c[t] > c[b]) b = t; tmp[i] = b }
      }
      tone.set(tmp)
    }
    // a patch of fewer than five pixels goes to what lies round it
    tmp.fill(0); const N = [-1, 1, -W, W], least = this.zoom < 0.8 ? 3 : Math.round(5 * Math.max(1, this.zoom ** 1.5))
    for (let y = this.Y0; y < this.Y1; y++) for (let x = this.X0; x < this.X1; x++) {
      const s = y * W + x; if (!part[s] || tmp[s]) continue
      const all = [s]; tmp[s] = 1; c.fill(0)
      for (let k = 0; k < all.length; k++) for (const d of N) { const j = all[k] + d; if (part[j] !== part[s] || mat[j] !== mat[s]) continue; if (tone[j] !== tone[s]) c[tone[j]]++; else if (!tmp[j]) { tmp[j] = 1; all.push(j) } }
      if (all.length < least) { let b = 0; for (let t = 1; t < 5; t++) if (c[t] > (b ? c[b] : 0)) b = t; if (b) for (const i of all) tone[i] = b }
    }
  }
  // Lines: one dark pixel round the whole, and inside where something lies clearly in front of something else.
  // A line that has begun goes on for a few pixels where the step gets small; crumbs of lines are dropped.
  lines() {
    const { W, H, part, mat, tone, z, parts, idx, idz, ln, tmp } = this, N = [-1, 1, -W, W], R = [-1, 1, -W, W, -W - 1, -W + 1, W - 1, W + 1]
    ln.fill(0); const on = []
    for (let y = this.Y0; y < this.Y1; y++) for (let x = this.X0; x < this.X1; x++) {
      const i = y * W + x, p = part[i]
      if (!p) {
        let best = -1
        for (const d of N) { const j = i + d; if (part[j] && !parts[part[j]].noLine && (best < 0 || z[j] > z[best])) best = j }
        if (best >= 0) { idx[i] = mat[best] * 8 + 1; idz[i] = z[best] }
        continue
      }
      idz[i] = z[i]; if (parts[p].noInner) continue
      let t = 0
      for (const d of N) {
        const j = i + d, q = part[j]; if (!q || q === p) continue
        const dz = z[j] - z[i], o = parts[q]; if (o.noLine) continue
        if (dz > (o.group === parts[p].group ? Math.max(1.2, o.line) : o.line)) t = Math.max(t, o.weak ? 1 : dz > 2.2 || o.hard ? 2 : 1)
      }
      if (t) { ln[i] = t; on.push(i) }
    }
    for (let k = 0; k < 4; k++) { const more = []; for (const i of on) if (ln[i] === 1 && !parts[part[i]].weakBelow) for (const d of R) if (ln[i + d] === 2 && Math.abs(z[i] - z[i + d]) < 3) { more.push(i); break } for (const i of more) ln[i] = 2 }
    // crumbs
    tmp.fill(0)
    for (const s of on) if (!tmp[s]) { const all = [s]; tmp[s] = 1; for (let k = 0; k < all.length; k++) for (const d of R) { const j = all[k] + d; if (ln[j] && !tmp[j]) { tmp[j] = 1; all.push(j) } } if (all.length < 3) for (const i of all) ln[i] = 0; else { let two = 0; for (const i of all) two += ln[i] === 2; if (two < 7) for (const i of all) ln[i] = 1 } }
    for (let i = 0; i < W * H; i++) if (part[i]) idx[i] = mat[i] * 8 + (ln[i] === 2 ? 0 : ln[i] === 1 ? 1 : tone[i]) + 1
  }
  // Pixels set by hand. code: material * 8 + tone + 1. near: how much nearer than the surface it counts.
  put(x, y, z, code, near = 2, on = null) {
    x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.W || y >= this.H) return false
    const i = y * this.W + x; if (z + near < this.idz[i] || !this.part[i] || (on && this.parts[this.part[i]].group !== on)) return false
    this.idx[i] = code; return true
  }
  // a pixel that needs no body under it: things drawn flat. What lies nearer still hides it
  stamp(x, y, z, code) { if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = y * this.W + x; if (z < this.idz[i]) return; this.idx[i] = code; this.idz[i] = z }
  has(x, y, code) { return x >= 0 && y >= 0 && x < this.W && y < this.H && this.idx[y * this.W + x] === code }
  stroke(pts, code, near = 2, on = null) {
    const s = pts.map((p) => [this.sx(p) - 0.5, this.sy(p) - 0.5, this.sz(p)])
    if (s.length === 1) this.put(s[0][0], s[0][1], s[0][2], code, near, on)
    for (let k = 1; k < s.length; k++) {
      const [ax, ay, az] = s[k - 1], [bx, by, bz] = s[k], X0 = Math.round(ax), Y0 = Math.round(ay), X1 = Math.round(bx), Y1 = Math.round(by)
      const n = Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0))
      for (let q = 0; q <= n; q++) { const t = n ? q / n : 0; this.put(X0 + (X1 - X0) * t, Y0 + (Y1 - Y0) * t, az + (bz - az) * t, code, near, on) }
    }
  }
  paint(out, ramps) {
    const { idx } = this
    for (let i = 0; i < idx.length; i++) {
      const c = idx[i], k = i * 4
      if (!c) { out[k + 3] = 0; continue }
      const rgb = ramps[(c - 1) >> 3][(c - 1) & 7]
      out[k] = rgb[0]; out[k + 1] = rgb[1]; out[k + 2] = rgb[2]; out[k + 3] = 255
    }
  }
}
export { clamp }
