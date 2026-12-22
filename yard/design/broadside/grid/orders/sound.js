// What giving an order sounds like: the bell by your hand and the bells below it, whoever answers, and then the thing
// itself, far down. Web Audio draws all of it, nothing is fetched, and everything that has a pitch is in F.

const TAU = Math.PI * 2
const hz = (note) => 440 * 2 ** ((note - 69) / 12)
const mix = (a, z, t) => a + (z - a) * t
const clamp = (x, a, z) => Math.max(a, Math.min(z, x))
const pick = (table, key, other) => (Object.hasOwn(table, key) ? table[key] : other)
/** The five notes F G A C D, going on up and down: 0 is the F at 349. */
const step = (k) => 65 + 12 * Math.floor(k / 5) + [0, 2, 4, 7, 9][((k % 5) + 5) % 5]

const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const seedOf = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0 }

// Records: whatever is struck is worked out once as numbers and then played.

const RATE = 32000, kept = new Map()
const keep = (id, make) => { if (!kept.has(id)) kept.set(id, make()); return kept.get(id) }

/** One pure tone added in, dying to a thousandth in `die` seconds. */
function ring(d, rate, f, loud, die, turn = 0) {
  if (f > rate * 0.45) return
  const r = Math.exp(-6.9 / (rate * die)), w = (TAU * f) / rate, c = 2 * r * Math.cos(w), c2 = r * r
  let y1 = (loud * Math.sin(turn - w)) / r, y2 = (loud * Math.sin(turn - 2 * w)) / c2
  for (let i = 0; i < d.length; i++) { const y = c * y1 - c2 * y2; y2 = y1; y1 = y; d[i] += y }
}
/** Something struck. `parts`: [times the note, how loud, seconds it rings]; `tap`: the blow itself, up to `top` Hz. */
const struck = (id, f, secs, parts, tap, top) => keep(`${id}${f}`, () => {
  const n = Math.round(secs * RATE), buf = new AudioBuffer({ length: n, sampleRate: RATE }), d = buf.getChannelData(0), rng = dice(seedOf(id + f))
  for (const [r, l, s] of parts) ring(d, RATE, f * r, l, s)
  const a = 1 - Math.exp((-TAU * top) / RATE)
  for (let i = 0, y = 0; i < RATE * 0.04 && i < n; i++) { y += a * (rng() * 2 - 1 - y); d[i] += y * tap * Math.exp(-i / (RATE * 0.004)) }
  for (let i = 0, z = Math.round(n * 0.2); i < z; i++) d[n - 1 - i] *= i / z
  return buf
})
// Bells with a fifth where a church bell has its minor third: that third would be a wrong note over half of these.
const bridge = (n) => struck('bridge', hz(n), 1.4, [[0.5, 0.22, 2], [1, 0.5, 1.8], [1.0035, 0.25, 1.7], [1.5, 0.12, 0.9], [2, 0.36, 1.1], [3.01, 0.2, 0.6], [4.17, 0.14, 0.35], [5.43, 0.08, 0.2], [6.8, 0.05, 0.12]], 0.35, 5000)
const deck = (n) => struck('deck', hz(n), 1.6, [[0.5, 0.14, 1.8], [1, 0.5, 1.6], [1.003, 0.2, 1.5], [1.997, 0.42, 1.1], [2.99, 0.24, 0.7], [4.1, 0.1, 0.35]], 0.4, 1500)
const oldest = () => struck('oldest', hz(41), 3, [[0.5, 0.25, 4], [1, 0.36, 4], [1.004, 0.22, 3.8], [1.5, 0.16, 2.6], [2, 0.42, 3.4], [2.006, 0.25, 3.2], [3, 0.4, 2.6], [4.03, 0.3, 1.8], [5.1, 0.14, 1], [6.6, 0.08, 0.5]], 0.5, 1600)
const link = () => struck('link', 174.6, 0.4, [[1, 0.5, 0.35], [2.1, 0.45, 0.25], [3.7, 0.25, 0.14], [5.9, 0.12, 0.07]], 0.9, 2200)
const door = () => struck('door', 87.3, 1.1, [[0.5, 0.3, 1], [1, 0.5, 1], [2.02, 0.5, 0.8], [3.02, 0.5, 0.7], [5.1, 0.35, 0.45], [7.9, 0.12, 0.2]], 1, 1100)
const tick = () => struck('tick', 698, 0.12, [[1, 0.5, 0.08], [2.7, 0.4, 0.05], [4.9, 0.2, 0.03]], 0.6, 6000)
const glass = (n) => struck('glass', hz(n), 1.4, [[1, 0.6, 1.6], [1.003, 0.2, 1.4], [2.76, 0.06, 0.3]], 0.05, 2500)
const hiss = () => keep('hiss', () => { const b = new AudioBuffer({ length: RATE * 2, sampleRate: RATE }), d = b.getChannelData(0), rng = dice(7); for (let i = 0; i < d.length; i++) d[i] = rng() * 2 - 1; return b })

