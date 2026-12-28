// glass.js: the signs that lie on the glass over the board, each once, as SVG: the struck part of a hull, a blow and where it lands, the cross, the bar, the clamp, the tank, the rim round a gun. FILLED is with this End turn, a RIM is the turn after; the same on ships, plates and the rooms of a hull. What is told as a number is a plate, and a plate is a tag of the page (signs.js), so that it can be pointed at.
// Everything has a key. What stays stays as it is, what is new comes in a tenth of a second and what is no more goes in one, so nothing flickers when the board is drawn anew.
import { DARK, HARM, PALE, RIM_IN, THEIRS } from './tones.js'
import { DRAWN } from './drawn.js'
import { larger } from './letters.js'

const f = (v) => (Math.round(v * 10) / 10).toString(), L = (pts) => `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}`, SOFT = 120
export const BERTHS = [1.4, -0.4, -2.4] // the middle of the three bays along a great ship as it is drawn, the foremost first
/** A place on a great ship: t spaces ahead of its middle, o to starboard. */
export const on = (g, t, o) => { const [a, b] = g.facing; return [g.at[0] + t * a - o * b, g.at[1] + t * b + o * a] }
/** The outline of a part of a great ship, as [ahead, abeam]. inboard: one row further in, where the same part is told a second time. */
export function part(what, { long: [aft, fore] = [-3, 3] } = {}, inboard = false) {
  const bow = fore + 0.42, off = fore - 3; if (typeof what === 'number') { const x = BERTHS[what % 3], s = what < 3 ? -1 : 1, [i, o] = inboard ? [0.06, 0.5] : [0.5, 1.3]; return [[x - 0.54, s * i], [x + 0.54, s * i], [x + 0.54, s * o], [x - 0.54, s * o]] }
  if (what === 'bow') return inboard ? [[0.95 + off, -1.36], [1.8 + off, -1.36], [1.8 + off, 1.36], [0.95 + off, 1.36]] : [[1.95 + off, -1.36], [2.8 + off, -1.36], [bow, -0.5], [bow, 0.5], [2.8 + off, 1.36], [1.95 + off, 1.36]]
  if (what === 'stern') return inboard ? [[aft + 0.65, -1.3], [aft + 1.4, -1.3], [aft + 1.4, 1.3], [aft + 0.65, 1.3]] : [[aft - 0.45, -1.3], [aft + 0.5, -1.3], [aft + 0.5, 1.3], [aft - 0.45, 1.3]]
  const s = what === 'port' ? -1 : 1, [i, o] = inboard ? [0.62, 0.94] : [1, 1.36]; return [[aft - 0.3, s * i], [fore - 0.4, s * i], [fore - 0.4, s * o], [aft - 0.3, s * o]]
}
/** Where the number of that part stands: a bay's lies on the deck beside it, so that what is in the bay stays in sight. */
export const middle = (what, g, inboard = false) => { if (typeof what === 'number') return [BERTHS[what % 3], (what < 3 ? -1 : 1) * (inboard ? 0 : 0.18)]; if (what === 'port' || what === 'starboard') return [0.1, (what === 'port' ? -1 : 1) * (inboard ? 0.55 : 0.95)]; const l = part(what, g, inboard); return [0, 1].map((i) => (Math.min(...l.map((p) => p[i])) + Math.max(...l.map((p) => p[i]))) / 2) }

