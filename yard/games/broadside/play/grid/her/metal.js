// metal.js: how her steel sounds, reckoned number by number. Nothing here knows of a page or of a loudspeaker; voice.js plays it.
// One hull, one list of what in it rings (HULL). Whatever happens to her strikes that same list somewhere, harder or softer, so everything she hears belongs to one ship. It is another list each time the page is opened.
// Each thing is made several times over, each time a little different (BANK). Nobody outside may know how: voice.js asks for a name.
export const RATE = 24000
const TAU = Math.PI * 2, r = Math.random, some = (sec) => new Float32Array(Math.round(sec * RATE)), mix = (a, b, q) => a + (b - a) * q, near = (v, by) => v * (1 + by * (2 * r() - 1))

/** what rings in her, low to high, and for how long: the longer the lower */
const HULL = Array.from({ length: 52 }, (_, k) => near(39 * (3400 / 39) ** (k / 51), 0.035)), rings = (f) => 2.3 * (60 / f) ** 0.6
/** and in him: fewer walls and thicker ones, so what comes from him has another color than anything of hers */
const HIS = Array.from({ length: 19 }, (_, k) => near(46 * (1500 / 46) ** (k / 18), 0.05))
/** one of them, set going by x, and added to out. sec: until it is a thousandth */
function ring(out, x, f, sec, k, till = out.length) {
  const w = TAU * f / RATE, R = Math.exp(-6.9 / (sec * RATE)), a = 2 * R * Math.cos(w), b = -R * R, g = k * Math.sin(w), end = Math.min(till, x.length + Math.ceil(sec * 1.1 * RATE)); let y1 = 0, y2 = 0
  for (let i = 0; i < end; i++) { const y = (i < x.length ? g * x[i] : 0) + a * y1 + b * y2; y2 = y1; y1 = y; out[i] += y }
}
/** two things touch for so many seconds: the shorter, the harder */
const touch = (sec, x = some(sec + 1 / RATE), at = 0, k = 1) => { const n = Math.max(2, sec * RATE), i0 = Math.round(at * RATE), sum = n * 2 / Math.PI; for (let i = 0; i < n && i0 + i < x.length; i++) x[i0 + i] += k * Math.sin(Math.PI * (i + 0.5) / n) / sum; return x }
/** x strikes her: what rings between lo and hi. dry: how much shorter than it could; tilt: above 0 the high of it is louder */
function* struck(out, x, { lo = 40, hi = 3400, dry = 1, tilt = 0, k = 1, hull = HULL } = {}) { for (const f of hull) if (f >= lo && f <= hi) { ring(out, x, near(f, 0.012), rings(f) * dry, k * (f / 300) ** tilt * (0.25 + 0.75 * r()) * (r() < 0.5 ? -1 : 1)); yield } return out }
const strikes = (out, x, o) => { for (const _ of struck(out, x, o)); return out }
/** the weight behind a blow: it sinks from f0 to f1 and dies away. fall: how soon it is down, lasts: how long it is felt; drive: how much it is bent, which is what small loudspeakers have of it */
function weight(out, { f0, f1, fall = 0.05, lasts = 0.3, k = 1, at = 0, up = 0.003, drive = 2 }) { let p = 0; const d = Math.tanh(drive); for (let i = Math.round(at * RATE), t = 0; i < out.length; i++, t += 1 / RATE) { p += TAU * (f1 + (f0 - f1) * Math.exp(-t / fall)) / RATE; const e = Math.min(1, t / up) * Math.exp(-t / lasts); if (t > lasts * 9) break; out[i] += k * e * Math.tanh(drive * Math.sin(p)) / d } return out }
const pole = (f) => 1 - Math.exp(-TAU * f / RATE)
/** what has no pitch: dust, torn plate, gas. Between lo and hi; hi may fall to `to`. env(t): how loud */
function rush(out, { lo, hi, to = hi, over = 1, env, k = 1, at = 0 }) { let a = 0, b = 0, c = 0, d = 0; const h = pole(lo); for (let i = Math.round(at * RATE), t = 0; i < out.length; i++, t += 1 / RATE) { const l = pole(to + (hi - to) * Math.exp(-t / over)), x = 2 * r() - 1; a += l * (x - a); b += l * (a - b); c += h * (b - c); d += h * (b - c - d); out[i] += k * env(t) * (b - c - d) * 3 } return out }
const dies = (lasts, up = 0.002) => (t) => Math.min(1, t / up) * Math.exp(-t / lasts)
/** Steel that is bent gives in small jerks, so many in a second (path: from 0 to 1 of its time), none quite when it is due. Slow, each is heard; fast, they run together and it groans. */
function jerks(sec, { path, soft = 0.002, uneven = 0.09, env = (q) => Math.sin(Math.PI * q) ** 0.7 }) {
  const x = some(sec); let t = 0.01, off = 0, sway = 0, to = 0
  const at = (q) => { const i = path.findIndex(([u]) => u >= q); if (i <= 0) return path[Math.max(0, i)][1]; const [a, f] = path[i - 1], [b, g] = path[i]; return f * (g / f) ** ((q - a) / (b - a)) }
  while (t < sec) { const q = t / sec; off = off * 0.86 + uneven * (r() - 0.5); if (r() < 0.12) to = r() - 0.5; sway += (to - sway) * 0.2; touch(soft * (0.8 + 0.5 * r()), x, t, env(q) * (0.45 + 0.55 * r()) * (1 + sway)); t += (1 + off + uneven * (r() - 0.5)) / at(q) }
  return x
}
const BENT = { lo: 40, hi: 1400, dry: 0.2, tilt: -0.2 }, bends = (sec, o) => strikes(some(sec + 0.3), jerks(sec, o), { ...BENT, ...o })
/** many small pieces, each its own size: how many, and when (0 to 1 of sec) */
function pieces(out, n, sec, { when = (u) => u, lo = 300, hi = 2600, soft = 0.0006, k = 1, big = 3, fades = 1, at = 0 }) {
  for (let i = 0; i < n; i++) { const u = when(r()), t = at + u * sec, i0 = Math.round(t * RATE), s = near(soft, 0.5), one = touch(s), a = k * r() ** big * (1 - u * fades), f = mix(lo, hi, r() ** 1.8); if (i0 >= out.length || a < 0.01) continue; const o = out.subarray(i0); for (let j = 0; j < 4; j++) { const g = near(f * (1 + j * 0.47), 0.1); if (g < RATE * 0.4) ring(o, one, g, rings(g) * 0.16, a / (1 + j * 0.5) * (r() < 0.5 ? -1 : 1)) } } return out
}
/** What every one of them goes through at the end. It is what a small loudspeaker can carry: under 140 it is taken down, and what was there is bent until it says the same an octave and two higher up.
 *  Then all are made equally loud: the loudest twentieth of a second of what is heard of it (above 90) is brought to one height, and what stands out farther than that is bent, not cut. turns: it runs round without a seam */