/** What a place answers to one clap. decks: iron rooms inside her, whose walls ring in F. vast: the whole length of her. */
const room = (kind, rate) => keep(kind + rate, () => {
  const near = kind === 'decks', n = Math.round((near ? 1.3 : 3.8) * rate), buf = new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: rate }), die = (secs) => Math.exp(-6.9 / (rate * secs))
  const [low, mid, high] = (near ? [1.3, 0.9, 0.3] : [4, 2.6, 0.9]).map(die), cut = 1 - Math.exp((-TAU * 320) / rate), cut2 = 1 - Math.exp((-TAU * 2400) / rate), rise = (near ? 0.01 : 0.09) * rate
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch), rng = dice(seedOf(kind) + ch * 977)
    if (near) for (const [f, s] of [[87.3, 1.1], [130.8, 1], [174.6, 1.1], [220, 0.7], [261.6, 0.9], [349.2, 0.7], [440, 0.5], [523.3, 0.5]]) ring(d, rate, f, 0.04, s, rng() * 6)
    for (let i = 0, a = 0, b = 0, l = 1, m = 0.35, h = 0.0875; i < n; i++) {
      const w = rng() * 2 - 1; a += cut * (w - a); b += cut2 * (w - b)
      d[i] = (d[i] + a * l + (b - a) * m + (w - b) * h) * Math.min(1, i / rise); l *= low; m *= mid; h *= high
    }
    // Near walls answer at once; her far ends answer as a swell, long after.
    for (const [at, loud, long] of near ? [[0.023, 1.5, 0.005], [0.051, 1.2, 0.007], [0.097, 0.9, 0.01]] : [[0.5, 0.5, 0.16], [1.5, 0.4, 0.24]]) {
      const from = Math.round(at * (0.95 + rng() * 0.1) * rate), smear = long * rate, a = 1 - Math.exp((-TAU * (near ? 3000 : 520)) / rate)
      for (let i = 0, y = 0; i < smear * 5 && from + i < n; i++) { y += a * (rng() * 2 - 1 - y); d[from + i] += y * loud * (1 - Math.exp(-i / (smear * 0.5))) * Math.exp(-i / smear) }
    }
    for (let i = 0, z = n >> 2; i < z; i++) d[n - 1 - i] *= i / z
  }
  return buf
})

// One sound being drawn. Times are seconds from its start; a value is a number or a line of [at, value].

/** `loud`: the whole of it; `low`: dB on what lies under 100 Hz, which a big speaker overdoes and a small one drops. */
function bench(c, stage, t0, seed, loud, low) {
  const rng = dice(seed), hiss2 = hiss(), cuts = {}, way = {}
  for (const k of ['out', 'decks', 'vast']) {
    cuts[k] = c.createGain(); cuts[k].connect(stage[k]); way[k] = c.createGain(); way[k].gain.value = loud
    const shelf = c.createBiquadFilter(); shelf.type = 'lowshelf'; shelf.frequency.value = 100; shelf.gain.value = low; way[k].connect(shelf); shelf.connect(cuts[k])
  }
  const line = (p, v) => { if (typeof v === 'number') return void (p.value = v); p.value = v[0][1]; v.forEach(([t, x], i) => (i ? p.linearRampToValueAtTime(x, t0 + t) : p.setValueAtTime(x, t0 + t))) }
  const b = {
    c, rng, cuts, way, dry: way.out,
    vary: (a, z) => a + rng() * (z - a),
    gain(v, to) { const g = c.createGain(); line(g.gain, v); g.connect(to); return g },
    filter(type, f, q, to, db = 0) { const n = c.createBiquadFilter(); n.type = type; line(n.frequency, f); n.Q.value = q; n.gain.value = db; n.connect(to); return n },
    /** A place in the picture, and how much of the room is round it. */
    spot(pan, loud, wet = 0, place = 'decks') { const p = c.createStereoPanner(); line(p.pan, pan); p.connect(b.dry); if (wet) p.connect(b.gain(wet, way[place])); return b.gain(loud, p) },
    osc(shape, f, from, till, to, cents) { const o = c.createOscillator(); if (typeof shape === 'string') o.type = shape; else o.setPeriodicWave(shape); line(o.frequency, f); if (cents) line(o.detune, cents); o.connect(to); o.start(t0 + from); o.stop(t0 + till); return o },
    noise(from, till, to) { const s = c.createBufferSource(); s.buffer = hiss2; s.loop = true; s.connect(to); s.start(t0 + from, rng() * 1.9); s.stop(t0 + till) },
    play(buf, at, loud, to, rate = 1) { const s = c.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; s.connect(b.gain(loud, to)); s.start(t0 + at) },
    /** Louder than it was made for. `lean`: on one side first. */
    strain(drive, to, lean = 0) { const s = c.createWaveShaper(), n = 1025, k = new Float32Array(n), rest = Math.tanh(lean); for (let i = 0; i < n; i++) k[i] = (Math.tanh(((i / (n - 1)) * 2 - 1) * drive + lean) - rest) / Math.tanh(drive); s.curve = k; s.oversample = '2x'; s.connect(to); return s },
  }
  return b
}

