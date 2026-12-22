// Small sounds, made on the spot.
let ac = null, out, noise
export function sound() { if (ac) { if (ac.state === 'suspended') ac.resume(); return } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = 0.32; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
const tone = (f0, f1, len, type = 'sine', vol = 0.5, when = 0) => { const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len) }
const hiss = (f0, f1, len, vol = 0.5, q = 0.8) => { const t = ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'lowpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.4); s.stop(t + len) }
const S = {
  tick: () => tone(620, 540, 0.035, 'triangle', 0.13), take: () => tone(320, 480, 0.08, 'triangle', 0.22), no: () => tone(170, 120, 0.12, 'square', 0.12), undo: () => tone(480, 260, 0.12, 'triangle', 0.25), end: () => tone(140, 90, 0.35, 'sawtooth', 0.12),
  sail: () => hiss(420, 160, 0.3, 0.12), gun: () => { hiss(3200, 300, 0.2, 0.5); tone(190, 50, 0.18, 'sine', 0.7) }, fire: () => { hiss(2400, 200, 0.26, 0.42); tone(420, 80, 0.2, 'sawtooth', 0.12) },
  hit: () => { hiss(1500, 120, 0.24, 0.55); tone(120, 42, 0.22, 'sine', 0.8) }, big: () => { hiss(2200, 70, 0.55, 0.8); tone(96, 28, 0.5, 'sine', 1) }, die: () => { hiss(1800, 50, 0.9, 0.9); tone(80, 24, 0.8, 'sine', 1); tone(300, 60, 0.4, 'sawtooth', 0.15) }, bump: () => { tone(90, 40, 0.2, 'square', 0.35); hiss(700, 100, 0.2, 0.5) },
  shield: () => { tone(880, 1320, 0.16, 'sine', 0.22); tone(1320, 1760, 0.2, 'sine', 0.12) }, swap: () => { tone(260, 1040, 0.22, 'sine', 0.3); tone(1040, 260, 0.22, 'sine', 0.2) }, flare: () => { hiss(6000, 900, 0.5, 0.35); tone(700, 1500, 0.3, 'triangle', 0.2) }, grow: () => tone(520, 780, 0.12, 'triangle', 0.25),
  won: () => [392, 494, 587, 784].forEach((f, i) => tone(f, f, 0.5, 'triangle', 0.3, i * 0.13)), lost: () => [330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.7, 'triangle', 0.3, i * 0.22)),
}
let lastAt = {}
export function sfx(n) { if (!ac || sfx.off || !S[n]) return; const t = ac.currentTime; if (t - (lastAt[n] ?? -1) < 0.03) return; lastAt[n] = t; S[n]() }
sfx.off = false