function even(x, to = 0.3, turns = false) {
  const N = x.length, before = turns ? Math.min(N, RATE) : 0, l = pole(140), h = pole(190), m = pole(700), h90 = pole(90), low = new Float32Array(N); let a = 0, b = 0, top = 0
  for (let i = -before; i < N; i++) { a += l * (x[(i + N) % N] - a); b += l * (a - b); if (i >= 0) { low[i] = b; top = Math.max(top, Math.abs(b)) } }
  const y = new Float32Array(N); let p = 0, q = 0, u = 0, v = 0; top = top * (turns ? 0.6 : 0.8) || 1
  for (let i = -before; i < N; i++) { const j = (i + N) % N, w = low[j] / top, d = (Math.tanh(3 * w) * 0.6 + Math.abs(w) * 0.9) * top; p += h * (d - p); q += h * (d - p - q); const e = d - p - q; u += m * (e - u); v += m * (u - v); if (i >= 0) y[j] = x[j] - 0.6 * low[j] + 1.3 * v }
  const n = Math.round(RATE * 0.05); let c = 0, e = 0, best = 0; const s = new Float32Array(N); for (let i = 0; i < N; i++) { c += h90 * (y[i] - c); s[i] = (y[i] - c) ** 2; e += s[i] - (i >= n ? s[i - n] : 0); if (e > best) best = e }
  const k = to / Math.sqrt(best / n || 1), end = turns ? 0 : Math.round(RATE * 0.03); for (let i = 0; i < N; i++) { const g = y[i] * k; y[i] = Math.abs(g) < 0.7 ? g : Math.sign(g) * (0.7 + 0.3 * Math.tanh((Math.abs(g) - 0.7) / 0.3)) } for (let i = 0; i < end; i++) y[N - 1 - i] *= i / end; return y
}