/** Noise in one band, its loudness by a line. */
const puff = (b, loud, type, f, q, to) => b.noise(loud[0][0], loud.at(-1)[0], b.filter(type, f, q, b.gain(loud, to)))
/** Weight landing: a note that drops to `f`, and as much of it as a small speaker can say. */
function thud(b, t, f, secs, loud, to, soft = 0.006) {
  b.osc('sine', [[t, f * 2.2], [t + secs * 0.12, f * 1.2], [t + secs * 0.5, f]], t, t + secs, b.gain([[t, 0], [t + soft, loud * 0.7], [t + secs * 0.35, loud * 0.32], [t + secs, 0]], to))
  puff(b, [[t, 0], [t + soft, loud * 2.4], [t + soft + 0.07, loud * 0.8], [t + soft + secs * 0.6, 0]], 'bandpass', 290, 0.9, to)
}
const slam = (b, t, loud, to, rate = 1) => { b.play(door(), t, loud, to, rate); thud(b, t, 43.65, 0.5, loud * 0.7, to) }
/** A thing that slips and catches: cents off its note. */
function slips(b, from, till, short, long, far) {
  const out = [[from, 0]]
  for (let t = from, v = 0; t < till; ) { t += b.vary(short, long); out.push([t, v]); v = b.vary(-far, far); t += 0.03; out.push([t, v]) }
  return out
}
/** Miles of steel under strain, singing low. `path`: its pitch. */
function groan(b, path, loud, to, far = 90) {
  const from = path[0][0], till = path.at(-1)[0], g = b.gain([[from, 0], [mix(from, till, 0.4), loud], [mix(from, till, 0.6), loud * 0.85], [till, 0]], to)
  for (const [f, q] of [[130.8, 6], [220, 8], [349.2, 10], [523.3, 11]]) b.osc('sawtooth', path, from, till, b.filter('bandpass', f, q, g), slips(b, from, till, 0.1, 0.42, far))
}
const WIND = Float32Array.from({ length: 25 }, (_, k) => (k ? k ** -1.05 * (k % 2 ? 0.7 : 1) : 0))
/** One great pipe: wind, then the note, late and a little flat. `bright`: how many times its note gets through. */
function pipe(b, t, till, note, loud, to, { rise = 0.06, bright = 9, off = 0.55 } = {}) {
  const f = hz(note), wave = (b.wind ??= b.c.createPeriodicWave(new Float32Array(25), WIND)), g = b.gain([[t, 0], [t + rise, loud], [till, loud * 0.85], [till + off, 0]], to)
  const open = b.filter('lowpass', [[t, f * 1.5], [t + rise * 1.6, f * bright], [till, f * bright * 0.6], [till + off, f * 1.5]], 0.7, g)
  for (const d of [-4, 5]) b.osc(wave, f, t, till + off, b.gain(0.5, open), [[t, d - 80], [t + rise * 1.3, d], [till, d], [till + off, d - 14]])
  puff(b, [[t, 0], [t + rise * 0.4, loud * 0.45], [t + rise * 2.5, loud * 0.12], [till, loud * 0.1], [till + off, 0]], 'bandpass', f * 2, 2.5, to)
}
/** Wind in a pipe that does not speak yet: more breath than note. */
function whisper(b, loud, note, to, tone = 0.12) {
  puff(b, loud.map(([t, l]) => [t, l * 5]), 'bandpass', hz(note), 32, to)
  b.osc('sine', hz(note), loud[0][0], loud.at(-1)[0], b.gain(loud.map(([t, l]) => [t, l * tone]), to))
}
/** The fire far below: a chord with its top shut, and the roar round it. */
function hum(b, loud, top, to, bend) {
  const till = loud.at(-1)[0], g = b.gain(loud, to), f = b.filter('lowpass', top, 0.7, g)
  for (const [n, l] of [[29, 0.5], [36, 0.3], [41, 0.42], [48, 0.2], [53, 0.13]]) for (const d of [-5, 6]) b.osc('sawtooth', hz(n), 0, till, b.gain(l * 0.4, f), bend ? bend.map(([t, x]) => [t, x + d]) : [[0, d]])
  puff(b, [[0, 0.5], [till, 0.5]], 'lowpass', 120, 0.8, g)
}
/** One small bright engine. */
function engine(b, path, loud, to) {
  const from = path[0][0], till = path.at(-1)[0], g = b.gain(loud, to)
  for (const [r, l, d] of [[1, 0.4, -5], [1, 0.4, 6], [1.5, 0.2, 0], [2, 0.2, 4]]) b.osc('sawtooth', path.map(([t, f]) => [t, f * r]), from, till, b.gain(l, g), [[from, d]])
  puff(b, [[from, 0.4], [till, 0.4]], 'bandpass', path.map(([t, f]) => [t, f * 4]), 1.5, g)
}
/** Moments from..till whose gaps shrink (or grow) by `ratio`. */
const runs = (from, till, gap, ratio) => { const out = []; for (let t = from; t < till; t += Math.max(0.02, gap), gap *= ratio) out.push(t); return out }

// The thing itself. Each: seconds, loudness, and how it is drawn (s: -1 port, 0, 1 starboard; bow: the end her bow is at).

