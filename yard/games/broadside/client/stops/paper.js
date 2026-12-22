// paper.js: things drawn flat and held in the hand: a map, a form, a licence. A canvas on a sheet that stands or lies.
import * as T from 'three'
import { signMat } from '../board/look/kit.js'

/** A sheet `w` by `h` units, drawn at `px` points a unit. It stands at the origin and faces +Z. */
export function sheet(w, h, draw, { px = 128 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px)
  const x = c.getContext('2d'); x.scale(px, px); draw(x, w, h)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8
  const m = new T.Mesh(new T.PlaneGeometry(w, h), signMat(t)); m.castShadow = true; return m
}
const INK = '#22104a'

/** The test's form: lines somebody filled in, and a place to sign. */
export const form = (signed) => (x, w, h) => {
  x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, h); x.fillStyle = INK; x.fillRect(w * 0.1, h * 0.08, w * 0.5, h * 0.07); x.fillStyle = '#b9aede'
  for (let i = 0; i < 6; i++) x.fillRect(w * 0.1, h * (0.24 + i * 0.09), w * (i % 3 === 2 ? 0.5 : 0.8), h * 0.03)
  x.fillStyle = '#e0143c'; x.fillRect(w * 0.1, h * 0.88, w * 0.8, h * 0.014)
  if (signed) { x.strokeStyle = '#d0244c'; x.lineWidth = h * 0.03; x.beginPath(); x.moveTo(w * 0.12, h * 0.85); x.bezierCurveTo(w * 0.3, h * 0.5, w * 0.4, h * 1.05, w * 0.5, h * 0.75); x.bezierCurveTo(w * 0.6, h * 0.6, w * 0.7, h * 0.95, w * 0.92, h * 0.7); x.stroke() }
}

/** Jo's map: everybody's streets, everybody's lanes, and one gold line with nothing on it. Its end is at END of the sheet. */
export const END = [0.83, 0.2]
export const map = (x, w, h) => {
  x.fillStyle = '#fff6df'; x.fillRect(0, 0, w, h); x.save(); x.scale(w, h); x.lineCap = x.lineJoin = 'round'
  x.fillStyle = '#7fd3e6'; x.beginPath(); x.moveTo(1, 0); x.lineTo(0.86, 0); x.bezierCurveTo(0.8, 0.2, 0.98, 0.35, 0.86, 0.55); x.bezierCurveTo(0.76, 0.75, 0.9, 0.85, 0.8, 1); x.lineTo(1, 1); x.fill()
  x.strokeStyle = '#ffffff'; x.lineWidth = 0.008; for (const [a, b] of [[0.93, 0.12], [0.95, 0.42], [0.92, 0.66], [0.93, 0.88]]) { x.beginPath(); x.moveTo(a - 0.03, b); x.quadraticCurveTo(a - 0.015, b - 0.025, a, b); x.quadraticCurveTo(a + 0.015, b + 0.025, a + 0.03, b); x.stroke() }
  x.strokeStyle = '#c9bde8'; x.lineWidth = 0.012; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(0.03, 0.12 + i * 0.13); x.lineTo(0.36, 0.08 + i * 0.13); x.stroke(); x.beginPath(); x.moveTo(0.05 + i * 0.05, 0.03); x.lineTo(0.03 + i * 0.055, 0.97); x.stroke() }
  x.fillStyle = '#9fdcae'; for (const [a, b, r] of [[0.14, 0.3, 0.035], [0.26, 0.68, 0.045], [0.7, 0.85, 0.05], [0.66, 0.12, 0.04]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
  for (let i = 0; i < 8; i++) { x.strokeStyle = i % 2 ? '#8d7fd0' : '#6a5bb8'; x.lineWidth = 0.014; x.beginPath(); x.moveTo(0.4 + i * 0.022, 1.02); x.bezierCurveTo(0.38 + i * 0.022, 0.7, 0.52 + i * 0.022, 0.4, 0.43 + i * 0.022, -0.02); x.stroke() }
  x.strokeStyle = '#ffb400'; x.lineWidth = 0.022; x.beginPath(); x.moveTo(0.6, 0.8); x.bezierCurveTo(0.8, 0.82, 0.7, 0.6, 0.79, 0.5); x.bezierCurveTo(0.88, 0.4, 0.76, 0.3, END[0], END[1]); x.stroke()
  x.fillStyle = '#e0143c'; x.beginPath(); x.arc(END[0], END[1], 0.02, 0, 7); x.fill()
  x.restore(); x.strokeStyle = '#22104a22'; x.lineWidth = 0.02; for (const q of [0.25, 0.5, 0.75]) { x.beginPath(); x.moveTo(w * q, 0); x.lineTo(w * q, h); x.stroke() } x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke()
}

/** The licence as it is seen from an arm's length: a photograph, lines, and a signature far too big for its line. */
export const licence = (x, w, h) => {
  x.fillStyle = '#ffe3ec'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8447a'; x.fillRect(0, 0, w, h * 0.17); x.fillStyle = '#fffdf4'; x.fillRect(w * 0.06, h * 0.055, w * 0.46, h * 0.06)
  x.fillStyle = '#cfe0ff'; x.fillRect(w * 0.06, h * 0.25, w * 0.34, h * 0.62); x.fillStyle = '#118a66'; x.fillRect(w * 0.12, h * 0.56, w * 0.22, h * 0.2); x.fillStyle = '#ffcf24'; x.fillRect(w * 0.15, h * 0.4, w * 0.16, h * 0.11); x.fillStyle = '#fbf6ff'; x.fillRect(w * 0.16, h * 0.6, w * 0.1, h * 0.14)
  x.fillStyle = INK; for (const [y, l] of [[0.29, 0.4], [0.4, 0.28], [0.51, 0.36]]) x.fillRect(w * 0.47, h * y, w * l, h * 0.045)
  x.strokeStyle = '#d0244c'; x.lineWidth = h * 0.045; x.lineCap = 'round'; x.beginPath(); x.moveTo(w * 0.36, h * 0.8); x.bezierCurveTo(w * 0.42, h * 0.45, w * 0.62, h * 0.5, w * 0.54, h * 0.78); x.bezierCurveTo(w * 0.5, h * 0.98, w * 0.6, h * 0.95, w * 0.66, h * 0.72); x.bezierCurveTo(w * 0.7, h * 0.6, w * 0.74, h * 0.95, w * 0.8, h * 0.74); x.bezierCurveTo(w * 0.86, h * 0.6, w * 0.88, h * 0.9, w * 0.97, h * 0.7); x.stroke()
}