// ---------------------------------------------------------------- blows
/** One gun: the lock, the shock through forty decks, and the barrel coming back and home */
const gun = () => { const o = some(1.6), home = near(0.34, 0.12), hit = touch(0.0022, some(home + 0.02)); touch(0.005, hit, 0.004, 1.2); touch(0.004, hit, home, 0.5); strikes(o, hit, { lo: 60, hi: 1500, dry: 0.42, tilt: -0.1, k: 1.0 }); weight(o, { f0: near(215, 0.08), f1: near(46, 0.06), fall: 0.05, lasts: 0.15, k: 0.8, drive: 2.6 }); rush(o, { lo: 170, hi: 2400, to: 300, over: 0.06, env: dies(0.095), k: 1.7 }); rush(o, { lo: 110, hi: 520, env: dies(0.28), k: 0.4 }); rush(o, { lo: 240, hi: 700, env: (t) => 0.05 * Math.sin(Math.PI * Math.min(1, t / (home - 0.1))), at: 0.1, k: 1 }); return o }
/** What a whole side does to her: all of her gives way to it, long after the first blow */
const shove = () => { const o = some(2.6); weight(o, { f0: 84, f1: 36, fall: 0.35, lasts: 0.55, up: 0.09, k: 0.6, drive: 4 }); rush(o, { lo: 110, hi: 520, to: 210, over: 0.5, env: (t) => Math.min(1, t / 0.1) * Math.exp(-t / 0.6), k: 1.1 }); const m = bends(1.7, { path: [[0, 31], [0.4, 44], [1, 17]], soft: 0.004, lo: 90, hi: 900, dry: 0.26, tilt: 0.4 }); for (let i = 0; i < m.length && i + 7000 < o.length; i++) o[i + 7000] += m[i] * 0.45; return o }
/** A torpedo: it strikes, and goes off when it is in */
const torpedo = () => { const o = some(2.6), hit = touch(0.0012, some(0.12)), in1 = near(0.055, 0.2); touch(0.004, hit, in1, 2.4); touch(0.009, hit, in1 + 0.02, 2); strikes(o, hit, { lo: 45, hi: 2000, dry: 0.6, tilt: -0.15 }); weight(o, { f0: near(190, 0.08), f1: near(35, 0.06), fall: 0.09, lasts: 0.24, at: in1, k: 0.8, drive: 3.4 }); rush(o, { lo: 190, hi: 3400, to: 340, over: 0.18, env: dies(0.28, 0.004), at: in1, k: 3 }); pieces(o, 46, 1.6, { at: 0.2, when: (u) => u ** 1.5, k: 0.5, lo: 220, hi: 1800 }); return o }
/** Stopped at her plates: hard, short, and nothing behind it */
const stopped = () => { const o = some(0.5), x = touch(0.0004, some(0.09)); touch(0.0006, x, near(0.034, 0.3), 0.35); strikes(o, x, { lo: 330, hi: 3400, dry: 0.3, tilt: 0.12 }); weight(o, { f0: 190, f1: 105, fall: 0.012, lasts: 0.035, k: 0.42 }); return o }
/** A small shot on a plate of hers */
const rap = () => { const o = some(0.2); strikes(o, touch(near(0.0005, 0.3)), { lo: near(480, 0.2), hi: 3000, dry: 0.18, tilt: 0 }); weight(o, { f0: 240, f1: 150, fall: 0.01, lasts: 0.018, k: 0.16 }); return o }
/** A part of her that bursts, behind three walls */
const inside = () => { const o = some(1.1), x = touch(0.006, some(0.03)); touch(0.009, x, 0.012, 0.8); strikes(o, x, { lo: 55, hi: 620, dry: 0.4, tilt: -0.1, k: 1.2 }); weight(o, { f0: near(150, 0.12), f1: near(48, 0.1), fall: 0.05, lasts: 0.12, k: 0.7, drive: 2.6 }); rush(o, { lo: 140, hi: 900, to: 260, over: 0.08, env: dies(0.14, 0.005), k: 1.5 }); pieces(o, 12, 0.7, { at: 0.12, k: 0.22, lo: 200, hi: 900, soft: 0.0015 }); return o }
/** What has come loose in her and falls */
const loose = () => { const o = some(1.5); pieces(o, 60, 1.3, { when: (u) => u ** 1.4, k: 1, big: 2.4, lo: 260, hi: 2300 }); return o }
/** Plate torn out of its seams */
const torn = () => { const sec = near(0.95, 0.15), o = bends(sec, { path: [[0, 38], [0.25, near(120, 0.2)], [0.6, near(84, 0.2)], [1, 26]], soft: 0.0011, uneven: 0.35, lo: 120, hi: 2400, dry: 0.14, tilt: 0.05, env: (q) => Math.min(1, q * 9) * (1 - q) ** 0.8 }); rush(o, { lo: 380, hi: 2400, to: 700, over: 0.4, env: (t) => 0.02 * Math.exp(-t / 0.3), k: 1 }); return o }
/** A plate as big as a house tears off at its bolts: it takes the load, groaning higher and harder, the bolts go one after another, faster and faster, and then the groan breaks off. After that there is nothing: what groaned is gone */
const strip = () => {
  const cut = near(0.54, 0.1), o = some(0.95), off = (t) => Math.round(t * RATE), b = bends(cut, { path: [[0, near(33, 0.1)], [0.5, near(58, 0.1)], [0.85, near(112, 0.12)], [1, near(205, 0.12)]], soft: 0.0014, uneven: 0.2, lo: 85, hi: 1900, dry: 0.06, tilt: 0, env: (q) => 0.12 + 0.88 * q ** 1.5 })
  for (let i = 0; i < b.length; i++) o[i] += 0.8 * b[i] * (i < off(cut) ? 1 : Math.exp(-(i - off(cut)) / (0.008 * RATE)))
  for (const [q, k] of [[0.30, 0.4], [0.57, 0.55], [0.75, 0.7], [0.87, 0.85], [0.95, 1]]) { const x = o.subarray(off(near(q, 0.03) * cut)); strikes(x, touch(0.0011), { lo: 210, hi: 1900, dry: 0.035, k: 0.6 * k }); weight(x, { f0: near(170, 0.1), f1: 85, fall: 0.012, lasts: 0.022, k: 0.4 * k }) }
  rush(o, { lo: 170, hi: 3000, to: 420, over: 0.05, env: dies(0.045, 0.001), at: cut, k: 2.2 }); weight(o, { f0: 135, f1: 52, fall: 0.03, lasts: 0.055, at: cut, k: 0.9, drive: 3 }); return o
}
/** Her bow, or his: the heaviest thing there is */
const slam = () => { const o = some(3), x = touch(0.003, some(0.3)); touch(0.011, x, 0.008, 2.6); touch(0.014, x, near(0.2, 0.2), 0.9); strikes(o, x, { lo: 39, hi: 1300, dry: 0.85, tilt: -0.2, k: 1.1 }); weight(o, { f0: near(140, 0.06), f1: near(31, 0.05), fall: 0.15, lasts: 0.5, k: 1.1, drive: 4.2 }); rush(o, { lo: 130, hi: 2200, to: 230, over: 0.24, env: dies(0.38, 0.006), k: 2 }); return o }
/** The belt of a great ship cracks through: harder than anything else there is, and over at once. It is what a small loudspeaker has of the ram */
const split = () => { const o = some(0.7), x = touch(0.0004, some(0.12)); touch(0.0010, x, 0.006, 1.5); touch(0.0008, x, near(0.047, 0.2), 0.7); touch(0.0012, x, near(0.085, 0.2), 0.5); strikes(o, x, { lo: 340, hi: 3400, dry: 0.24, tilt: 0.05 }); rush(o, { lo: 420, hi: 5200, to: 600, over: 0.05, env: dies(0.07, 0.0006), k: 2.6 }); return o }
/** and what was cracked is bent, slower and slower, so slow at the end that one hears each jerk: that is how one hears how much of it there is, where nothing low can be heard */
const buckles = () => bends(near(2.1, 0.08), { path: [[0, near(96, 0.1)], [0.18, near(66, 0.1)], [0.5, near(37, 0.1)], [0.8, 19], [1, 8]], soft: 0.0013, uneven: 0.2, lo: 260, hi: 1600, dry: 0.13, tilt: -0.05, env: (q) => Math.min(1, q * 12) * (1 - q) ** 0.75 })
/** Something with walls and decks folds, one after the other */
const crushed = () => { const o = some(1.7); let t = 0; while (t < 1.25) { const a = (1 - t / 1.5) * (0.35 + 0.65 * r()), i = Math.round(t * RATE), x = touch(near(0.0035, 0.5)); strikes(o.subarray(i), x, { lo: near(110, 0.3), hi: near(1500, 0.3), dry: 0.13, tilt: -0.1, k: a }); weight(o.subarray(i), { f0: near(110, 0.2), f1: 52, fall: 0.03, lasts: 0.06, k: a * 0.5 }); t += 0.03 + 0.13 * r() * r() + t * 0.05 } rush(o, { lo: 200, hi: 1500, to: 500, over: 0.6, env: (u) => 0.25 * Math.min(1, u / 0.03) * Math.exp(-u / 0.4), k: 1 }); pieces(o, 40, 1.3, { k: 0.35, lo: 300, hi: 2200 }); return o }
/** Ice and rock that break under her: no ring in them at all */
const ice = () => { const o = some(1.1); let t = 0; while (t < 0.75) { const a = (1 - t) * (0.3 + 0.7 * r()), i = Math.round(t * RATE), f = near(420, 0.7); rush(o.subarray(i, i + 3600), { lo: f * 0.4, hi: f * 3, to: f, over: 0.02, env: dies(0.012 + 0.03 * r(), 0.001), k: a }); weight(o.subarray(i), { f0: near(120, 0.3), f1: 60, fall: 0.02, lasts: 0.045, k: a * 0.55 }); t += 0.012 + 0.09 * r() * r() } return o }

