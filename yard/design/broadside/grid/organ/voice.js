// voice.js: she is an instrument, and this is what the table hears of her. Everything is made here, out of ../../awe/organ/sound.js: silent until hear(true).
// A side is one chord in seven parts, high at her bow and low at her stern. A part of a side sounds its own notes of it and no others.
const HZ = (m) => 440 * 2 ** ((m - 69) / 12), CHORDS = [[2, 5, 9, 4], [10, 2, 5, 9], [7, 10, 2, 5], [9, 2, 4, 7], [2, 6, 9, 2]] // five sides, five chords; the last one is home
const VOICES = 18, voicing = (pcs) => { const all = []; for (let m = 86; m > 24; m--) if (pcs.includes(m % 12)) all.push(m); const n = Array.from({ length: VOICES }, (_, i) => all[Math.round(i / (VOICES - 1) * (all.length - 1))]); n[VOICES - 1] = 24 + pcs[0] % 12; return n }
let A, out, hall, white, waves = {}, chord = 0, notes = voicing(CHORDS[0]), last = -9, on = false
/** the notes of part j of 7, counted from her bow */
const share = (j) => Array.from({ length: VOICES }, (_, i) => i).filter((i) => Math.min(6, Math.floor(i / VOICES * 7)) === j)
const gain = (v, to) => { const g = A.createGain(); g.gain.value = v; if (to) g.connect(to); return g }, filt = (type, f, q, to) => { const n = A.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; if (to) n.connect(to); return n }, pan = (p, to) => { const n = A.createStereoPanner(); n.pan.value = p; n.connect(to); return n }
const noise = (sec, f) => { const b = A.createBuffer(2, A.sampleRate * sec, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = f(i / A.sampleRate, Math.random() * 2 - 1) } return b }
/** the instrument, on any context: the test plays it on one without a loudspeaker */
export function build(ctx) {
  A = ctx; const press = A.createDynamicsCompressor(); press.threshold.value = -16; press.ratio.value = 5; press.attack.value = 0.004; press.release.value = 0.35; out = gain(0.78, press); press.connect(gain(0.80, A.destination)); white = noise(3, (t, r) => r)
  const conv = A.createConvolver(); let l0 = 0; conv.buffer = noise(4.5, (t, r) => { const k = Math.exp(-6 * Math.min(1, t * 0.35 + 0.05)); l0 += (r - l0) * (0.12 + k * 0.6); return l0 * Math.exp(-t * 1.25) * (t < 0.03 ? t / 0.03 : 1) }); hall = gain(1); hall.connect(conv); conv.connect(gain(0.75, out))
  for (const [name, h] of [['flute', [1, 0.22, 0.12, 0.03]], ['principal', [1, 0.62, 0.42, 0.28, 0.18, 0.12, 0.08, 0.05]], ['reed', [0.9, 1, 0.92, 0.85, 0.72, 0.62, 0.5, 0.42, 0.34, 0.27, 0.2, 0.16, 0.12, 0.09, 0.06, 0.05]]]) waves[name] = A.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h])); on = true
}
/** The instrument is built before anybody asks for it, or its first note would come late. It stays silent. */
export function tune() { const C = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (C && !A) { const was = on; build(new C()); on = was; out.gain.value = was ? 0.78 : 0 } }
export function hear(yes) { on = yes; if (yes) tune(); if (A?.resume) { if (yes) A.resume(); out.gain.setTargetAtTime(yes ? 0.78 : 0, A.currentTime, 0.03); on = yes } }
function pipe(m, at, dur, k, { w = 'principal', p = 0, attack = 0.05, bright = 2600, wet = 0.6, release = 0.5, air = 0.12 } = {}) {
  const t = A.currentTime + at, f = HZ(m), o = gain(0, pan(p, out)), l = filt('lowpass', bright, 0.4, o); o.connect(gain(wet, hall)); o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(k, t + attack); o.gain.setTargetAtTime(k * 0.72, t + attack, 0.5); o.gain.setTargetAtTime(0, t + dur, release)
  for (const c of [-2.5, 2.5]) { const s = A.createOscillator(); s.setPeriodicWave(waves[w]); s.frequency.value = f; s.detune.value = c; s.connect(l); s.start(t); s.stop(t + dur + release * 7) }
  if (air) { const n = A.createBufferSource(), g = gain(0, o); n.buffer = white; n.connect(filt('bandpass', Math.min(5000, f * 3), 2, g)); g.gain.setValueAtTime(air * 6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); n.start(t, Math.random() * 2); n.stop(t + 0.2) }
}
function boom(at, k, low, p) {
  const t = A.currentTime + at, o = gain(k, pan(p, out)); o.connect(gain(0.7, hall)); const n = A.createBufferSource(), ng = gain(0, o), l = filt('lowpass', 1500, 0.7, ng); n.buffer = white; n.connect(l); l.frequency.setValueAtTime(1700, t); l.frequency.exponentialRampToValueAtTime(70, t + 0.9); ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(0.9, t + 0.006); ng.gain.exponentialRampToValueAtTime(0.001, t + 1.3); n.start(t, Math.random()); n.stop(t + 1.4)
  const s = A.createOscillator(), sg = gain(0), sh = A.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 2.6); sh.curve = c; s.frequency.setValueAtTime(low * 3.2, t); s.frequency.exponentialRampToValueAtTime(low, t + 0.22); s.connect(sg); sg.connect(sh); sh.connect(gain(0.55, o)); sg.gain.setValueAtTime(0, t); sg.gain.linearRampToValueAtTime(1, t + 0.008); sg.gain.exponentialRampToValueAtTime(0.001, t + 1.0); s.start(t); s.stop(t + 1.1)
}
/** wind: from f0 to f1 in `sec`, then gone at once */
function wind(f0, f1, sec, k, p = 0) { const t = A.currentTime, g = gain(0, pan(p, out)), b = filt('bandpass', f0, 0.9, g), n = A.createBufferSource(); g.connect(gain(0.3, hall)); n.buffer = white; n.loop = true; n.connect(b); b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + sec * 0.8); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(k, t + sec * 0.7); g.gain.linearRampToValueAtTime(0, t + sec); n.start(t); n.stop(t + sec + 0.1) }
export const voice = {
  /** a card is laid in part j: she draws breath for it. k: 0.5 it fills, 1 it is ready, and its notes are heard far off, as they will sound */
  breath(j, k, p) { if (!on) return; if (A.currentTime - last > 0.12) { wind(200, k > 0.9 ? 900 : 520, k > 0.9 ? 1.1 : 0.8, 0.06, p * 0.4); last = A.currentTime } for (const i of share(j).slice(0, k > 0.9 ? 3 : 1)) pipe(notes[i], 0.25 + 0.05 * i / 3, k > 0.9 ? 0.7 : 0.25, k > 0.9 ? 0.015 : 0.016, { w: 'flute', p: p * 0.4, attack: 0.25, bright: 1100, wet: 1.4, release: 0.4, air: 0 }) },
  /** the house lights go down and the chests fill; then nothing at all for a moment */
  hush(sec) { if (!on) return; notes = voicing(CHORDS[chord++ % (CHORDS.length - 1)]); /* the last one, home, is kept for the first lamp */ wind(240, 1200, Math.max(0.12, sec - 0.18), 0.12) },
  /** part j of 7 fires, `left` seconds before the last one has: they all end together. again: its notes stand already, and only the gun is heard */
  gun(j, p, left, last1, again) {
    if (!on) return; const q = j / 6, hold = left + 1.5; if (!again) for (const i of share(j)) { const u = i / (VOICES - 1); pipe(notes[i], 0.02, hold, 0.056 + 0.052 * u * u, { w: 'reed', p: p * 0.5, attack: 0.02, bright: 2700 - 1100 * u, release: 0.75, wet: 0.9, air: 0.2 }) }
    boom(0, (0.16 + 0.24 * q * q) * (again ? 0.6 : 1), 72 - 32 * q, p * 0.5); if (last1) { if (j === 6) { boom(0.03, 0.50, 41, 0); pipe(notes[VOICES - 1] + 12, 0.02, 1.8, 0.085, { w: 'reed', attack: 0.05, bright: 1300, release: 1.0, air: 0 }) } const t = A.currentTime + 0.5, n = A.createBufferSource(), g = gain(0, out); n.buffer = white; n.loop = true; n.connect(filt('highpass', 3600, 0.3, g)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.012, t + 0.9); g.gain.setTargetAtTime(0, t + 1.2, 1.3); n.start(t); n.stop(t + 8) }
  },
  /** The first lamp, all of it, from the press: when = the seconds of ../pieces/dawn.js. The home chord from her deepest pipe up, both her sides, then whole; it stops; and when the lamp takes, the one pipe that plays the hour. Gives a way to stop it. */
  dawn(when) {
    if (!on) return () => {}; const N = voicing(CHORDS.at(-1)), T = A.currentTime, was = out, all = out = gain(1, was), end = when.stop
    wind(170, 900, when.first, 0.10)
    for (let j = 6; j >= 0; j--) { const at = when.first + when.each * (6 - j); for (const i of share(j)) { const u = i / (VOICES - 1); for (const s of [-1, 1]) pipe(N[i], at + (s > 0 ? 0.03 : 0), end - at, 0.020 + 0.030 * u * u, { w: 'reed', p: s * 0.45, attack: 0.10, bright: 2300 - 900 * u, release: 0.32, wet: 0.7, air: 0.1 }) } boom(at, 0.07 + 0.10 * j / 6, 60 - 22 * j / 6, 0) }
    // whole: the octaves above and under it, and it goes on growing until it stops
    for (const [i, k] of [[0, 0.018], [2, 0.020], [4, 0.022], [6, 0.022], [9, 0.026], [12, 0.034], [17, 0.075]]) pipe(N[i] + (i > 8 ? 0 : 12), when.whole, end - when.whole, k, { w: 'principal', attack: 1.6, bright: 4200, release: 0.32, wet: 0.7, air: 0 })
    pipe(26, when.whole, end - when.whole, 0.12, { w: 'reed', attack: 0.5, bright: 700, release: 0.4, air: 0 }); boom(when.whole, 0.5, 37, 0)
    all.gain.setValueAtTime(0.9, T); all.gain.setValueAtTime(0.9, T + when.whole); all.gain.linearRampToValueAtTime(1.25, T + end); all.gain.setValueAtTime(1, T + end + 1.2)
    // the lamp takes: it catches twice, and then it is there
    boom(when.takes - 0.55, 0.05, 90, 0.3); boom(when.takes - 0.2, 0.07, 80, 0.3); boom(when.takes, 0.22, 46, 0.3)
    pipe(74, when.hour, 3.4, 0.050, { w: 'flute', attack: 0.12, bright: 1900, wet: 1.3, release: 0.7, air: 0.12, p: 0.2 })
    // and as the light walks down her, her sides join it one after the other, as quietly as they can
    for (let j = 0; j < 7; j++) for (const i of share(j)) pipe(N[i], when.bow + (when.stern - when.bow) * (j + 0.4) / 7, when.end - when.bow - (when.stern - when.bow) * j / 7 + 1.5, 0.011 + 0.006 * i / VOICES, { w: 'flute', p: 0.5 - j / 6, attack: 1.4, bright: 1200, wet: 1.2, release: 2.2, air: 0 })
    out = was; return (soft = 0.4) => all.gain.setTargetAtTime(0, A.currentTime, soft)
  },
  /** iron that groans when so much of it comes round */
  groan(sec, k = 1) { if (!on) return; const t = A.currentTime, o = gain(0, out), g = gain(0.6), s = A.createOscillator(); o.connect(gain(0.9, hall)); s.type = 'sawtooth'; s.frequency.setValueAtTime(4, t); s.frequency.linearRampToValueAtTime(10, t + sec * 0.55); s.frequency.linearRampToValueAtTime(4, t + sec); s.connect(g); for (const [f, q, v] of [[61, 22, 1.4], [92, 34, 1], [138, 40, 0.8], [207, 46, 0.5]]) g.connect(filt('bandpass', f, q, gain(v, o))); o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(0.15 * k, t + sec * 0.45); o.gain.linearRampToValueAtTime(0, t + sec); s.start(t); s.stop(t + sec + 0.05); pipe(38, 0, sec * 0.8, 0.05 * k, { w: 'principal', attack: sec * 0.3, bright: 260, release: 0.6, air: 0 }) },
  /** something lands on her and does no harm */
  knock(p) { if (on) boom(0, 0.16, 84, p * 0.4) },
  /** n districts go out, one every `step` seconds: a blow, and one low pipe that sinks by half a tone with each of them and stops */
  out(p, n = 1, first = 0.1, step = 0.21) { if (!on) return; boom(0, Math.min(0.5, 0.24 + 0.05 * n), 58 - 3 * n, p * 0.4); for (let j = 0; j <= n; j++) { if (j) boom(first + step * (j - 1), 0.12, 78 - 5 * j, p * 0.4); pipe(50 - j, first + step * j, j < n ? step : 0.8, 0.05, { w: 'principal', p: p * 0.4, bright: 900 - 60 * j, release: j < n ? 0.12 : 0.5, air: 0 }) } },
  /** a gun or a Tug has held it: struck iron, and three pipes that stand up from it */
  held(p) { if (!on) return; boom(0, 0.22, 104, p * 0.4); for (const [i, m] of [62, 69, 74].entries()) pipe(m, 0.05 + 0.06 * i, 0.5 - 0.06 * i, 0.040, { w: 'principal', p: p * 0.4, bright: 2600, release: 0.7, wet: 1.0, air: 0 }) },
}