const WORK = {
  wheel: {
    begun: [4, 0.27, (b, s) => {
      // The slack goes out of a mile of chain, link by link and away; then she answers.
      runs(0.03, 1.15, 0.17, 0.86).forEach((t, i) => b.play(link(), t, 0.34 * 0.93 ** i, b.filter('lowpass', 3200 * 0.86 ** i, 0.6, b.spot(s * mix(0.2, 0.8, t), 1, 0.3 + t * 0.6)), b.vary(0.8, 0.9)))
      const hull = b.spot([[1, s * 0.6], [3.4, s * 0.1]], 1, 0.5); slam(b, 1.18, 0.5, hull, 0.7)
      groan(b, [[1.1, 36], [2.4, 55], [4, 41]], 1.8, hull); groan(b, [[1.7, 49], [3, 65.4], [3.9, 49]], 0.6, b.spot(-s * 0.6, 1, 0.8, 'vast'))
      b.osc('sine', [[1, 36], [2.5, 43.65]], 1, 4, b.gain([[1, 0], [2.4, 0.6], [4, 0]], hull)); puff(b, [[0.9, 0], [2.3, 0.9], [4, 0]], 'lowpass', 140, 0.8, hull)
    }],
    done: [3, 0.42, (b, s) => { const at = b.spot([[0, s * 0.5], [0.9, -s * 0.25], [1.8, s * 0.12], [2.7, 0]], 1, 0.4), sway = [[0, 0], [0.25, 1], [0.9, 0.55], [1.4, 0.75], [2, 0.35], [3, 0]]; thud(b, 0.01, 43.65, 1.1, 0.8, at, 0.02); hum(b, sway, 330, at, [[0, -30], [0.9, 12], [1.8, -6], [2.8, 0]]); groan(b, [[0.5, 46], [1.5, 41]], 0.4, at) }],
  },
  ahead: {
    begun: [4.4, 0.59, (b) => {
      const at = b.spot(0, 1, 0.35)
      puff(b, [[0, 0], [0.9, 0.55], [1.25, 0.1], [1.4, 0]], 'bandpass', [[0, 170], [1.2, 520]], 1.1, at); puff(b, [[0, 0], [0.9, 0.6], [1.4, 0]], 'lowpass', 130, 0.8, at)
      thud(b, 1.4, 32.7, 1.4, 0.7, at, 0.05); hum(b, [[1.3, 0], [2, 0.25], [3.6, 0.8], [4.4, 0]], [[1.3, 90], [3.7, 620], [4.4, 300]], at, [[1.3, -500], [3.4, 0]])
      puff(b, [[1.3, 0], [3.5, 0.9], [4.4, 0]], 'lowpass', [[1.3, 110], [3.6, 480], [4.4, 200]], 0.9, at)
    }],
    done: [3.8, 0.55, (b) => { const at = b.spot(0, 1, 0.3), l = [[0, 0]]; for (const t of [0.1, 1.3, 2.5]) l.push([t + 0.2, 1 - t * 0.15], [t + 1.1, 0.5 - t * 0.08]); hum(b, [...l, [3.8, 0]], 360, at); for (const t of [0.1, 1.3, 2.5]) thud(b, t, 43.65, 0.9, 0.35, at, 0.12) }],
  },
  stop: {
    begun: [3.6, 0.61, (b) => { const at = b.spot(0, 1, 0.35); hum(b, [[0, 0], [0.15, 0.8], [1, 0.6], [2.4, 0]], [[0, 420], [2.4, 70]], at, [[0, 0], [0.6, -20], [2.4, -1200]]); puff(b, [[0.1, 0], [0.6, 0.35], [2.6, 0]], 'bandpass', [[0.1, 480], [2.6, 180]], 1, at); runs(1.3, 3.4, 0.13, 1.22).forEach((t, i) => b.play(tick(), t, 0.2 * 0.88 ** i, b.spot(b.vary(-0.7, 0.7), 1, 0.7), b.vary(0.6, 1.3))) }],
    done: [3.2, 0.46, (b) => { b.play(deck(60), 0.5, 0.5, b.filter('lowpass', 1300, 0.6, b.spot(0.35, 0.3, 1.2, 'vast'))); puff(b, [[0, 0], [0.6, 0.12], [3.2, 0]], 'lowpass', 160, 0.8, b.spot(0, 1)) }],
  },
  load: {
    begun: [3.8, 0.55, (b, s) => {
      const at = b.spot(s * 0.5, 1, 0.35)
      puff(b, [[0, 0], [2.6, 0.5], [3.3, 0.55], [3.8, 0]], 'bandpass', [[0, 140], [3.3, 740]], 1.7, b.filter('lowpass', 2200, 0.6, at)); puff(b, [[0, 0], [1.4, 0.8], [3.8, 0]], 'lowpass', [[0, 90], [3, 240]], 0.9, at)
      ;[41, 48, 53, 57, 60, 65].forEach((n, i) => { const t = 0.9 + i * 0.36; whisper(b, [[t, 0], [t + 0.7, 0.28], [3.4, 0.36], [3.8, 0]], n, b.spot(clamp(s * 0.5 + (i - 2.5) * 0.14, -1, 1), 1, 0.4)) })
    }],
    done: [3, 0.31, (b, s) => { b.play(link(), 0.01, 0.2, b.spot(s * 0.5, 1, 0.6), 0.6); [41, 48, 53, 60, 65].forEach((n, i) => whisper(b, [[0, 0], [0.4, 0.2], [2, 0.15], [3, 0]], n, b.spot(clamp(s * 0.5 + (i - 2) * 0.2, -1, 1), 1, 0.4), 0.3)) }],
  },
  open: {
    begun: [4, 0.38, (b, s, bow) => {
      for (let i = 0; i < 7; i++) {
        const t = 0.02 + i * 0.47, at = b.spot(clamp(mix(-0.85, 0.85, i / 6) * bow + s * 0.15, -1, 1), 1, 0.35), low = 1 - (i % 3) * 0.08, drag = [[t, 0]]
        for (let x = 0.05; x < 0.6; x += b.vary(0.03, 0.07)) drag.push([t + x, b.vary(0.35, 0.8)])
        puff(b, [...drag, [t + 0.66, 0]], 'bandpass', [[t, 190 * low], [t + 0.66, 300 * low]], 1.1, at); puff(b, [[t, 0], [t + 0.3, 0.8], [t + 0.66, 0]], 'lowpass', 100, 0.9, at); slam(b, t + 0.64, 0.75, at, 0.8 * low)
      }
      puff(b, [[0, 0], [3.3, 0.16], [4, 0.05]], 'bandpass', [[0, 300], [3.4, 900]], 0.5, b.spot(0, 1, 0.5, 'vast'))
    }],
    done: [2.8, 0.22, (b, s, bow) => { slam(b, 0.01, 0.6, b.spot(0.7 * bow, 1, 0.6), 0.8); puff(b, [[0, 0.05], [0.5, 0.09], [2.8, 0]], 'bandpass', 800, 0.5, b.spot(0, 1)); for (const n of [53, 60]) whisper(b, [[0.3, 0], [1.2, 0.09], [2.8, 0]], n, b.spot(0, 1, 0.5, 'vast'), 0.3) }],
  },
  fire: {
    begun: [3.4, 0.65, (b, s, bow) => {
      puff(b, [[0, 0], [0.26, 0.14], [0.32, 0]], 'bandpass', [[0, 240], [0.3, 900]], 1, b.spot(0, 1))
      const press = b.c.createDynamicsCompressor(); press.threshold.value = -7; press.knee.value = 8; press.ratio.value = 4; press.attack.value = 0.003; press.release.value = 0.12; press.connect(b.dry); b.dry = press
      // Bow to stern, and down to the pipe that is as long as a street.
      const notes = [65, 60, 57, 53, 69, 48, 55, 41, 72, 36, 41, 29], at = notes.map((_, i) => 0.37 + i * 0.143 + (i === 11 ? 0.1 : b.vary(-0.014, 0.014))), lean = b.strain(1.2, b.dry, 0.1)
      const stand = [[0, 0.5]]; at.forEach((t, i) => stand.push([t, 0.35], [t + 0.012, 0.15], [t + 0.12, 0.38])); stand.push([2.45, 1.2], [2.75, 1.1], [3.3, 0.6])
      notes.forEach((n, i) => {
        const t = at[i], x = i / 11, pan = clamp(mix(-0.9, 0.9, x) * bow + s * 0.15, -1, 1), next = at[i + 1] ?? 9, big = mix(0.8, 1.3, x) + (i === 11 ? 0.5 : 0), far = b.spot(pan, 0.8, 0.3, 'vast')
        puff(b, [[t, 0], [t + 0.0015, 1.3], [t + 0.03, 0.35], [t + 0.16, 0]], 'lowpass', [[t, 7000], [t + 0.1, 800]], 0.7, b.filter('highpass', 300, 0.6, far))
        // Each blow takes the room of the one before it; the notes stay.
        const blow = b.gain([[t, 1], [next - 0.012, 1], [next + 0.004, 0.25], [next + 0.4, 0.3]], b.spot(pan * 0.7, 0.62, 0.2, 'vast'))
        b.osc('sine', [[t, 160], [t + 0.06, 66], [t + 0.35, 43.65]], t, t + 0.9, b.gain([[t, 0], [t + 0.005, 1.5 * big], [t + 0.07, 0.75 * big], [t + 0.25, 0.3 * big], [t + 0.9, 0]], blow))
        puff(b, [[t, 0], [t + 0.012, 2 * big], [t + 0.07, 0.8], [t + 0.25, 0.25], [t + 0.9, 0]], 'lowpass', [[t, 1500], [t + 0.5, 180]], 0.7, blow)
        const p = b.c.createStereoPanner(), g = b.gain(stand, lean); p.pan.value = pan; p.connect(g); g.connect(b.gain(0.3, b.way.vast))
        pipe(b, t + 0.012, 2.75, n, 0.34 * (n < 45 ? 1.2 : 0.8), p, { rise: mix(0.03, 0.08, x), bright: n < 45 ? 14 : 7 })
      })
    }],
    done: [5, 0.28, (b, s, bow) => {
      // Away from the stern, round her far side, and back past you once.
      const way = [[0, 0.9 * bow], [1.3, 0], [2.4, -0.9 * bow], [3.4, 0.2 * bow], [5, 0.6 * bow]], loud = [[0, 0], [0.2, 0.9], [1.5, 0.28], [2, 0.2], [2.9, 0.5], [3.6, 0.25], [5, 0]]
      const to = b.filter('lowpass', [[0, 1100], [1.8, 330], [2.9, 800], [5, 180]], 0.7, b.gain(loud, b.spot(way, 1, 0.6, 'vast')))
      for (const n of [29, 41, 48, 53, 57, 60, 65]) for (const d of [-7, 8]) b.osc(b.wind ??= b.c.createPeriodicWave(new Float32Array(25), WIND), hz(n), 0, 5, b.gain(n < 45 ? 0.22 : 0.13, to), [[0, d], [5, d - 6]])
      puff(b, [[0, 0], [0.2, 1], [1.7, 0.25], [2.8, 0.6], [5, 0]], 'lowpass', [[0, 300], [1.8, 110], [2.9, 220], [5, 80]], 0.8, b.spot(way, 1, 0.4, 'vast'))
    }],
  },
  send: {
    begun: [3.4, 0.36, (b, s) => { const at = b.spot(s * 0.3, 1, 0.5); slam(b, 0.01, 0.5, at, 1.2); b.play(link(), 0.09, 0.3, at, 1.2); engine(b, [[0.3, 130.8], [0.9, 349.2], [1.5, 330], [3.4, 261.6]], [[0.3, 0], [0.9, 0.5], [1.4, 0.34], [2.4, 0.09], [3.4, 0]], b.filter('lowpass', [[0.3, 500], [0.9, 3600], [3.4, 420]], 0.7, b.spot([[0.3, s * 0.2], [2.4, (s || 0.35) * 0.9]], 1, 0.4, 'vast'))) }],
    done: [2.2, 0.27, (b, s) => { const at = b.spot((s || 0.35) * 0.7, 0.5, 0.9, 'vast'); b.play(glass(77), 0.02, 0.5, at); b.play(glass(84), 0.34, 0.4, at) }],
  },
  back: {
    begun: [3.6, 0.36, (b, s) => { engine(b, [[0, 261.6], [1.6, 349.2], [2.3, 261.6], [3.1, 87.3]], [[0, 0], [1.7, 0.45], [2.4, 0.3], [3.1, 0]], b.filter('lowpass', [[0, 350], [1.6, 3000], [2.4, 1200], [3.1, 250]], 0.7, b.spot([[0, (s || 1) * 0.9], [1.8, s * 0.2]], 1, 0.35))); puff(b, [[1.5, 0], [2.2, 0.6], [3.6, 0]], 'lowpass', 260, 0.8, b.spot(0, 1, 0.7, 'vast')); thud(b, 2.5, 43.65, 0.9, 0.6, b.spot(s * 0.2, 1, 0.9, 'vast'), 0.02) }],
    done: [2.6, 0.21, (b, s) => { const at = b.spot(s * 0.2, 0.8, 1, 'vast'); b.play(link(), 0.01, 0.7, at, 0.8); slam(b, 0.13, 0.6, at, 1) }],
  },
  hold: {
    begun: [3.2, 0.21, (b, s) => {
      const at = b.spot([[0, s * 0.8], [1.6, -s * 0.5]], 1, 0.6, 'vast')
      thud(b, 0.01, 32.7, 1.8, 1.5, at, 0.03); b.play(door(), 0.02, 0.8, b.filter('lowpass', 600, 0.7, at), 0.5); puff(b, [[0, 0], [0.05, 1.4], [0.5, 0.6], [2.4, 0]], 'lowpass', [[0, 420], [2, 90]], 0.8, at)
      groan(b, [[0.4, 49], [1.4, 43.65], [3.2, 36]], 1.2, at)
    }],
    done: [4.4, 0.24, (b, s) => { const way = s || 1; runs(0.02, 3.4, 0.42, 1.22).forEach((t, i) => { const at = b.filter('lowpass', 700 * 0.72 ** i, 0.7, b.spot(way * mix(0.5, -0.9, t / 3.4), 0.9 * 0.74 ** i, 0.5 + i * 0.2, 'vast')); thud(b, t, 43.65, 0.9, 0.7, at, 0.03 + i * 0.012); b.play(door(), t, 0.8, at, 0.8) }); groan(b, [[0, 41], [2.6, 36]], 0.6, b.spot(-way * 0.4, 1, 0.6, 'vast')) }],
  },
  book: {
    begun: [4.6, 0.26, (b) => {
      const at = b.spot(0, 1, 0.5)
      runs(0.05, 3, 0.42, 0.9).forEach((t) => { const l = b.vary(0.3, 1) * mix(0.5, 1, t / 3), pan = b.spot(b.vary(-0.6, 0.6), 1, 0.4); b.play(link(), t + b.vary(0, 0.04), 0.3 * l, pan, b.vary(0.45, 1.1)); puff(b, [[t, 0], [t + 0.002, 0.6 * l], [t + 0.05, 0]], 'bandpass', b.vary(500, 1300), 1, pan) })
      groan(b, [[0.5, 33], [2.4, 52], [3.1, 41], [4.6, 36]], 1.7, at, 220); slam(b, 3.02, 1, at, 0.6)
      puff(b, [[2.9, 0], [3.2, 0.9], [4.6, 0]], 'bandpass', [[3, 150], [4.6, 260]], 0.8, at); b.osc('sine', [[2.9, 36], [3.6, 43.65]], 2.9, 4.6, b.gain([[2.9, 0], [3.3, 0.7], [4.6, 0]], at))
    }],
    done: [4.6, 0.25, (b) => [29, 41, 48, 53, 60, 67, 72].forEach((n, i) => pipe(b, 0.02 + i * 0.13, 2.9, n, 0.2, b.spot((i - 3) * 0.24, 1, 0.6, 'vast'), { rise: 0.7, bright: 4, off: 1.6 }))],
  },
}
const OTHER = {
  begun: [1.8, 0.34, (b, s) => { const at = b.spot(s * 0.4, 1, 0.5); groan(b, [[0, 43.65], [0.6, 55], [1.3, 41]], 1.4, at); slam(b, 1, 0.6, at, 0.8) }],
  done: [1.4, 0.3, (b, s) => slam(b, 0.01, 0.8, b.spot(s * 0.3, 1, 0.5), 0.75)],
}

