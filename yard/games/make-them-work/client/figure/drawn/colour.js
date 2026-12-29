// Five tones of one stuff: line, dark, middle, light, shine. Darks lean to blue, lights to yellow.
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gam = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
export const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
export const toLab = ([r, g, b]) => {
  r = lin(r / 255); g = lin(g / 255); b = lin(b / 255)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
export const toRgb = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => Math.round(255 * Math.min(1, Math.max(0, gam(Math.max(0, c))))))
}
export const mixLab = (a, b, t) => { const p = toLab(hexRgb(a)), q = toLab(hexRgb(b)); return [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t) }
// lab: the middle tone. k: how far the tones lie apart.
export const ramp = (lab, k = 1) => {
  const [L, a, b] = lab, own = typeof k === 'object' ? k : null; if (own) k = 1
  const at = (dl, warm, sat = 1) => toRgb([Math.max(0.06, L + dl * k), a * sat + warm * 0.4, b * sat + warm])
  return [toRgb([0.13 + L * 0.16, a * 0.55 + 0.008, b * 0.4 - 0.014]), at(own ? -own.dark : -0.13, own ? -0.002 : -0.018, 1.02), at(0, 0), at(own ? own.light : 0.09, own ? 0.006 : 0.012, 0.98), at(0.17, 0.02, 0.85)]
}
// All stuffs of a person together: tones that nobody could tell apart are made one (hue counts more than brightness), lines most of all, so that he keeps to a small set of colours.
// The order is that of the list and not of the picture, so nothing changes colour from one drawing to the next.
export const INK = [27, 19, 21]
export const palette = (colours, contrast = {}, near = 4, lines = 13) => {
  const kept = [{ tone: 0, lab: toLab(INK), rgb: INK }], out = {}
  for (const tone of [2, 3, 1, 0, 4]) for (const k in colours) {
    const c = (out[k] ||= ramp(colours[k], contrast[k] ?? 1)), lab = toLab(c[tone]); let best = null, d = (tone === 0 ? lines : tone === 2 ? near / 2 : near) / 100
    for (const q of kept) { if ((q.tone === 0) !== (tone === 0)) continue; const h = tone ? 2.4 : 1, e = Math.hypot(lab[0] - q.lab[0], h * (lab[1] - q.lab[1]), h * (lab[2] - q.lab[2])); if (e < d) { d = e; best = q } }
    if (best) c[tone] = best.rgb; else kept.push({ tone, lab, rgb: c[tone] })
  }
  return out
}
export const dE = (p, q) => { const a = toLab(p), b = toLab(q); return 100 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }

// The town is grey, and so is everybody in it who does not work for us. k: 1 all grey, 0 their own colours.
export const greyLab = ([L, a, b], k) => { const m = (x, y) => x + (y - x) * k; return [m(L, 0.6 + (L - 0.6) * 0.78), m(a, -0.007 + a * 0.06), m(b, 0.016 + b * 0.06)] }
export const greyHex = (h, k = 1) => { const c = toRgb(greyLab(toLab(hexRgb(h)), k)); return '#' + c.map((x) => x.toString(16).padStart(2, '0')).join('') }
export const greyed = (person, k, spare = null) => { if (k <= 0) return person; const colours = {}; for (const m in person.colours) colours[m] = Array.isArray(person.colours[m][0]) || (spare && spare.test(m)) ? person.colours[m] : greyLab(person.colours[m], k); return { ...person, colours, palette: null } }