/** The words of the drawings. P: what gives the pixel of a place. phone: everything is a little more than half as large. */
export function pens(phone) {
  const low = () => Math.max(0.6, Math.min(1, (globalThis.innerHeight ?? 934) / 860)) /* a low window: the board is smaller there */, K = () => (phone ? 0.56 : low()), W = (desk, small) => (phone ? small : desk * low()), N = (desk, small) => { const n = W(desk, small); return n + Math.min(n, 16) * larger() } /* the size of a number: it grows with the letters (letters.js) */, large = (n) => { const is = n - Math.min(n / (1 + larger()), 16) * larger(); return `style="font-size:calc(${f(is)}px + min(${f(is)}px,16px)*var(--text-more,0))"` } /* and at once, when they are set while it stands there */
  const burst = ([x, y], r, color = HARM, n = 9) => { const pt = (q, e) => Array.from({ length: 2 * n }, (_, i) => { const a = i * Math.PI / n + 0.3, l = q * (i % 2 ? e : 1) * (1 + 0.2 * Math.sin(i * 2.7)); return `${f(x + Math.cos(a) * l)},${f(y + Math.sin(a) * l * 0.88)}` }).join(' '); return `<polygon points="${pt(r * 1.35, 0.5)}" fill="${color}" opacity=".25"/><polygon points="${pt(r, 0.46)}" fill="${color}"/><polygon points="${pt(r * 0.58, 0.45)}" fill="#fff"/>` }
  const wedge = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, at = (t, u) => [a[0] + dx * t + nx * u, a[1] + dy * t + ny * u]; return (w0, w1) => `${L([at(0, -w0), at(1, -w1), at(1, w1), at(0, w0)])}Z` }
  const shape = (x, y, s, tone) => `<path d="M${f(x - s / 2)} ${f(y - s * 0.56)}H${f(x + s / 2)}V${f(y + s * 0.12)}L${f(x)} ${f(y + s * 0.6)}L${f(x - s / 2)} ${f(y + s * 0.12)}Z" fill="${tone}" stroke="#0b1424" stroke-width="${W(2.5, 1.6)}"/>`
  return {
    W,
    /** the struck part: filled when it goes with this End turn, only its rim when the turn after can take it */
    struck: (pts, solid) => `<path d="${L(pts)}Z" fill="${solid ? HARM : 'none'}" fill-opacity=".5" stroke="${HARM}" stroke-width="${solid ? W(3, 2) : W(2.6, 1.8)}" stroke-linejoin="round"/>`,
    /** a blow: a third as wide where it leaves as where it lands, white inside. w: its width there. star: how large it bursts, 0: not at all */
    beam: (a, b, { w = 22, color = HARM, star = 0 } = {}) => { const s = wedge(a, b), h = w * K() / 2; return `${[[3.1, 0.1], [2.3, 0.16], [1.6, 0.24]].map(([q, o]) => `<path d="${s(h * 0.33 * q, h * q)}" fill="${color}" opacity="${o}"/>`).join('')}<path d="${s(h * 0.33, h)}" fill="${color}"/><path d="${s(h * 0.13, h * 0.4)}" fill="#fff"/>${star ? burst(b, star * (phone ? 0.62 : 1), color) : ''}` },
    burst: (p, r, color) => burst(p, r * (phone ? 0.62 : 1), color),
    /** the same for the turn after: its rim alone */
    hollow: (a, b, w = 20) => `<path d="${wedge(a, b)(w * K() * 0.17, w * K() / 2)}" fill="${RIM_IN}" fill-opacity=".55" stroke="${HARM}" stroke-width="${W(2.4, 1.6)}" stroke-linejoin="round"/>`,
    /** a thin line of what comes to nothing, or of what is no blow */
    line: (a, b, color, w = W(2.9, 1.8)) => `<path d="${L([a, b])}" stroke="${DARK}" stroke-width="${f(w + 3)}" opacity=".5"/><path d="${L([a, b])}" stroke="${color}" stroke-width="${f(w)}"/>`,
    /** who does it, from where it is done */
    dots: (a, b, color) => `<path d="${L([a, b])}" stroke="${color}" stroke-width="${W(2.6, 1.8)}" stroke-linecap="round" stroke-dasharray="0 ${W(7, 5)}"/>`,
    /** gone when the turn is over: red on what is hers, white on what is his and she breaks, in his own color what he breaks of his own; hollow: the turn after */
    cross: ([x, y], mine, r = W(14, 8), later = false, own = false) => { const d = `M${f(x - r)} ${f(y - r)}L${f(x + r)} ${f(y + r)}M${f(x + r)} ${f(y - r)}L${f(x - r)} ${f(y + r)}`, line = (tone, w) => `<path d="${d}" stroke="${tone}" stroke-width="${f(w)}" stroke-linecap="square"/>`; return later ? line(mine ? HARM : PALE, r * 0.8) + line(RIM_IN, r * 0.8 - W(4.8, 3)) : line(mine ? PALE : '#0a0f19', r * 0.84) + line(mine ? HARM : own ? THEIRS : PALE, r * 0.46) },
    /** from whoever can strike in the turn after to the number that says how much: broken, for it is not yet; k: how strong */
    link: (a, b, color = HARM) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, u = [dx / d, dy / d], t = W(11, 7), e = [b[0] - u[0] * t * 0.8, b[1] - u[1] * t * 0.8], w = W(2.8, 1.8); return `<path d="${L([a, e])}" stroke="${DARK}" stroke-width="${f(w + 3)}" opacity=".55"/><path d="${L([a, e])}" stroke="${color}" stroke-width="${f(w)}" stroke-dasharray="${W(9, 6)} ${W(6, 4)}"/><path d="${L([b, [b[0] - u[0] * t - u[1] * t * 0.55, b[1] - u[1] * t + u[0] * t * 0.55], [b[0] - u[0] * t + u[1] * t * 0.55, b[1] - u[1] * t - u[0] * t * 0.55]])}Z" fill="${color}" stroke="${DARK}" stroke-width="1"/>` },
    /** stopped there, across the way it came; more: so many are missing and something would come of it ("+2" was read as healing, as a turn more and as a space more, 12 times: 24 December 2026); armor: a shield stands at it, or it was taken for whatever else stops a shot */
    bar: ([x, y], [dx, dy], more = null, { armor = false, r = W(18, 10) } = {}) => { const d = Math.hypot(dx, dy) || 1, nx = -dy / d * r, ny = dx / d * r, l = L([[x - nx, y - ny], [x + nx, y + ny]]), s = N(22, 14), up = ny > 0 ? -1 : 1, w = W(6, 4), side = up * nx >= 0 ? 1 : -1, sh = armor ? W(19, 13) : 0, ax = x + up * nx * 1.2 + side * 5 * K(), ay = y + up * ny * 1.2 - (Math.abs(nx) < r * 0.5 ? s * 0.3 : 0); return `<path d="${l}" stroke="#0a0f19" stroke-width="${w + 4}"/><path d="${l}" stroke="#fff" stroke-width="${w}"/>${armor ? shape(ax + side * sh * 0.5, ay, sh, '#fff') : ''}${more ? `<text x="${f(ax + side * (sh ? sh + 4 * K() : 0))}" y="${f(ay + s * 0.36)}" ${large(s)} fill="#fff" stroke="#0a0f19" stroke-width="${W(5, 4)}" paint-order="stroke" text-anchor="${side > 0 ? 'start' : 'end'}">needs ${more}</text>` : ''}` },
    /** a small dark plate with one of the drawn signs: the clamp on whoever does not go, the tank of a flight that is dry */
    /** A word under a sign that stands on a hull. */
    word: ([x, y], text, tone) => `<text x="${f(x)}" y="${f(y)}" text-anchor="middle" font-size="${W(16, 12)}" fill="${tone}" stroke="#0b1424" stroke-width="${W(4, 3)}" paint-order="stroke">${text}</text>`,
    badge: ([x, y], s, id, tone, too, ground = '#0b1424') => { const h = s / 2, c = s * 0.2; return `<path d="M${f(x - h + c)} ${f(y - h)}H${f(x + h)}V${f(y + h - c)}L${f(x + h - c)} ${f(y + h)}H${f(x - h)}V${f(y - h + c)}Z" fill="${ground}" fill-opacity=".94" stroke="${tone}" stroke-width="${W(2.2, 1.5)}"/><g transform="translate(${f(x - s * 0.38)} ${f(y - s * 0.38)}) scale(${(s * 0.76 / 32).toFixed(3)})" style="--a:${tone};--b:${too};--c:${ground}">${DRAWN[id]}</g>` },
    /** a rim round a part, on a dark line: a gun of his that can strike her in the turn after */
    rim: (pts, tone = HARM) => `<path d="${L(pts)}Z" stroke="${DARK}" stroke-width="${W(5.5, 3.6)}" opacity=".6" stroke-linejoin="round"/><path d="${L(pts)}Z" stroke="${tone}" stroke-width="${W(2.6, 1.8)}" stroke-linejoin="round"/>`,
    /** the shield of a side and its number */
    shield: ([x, y], n, s = N(34, 21), tone = '#e8f0fb') => `${shape(x, y, s, tone)}<text x="${f(x)}" y="${f(y + s * 0.2)}" ${large(s * 0.76)} fill="#0b1424" text-anchor="middle">${n}</text>`,
  }
}

