// Every sound is made here by code, when it is heard: no file. `play(name, how)` does nothing until the first press on the page,
// which is when a browser lets a page sound at all.

let ctx = null, out = null, echo = null, muted = false;
export function wake() {
  if (ctx !== null) { if (ctx.state === "suspended") ctx.resume(); return; }
  const C = window.AudioContext ?? window.webkitAudioContext;
  if (C === undefined) return;
  ctx = new C();
  const press = ctx.createDynamicsCompressor();
  press.threshold.value = -16; press.ratio.value = 5; press.release.value = 0.12;
  out = ctx.createGain();
  out.gain.value = muted ? 0 : 0.8;
  out.connect(press).connect(ctx.destination);
  // A cave's answer: a short tail of noise that every sound has a little of.
  echo = ctx.createConvolver();
  const long = Math.floor(ctx.sampleRate * 0.9), b = ctx.createBuffer(2, long, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < long; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / long) ** 3.2; }
  echo.buffer = b;
  const wet = ctx.createGain(); wet.gain.value = 0.16;
  echo.connect(wet).connect(out);
}
export function mute(on) { muted = on; if (out !== null) out.gain.setTargetAtTime(on ? 0 : 0.8, ctx.currentTime, 0.02); }

const noises = new Map();
function hiss(long) {
  const key = Math.round(long * 20);
  if (!noises.has(key)) { const n = Math.ceil(ctx.sampleRate * long), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noises.set(key, b); }
  const s = ctx.createBufferSource(); s.buffer = noises.get(key); return s;
}
/** A level that is there at once and dies away in `long` seconds. */
function dies(at, level, long, attack = 0.002) { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(level, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + attack + long); return g; }
function to(node, soft) { if (soft) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 420; node.connect(f); f.connect(out); } else { node.connect(out); node.connect(echo); } }
function tone(at, freq, long, level, { type = "sine", slide = 1, soft = false, attack } = {}) { const o = ctx.createOscillator(), g = dies(at, level, long, attack); o.type = type; o.frequency.setValueAtTime(freq, at); if (slide !== 1) o.frequency.exponentialRampToValueAtTime(freq * slide, at + long); o.connect(g); to(g, soft); o.start(at); o.stop(at + long + 0.05); }
function rush(at, long, level, { type = "lowpass", freq = 900, q = 0.7, slide = 1, soft = false, attack } = {}) { const s = hiss(long + 0.1), f = ctx.createBiquadFilter(), g = dies(at, level, long, attack); f.type = type; f.frequency.setValueAtTime(freq, at); if (slide !== 1) f.frequency.exponentialRampToValueAtTime(freq * slide, at + long); f.Q.value = q; s.connect(f).connect(g); to(g, soft); s.start(at); s.stop(at + long + 0.1); }
const about = (f, by = 0.05) => f * (1 + (Math.random() * 2 - 1) * by);