// ---------------------------------------------------------------- she bends
/** Her length, bent. i: each has a depth of its own. The deep ones are jerks one can nearly count */
const groan = (i) => { const f = [30, 37, 25, 43, 33, 28][i % 6]; return bends(near(1.75, 0.18), { path: [[0, f * 0.42], [0.22, f * near(0.95, 0.1)], [0.5, f * near(1.24, 0.08)], [0.78, f * near(0.96, 0.1)], [1, f * 0.38]], soft: near(0.0024, 0.2), uneven: 0.11, lo: 52, hi: 1300, dry: 0.24, tilt: 0.35 }) }
/** and those that have run together: it gives way under them, faster and then slower, and never evenly */
const moan = (i) => { const f = [71, 88, 63, 79][i % 4], b = (v) => f * near(v, 0.1), at = near(0.3, 0.3); return bends(near(1.9, 0.15), { path: [[0, b(0.74)], [at * 0.4, b(0.86)], [at, b(1.16)], [at + 0.09, b(0.97)], [at + 0.3, b(1.04)], [0.84, b(0.8)], [1, b(0.46)]], soft: near(0.0016, 0.2), uneven: 0.085, lo: 60, hi: 1500, dry: 0.11, tilt: 0.3, env: (q) => Math.sin(Math.PI * q ** 0.7) ** 1.1 }) }
/** She is loaded to the last of what she bears: slow at first, then faster and higher, and then it stops. She has held */
const bears = () => { const cut = near(1.9, 0.06), b = bends(cut, { path: [[0, 6], [0.3, 11], [0.6, 24], [0.85, near(52, 0.1)], [1, near(66, 0.1)]], soft: 0.0013, uneven: 0.2, lo: 90, hi: 1700, dry: 0.12, tilt: 0.55, env: (q) => 0.3 + 0.7 * q ** 1.4 }), n = Math.round(cut * RATE); for (let i = n; i < b.length; i++) b[i] *= Math.exp(-(i - n) / (0.02 * RATE)); return b }
/** One stroke of his engines, when all of them push toward her: it lands on her whole side at once */
const stroke = () => { const o = some(1.3); strikes(o, touch(0.007, some(0.03)), { lo: 44, hi: 900, dry: 0.42, tilt: -0.05, hull: HIS }); weight(o, { f0: near(96, 0.05), f1: 36, fall: 0.08, lasts: 0.2, up: 0.012, k: 0.9, drive: 4 }); const b = bends(0.42, { path: [[0, 58], [1, 21]], soft: 0.0016, uneven: 0.08, lo: 280, hi: 1200, dry: 0.07, hull: HIS, env: (q) => Math.min(1, q * 10) * (1 - q) }); for (let i = 0; i < b.length; i++) o[i] += b[i] * 0.8; return o }
/** and then they run together: he is under way */
const drives = () => { const o = bends(2.5, { path: [[0, 11], [0.3, 22], [0.62, 27], [1, 13]], soft: 0.0034, uneven: 0.06, lo: 44, hi: 1200, dry: 0.3, tilt: 0.25, hull: HIS, env: (q) => Math.sin(Math.PI * q ** 0.7) ** 1.2 }); rush(o, { lo: 90, hi: 420, env: (t) => 0.5 * Math.sin(Math.PI * Math.min(1, t / 2.5)) ** 2, k: 1 }); return o }
/** One seam that gives a little: a handful of jerks, and then it holds */
const creak = () => bends(near(0.55, 0.4), { path: [[0, near(26, 0.3)], [0.5, near(17, 0.3)], [1, 7]], soft: 0.0024, uneven: 0.3, lo: 95, hi: 1300, dry: 0.16, tilt: -0.1, env: (q) => (1 - q) ** 0.6 * Math.min(1, q * 12 + 0.2) })

