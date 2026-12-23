// sound.js: she is an instrument. Everything is made here from oscillators and noise: the bell that goes down through the
// decks, the flutes that answer, wind filling the chests, engines, iron that groans when the bow comes round, and the
// guns, each a pipe with a note of its own. Flash first, sound after: the farther the gun, the later.
const HZ = (m) => 440 * 2 ** ((m - 69) / 12)
// five full sides, five chords; the last one is home
const CHORDS = [[2, 5, 9, 4], [10, 2, 5, 9], [7, 10, 2, 5], [9, 2, 4, 7], [2, 6, 9, 2]]
export const GUNS = 18
const voicing = (pcs) => { const out = []; for (let m = 86; m > 24; m--) if (pcs.includes(m % 12)) out.push(m); const n = []; for (let i = 0; i < GUNS; i++) n.push(out[Math.round(i / (GUNS - 1) * (out.length - 1))]); n[GUNS - 1] = 24 + ((pcs[0] - 0 + 12) % 12) + (pcs[0] < 4 ? 0 : 0); return n }

export function makeSound() {
  let A = null, out, hall, engine, groan, wind, muted = false, chord = 0; const waves = {}
  const noise = (sec, f) => { const b = A.createBuffer(2, A.sampleRate * sec, A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = f(i / A.sampleRate, Math.random() * 2 - 1) } return b }
  const wave = (name, h) => { waves[name] = A.createPeriodicWave(new Float32Array(h.length + 1), new Float32Array([0, ...h])) }
  const gain = (v, to) => { const g = A.createGain(); g.gain.value = v; if (to) g.connect(to); return g }
  const filt = (type, f, q, to) => { const n = A.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; if (to) n.connect(to); return n }
  const pan = (p, to) => { const n = A.createStereoPanner(); n.pan.value = p; n.connect(to); return n }
  let white
  function wake() {
    if (A) { if (A.state === 'suspended') A.resume(); return }
    A = new (window.AudioContext || window.webkitAudioContext)(); const press = A.createDynamicsCompressor(); press.threshold.value = -16; press.ratio.value = 5; press.attack.value = 0.004; press.release.value = 0.35; out = gain(muted ? 0 : 0.78, press); { const end = A.createGain(); end.gain.value = 0.86; press.connect(end); end.connect(A.destination) }
    white = noise(3, (t, r) => r)
    const conv = A.createConvolver(); let l0 = 0; conv.buffer = noise(6.5, (t, r) => { const k = Math.exp(-6 * Math.min(1, t * 0.35 + 0.05)); l0 += (r - l0) * (0.12 + k * 0.6); return l0 * Math.exp(-t * 0.95) * (t < 0.03 ? t / 0.03 : 1) }); hall = gain(1); hall.connect(conv); conv.connect(gain(0.75, out))
    const far = A.createDelay(4); far.delayTime.value = 2.7; hall.connect(far); far.connect(filt('lowpass', 700, 0.5, gain(0.16, conv)))
    wave('flute', [1, 0.22, 0.12, 0.03]); wave('principal', [1, 0.62, 0.42, 0.28, 0.18, 0.12, 0.08, 0.05]); wave('reed', [0.9, 1, 0.92, 0.85, 0.72, 0.62, 0.5, 0.42, 0.34, 0.27, 0.2, 0.16, 0.12, 0.09, 0.06, 0.05])
    // engines: open fifths, slow beats between them
    const e = gain(0, out), el = filt('lowpass', 150, 0.8, e); e.connect(gain(0.25, hall)); for (const [f, k, w] of [[36.7, 0.5, 'reed'], [36.95, 0.4, 'reed'], [55, 0.35, 'principal'], [73.5, 0.32, 'principal'], [110.3, 0.12, 'flute'], [146.6, 0.09, 'flute']]) { const o = A.createOscillator(); o.setPeriodicWave(waves[w]); o.frequency.value = f; o.connect(gain(k, el)); o.start() }
    engine = { g: e.gain, f: el.frequency }
    // iron: slow slips against a few hard notes of the hull
    const gr = gain(0, out); gr.connect(gain(0.9, hall)); const slip = A.createOscillator(), sg = gain(0.6); slip.type = 'sawtooth'; slip.frequency.value = 7; slip.connect(sg); const grit = A.createBufferSource(); grit.buffer = white; grit.loop = true; grit.connect(gain(0.05, sg)); for (const [f, q, k] of [[61, 22, 1.4], [92, 34, 1], [138, 40, 0.8], [207, 46, 0.5], [331, 50, 0.22]]) { const b = filt('bandpass', f, q, gain(k, gr)); sg.connect(b) } slip.start(); grit.start()
    groan = { g: gr.gain, f: slip.frequency }
    const w = gain(0, out), wf = filt('bandpass', 500, 0.9, w), ws = A.createBufferSource(); w.connect(gain(0.3, hall)); ws.buffer = white; ws.loop = true; ws.connect(wf); ws.start(); wind = { g: w.gain, f: wf.frequency }
  }
  /** one stroke of a bell: its partials are not a scale, and the high ones die first */
  function bell(f, at, k, dull = 1, p = 0) {
    const t = A.currentTime + at, o = gain(k, pan(p, out)); o.connect(gain(0.5, hall)); for (const [r, a, d] of [[0.5, 0.35, 4.5], [1, 0.6, 3.6], [1.19, 0.4, 2.8], [1.5, 0.25, 2.2], [2, 0.45, 2.0], [2.74, 0.22, 1.1], [3.76, 0.14, 0.7], [5.1, 0.08, 0.35]]) { const s = A.createOscillator(), g = gain(0, o); s.frequency.value = f * r; const v = a * (r > 1.6 ? dull : 1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0004, t + d); s.connect(g); s.start(t); s.stop(t + d + 0.05) }
  }
  function pipe(m, at, dur, k, { w = 'principal', p = 0, attack = 0.05, bright = 2600, wet = 0.6, release = 0.5, air = 0.12 } = {}) {
    const t = A.currentTime + at, f = HZ(m), o = gain(0, pan(p, out)), l = filt('lowpass', bright, 0.4, o); o.connect(gain(wet, hall)); o.gain.setValueAtTime(0, t); o.gain.linearRampToValueAtTime(k, t + attack); o.gain.setTargetAtTime(k * 0.72, t + attack, 0.5); o.gain.setTargetAtTime(0, t + dur, release)
    for (const c of [-2.5, 2.5]) { const s = A.createOscillator(); s.setPeriodicWave(waves[w]); s.frequency.value = f; s.detune.value = c; s.connect(l); s.start(t); s.stop(t + dur + release * 7) }
    if (air) { const n = A.createBufferSource(), g = gain(0, o); n.buffer = white; n.connect(filt('bandpass', Math.min(5000, f * 3), 2, g)); g.gain.setValueAtTime(air * 6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.11); n.start(t, Math.random() * 2); n.stop(t + 0.2) }
  }
  function boom(at, k, low, p) {
    const t = A.currentTime + at, o = gain(k, pan(p, out)); o.connect(gain(0.8, hall)); const n = A.createBufferSource(), l = filt('lowpass', 1500, 0.7, gain(0, o)), g = l; n.buffer = white; n.connect(l); const ng = gain(0, o); l.disconnect(); l.connect(ng); l.frequency.setValueAtTime(1700, t); l.frequency.exponentialRampToValueAtTime(70, t + 0.9); ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(0.9, t + 0.006); ng.gain.exponentialRampToValueAtTime(0.001, t + 1.5); n.start(t, Math.random()); n.stop(t + 1.6)
    const s = A.createOscillator(), sg = gain(0, o), sh = A.createWaveShaper(); const c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 2.6); sh.curve = c; s.frequency.setValueAtTime(low * 3.2, t); s.frequency.exponentialRampToValueAtTime(low, t + 0.22); s.connect(sg); sg.connect(sh); sh.connect(gain(0.55, o)); sg.disconnect(o); sg.gain.setValueAtTime(0, t); sg.gain.linearRampToValueAtTime(1, t + 0.008); sg.gain.exponentialRampToValueAtTime(0.001, t + 1.1); s.start(t); s.stop(t + 1.2)
  }
  let notes = voicing(CHORDS[0])
  return {
    wake, get on() { return !!A && !muted }, get muted() { return muted }, mute() { muted = !muted; if (A) out.gain.setTargetAtTime(muted ? 0 : 0.78, A.currentTime, 0.05); return muted },
    order(what) {
      if (!A) return; const f = { port: 440, starboard: 587.3, ahead: 523.3, fire: 293.7 }[what]; bell(f, 0, 0.17); if (what === 'fire') bell(f, 0.34, 0.15); bell(f / 2, 0.55, 0.075, 0.35, -0.2); bell(f / 2, 1.02, 0.042, 0.15, 0.25); bell(f / 4, 1.45, 0.05, 0.1, 0)
      const say = { port: [69, 65], starboard: [65, 69], ahead: [62, 69], fire: null }[what]; if (say) say.forEach((m, i) => pipe(m, 1.35 + i * 0.27, 0.22 + i * 0.35, 0.050, { w: 'flute', p: 0.2, bright: 1800, release: 0.18, wet: 1.2, air: 0.25 }))
    },
    /** the chests fill, and then nothing at all for a moment */
    breath(sec) { if (!A) return; const t = A.currentTime; wind.f.cancelScheduledValues(t); wind.g.cancelScheduledValues(t); wind.f.setValueAtTime(240, t); wind.f.exponentialRampToValueAtTime(1100, t + sec - 0.5); wind.g.setValueAtTime(0, t); wind.g.linearRampToValueAtTime(0.10, t + sec - 0.7); wind.g.linearRampToValueAtTime(0, t + sec - 0.42) },
    tune() { notes = voicing(CHORDS[chord % CHORDS.length]); chord++ },
    /** gun i of GUNS, from the bow (high) to the stern (low, and near) */
    gun(i, side, quick) {
      if (!A) return; const q = i / (GUNS - 1), at = quick ? 0 : 0.95 - 0.85 * q, p = side * (0.15 + 0.5 * q) * 0.8, hold = quick ? 2.6 : 3.4 + (1 - q) * 1.9; pipe(notes[i], at, hold, 0.052 + 0.050 * q * q, { w: 'reed', p, attack: 0.02, bright: 1500 + 1900 * (1 - q) + 900 * q, release: 1.0, wet: 0.9, air: 0.2 }); if (i % 3 === 0) pipe(notes[i] + 12, at, hold * 0.7, 0.016, { w: 'principal', p, release: 0.8, air: 0 })
      boom(at, 0.10 + 0.32 * q * q, 72 - 34 * q, p); if (i === GUNS - 1) { boom(at + 0.02, 0.62, 41, 0); pipe(notes[i] + 12, at, 4.2, 0.085, { w: 'reed', attack: 0.05, bright: 1300, release: 1.5, air: 0 }); this.ice(at + 0.6) }
    },
    ice(at) { const t = A.currentTime + at, n = A.createBufferSource(), g = gain(0, out); n.buffer = white; n.loop = true; n.connect(filt('highpass', 3600, 0.3, g)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.014, t + 1.4); g.gain.setTargetAtTime(0, t + 2, 2.4); n.start(t); n.stop(t + 14) },
    ting() { if (!A) return; const t = A.currentTime + 0.35; for (const [r, a, d] of [[2637, 0.020, 2.6], [4120, 0.012, 1.8], [6710, 0.007, 1.0]]) { const s = A.createOscillator(), g = gain(0, pan(0.15, out)); g.connect(gain(0.8, hall)); s.frequency.value = r; g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.0002, t + d); s.connect(g); s.start(t); s.stop(t + d) } },
    tick() { if (!A) return; const t = A.currentTime + 0.3, s = A.createOscillator(), g = gain(0, pan(0.3, out)); g.connect(gain(0.6, hall)); s.type = 'triangle'; s.frequency.setValueAtTime(1500, t); s.frequency.exponentialRampToValueAtTime(420, t + 0.05); g.gain.setValueAtTime(0.012, t); g.gain.exponentialRampToValueAtTime(0.0002, t + 0.09); s.connect(g); s.start(t); s.stop(t + 0.1) },
    /** every frame: steam 0..1, turn 0..1, hush 0..1 */
    run(steam, turn, hush) { if (!A) return; const t = A.currentTime; engine.g.setTargetAtTime((0.05 + 0.15 * steam) * (1 - hush), t, 0.35); engine.f.setTargetAtTime(150 + 420 * steam, t, 0.5); groan.g.setTargetAtTime(0.16 * turn * turn * (1 - hush * 0.7), t, 0.5); groan.f.setTargetAtTime(4.5 + 7 * turn + Math.sin(t * 0.7) * 1.6, t, 0.2) },
  }
}