/** The sheet of glass itself, between the board and what is written on it. */
export function makeGlass(root, before, phone) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'tb-glass'); svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true'); before.before(svg)
  const there = new Map(), layers = [0, 1, 2, 3].map(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); svg.append(g); return g }), pen = pens(phone), calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches; let make = null
  /** quick: the eye moves, and they go with it */
  const draw = (quick = false) => {
    const all = make?.(pen) ?? [], keys = new Set(all.map((q) => q.key))
    for (const [key, q] of there) if (!keys.has(key)) { there.delete(key); if (quick || calm) q.g.remove(); else q.g.animate([{ opacity: q.dim }, { opacity: 0 }], { duration: SOFT, fill: 'forwards' }).finished.then(() => q.g.remove(), () => q.g.remove()) }
    for (const { key, html, dim = 1, layer = 1 } of all) {
      let q = there.get(key); if (!q) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.key = key; q = { g, html: null, dim }; there.set(key, q); layers[layer].append(g); g.style.opacity = dim; if (!quick && !calm) g.animate([{ opacity: 0 }, { opacity: dim }], SOFT) }
      if (q.html !== html) { q.g.innerHTML = html; q.html = html } if (q.dim !== dim) { q.dim = dim; q.g.style.opacity = dim }
    }
  }
  return { svg, pen, /** what lies on it from now on: make(pen) => [{ key, html, dim, layer: 0 to 3, the higher over the lower }]; null: nothing */ show(fn, quick = false) { make = fn; draw(quick) }, moved: () => { if (there.size) draw(true) }, get empty() { return !there.size } }
}
