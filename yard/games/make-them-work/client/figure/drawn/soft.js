// A canvas of plain numbers, with the few things the pictures need. The same in node and in a page.
const seen = new Map(), read = (s) => { let c = seen.get(s); if (!c) { if (s[0] === '#') c = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16), 1]; else { const m = s.match(/[\d.]+/g).map(Number); c = [m[0], m[1], m[2], m[3] ?? 1] } seen.set(s, c) } return c }
class Soft {
  constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); this.ink = [0, 0, 0, 1] }
  getContext() { return this }
  set fillStyle(s) { this.ink = read(s) }
  fillRect(x, y, w, h) {
    const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(this.width, Math.round(x) + Math.round(w)), y1 = Math.min(this.height, Math.round(y) + Math.round(h)), [r, g, b, a] = this.ink, d = this.data
    for (let q = y0; q < y1; q++) for (let i = (q * this.width + x0) * 4, e = i + (x1 - x0) * 4; i < e; i += 4) if (a === 1) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255 } else { d[i] += (r - d[i]) * a; d[i + 1] += (g - d[i + 1]) * a; d[i + 2] += (b - d[i + 2]) * a; d[i + 3] = Math.max(d[i + 3], a * 255) }
  }
  drawImage(o, x, y) { this.lay(o.data, o.width, o.height, x, y) }
  lay(s, w, h, x, y) { const d = this.data, W = this.width; x = Math.round(x); y = Math.round(y); for (let q = Math.max(0, -y); q < h && q + y < this.height; q++) for (let p = Math.max(0, -x); p < w && p + x < W; p++) { const i = (q * w + p) * 4; if (s[i + 3] < 128) continue; const k = ((q + y) * W + p + x) * 4; d[k] = s[i]; d[k + 1] = s[i + 1]; d[k + 2] = s[i + 2]; d[k + 3] = 255 } }
  createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h } }
  putImageData(o) { this.data.set(o.data) }
}
export const soft = (w, h) => new Soft(w, h)