// The bells. Each call: its two strokes on the five notes, and the time between them.

export const CALLS = { port: [2, 1, 0.13], starboard: [2, 3, 0.13], ahead: [0, 3, 0.14], stop: [3, 0, 0.18], load: [-2, -2, 0.09], open: [-2, 2, 0.15], fire: [0, 5, 0.08], send: [3, 5, 0.1], back: [5, 3, 0.12], hold: [0, 0, 0.19], book: [-10] }
const PLAIN = [2, 2, 0.13], BOOK = 2.6
/** How far below your hand each deck's bell is. The last is whole octaves down, so that the call comes home. */
const DECKS = [[-3, -5], [-3, -5, -10], [-3, -5, -8, -10], [-3, -5, -7, -8, -10]]

function drawBell(b, [one, two, gap], decks, starts, secs, s) {
  const all = (v, wet, pan, place) => b.gain([[0, v], [secs * 0.6, v * 0.8], [secs, 0]], b.spot(pan, 1, wet, place))
  if (two === undefined) return b.play(oldest(), 0, 0.8, all(1, 0.4, 0, 'vast'))
  const near = all(0.5, 0.15, s * 0.5)
  b.play(bridge(step(one)), 0, 1, near); b.play(bridge(step(two)), gap, 0.9, near)
  decks.forEach((down, i) => {
    // Each deck takes the call over from the one above, which falls away under it.
    const far = (i + 1) / 5, l = mix(0.4, 0.24, far), next = starts[i + 1] ?? secs * 0.72
    const to = b.filter('lowpass', mix(3200, 800, far), 0.6, b.gain([[0, l], [next, l], [next + 0.14, l * 0.4], [secs - 0.06, 0]], b.spot(s * mix(0.45, 0.2, far), 1, mix(0.12, 0.5, far))))
    b.play(deck(step(one + down)), starts[i], 1, to); b.play(deck(step(two + down)), starts[i] + gap * 0.85, 0.85, to)
  })
}