// ---------------------------------------------------------------- what is small and exact
const bolt = () => { const o = some(0.28), x = touch(0.0007, some(0.05)); touch(0.0009, x, near(0.021, 0.2), 0.6); strikes(o, x, { lo: 260, hi: 2300, dry: 0.13, tilt: -0.05 }); weight(o, { f0: 180, f1: 95, fall: 0.012, lasts: 0.028, k: 0.3 }); return o }
/** It is shut, and one feels that in the deck */
const shut = () => { const o = some(0.7), x = touch(0.0026, some(0.03)); touch(0.001, x, 0.013, 0.25); strikes(o, x, { lo: 90, hi: 1200, dry: 0.2, tilt: -0.1 }); weight(o, { f0: 115, f1: 52, fall: 0.03, lasts: 0.085, k: 0.75 }); return o }
/** something heavy on rails */
/** A bulkhead: it runs in from both sides, faster and faster, and stands in its seat after IN seconds. What strikes there is sharp and lies high in her, so it is heard through a blow that is still going on lower down */
export const IN = 0.09
const door = () => { const o = some(0.85), at = o.subarray(Math.round(IN * RATE)), x = touch(0.0005, some(0.05)); touch(0.0016, x, 0.004, 0.7); touch(0.0008, x, near(0.019, 0.2), 0.3); rush(o, { lo: 260, hi: 900, to: 2400, over: IN, env: (t) => (t < IN ? (t / IN) ** 3 : Math.exp(-(t - IN) / 0.012)), k: 0.5 }); strikes(at, x, { lo: 240, hi: 2900, dry: 0.26, tilt: 0.02 }); weight(at, { f0: near(165, 0.06), f1: 78, fall: 0.02, lasts: 0.055, k: 0.5, drive: 2 }); return o }
/** An engine that is out catches once more: it fires, a few strokes of it run, each weaker, and it is out */
const catches = () => { const o = some(0.5), beat = near(21, 0.12), p = r() * TAU; rush(o, { lo: 60, hi: 420, to: 150, over: 0.16, env: (t) => Math.min(1, t / 0.012) * Math.exp(-t / 0.085) * (0.6 + 0.4 * Math.cos(TAU * beat * t + p)), k: 1.4 }); rush(o, { lo: 420, hi: 1500, to: 600, over: 0.06, env: dies(0.03, 0.002), k: 0.5 }); weight(o, { f0: near(118, 0.06), f1: 52, fall: 0.05, lasts: 0.1, up: 0.006, k: 0.8, drive: 3 }); strikes(o, touch(0.003, some(0.02)), { lo: 70, hi: 700, dry: 0.16, tilt: -0.1, k: 0.5 }); return o }
const slide = () => { const sec = near(0.62, 0.12), o = some(sec + 0.05), e = (t) => Math.sin(Math.PI * Math.min(1, t / sec)) ** 0.8; rush(o, { lo: 130, hi: 620, env: (t) => e(t) * (0.75 + 0.25 * Math.sin(t * TAU * 23 + 2 * Math.sin(t * 9))), k: 0.7 }); const b = bends(sec, { path: [[0, 24], [0.5, 58], [1, 30]], soft: 0.0016, lo: 160, hi: 1100, dry: 0.09, uneven: 0.14 }); for (let i = 0; i < o.length; i++) o[i] += (b[i] ?? 0) * 0.8; return o }
/** A flight goes down its rail and is off her */
const rail = () => { const o = some(0.6); strikes(o, touch(0.0018), { lo: 120, hi: 1500, dry: 0.12, k: 0.8 }); weight(o, { f0: 130, f1: 62, fall: 0.03, lasts: 0.06, k: 0.6 }); rush(o, { lo: 220, hi: 700, to: 1500, over: 0.14, env: (t) => (t < 0.25 ? 0.25 + t * 2.4 : Math.exp(-(t - 0.25) / 0.028)), k: 0.8 }); return o }
/** A torpedo is pushed out, and what pushed it falls back */
const pushed = () => { const o = some(1.2); strikes(o, touch(0.004), { lo: 70, hi: 700, dry: 0.2, k: 0.8 }); weight(o, { f0: 58, f1: 96, fall: 0.12, lasts: 0.2, up: 0.05, k: 0.9, drive: 2.2 }); rush(o, { lo: 110, hi: 380, to: 1100, over: 0.2, env: (t) => Math.min(1, t / 0.09) * Math.exp(-Math.max(0, t - 0.12) / 0.13), k: 1.3 }); strikes(o.subarray(Math.round(near(0.62, 0.06) * RATE)), touch(0.003), { lo: 120, hi: 900, dry: 0.16, k: 0.35 }); return o }
/** Laid down, where it belongs */
const laid = () => { const o = some(0.26), x = touch(near(0.0016, 0.5), some(0.08)), lo = near(260, 0.4); touch(0.0008, x, near(0.014, 0.6), near(0.4, 0.8)); if (r() < 0.5) touch(near(0.0011, 0.4), x, near(0.052, 0.35), near(0.3, 0.5)); strikes(o, x, { lo, hi: lo * near(5.5, 0.4), dry: near(0.1, 0.4), tilt: 0.45 * (2 * r() - 1) }); weight(o, { f0: near(170, 0.2), f1: near(92, 0.2), fall: 0.012, lasts: near(0.03, 0.35), k: near(0.42, 0.5) }); return o }
/** A short bar of steel falls on others, and once more: a bar rings in its own way, and the others lie on it and stop it */
const clank = () => { const o = some(0.34), x = touch(near(0.0007, 0.3), some(0.09)), f = near(385, 0.09); touch(0.0005, x, near(0.043, 0.3), near(0.4, 0.4)); for (const [q, sec, k] of [[1, 0.17, 0.8], [2.76, 0.11, 1], [5.4, 0.06, 0.6], [0.62, 0.09, 0.5]]) ring(o, x, near(f * q, 0.02), near(sec, 0.2), k * near(1, 0.3)); weight(o, { f0: near(210, 0.1), f1: near(118, 0.1), fall: 0.012, lasts: 0.03, k: 0.4 }); return o }
/** A blow on a small hull, one of several: all of these are made at one height, so that whoever plays them can climb */
const counted = () => { const o = some(0.5), x = touch(0.0008, some(0.04)); touch(0.0012, x, near(0.011, 0.3), 0.5); for (const [q, sec, k] of [[1, 0.24, 1], [1.5, 0.15, near(0.5, 0.4)], [2.76, 0.1, near(0.6, 0.4)], [4.3, 0.05, near(0.3, 0.5)]]) ring(o, x, 262 * q, near(sec, 0.15), k); weight(o, { f0: near(240, 0.05), f1: 124, fall: 0.016, lasts: 0.05, k: 0.6, drive: 2.4 }); return o }
/** and taken up again: the same, from the other end */
const taken = () => { const o = some(0.24), in1 = near(0.042, 0.35), x = touch(0.0008, some(0.07), 0, near(0.5, 0.5)); touch(near(0.0014, 0.3), x, in1, 0.8); strikes(o, x, { lo: near(240, 0.2), hi: near(1700, 0.3), dry: near(0.08, 0.25), tilt: 0.15 * (2 * r() - 1) }); weight(o, { f0: near(105, 0.1), f1: near(150, 0.1), fall: 0.02, lasts: 0.02, at: in1, k: 0.25 }); return o }
/** What sets her going: it is thrown over, and then it is in */
const thrown = () => { const o = some(0.9), in1 = near(0.13, 0.25), x = touch(near(0.0011, 0.3), some(in1 + 0.02), 0, near(0.45, 0.4)); touch(0.0034, x, in1, 1.1); strikes(o, x, { lo: 75, hi: 1400, dry: 0.24, tilt: -0.1 }); weight(o, { f0: 112, f1: 46, fall: 0.035, lasts: 0.12, at: in1, k: 0.85, drive: 2.4 }); return o }
/** It does not go: there is nothing behind it that rings */
const dead = () => { const o = some(0.16); weight(o, { f0: 210, f1: 128, fall: 0.012, lasts: 0.022, k: 0.8, drive: 2.5 }); rush(o, { lo: 180, hi: 620, env: dies(0.013), k: 0.8 }); return o }
/** A press: one short contact, and hardly any plate behind it */
const pressed = () => { const o = some(0.12), x = touch(near(0.0010, 0.35)); strikes(o, x, { lo: near(330, 0.35), hi: near(1700, 0.4), dry: near(0.035, 0.4), tilt: 0.4 * (2 * r() - 1) }); weight(o, { f0: near(205, 0.15), f1: near(128, 0.15), fall: 0.01, lasts: 0.018, k: near(0.4, 0.5) }); return o }
/** A thin plate off a stack of them: it slides, and lies */
const drawn = () => { const o = some(0.2), t = near(0.055, 0.2); rush(o, { lo: 420, hi: 1500, to: 2500, over: t, env: (u) => (u < t ? (u / t) ** 1.5 : Math.exp(-(u - t) / 0.006)), k: 0.5 }); strikes(o, touch(0.0009, some(t + 0.01), t, 0.6), { lo: 330, hi: 1900, dry: 0.035, tilt: -0.1 }); return o }
/** The motor of a torpedo, far off: many small hard strokes, faster and faster. Nothing else out there runs like that */
const motor = () => bends(near(0.62, 0.1), { path: [[0, near(34, 0.08)], [0.35, near(58, 0.06)], [1, near(74, 0.06)]], soft: 0.0006, uneven: 0.05, lo: 480, hi: 2400, dry: 0.03, tilt: 0.05, env: (q) => Math.min(1, q * 7) * (1 - q) ** 0.5 })
/** It is stopped: it breaks behind its head, hard and short, with some weight in it, and once more; then the motor runs down, slower and slower, until one hears each stroke, and the last one is the end of it */
const snapped = () => {
  const o = some(1.15), x = touch(0.0003, some(0.09)), in2 = near(0.041, 0.15); touch(0.0007, x, 0.003, 0.8); touch(0.0005, x, in2, 0.6); strikes(o, x, { lo: 620, hi: 3400, dry: 0.09, tilt: 0.15 }); weight(o, { f0: near(270, 0.08), f1: 96, fall: 0.016, lasts: 0.055, k: 0.95, drive: 3 }); rush(o, { lo: 800, hi: 5200, to: 1500, over: 0.02, env: dies(0.022, 0.0004), k: 1.6 }); weight(o, { f0: 190, f1: 88, fall: 0.012, lasts: 0.03, at: in2, k: 0.4 })
  const at = Math.round(0.1 * RATE), b = bends(near(0.86, 0.06), { path: [[0, 72], [0.25, 47], [0.6, 21], [1, 5.5]], soft: 0.0006, uneven: 0.05, lo: 420, hi: 2100, dry: 0.032, tilt: 0, env: (q) => 0.9 * (1 - q) ** 0.55 + 0.12 }); for (let i = 0; i < b.length && at + i < o.length; i++) o[at + i] += b[i] * 0.75; return o
}
/** Far off: a grain on her skin */
const grain = () => { const o = some(0.05), f = near(1250, 0.45); ring(o, touch(0.0005), f, 0.012, 1); ring(o, touch(0.0005), f * 1.62, 0.008, 0.5); return o }

