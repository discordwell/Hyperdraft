import { p } from './palette.ts'

export type Pen = CanvasRenderingContext2D
type Fill = string | CanvasGradient
export function canvas(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = w; el.height = h
  return el.getContext('2d')!
}
export function path(c: Pen, d: string | Path2D, fill: Fill, stroke?: Fill, size = 1) {
  const a = typeof d === 'string' ? new Path2D(d) : d
  c.fillStyle = fill; c.fill(a)
  if (stroke) { c.lineWidth = size; c.strokeStyle = stroke; c.stroke(a) }
}
export function line(c: Pen, d: string | Path2D, color: Fill, size = 1) {
  c.strokeStyle = color; c.lineWidth = size; c.lineCap = 'round'; c.lineJoin = 'round'
  c.stroke(typeof d === 'string' ? new Path2D(d) : d)
}
export function oval(c: Pen, x: number, y: number, w: number, h: number, col: Fill, tilt = 0) {
  c.beginPath(); c.ellipse(x, y, w, h, tilt, 0, Math.PI * 2); c.fillStyle = col; c.fill()
}
export function wash(c: Pen, x: number, y: number, w: number, h: number, color: string, opacity = 1) {
  c.save(); c.translate(x, y); c.scale(w, h); c.globalAlpha *= opacity
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color); g.addColorStop(.56, color + '59'); g.addColorStop(1, color + '00')
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore()
}
export function fade(c: Pen, x: number, y: number, u: number, v: number, ...col: string[]) {
  const g = c.createLinearGradient(x, y, u, v)
  col.forEach((s, i) => g.addColorStop(i / (col.length - 1), s))
  return g
}
export function lamp(c: Pen, x: number, y: number, r: number, col = p.glow, alpha = 1) {
  c.save(); c.globalAlpha *= alpha
  wash(c, x, y, r * 10, r * 10, col, .34); wash(c, x, y, r * 3.8, r * 3.8, col, .89)
  oval(c, x, y, r, r, p.foam)
  c.restore()
}
// A translucent tooth across the large washes. Never sprinkle hard edges on the play surface.
export function grain(c: Pen, rand: () => number, strength = 6) {
  const { width: w, height: h } = c.canvas
  const data = c.getImageData(0, 0, w, h)
  const pixels = data.data
  for (let i = 0; i < pixels.length; i += 4) {
    const v = (rand() - .5) * strength
    pixels[i] = pixels[i]! + v; pixels[i + 1] = pixels[i + 1]! + v; pixels[i + 2] = pixels[i + 2]! + v
  }
  c.putImageData(data, 0, 0)
}