// The voices: no words, but the syllables, the stress, the tune and the vowels of the line, heard through something.

const VOWEL = { a: [700, 1150, 2440], e: [500, 1750, 2480], i: [340, 2050, 2800], o: [500, 900, 2400], u: [350, 900, 2240], y: [340, 1950, 2700] }
/** band: what gets through; wet: how much of the room; before and after: the silence that belongs to the line. */
const THROUGH = {
  tube: { band: [230, 1500], wet: 0.18, place: 'decks', before: 0.12, after: 0.12, strain: 1.2, loud: 1 },
  radio: { band: [480, 2500], wet: 0.04, place: 'decks', before: 0.08, after: 0.08, strain: 2.2, loud: 0.7, hiss: 0.05 },
  hall: { band: [170, 2100], wet: 0.42, place: 'vast', before: 0.1, after: 0.7, strain: 0, loud: 1.7 },
  room: { band: [110, 2800], wet: 0.14, place: 'decks', before: 0.08, after: 0.08, strain: 0, loud: 1 },
}

/** When each syllable is said, on which note, how loud. */
function plan(v, says) {
  const q = pick(THROUGH, v.through, THROUGH.tube), pitch = clamp(+v.pitch || 140, 60, 420), age = clamp(+v.age || 0, 0, 1), pace = clamp(+v.pace || 1, 0.7, 1.3)
  const text = String(says ?? ''), rng = dice(seedOf(text)), all = []
  for (const w of text.toLowerCase().match(/[\p{L}\p{N}']+|[,.;:!?–—-]/gu) ?? []) {
    if (/[\p{L}\p{N}]/u.test(w)) (w.replace(/([aeiouy].*[^aeiouy])e$/, '$1').match(/[aeiouy]+|\d/g) ?? ['e']).forEach((x, i) => all.push({ v: pick(VOWEL, x[0], VOWEL.e), stress: i === 0 && w.length > 3 }))
    else if (all.length) all.at(-1).rest = true
  }
  if (!all.length) return null
  const secs = clamp((text.match(/[\p{L}\p{N}]/gu).length * clamp(50 / pace, 40, 60)) / 1000, 0.26, 2.2 - q.before - q.after), most = Math.max(2, Math.floor(secs * 6.6 * pace ** 0.5))
  // A line too long for its breath loses its middle, never its end.
  const said = all.length > most ? [...all.slice(0, Math.ceil(most * 0.6)), ...all.slice(all.length - Math.floor(most * 0.4))] : all
  if (!said.some((s) => s.stress)) said.at(-1).stress = true
  const n = said.length, asks = /\?\W*$/.test(text), calls = /!\W*$/.test(text), size = said.map((s, i) => (i === n - 1 ? 1.5 : s.rest ? 1.4 : s.stress ? 1.2 : 0.85) * mix(0.88, 1.12, rng())), whole = size.reduce((a, x) => a + x, 0)
  let t = q.before
  const syllables = said.map((s, i) => {
    const x = n > 1 ? i / (n - 1) : 1, last = i === n - 1, d = (size[i] / whole) * secs, from = t; t += d
    // Speech falls along the line and lifts where it leans; what it comes to rest on is a note of the ship's.
    let semis = mix(calls ? 5 : 3, asks ? 1 : -1, x) + (s.stress ? 2.5 : -0.5) + (rng() - 0.5) * 2
    if (last) semis = asks ? 6 : -3
    let f = pitch * 2 ** (semis / 12)
    if (last || s.stress) { const k = 12 * Math.log2(f / 440) + 69; let best = 0; for (let j = -20; j < 8; j++) if (Math.abs(step(j) - k) < Math.abs(best - k)) best = step(j); f = hz(best) }
    return { t: from, d: d * (s.rest ? 0.78 : 1), f, v: s.v, lean: s.stress || last, up: asks && last ? 1.1 : last ? 0.9 : 0.93, loud: (calls ? 1.2 : 1) * (s.stress ? 1 : 0.72) * (last && i ? 0.8 : 1), tap: rng(), shut: s.rest ? 0 : mix(0.08, 0.4, rng()) }
  })
  return { ...q, pitch, age, many: Math.round(clamp(+v.many || 1, 1, 5)), secs, total: q.before + secs + q.after, syllables }
}

/** One person. `late`: seconds behind the others; `tune`: times the pitch. */
function speak(b, p, late, tune, loud, to) {
  const amp = [[0, 0]], pitch = [], form = [[], [], []], small = clamp((p.pitch * tune / 140) ** 0.22, 0.88, 1.2), end = p.before + p.secs + late + 0.05
  p.syllables.forEach(({ t: at, d, f, v, up, lean, loud: l, shut }) => {
    const t = at + late
    amp.push([t, amp.length > 1 ? amp.at(-1)[1] : 0.02], [t + d * 0.28, l], [t + d * 0.6, l * 0.8], [t + d * 0.96, l * shut]); pitch.push(...(lean ? [[t + d * 0.04, f * tune * 0.94], [t + d * 0.42, f * tune], [t + d * 0.97, f * tune * up]] : [[t + d * 0.5, f * tune]]))
    v.forEach((x, i) => form[i].push([t + d * 0.3, x * small], [t + d * 0.75, mix(x, [480, 1450, 2450][i], 0.35) * small]))
  })
  const mouth = b.gain([...amp, [end, 0]], b.gain(loud * (140 / p.pitch) ** 0.6 * (1 + p.age * 0.5), to)), from = b.gain(1, b.filter('lowpass', 380, 0.6, b.gain(0.16, mouth)))
  form.forEach((f, i) => from.connect(b.filter('bandpass', f, [3.4, 5.5, 7][i], b.gain([1, 0.55, 0.22][i], mouth))))
  const slope = mix(1.45, 1.7, p.age), o = b.osc(b.c.createPeriodicWave(new Float32Array(41), Float32Array.from({ length: 41 }, (_, k) => (k ? k ** -slope : 0))), pitch, 0, end, b.gain(mix(1, 0.8, p.age), from), slips(b, 0, end, 0.02, 0.05, mix(9, 26, p.age)))
  b.noise(0, end, b.gain(mix(0.05, 0.16, p.age), from))
  if (p.age > 0.2) { b.osc('sine', 4.7, 0, end, b.gain(p.age * 22, o.detune)); const last = p.syllables.at(-1); b.osc('sawtooth', 27, last.t + late, end, b.gain(p.age * 0.45, from.gain)) }
}

function drawVoice(b, p, s) {
  const [low, high] = p.band, place = b.spot(s * 0.6, p.place === 'vast' ? 0.7 : 1, p.wet, p.place)
  let to = b.filter('highpass', low, 0.7, b.filter('lowpass', high, 0.7, b.filter('lowpass', high * 1.3, 0.6, place)))
  if (p.strain) to = b.filter('peaking', 698, 1.6, b.strain(p.strain, to, 0.2), 4)
  if (p.hiss) puff(b, [[0, 0], [0.01, p.hiss], [p.total - 0.03, p.hiss], [p.total, 0]], 'bandpass', 1700, 0.8, place)
  for (let i = 0; i < p.many; i++) speak(b, p, i ? b.vary(0.015, 0.085) : 0, [1, 0.89, 1.12, 0.75, 1.33][i], p.many > 1 ? 1.1 / Math.sqrt(p.many) : 1, p.many > 1 ? b.gain(1, i % 2 ? b.spot(clamp(s * 0.5 + (i - 2) * 0.25, -1, 1), 0.6, 0.2) : to) : to)
  for (const { t, tap } of p.syllables) if (tap > 0.5) puff(b, [[t - 0.03, 0], [t - 0.01, 0.035], [t + 0.03, 0]], 'bandpass', mix(1200, 2600, tap), 1.2, to)
  puff(b, [[0, 0], [p.before * 0.55, 0.05], [p.before, 0.01], [p.before + 0.05, 0]], 'bandpass', 900, 0.8, to)
}


const sign = (side) => (side === 'port' ? -1 : side === 'starboard' ? 1 : 0)

export function makeSound(o = {}) {
  const on = { bells: true, voices: true, work: true }, live = { bells: [], voices: [], work: [] }
  let level = clamp(o.level ?? 1, 0, 1), c = null, stage = null, spare = null, last = null, count = 0
  // Worked out as the page loads, so that the first press of all is not late.
  if (typeof AudioBuffer !== 'undefined') { for (let k = -2; k <= 5; k++) bridge(step(k)); oldest(); hiss(); for (const k of ['decks', 'vast']) room(k, 48000) }

  /** What everything goes through and hush() takes away: the way out, and two rooms. */
  function open() {
    const gate = c.createGain(), made = { out: gate }; gate.connect(last.input)
    for (const k of ['decks', 'vast']) { made[k] = c.createConvolver(); made[k].buffer = room(k, c.sampleRate); made[k].connect(gate) }
    return made
  }
  /** A ceiling with a soft edge: nothing gets past 0.87, whatever is added up. */
  function build() {
    const input = c.createGain(), top = c.createWaveShaper(), out = c.createGain(), k = new Float32Array(8193)
    for (let i = 0; i < k.length; i++) { const x = (i / 4096 - 1) * 4, a = Math.abs(x); k[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.27 * Math.tanh((a - 0.6) / 0.27)) }
    input.gain.value = 0.25; top.curve = k; out.gain.value = level; input.connect(top); top.connect(out); out.connect(c.destination); last = { input, out }
  }
  /** A room takes a few ms to make, so the next one is made while nothing is asked. */
  const ready = () => { if (!o.ctx) setTimeout(() => { spare ??= open() }, 400) }
  function fade(s, tau) { for (const g of Object.values(s.cuts)) g.gain.setTargetAtTime(0, c.currentTime, tau) }
  function begin(kind, secs, seed, most, tau, late, loud, low = 0) {
    const now = c.currentTime
    live[kind] = live[kind].filter((s) => { if (s.end > now) return true; for (const g of Object.values(s.cuts)) g.disconnect(); return false })
    while (live[kind].length >= most) fade(live[kind].shift(), tau)
    const b = bench(c, stage, now + late, seed, loud, low); live[kind].push({ cuts: b.cuts, end: now + late + secs + 1 }); return b
  }

  return {
    unlock() {
      if (!c) { const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext; c = o.ctx ?? (Ctx ? new Ctx({ latencyHint: 'interactive' }) : null); if (!c) return; build(); stage = open(); ready() }
      if (c.state !== 'running') c.resume?.().catch(() => {})
    },
    bell(order, { depth = 0.5, side } = {}) {
      const call = pick(CALLS, order === 'wheel' ? side : order, PLAIN), d = clamp(+depth || 0, 0, 1), decks = DECKS[Math.round(d * 3)], starts = []
      for (let i = 0, t = (call[2] ?? 0) + 0.1, gap = 0.17; i < decks.length; i++, t += gap, gap *= 0.88) starts.push(t)
      const secs = call.length < 2 ? BOOK : starts.at(-1) + call[2] + mix(0.35, 0.5, d)
      if (c && on.bells) drawBell(begin('bells', secs, seedOf(order + '') + count++, 1, 0.02, 0.001, call === CALLS.book ? 0.19 : 0.3), call, decks, starts, secs, sign(side))
      return Math.round(secs * 1000)
    },
    /** `v`: { pitch, age, pace, many, through }, any of it missing. */
    voice(v, says, { side } = {}) {
      const p = plan(v ?? {}, says); if (!p) return 0
      if (c && on.voices) drawVoice(begin('voices', p.total, seedOf(p.syllables.length + String(says)), 1, 0.01, 0.04, 0.21 * p.loud), p, sign(side))
      return Math.round(p.total * 1000)
    },
    /** `bow`: 'left' or 'right', the end of the picture her bow is at, where ports and guns begin. */
    work(order, phase, { side, bow } = {}) {
      const [secs, loud, draw] = pick(WORK, order, OTHER)[phase === 'done' ? 'done' : 'begun']
      if (c && on.work) draw(begin('work', secs, seedOf(order + phase) + count++, 3, 0.12, 0.01, loud, order === 'fire' && phase !== 'done' ? -2 : -7), sign(side), bow === 'right' ? -1 : 1)
      return Math.round(secs * 1000)
    },
    hush() {
      if (!c) return
      const g = stage.out, now = c.currentTime; g.gain.setValueAtTime(1, now); g.gain.linearRampToValueAtTime(0, now + 0.05)
      live.bells = []; live.voices = []; live.work = []; stage = spare ?? open(); spare = null; ready()
    },
    set(v = {}) {
      for (const k of ['bells', 'voices', 'work']) if (typeof v[k] === 'boolean') { on[k] = v[k]; if (!v[k] && c) for (const s of live[k].splice(0)) fade(s, 0.02) }
      if (typeof v.level === 'number') { level = clamp(v.level, 0, 1); last?.out.gain.setTargetAtTime(level, c.currentTime, 0.015) }
    },
  }
}