// ---------------------------------------------------------------- what never stops: rounds without a seam
/** n seconds of a filtered hiss whose end runs into its beginning */
function* round(sec, bands, live = () => 1) { const n = Math.round(sec * RATE), out = new Float32Array(n), x = Float32Array.from({ length: n }, () => 2 * r() - 1); for (const [f, wide, k] of bands) { const w = TAU * f / RATE, R = Math.exp(-Math.PI * wide / RATE), a = 2 * R * Math.cos(w), b = -R * R, g = k * (1 - R) * Math.sqrt(1 / (Math.PI * wide / RATE)) * 0.9; let y1 = 0, y2 = 0; for (let i = -Math.min(n, RATE); i < n; i++) { const y = g * x[(i + n) % n] + a * y1 + b * y2; y2 = y1; y1 = y; if (i >= 0) out[i] += y } yield } for (let i = 0; i < n; i++) out[i] *= live(i / n); return out }
/** a slow unevenness that comes round again: whole numbers of swings in one round */
const swells = (by, ...n) => { const p = n.map(() => r() * TAU); return (u) => 1 + by * n.reduce((a, m, i) => a + Math.sin(TAU * m * u + p[i]), 0) / n.length }
/** bends that come round again */
function* works(sec, o, x = jerks(sec, { env: () => 1, ...o })) { const long = yield* struck(some(sec + 0.4), x, { ...BENT, ...o }), n = Math.round(sec * RATE), out = long.slice(0, n); for (let i = n; i < long.length; i++) out[i - n] += long[i]; return out }