const SOUNDS = {
  // The pick goes into earth: a dull knock with a body to it.
  earth(t, { soft }) { rush(t, 0.07, 0.5, { freq: about(1100, 0.15), slide: 0.4, soft }); tone(t, about(150), 0.13, 0.7, { slide: 0.42, soft }); },
  // On stone it rings, and the stone answers under it.
  stone(t, { soft }) { const f = about(1850, 0.03); rush(t, 0.03, 0.55, { type: "highpass", freq: 2400, soft }); for (const [m, l, d] of [[1, 0.17, 0.2], [2.41, 0.1, 0.12], [3.87, 0.05, 0.07]]) tone(t, f * m, d, l, { soft }); tone(t, about(210), 0.08, 0.5, { slide: 0.6, soft }); },
  // A block gives way: a crack, then what it was, falling.
  breaks(t, { stone }) { rush(t, 0.05, 0.6, { type: "bandpass", freq: stone ? 1700 : 800, q: 0.9 }); rush(t + 0.02, 0.22, 0.4, { freq: stone ? 1500 : 700, slide: 0.35 }); for (let i = 0; i < 5; i++) { const a = t + 0.07 + Math.random() * 0.26; tone(a, about(stone ? 640 : 260, 0.35), 0.035, 0.1, { type: "triangle", slide: 0.7 }); } },
  ore(t, { n = 0 }) { const f = [784, 880, 988, 1175, 1319, 1568][n % 6]; tone(t, f, 0.16, 0.2, { type: "triangle" }); tone(t + 0.045, f * 1.5, 0.24, 0.16, { type: "sine" }); },
  coin(t) { tone(t, 1976, 0.07, 0.13, { type: "square" }); tone(t + 0.06, 2637, 0.28, 0.11, { type: "square" }); },
  // The geode: a bell, struck once, and five of it to be heard.
  bell(t, { soft }) { for (const [m, l, d] of [[1, 0.42, 2.6], [2.0, 0.22, 1.7], [2.74, 0.2, 1.2], [4.1, 0.12, 0.8], [5.4, 0.08, 0.5]]) tone(t, 523 * m, d, l, { soft }); rush(t, 0.03, 0.4, { type: "highpass", freq: 3000, soft }); },
  bang(t, { soft }) { rush(t, 0.9, 1.1, { freq: 1500, slide: 0.06, soft }); tone(t, 105, 0.8, 1.1, { slide: 0.28, soft }); rush(t + 0.12, 1.1, 0.35, { freq: 500, slide: 0.3, soft }); },
  fuse(t) { rush(t, 0.34, 0.16, { type: "highpass", freq: 4200, attack: 0.05 }); },
  falls(t) { rush(t, 0.12, 0.2, { freq: 500 }); },
  thud(t) { tone(t, 92, 0.24, 0.95, { slide: 0.42 }); rush(t, 0.16, 0.5, { freq: 700, slide: 0.3 }); },
  water(t) { rush(t, 1.3, 0.4, { type: "bandpass", freq: 650, q: 0.5, slide: 1.7, attack: 0.08 }); rush(t + 0.1, 1.5, 0.22, { type: "highpass", freq: 2600, attack: 0.15 }); },
  roll(t) { for (let i = 0; i < 9; i++) { tone(t + i * 0.06, about(320, 0.08), 0.05, 0.22, { type: "square", slide: 0.8 }); rush(t + i * 0.06, 0.05, 0.3, { freq: 1200 }); } },
  anvil(t, { n = 0 }) { const f = 1046 * [1, 1.122, 1.26, 1.335, 1.498][n % 5]; for (const [m, l, d] of [[1, 0.3, 0.6], [2.76, 0.16, 0.4], [5.4, 0.08, 0.2]]) tone(t, f * m, d, l); rush(t, 0.02, 0.4, { type: "highpass", freq: 3500 }); },
  shows(t, { odd }) { tone(t, odd ? 660 : 880, 0.22, 0.09, { attack: 0.02 }); tone(t + 0.07, odd ? 622 : 1318, 0.34, 0.08, { attack: 0.02 }); },
  // Who sleeps: he snorts, he turns, he gets up.
  ear(t, { near }) { rush(t, 0.2, 0.05 + 0.1 * near, { type: "bandpass", freq: 210, q: 2.4, slide: 0.7, attack: 0.05 }); },
  turns(t) { rush(t, 0.55, 0.3, { type: "bandpass", freq: 150, q: 2, slide: 1.5, attack: 0.14 }); tone(t, 74, 0.5, 0.2, { type: "sawtooth", slide: 0.8, attack: 0.12, soft: true }); },
  rises(t) { for (const [d, f] of [[0, 62], [0.02, 78], [0.05, 93]]) tone(t + d, f, 1.5, 0.45, { type: "sawtooth", slide: 1.35, attack: 0.2, soft: true }); rush(t, 1.3, 0.5, { type: "bandpass", freq: 260, q: 1.2, slide: 1.6, attack: 0.2 }); tone(t + 1.1, 60, 0.5, 0.9, { slide: 0.5 }); },
  // It is up and comes: its paws, and its claws in the rock, louder the nearer it is.
  paws(t, { near = 0, digs }) { const l = 0.12 + 0.6 * near; tone(t, about(66), 0.11, l, { slide: 0.6 }); if (digs) { rush(t, 0.09, l * 0.8, { type: "bandpass", freq: about(520, 0.2), q: 0.9, slide: 0.5 }); rush(t + 0.03, 0.06, l * 0.4, { type: "highpass", freq: 2200 }); } },
  roar(t) { for (const [d, f] of [[0, 88], [0.01, 111], [0.03, 139], [0.02, 71]]) tone(t + d, f, 1.05, 0.5, { type: "sawtooth", slide: 0.62, attack: 0.07 }); rush(t, 1.0, 0.9, { type: "bandpass", freq: 700, q: 0.8, slide: 0.45, attack: 0.06 }); tone(t, 48, 0.9, 0.8, { slide: 0.8 }); },
  // Hers: it grumbles, and shakes the dust off.
  grumbles(t) { tone(t, 98, 0.5, 0.35, { type: "sawtooth", slide: 1.25, attack: 0.1, soft: true }); tone(t + 0.45, 123, 0.5, 0.3, { type: "sawtooth", slide: 0.85, attack: 0.1, soft: true }); for (let i = 0; i < 6; i++) rush(t + i * 0.07, 0.05, 0.22, { type: "highpass", freq: 1800 }); },
  // Iron: the whole hill hears it.
  iron(t) { for (const [m, l, d] of [[1, 0.5, 2.2], [1.52, 0.3, 1.8], [2.34, 0.26, 1.2], [3.7, 0.14, 0.8], [5.1, 0.1, 0.5]]) tone(t, 196 * m, d, l); rush(t, 0.05, 0.9, { freq: 2600 }); tone(t, 70, 0.4, 0.9, { slide: 0.5 }); },
  wakes(t) { tone(t, 180, 0.3, 0.3, { type: "sawtooth", slide: 1.7, soft: true, attack: 0.03 }); rush(t + 0.05, 0.25, 0.3, { type: "bandpass", freq: 380, q: 1.4 }); },
  blow(t) { rush(t, 0.12, 0.8, { freq: 1300, slide: 0.3 }); tone(t, 130, 0.2, 0.8, { slide: 0.4 }); },
  hurt(t) { tone(t, 330, 0.18, 0.22, { type: "square", slide: 0.55 }); },
  fells(t) { for (let i = 0; i < 4; i++) tone(t + i * 0.075, [392, 494, 587, 784][i], 0.22, 0.16, { type: "triangle" }); },
  heals(t) { for (let i = 0; i < 3; i++) tone(t + i * 0.13, [523, 659, 784][i], 0.4, 0.13, { attack: 0.03 }); },
  // The number after the hall turns: she would get through now, or no longer.
  turned(t, { up }) { tone(t, up ? 784 : 208, up ? 0.7 : 0.9, up ? 0.15 : 0.26, { type: up ? "sine" : "triangle", attack: 0.04 }); },
  won(t) { [523, 659, 784, 1046, 1318].forEach((f, i) => { tone(t + i * 0.12, f, 0.7, 0.18, { type: "triangle" }); tone(t + i * 0.12, f / 2, 0.7, 0.13); }); },
  great(t) { [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => { tone(t + i * 0.07, f, 0.9, 0.15, { type: "triangle" }); tone(t + i * 0.07 + 0.02, f * 2.01, 0.5, 0.05); }); },
  lost(t) { [330, 294, 247, 196].forEach((f, i) => tone(t + i * 0.24, f, 0.7, 0.17, { type: "triangle", attack: 0.02 })); },
  no(t) { tone(t, 120, 0.09, 0.3, { type: "square", slide: 0.8, soft: true }); },
};
export function play(name, how = {}) { if (ctx === null || muted) return; SOUNDS[name](ctx.currentTime + (how.after ?? 0) / 1000, how); }

/** Running water that goes on, as loud as it is near: 0 to 1. */
let stream = null;
export function rushing(near) {
  if (ctx === null || (near === 0 && stream === null)) return;
  if (stream === null) {
    const s = hiss(2), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.loop = true; f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 0.4; g.gain.value = 0;
    s.connect(f).connect(g); g.connect(out); s.start();
    stream = g;
  }
  stream.gain.setTargetAtTime(near * 0.07, ctx.currentTime, 0.25);
}