/** What a small loudspeaker has of a swing that waits: the walls work against what is loading below them, a few jerks at a time. It comes and goes, and between two of them there is nearly nothing */
function* strains() { const x = yield* works(7.7, { path: [[0, 9], [0.12, 15], [0.26, 8], [0.4, 12], [0.55, 19], [0.7, 9], [0.86, 14], [1, 9]], soft: 0.0013, uneven: 0.35, lo: 310, hi: 1500, dry: 0.2, tilt: -0.25 }), at = [[0.10, 0.09, 0.8], [0.34, 0.06, 0.55], [0.56, 0.11, 1], [0.85, 0.07, 0.7]]; for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] *= 0.12 + at.reduce((a, [m, w, k]) => { const d = Math.abs(u - m), e = Math.min(d, 1 - d) / w; return a + k * Math.exp(-e * e) }, 0) } return x }
/** The Dense Ring: small things run along her skin, in gusts, each a single grain of stone, and now and then a larger one; between two gusts there is nothing. There are two such rounds of unlike length, so that together they do not come round */
const dust = (sec) => { const n = Math.round(sec * RATE), out = some(sec), gusts = Array.from({ length: 4 }, (_, i) => [(i + 0.1 + 0.8 * r()) / 4, near(0.05, 0.5), 0.35 + 0.65 * r()]); for (const [u, wide, k] of gusts) for (let j = 0, m = Math.round(150 * k); j < m; j++) { const v = (u + wide * (r() + r() + r() - 1.5) + 1) % 1, big = r() < 0.05, f = big ? near(620, 0.4) : 900 * 4.2 ** r(), o = some(big ? 0.09 : 0.03), i0 = Math.round(v * n); ring(o, touch(big ? 0.0009 : 0.0004), f, big ? 0.05 : 0.012, k * (big ? 0.7 : 0.45 * r() ** 2)); for (let i = 0; i < o.length; i++) out[(i0 + i) % n] += o[i] } return out }
/** The Inner Edge: what lies below pulls at her, and her engines work against it, a long slow stroke and then another, and her length gives a little under each */
function* pull() { const x = yield* works(12.1, { path: [[0, 14], [0.09, 25], [0.2, 12], [0.33, 16], [0.42, 29], [0.55, 11], [0.68, 18], [0.77, 26], [0.9, 12], [1, 14]], soft: 0.0026, uneven: 0.14, lo: 46, hi: 1150, dry: 0.36, tilt: 0.3 }), at = [[0.10, 0.075, 1], [0.43, 0.085, 0.8], [0.77, 0.07, 0.92]]; for (let i = 0; i < x.length; i++) { const u = i / x.length; x[i] *= 0.05 + at.reduce((a, [m, w, k]) => { const d = Math.abs(u - m), e = Math.min(d, 1 - d) / w; return a + k * Math.exp(-e * e) }, 0) } return x }
// ---------------------------------------------------------------- what sings.js plays
/** A long tone, drawn out of a wall as a bow draws it out of a plate: the wall holds and lets go DRAWN times a second, and hardly ever quite when it is due. What rings is again her list of walls, so it is she who sings, and no instrument */
export const DRAWN = 104
function* bowed(hull = HULL) { const n = 7 * DRAWN, sec = n / DRAWN, x = some(sec), p = r() * TAU, swell = swells(0.3, 3, 5, 11); for (let i = 0; i < n; i++) { const u = i / n; touch(near(0.0012, 0.2), x, Math.max(0, i + 0.05 * (r() - 0.5) + 0.12 * Math.sin(TAU * 5 * u + p)) / DRAWN, swell(u) * (0.75 + 0.5 * r())) } return yield* works(sec, { lo: 60, hi: 2600, dry: 0.13, tilt: -0.25, hull }, x) }
/** The same in the Dense Ring, with grit under the bow: every other stroke is weaker, so there is something an octave below it, and none comes quite when it is due */
function* grated() { const n = 7 * DRAWN, sec = n / DRAWN, x = some(sec), swell = swells(0.4, 4, 7, 13); for (let i = 0; i < n; i++) touch(near(0.0009, 0.35), x, Math.max(0, i + 0.17 * (r() - 0.5)) / DRAWN, swell(i / n) * (i % 2 ? 0.45 : 1) * (0.5 + r())); return yield* works(sec, { lo: 70, hi: 3200, dry: 0.09, tilt: 0 }, x) }
/** and at the Inner Edge: few of her walls answer, and they ring long: it is hollow, and it sways */
function* hollow() { const n = 7 * DRAWN, sec = n / DRAWN, x = some(sec), p = r() * TAU, swell = swells(0.5, 2, 5, 9); for (let i = 0; i < n; i++) { const u = i / n; touch(near(0.0026, 0.15), x, Math.max(0, i + 0.02 * (r() - 0.5) + 0.3 * Math.sin(TAU * 4 * u + p)) / DRAWN, swell(u) * (0.85 + 0.3 * r())) } return yield* works(sec, { lo: 60, hi: 1500, dry: 0.4, tilt: -0.1, hull: HULL.filter((_, i) => i % 4 === 1) }, x) }
/** One stroke of her pumps: a valve, and the water behind it */
const pump = () => { const o = some(0.9); strikes(o, touch(near(0.006, 0.2)), { lo: 70, hi: 620, dry: 0.26, tilt: 0.1, k: 0.8 }); weight(o, { f0: near(104, 0.05), f1: 57, fall: 0.05, lasts: 0.1, up: 0.012, k: 0.55, drive: 3 }); rush(o, { lo: 190, hi: 760, to: 260, over: 0.12, env: (t) => Math.min(1, t / 0.05) * Math.exp(-t / 0.13), k: 1.2 }); return o }
/** A torch that cuts steel: it is lit and spits, the hiss sets in and climbs until it stands, it eats its way along and flutters, and it is shut off. sec: how long */
const torch = (sec, o = some(sec + 0.25)) => { const set = Math.min(0.4, sec * 0.3), off = (t) => (t < sec ? 1 : Math.exp(-(t - sec) / 0.018)), a = r() * TAU, eats = (t) => 0.86 + 0.09 * Math.sin(TAU * 7.3 * t + a) + 0.05 * Math.sin(TAU * 17.9 * t); rush(o, { lo: 300, hi: 1900, to: 500, over: 0.03, env: dies(0.03, 0.002), k: 0.8 }); rush(o, { lo: 1300, hi: 1500, to: 6800, over: set, env: (t) => Math.min(1, t / set) ** 1.5 * off(t) * eats(t), k: 0.55 }); rush(o, { lo: 170, hi: 620, env: (t) => 0.5 * Math.min(1, t / set) * off(t) * eats(t + 0.3), k: 0.8 }); weight(o, { f0: 210, f1: 120, fall: 0.012, lasts: 0.02, at: sec, k: 0.12 }); return o }
/** An arc: it sticks, spits and breaks off, a hundred times a second and never evenly. bursts: when it burns, [from, to] */
const arc = (sec, bursts, o = some(sec + 0.03)) => { const x = some(sec); for (const [from, to] of bursts) for (let t = from; t < to; t += (0.6 + 0.8 * r()) / 100) if (r() < 0.82) touch(near(0.00022, 0.4), x, t, r() ** 1.6 + 0.12); for (const [f, k] of [[1450, 0.5], [2600, 1], [4300, 0.8], [6400, 0.5]]) ring(o, x, near(f, 0.06), 0.006, k); return o }
/** A plate as large as a house is let down on its chains, link by link and slower and slower, and lies: nothing strikes, it only settles */
const lowered = () => { const sec = near(2.1, 0.12), o = some(sec + 1.3), b = bends(sec, { path: [[0, near(19, 0.1)], [0.6, near(13, 0.1)], [1, 6]], soft: 0.0021, uneven: 0.12, lo: 90, hi: 1100, dry: 0.16, tilt: 0, env: (q) => 0.35 + 0.3 * Math.sin(Math.PI * q) }); for (let i = 0; i < b.length; i++) o[i] += b[i] * 0.6; const down = o.subarray(Math.round(sec * RATE)); strikes(down, touch(0.016), { lo: 45, hi: 420, dry: 0.45, tilt: -0.2, k: 0.9 }); weight(down, { f0: 82, f1: 50, fall: 0.08, lasts: 0.16, up: 0.03, k: 0.5, drive: 2 }); rush(down, { lo: 140, hi: 700, to: 260, over: 0.1, env: (t) => Math.min(1, t / 0.04) * Math.exp(-t / 0.12), k: 0.5 }); strikes(down.subarray(Math.round(near(0.42, 0.2) * RATE)), touch(0.011), { lo: 60, hi: 380, dry: 0.3, k: 0.3 }); return o }
/** A swarm that is out and does not come home: seven small motors, each at its own speed, each nearer and farther many times a second */
function* whirr() { const sec = 6.3, x = some(sec), n = x.length, out = some(sec); for (let j = 0; j < 7; j++) { const f = 70 * 1.13 ** j, y = some(sec), m = Math.round(sec * f), beat = Math.round(sec * near(11, 0.25)), p = r() * TAU, slow = swells(0.8, 2 + j % 3, 5 + j % 4); for (let i = 0; i < m; i++) { const u = i / m; touch(0.0004, y, (i + 0.8 * Math.sin(TAU * (3 + j) * u + p) + 0.8) / f % sec, slow(u) * (0.15 + 0.85 * (0.5 + 0.5 * Math.sin(TAU * beat * u + p)) ** 2)) } for (const q of [760, 1130, 1640, 2300]) { const one = some(sec + 0.1); ring(one, y, near(q * 1.03 ** j, 0.05), 0.03, (q / 900) ** 0.2); for (let i = 0; i < one.length; i++) out[i % n] += one[i]; yield } } return out }
/** How each is made, how many of it there are, and how loud it is made. */
const MAKE = {
  pressed: [8, pressed], drawn: [9, drawn], dead: [4, dead], laid: [9, laid], taken: [7, taken], clank: [8, clank], counted: [5, counted], thrown: [5, thrown], bolt: [4, bolt], shut: [3, shut], door: [7, door], catches: [4, catches], grain: [9, grain],
  bowed: [2, () => bowed(), 0.1], his: [1, () => bowed(HIS), 0.1], grated: [1, grated, 0.1], hollow: [1, hollow, 0.1], pump: [4, pump], torch: [3, (i) => torch(near([3.1, 4.2, 5.3][i], 0.1))], arc: [3, () => arc(1.5, [[0, near(0.35, 0.4)], [near(0.6, 0.2), near(1, 0.15)], [1.2, near(1.4, 0.05)]])], lowered: [3, lowered], cutting: [4, () => torch(near(0.24, 0.12))], seam: [4, () => arc(0.24, [[0, near(0.2, 0.1)]])], whirr: [1, whirr, 0.1],
  low: [1, () => round(8.3, [[41, 7, 1], [55, 8, 0.85], [73, 11, 0.6], [98, 16, 0.34], [131, 24, 0.17]], swells(0.34, 4, 7)), 0.1], hum: [1, () => round(6.1, [[187, 14, 0.7], [243, 18, 1], [318, 24, 0.75], [437, 40, 0.4], [610, 80, 0.16]], swells(0.4, 3, 5, 8)), 0.1],
  dust: [1, () => dust(13.7), 0.1], sand: [1, () => dust(8.9), 0.1], pull: [1, pull, 0.1], strains: [1, strains, 0.1], limp: [1, () => works(4.7, { path: [[0, 11], [0.2, 13], [0.34, 8], [0.5, 12], [0.7, 14], [0.84, 7], [1, 11]], soft: 0.0021, uneven: 0.5, lo: 110, hi: 1300, dry: 0.1, tilt: 0 }), 0.1], loads: [1, () => works(5.3, { path: [[0, 21], [0.3, 25], [0.6, 22], [0.8, 27], [1, 21]], soft: 0.006, uneven: 0.16, lo: 45, hi: 520, dry: 0.34, tilt: 0.15 }), 0.1], burn: [1, () => round(3.1, [[64, 30, 0.9], [120, 60, 0.8], [230, 130, 0.65], [430, 260, 0.42], [820, 600, 0.2]], swells(0.16, 19, 31)), 0.1],
  gun: [4, gun], inside: [4, inside], stopped: [4, stopped], rap: [5, rap], slide: [2, slide], rail: [3, rail], pushed: [4, pushed], motor: [6, motor], snapped: [5, snapped], creak: [5, creak], bears: [2, bears], stroke: [3, stroke], drives: [2, drives], groan: [6, groan], moan: [4, moan], ice: [4, ice], loose: [2, loose], shove: [2, shove], torpedo: [2, torpedo], torn: [3, torn], strip: [4, strip], crushed: [3, crushed], slam: [2, slam], split: [3, split], buckles: [3, buckles],
}
/** Everything: [{ name, make() }]. make gives it in steps, each a small piece of work, and at the end the sound itself */
export const BANK = Object.entries(MAKE).flatMap(([name, [n, make, loud]]) => Array.from({ length: n }, (_, i) => ({ name, make: function* () { const x = make(i); return even(x.next ? yield* x : x, loud, !!loud) } })))

/** What stays in the steel after a blow, for both ears: every wall of her gives some of it back, the last one from the far end, and each has less left of what is high. Pieces of work as above, and then `out` is there */
export const TAIL = 2.4
export function tail() {
  const out = [some(TAIL), some(TAIL)], jobs = []
  for (const o of out) { const x = some(1.25); touch(0.0007, x, 0.004, 1); for (const [at, soft, k] of [[0.05, 0.0012, 0.55], [0.11, 0.002, 0.5], [0.19, 0.003, 0.42], [0.33, 0.005, 0.36], [0.58, 0.009, 0.3], [1.12, 0.016, 0.3]]) touch(soft, x, near(at, 0.07), k * (r() < 0.5 ? -1 : 1))
    const all = Array.from({ length: 120 }, (_, k) => near(52 * (2600 / 52) ** (k / 119), 0.03)); for (let j = 0; j < 6; j++) jobs.push(() => { for (let k = j; k < 120; k += 6) ring(o, x, all[k], 2.3 * (60 / all[k]) ** 0.5, (0.3 + 0.7 * r()) * (all[k] / 300) ** 0.7) }) }
  jobs.push(() => { let e = 0; for (const o of out) for (let i = 0; i < o.length; i++) { o[i] *= Math.min(1, (o.length - i) / 4000); e += o[i] * o[i] } const k = 1 / Math.sqrt(e / 2); for (const o of out) for (let i = 0; i < o.length; i++) o[i] *= k }); return { jobs, out }
}
