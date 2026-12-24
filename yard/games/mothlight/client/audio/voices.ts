// The foes' voices: each kind of foe sounds of what it is made of, heard as it comes in, before it moves and, lower, as it
// goes. The pens come first (claws, a throat, iron, stone, a pipe, a singer), then every voice drawn with them, then who
// has which. Foes of one family share a voice at another speed, which is another pitch and length. What is sung or rung
// here is a D, an A or a G, never the third of the chord (light.ts says why); only the Eclipse and the Last Dark add the
// half step that sours it.

import type { AudioSound } from "../../../../packages/shell/src/game.ts";
import { bell, bubble, flame, fx, hz, lampglass, room, slosh, thud, warmth } from "./kit.ts";
import type { Synth } from "./kit.ts";
import { creak } from "./things.ts";

/** Claws and shell: a few dry clicks over a hollow. */
export function clicks(s: Synth, at: number, count: number, gap: number, f: number, peak: number): void {
  for (let i = 0; i < count; i++) {
    const t = at + i * s.vary(gap, 0.3);
    s.modal(t, [
      { f: s.vary(f, 0.06), decay: 0.035, amp: 0.7 * peak },
      { f: f * 2.6, decay: 0.018, amp: 0.3 * peak },
    ]);
    s.burst({ at: t, dur: 0.006, type: "bandpass", freq: f * 3, q: 1, attack: 0.0006, peak: 0.4 * peak });
  }
}

/** A throat: a rough tone gliding `from` to `to` through a mouth that opens at `vowel`. */
export function throat(s: Synth, at: number, dur: number, from: number, to: number, vowel: number, peak: number, rough = 0): void {
  const o = s.osc("sawtooth", s.vary(from, 0.03), at, dur, to);
  if (rough > 0) {
    const shake = s.ctx.createGain();
    shake.gain.value = from * rough;
    s.osc("sine", s.vary(27, 0.1), at, dur).connect(shake).connect(o.frequency);
  }
  const mouth = s.filter("bandpass", vowel * 0.7, 2.2, { to: vowel, at, until: at + dur * 0.6 });
  s.chain(o, mouth, s.filter("lowpass", vowel * 2.6), s.swell(at, dur * 0.18, dur * 0.3, dur * 0.5, peak));
}

/**
 * A bird's cry on `f`: a whistle that breaks up a fourth and slides back under where it began, two weaker parts over it
 * that open with it, and the breath it is made with.
 */
export function cry(s: Synth, at: number, dur: number, f: number, peak: number): void {
  const base = s.vary(f, 0.04);
  const top = base * s.between(1.28, 1.4);
  const mix = s.swell(at, dur * 0.12, dur * 0.3, dur * 0.56, peak);
  for (const [part, amp] of [[1, 0.6], [2, 0.26], [3, 0.1]] as const) {
    const o = s.osc("sine", base * part, at, dur);
    o.frequency.exponentialRampToValueAtTime(top * part, at + dur * 0.24);
    o.frequency.exponentialRampToValueAtTime(base * 0.78 * part, at + dur);
    const g = s.ctx.createGain();
    g.gain.setValueAtTime(part === 1 ? amp : amp * 0.3, at);
    g.gain.linearRampToValueAtTime(amp, at + dur * 0.3);
    g.gain.linearRampToValueAtTime(part === 1 ? amp : amp * 0.2, at + dur);
    o.connect(g).connect(mix);
  }
  const breath = s.noise(at, dur);
  const air = s.ctx.createGain();
  air.gain.value = 0.5;
  breath.connect(s.filter("bandpass", top * 1.6, 1.4)).connect(air).connect(mix);
  s.chain(mix);
}

/** Iron struck: a bar's parts, which belong to no chord, and the knock of what struck it. */
export function iron(s: Synth, at: number, f: number, dur: number, peak: number): void {
  s.modal(at, [[1, 1, 0.55], [2.76, 0.6, 0.4], [5.4, 0.3, 0.2], [8.9, 0.12, 0.08]].map(([m, d, a]) => ({ f: f * m!, decay: dur * d!, amp: a! * peak })));
  s.burst({ at, dur: 0.018, type: "bandpass", freq: Math.max(700, f * 4), q: 0.8, attack: 0.0008, peak: 0.6 * peak });
}

/** Wood on stone: a staff, a baton, a key let down. */
export function rap(s: Synth, at: number, f: number, peak: number): void {
  s.modal(at, [
    { f: s.vary(f, 0.03), decay: 0.09, amp: 0.7 * peak },
    { f: f * 2.4, decay: 0.05, amp: 0.4 * peak },
    { f: f * 4.3, decay: 0.025, amp: 0.2 * peak },
  ]);
  s.burst({ at, dur: 0.02, type: "bandpass", freq: f * 3.2, q: 0.7, attack: 0.0008, peak: 0.7 * peak });
}

/** When the clam's shell claps to in its voice, ms. */
export const CLAP = 200;
/** Two halves of a brass shell, met. */
export function shell(s: Synth, at: number): void {
  s.burst({ at, dur: 0.035, type: "bandpass", freq: 1500, q: 0.6, attack: 0.0006, peak: 1 });
  s.modal(at, [{ f: s.vary(540, 0.04), decay: 0.1, amp: 0.8 }, { f: 1190, decay: 0.07, amp: 0.4 }, { f: 1720, decay: 0.34, amp: 0.3 }, { f: 2650, decay: 0.2, amp: 0.1 }]);
}

/** Noise through a mouth, `turns` times a second caught and let go: stone that sticks and slips, a wet lip, a gill. */
export function rasp(s: Synth, at: number, dur: number, from: number, to: number, q: number, turns: number, peak: number): void {
  const gate = s.ctx.createGain();
  gate.gain.value = 0.5;
  const depth = s.ctx.createGain();
  depth.gain.value = 0.5;
  s.osc("sawtooth", s.vary(turns, 0.12), at, dur, turns * 0.7).connect(depth).connect(gate.gain);
  s.chain(s.noise(at, dur), s.filter("bandpass", from, q, { to, at, until: at + dur }), gate, s.swell(at, dur * 0.2, dur * 0.35, dur * 0.45, peak));
}

/** Stone dragged on stone, its floor under it, and what crumbles off. */
export function grind(s: Synth, at: number, dur: number, f: number, peak: number): void {
  rasp(s, at, dur, f, f * 0.72, 2.2, 17, 2.6 * peak);
  rasp(s, at, dur, f * 3.1, f * 2.3, 2, 17, 0.7 * peak);
  s.grains({ at: at + dur * 0.55, span: dur * 0.5, count: 7, dur: [0.004, 0.012], freq: [700, 1900], q: 1.6, db: [-20, -9] });
}

/** An organ's pipe: the breath catching at its lip, then a plain steady note with wind in it. */
export function pipe(s: Synth, at: number, f: number, dur: number, peak: number): void {
  const mix = s.swell(at, 0.035, dur - 0.16, 0.12, peak);
  const o = s.osc("sine", f, at, dur);
  o.setPeriodicWave(s.ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 0.6, 0.34, 0.24, 0.1, 0.08]), { disableNormalization: true }));
  o.connect(mix);
  const wind = s.ctx.createGain();
  wind.gain.value = 0.25;
  s.noise(at, dur).connect(s.filter("bandpass", f * 4, 1.2)).connect(wind).connect(mix);
  s.chain(mix);
  s.burst({ at, dur: 0.07, type: "bandpass", freq: f * 5, q: 1.4, attack: 0.012, peak: 0.7 * peak });
}

/** Somebody singing `f`: slid up to from under it, held with a slow shake, and let `sag` (1 is not at all). `mouth`: how open. */
export function sung(s: Synth, at: number, f: number, dur: number, mouth: number, peak: number, sag = 1): void {
  const mix = s.swell(at, dur * 0.2, dur * 0.35, dur * 0.45, peak);
  const shake = s.ctx.createGain();
  shake.gain.setValueAtTime(0, at);
  shake.gain.linearRampToValueAtTime(f * 0.011, at + dur * 0.6);
  s.osc("sine", s.vary(5.4, 0.08), at, dur).connect(shake);
  for (const cents of [-4, 5]) {
    const o = s.osc("sawtooth", f * 0.92, at, dur);
    o.detune.value = cents;
    o.frequency.exponentialRampToValueAtTime(f, at + Math.min(0.09, dur * 0.2));
    o.frequency.setValueAtTime(f, at + dur * 0.4);
    o.frequency.exponentialRampToValueAtTime(f * sag, at + dur);
    shake.connect(o.frequency);
    for (const [formant, amp] of [[mouth, 1], [mouth * 1.65, 0.45]] as const) {
      const g = s.ctx.createGain();
      g.gain.value = amp;
      o.connect(s.filter("bandpass", formant, 4)).connect(g).connect(mix);
    }
  }
  s.chain(mix, s.filter("lowpass", mouth * 2.6));
}

export const VOICES = {
  // ---- Shell, water and wing ----
  "voice.shell": fx("effects", 420, -6, 2, (s) => {
    clicks(s, 0, 4, 0.055, 760, 0.6);
    throat(s, 0.03, 0.32, 118, 92, 460, 1, 0.08);
  }),
  "voice.jelly": fx("effects", 560, -9, 2, (s) => {
    const f = s.vary(330, 0.05);
    const o = s.osc("sine", f, 0, 0.5, f * 0.72);
    const wob = s.ctx.createGain();
    wob.gain.value = f * 0.09;
    s.osc("sine", 8.5, 0, 0.5).connect(wob).connect(o.frequency);
    s.chain(o, s.swell(0, 0.06, 0.15, 0.28, 0.8));
    s.tone({ type: "sine", freq: f * 2.02, to: f * 1.5, at: 0.03, dur: 0.35, attack: 0.05, peak: 0.25 });
    for (let i = 0; i < 4; i++) bubble(s, 0.12 + i * s.vary(0.08, 0.2), s.between(500, 950), 0.22);
  }),
  // The little pipes a Blue Chime carries on its strands, set swinging: metal, and in no order.
  "voice.chime": fx("effects", 900, -10, 2, (s) => {
    const hung = [hz("D5"), hz("A5"), hz("G5"), hz("D6")];
    for (let i = 0; i < 6; i++) iron(s, i * s.vary(0.085, 0.4), hung[Math.floor(s.rng() * hung.length)]!, 0.5, 0.4 - 0.04 * i);
    s.tone({ type: "sine", freq: 300, to: 235, at: 0, dur: 0.5, attack: 0.08, peak: 0.3 });
  }),
  // A gull heard through fog: two cries, each up quickly and long on the way down.
  "voice.bird": fx("effects", 780, -9, 2, (s) =>
    room(s, 0.8, 2200, -10, (d) => {
      cry(d, 0, 0.19, 880, 0.55);
      cry(d, 0.22, 0.36, 930, 0.8);
    }),
  ),
  // A heron's one word, and its bill shut on it.
  "voice.croak": fx("effects", 660, -9, 2, (s) =>
    room(s, 0.6, 2000, -12, (d) => {
      throat(d, 0, 0.36, 236, 150, 1500, 1, 0.12);
      throat(d, 0, 0.36, 243, 143, 1250, 0.7, 0.16);
      rap(d, 0.43, 640, 0.6);
      rap(d, 0.5, 700, 0.45);
    }),
  ),
  "voice.deep": fx("effects", 1000, -7, 2, (s) =>
    room(s, 0.9, 800, -9, (d) => {
      throat(d, 0, 0.8, 74, 52, 420, 1, 0.06);
      throat(d, 0.05, 0.75, 111, 80, 700, 0.6, 0.05);
      for (let i = 0; i < 5; i++) bubble(d, 0.3 + i * d.vary(0.09, 0.3), d.between(200, 420), 0.18);
    }),
  ),
  // Two knocks of a mallet to see that it is sound, and a word said through a mouthful of nails.
  "voice.wright": fx("effects", 760, -8, 2, (s) =>
    room(s, 0.6, 1800, -11, (d) => {
      rap(d, 0, 262, 0.95);
      rap(d, 0.15, 246, 0.8);
      throat(d, 0.27, 0.36, 98, 72, 520, 0.9, 0.1);
      for (let i = 0; i < 3; i++) iron(d, 0.33 + i * d.vary(0.07, 0.3), d.between(1900, 2600), 0.09, 0.12);
    }),
  ),
  // Boards nailed on: three quick knocks, the last one home. The more there are of them the lower it goes (cues.ts).
  "planks.on": fx("effects", 460, -5, 3, (s) => {
    [0, 0.095, 0.19].forEach((at, i) => { rap(s, at, 330 - 12 * i, 0.5 + 0.24 * i); iron(s, at + 0.004, s.vary(2100, 0.05), 0.07, 0.1); });
    thud(s, 0.19, 118, 0.14, 0.45);
  }),
  // And knocked off: the crack, and what falls.
  "planks.off": fx("effects", 620, -3, 3, (s) => {
    rap(s, 0, 205, 1);
    s.burst({ at: 0, dur: 0.05, type: "bandpass", freq: 1500, to: 600, q: 0.7, attack: 0.0008, peak: 1.5 });
    s.grains({ at: 0.01, span: 0.16, count: 16, dur: [0.004, 0.014], freq: [600, 2000], q: 1.4, db: [-9, 0] });
    for (let i = 0; i < 3; i++) rap(s, 0.2 + i * s.vary(0.085, 0.3), s.between(300, 520), 0.3 - 0.06 * i);
  }),
  // Let go down the slip: the boards groan, and then all the water there is.
  slip: fx("effects", 1200, -4, 1, (s) => {
    creak(s, 0, 0.36, 78, 0.6);
    s.burst({ at: 0.12, dur: 0.5, type: "lowpass", freq: 260, to: 620, q: 0.8, attack: 0.3, peak: 0.9 });
    slosh(s, 0.3, 0.85, 520, 1500, 1.1, 8);
  }),
  // Nails, spat: a puff and the tick of each.
  tacks: fx("effects", 360, -8, 2, (s) => {
    for (let i = 0; i < 3; i++) {
      const at = i * s.vary(0.085, 0.1);
      s.burst({ at, dur: 0.05, type: "bandpass", freq: 1300, to: 2300, q: 0.9, attack: 0.004, peak: 0.7 });
      iron(s, at + 0.02, s.vary(1650, 0.08), 0.1, 0.28);
    }
  }),
  // A brass shell eased open, and shut. Its bite is the same two; between turns it does the one or the other.
  "voice.clam": fx("effects", 440, -4, 2, (s) => {
    s.grains({ at: 0, span: 0.17, count: 7, dur: [0.004, 0.008], freq: [900, 1500], q: 3, db: [-19, -13], accel: 0.8 });
    shell(s, CLAP / 1000);
  }),
  "shell.opens": fx("effects", 520, -6, 2, (s) => {
    s.grains({ at: 0, span: 0.36, count: 13, dur: [0.004, 0.009], freq: [800, 1500], q: 3, db: [-15, -8], accel: 1.3 });
    creak(s, 0.01, 0.38, s.vary(96, 0.05), 0.5);
    s.modal(0.36, [{ f: s.vary(540, 0.04), decay: 0.07, amp: 0.2 }, { f: 1720, decay: 0.24, amp: 0.13 }, { f: 2650, decay: 0.12, amp: 0.04 }]);
  }),
  "shell.shuts": fx("effects", 420, -6, 2, (s) => {
    s.burst({ at: 0, dur: 0.06, type: "bandpass", freq: 700, to: 1300, q: 0.9, attack: 0.045, peak: 0.3 });
    shell(s, 0.06);
    s.burst({ at: 0.065, dur: 0.09, type: "lowpass", freq: 480, q: 0.7, attack: 0.002, peak: 0.6 });
  }),
  // Three flicks of a small fish at the top of the water.
  "voice.fish": fx("effects", 260, -7, 3, (s) => {
    for (let i = 0; i < 3; i++) {
      const at = i * s.vary(0.062, 0.25);
      s.burst({ at, dur: 0.035, type: "bandpass", freq: s.vary(1900, 0.15), to: 900, q: 1.1, attack: 0.002, peak: 0.8 - 0.2 * i });
      s.tone({ type: "sine", freq: s.vary(760, 0.1), to: 1350, at: at + 0.006, dur: 0.05, attack: 0.004, peak: 0.6 - 0.12 * i });
    }
  }),
  // A round mouth drawing, and what it drew going down.
  "voice.suck": fx("effects", 620, -8, 2, (s) => {
    rasp(s, 0, 0.32, 380, 1250, 5, 26, 3);
    s.tone({ type: "sine", freq: 330, to: 118, at: 0.34, dur: 0.16, attack: 0.008, peak: 0.9 });
    bubble(s, 0.45, s.vary(300, 0.15), 0.5);
  }),
  // A seal, twice, and official about it.
  "voice.seal": fx("effects", 620, -8, 2, (s) =>
    room(s, 0.5, 1400, -13, (d) => {
      for (const [at, dur, f, peak] of [[0, 0.17, 172, 1], [0.24, 0.23, 160, 0.85]] as const) {
        const o = d.osc("sawtooth", d.vary(f, 0.05), at, dur);
        o.frequency.exponentialRampToValueAtTime(f * 1.45, at + dur * 0.3);
        o.frequency.exponentialRampToValueAtTime(f * 0.85, at + dur);
        const mouth = d.filter("bandpass", 420, 2.4, { to: 860, at, until: at + dur * 0.35 });
        o.connect(mouth);
        d.chain(mouth, d.filter("lowpass", 1900), d.swell(at, 0.018, dur * 0.4, dur * 0.5, peak));
      }
    }),
  ),
  // Quills lifted and shaken, twice.
  "voice.quills": fx("effects", 560, -6, 2, (s) => {
    for (const [at, count, loud] of [[0, 14, 0], [0.25, 20, 2]] as const) s.grains({ at, span: 0.2, count, dur: [0.004, 0.011], freq: [1200, 2700], q: 5, db: [loud - 10, loud], accel: 0.9 });
    s.burst({ at: 0.24, dur: 0.22, type: "bandpass", freq: 620, to: 1100, q: 1.2, attack: 0.09, peak: 0.35 });
  }),

  // ---- Rope, iron and leather ----
  // A mooring rope taking the strain, and the post knocking in its socket.
  "voice.rope": fx("effects", 700, -8, 2, (s) => {
    creak(s, 0, 0.44, s.vary(84, 0.06), 1.2);
    iron(s, 0.4, 148, 0.24, 0.9);
  }),
  // An anchor hauled up a link at a time, and let go.
  "voice.chain": fx("effects", 1100, -6, 2, (s) =>
    room(s, 0.8, 1300, -11, (d) => {
      for (let i = 0; i < 6; i++) iron(d, i * d.vary(0.068, 0.2), d.vary(540, 0.12), 0.07, 0.32 + 0.04 * i);
      iron(d, 0.5, 139, 0.6, 1);
      thud(d, 0.5, 98, 0.2, 0.3);
    }),
  ),
  // A side lamp on its hook: there and back, and the flame in it.
  "voice.lamp": fx("effects", 640, -11, 2, (s) => {
    for (const [at, from, to, dur] of [[0, 520, 690, 0.17], [0.21, 640, 430, 0.24]] as const) {
      const o = s.osc("triangle", s.vary(from, 0.03), at, dur, to);
      const slip = s.ctx.createGain();
      slip.gain.value = from * 0.07;
      s.osc("sawtooth", s.vary(38, 0.1), at, dur).connect(slip).connect(o.frequency);
      s.chain(o, s.swell(at, dur * 0.35, dur * 0.1, dur * 0.5, 0.7));
    }
    flame(s, 0.1, 0.5, 130, 0.35);
  }),
  // A flame's last breath, and the brass coming down over it.
  "voice.snuff": fx("effects", 760, -7, 2, (s) => {
    s.burst({ at: 0, dur: 0.24, type: "bandpass", freq: 2400, to: 900, q: 0.8, attack: 0.03, peak: 1 });
    iron(s, 0.2, 262, 0.4, 0.8);
    s.burst({ at: 0.26, dur: 0.4, type: "bandpass", freq: 700, to: 380, q: 1, attack: 0.1, peak: 0.3 });
  }),
  // A long wheeze in that swells, and a short one out.
  "voice.bellows": fx("effects", 860, -9, 2, (s) => {
    for (const [at, dur, from, to, peak] of [[0, 0.48, 230, 330, 1], [0.52, 0.26, 290, 205, 0.7]] as const) {
      const lift = s.ctx.createGain();
      lift.gain.setValueAtTime(0.06, at);
      lift.gain.exponentialRampToValueAtTime(peak, at + dur * 0.85);
      lift.gain.linearRampToValueAtTime(0, at + dur);
      s.noise(at, dur).connect(s.filter("bandpass", from * 2.6, 3, { to: to * 3.2, at, until: at + dur })).connect(lift);
      const reed = s.ctx.createGain();
      reed.gain.value = 0.16;
      s.osc("sawtooth", s.vary(from, 0.04), at, dur, to).connect(s.filter("lowpass", 1300)).connect(reed).connect(lift);
      s.chain(lift);
    }
    creak(s, 0.28, 0.28, 120, 0.25);
  }),

  // ---- Stone, glass and clock ----
  "voice.stone": fx("effects", 640, -9, 2, (s) => grind(s, 0, 0.6, 340, 1)),
  // The lid of a tomb pushed aside, and the sword on it slipping.
  "voice.lid": fx("effects", 1050, -9, 2, (s) =>
    room(s, 0.8, 1000, -10, (d) => {
      grind(d, 0, 0.5, 270, 0.7);
      thud(d, 0.52, 132, 0.16, 0.6);
      iron(d, 0.6, 415, 0.3, 0.3);
    }),
  ),
  // The Rose Window's panes shaking in their lead.
  "voice.pane": fx("effects", 900, -9, 2, (s) => {
    s.grains({ at: 0, span: 0.16, count: 6, dur: [0.003, 0.009], freq: [1300, 2600], q: 1.4, db: [-15, -7] });
    for (let i = 0; i < 9; i++) lampglass(s, 0.02 + 0.4 * (i / 9) ** 1.3 + s.between(0, 0.02), s.between(620, 1500), 0.14, 0.34 - 0.02 * i);
    warmth(s, 0.02, hz("D5"), 0.2, 0.75, 0.3, 9);
  }),
  // The works of a great clock: over, back, and the case still humming.
  "voice.clock": fx("effects", 1150, -7, 2, (s) =>
    room(s, 0.9, 1100, -9, (d) => {
      for (const [at, f, peak] of [[0, 610, 0.6], [0.44, 395, 1]] as const) {
        d.grains({ at, span: 0.05, count: 3, dur: [0.003, 0.006], freq: [1500, 2300], q: 2, db: [-14, -8] });
        iron(d, at + 0.05, f, 0.07, 0.8 * peak);
        thud(d, at + 0.05, 170, 0.1, 0.25 * peak);
      }
      bell(d, 0.5, hz("A3"), 0.65, 0.2, 3);
    }),
  ),

  // ---- The drowned church ----
  // A boy's one note; three of them do not all sing the same.
  "voice.choir": fx("effects", 900, -10, 3, (s) => room(s, 1, 2000, -9, (d) => sung(d, 0, hz(d.rng() < 0.5 ? "A4" : "D5"), 0.55, 820, 1))),
  // The choirmaster: his stick twice on the stand, and the note given.
  "voice.master": fx("effects", 1150, -9, 2, (s) =>
    room(s, 1, 1500, -10, (d) => {
      rap(d, 0, 720, 0.55);
      rap(d, 0.13, 760, 0.6);
      sung(d, 0.3, hz("A3"), 0.6, 560, 1);
    }),
  ),
  // A boy of wax: the note runs down him, and drips.
  "voice.wax": fx("effects", 1050, -10, 2, (s) =>
    room(s, 0.8, 1300, -11, (d) => {
      sung(d, 0, hz("D4"), 0.85, 430, 1, 0.8);
      for (const at of [0.58, 0.79]) d.tone({ type: "sine", freq: d.vary(900, 0.1), to: 420, at, dur: 0.06, attack: 0.003, peak: 0.25 });
    }),
  ),
  // The Great Candle: a flame draws breath, and an old man's low note goes soft under it. What drips from him hisses in the sea.
  "voice.candle": fx("effects", 1350, -8, 2, (s) =>
    room(s, 0.9, 1300, -10, (d) => {
      flame(d, 0, 0.95, 88, 0.75);
      d.burst({ at: 0, dur: 0.42, type: "bandpass", freq: 420, to: 1250, q: 1, attack: 0.26, peak: 0.5 });
      sung(d, 0.16, hz("D3"), 0.85, 340, 1, 0.86);
      sung(d, 0.18, hz("A2"), 0.8, 300, 0.7, 0.84);
      for (const at of [0.62, 0.8, 1.02]) {
        d.tone({ type: "sine", freq: d.vary(560, 0.12), to: 250, at, dur: 0.07, attack: 0.003, peak: 0.3 });
        d.burst({ at: at + 0.05, dur: 0.12, type: "bandpass", freq: 2600, to: 1500, q: 0.9, attack: 0.004, peak: 0.16 });
      }
    }),
  ),
  // All the fire it has, in one breath out.
  "fire.flung": fx("effects", 820, -5, 2, (s) => {
    s.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 260, to: 1500, q: 0.7, attack: 0.26, peak: 1.5 });
    flame(s, 0.05, 0.7, 104, 1);
    s.tone({ type: "sine", freq: 74, to: 128, at: 0, dur: 0.5, attack: 0.2, peak: 0.5 });
    s.grains({ at: 0.2, span: 0.4, count: 18, dur: [0.003, 0.009], freq: [900, 2600], q: 1.6, db: [-16, -6], accel: 1.2 });
  }),
  // An hour of it gone: the wax gives way, a pin drops into the dish, and the flame stands up on what is left.
  "wax.sinks": fx("effects", 900, -7, 3, (s) =>
    room(s, 0.7, 1500, -13, (d) => {
      d.tone({ type: "sine", freq: d.vary(260, 0.04), to: 98, at: 0, dur: 0.34, attack: 0.02, peak: 0.9 });
      d.burst({ at: 0, dur: 0.3, type: "lowpass", freq: 700, to: 220, q: 0.7, attack: 0.03, peak: 0.8 });
      for (const [k, peak] of [[1, 0.34], [2.76, 0.16], [5.4, 0.07]] as const) d.tone({ type: "sine", freq: 1510 * k, at: 0.26, dur: 0.5 / k, attack: 0.002, peak });
      flame(d, 0.3, 0.5, 120, 0.7);
    }),
  ),
  // The Sexton: he clears an old wet throat under his hat, and the passing-bell on his tail says one word after him.
  "voice.sexton": fx("effects", 1500, -8, 2, (s) =>
    room(s, 0.9, 1500, -11, (d) => {
      grind(d, 0, 0.22, 150, 0.5);
      sung(d, 0.05, hz("A2"), 0.42, 420, 1, 0.8);
      sung(d, 0.3, hz("D2"), 0.46, 360, 1, 0.84);
      for (const at of [0.1, 0.2, 0.37, 0.52]) bubble(d, at, d.between(260, 480), 0.6);
      bell(d, 0.62, hz("D5"), 0.9, 0.5);
    }),
  ),
  // The Fallen Moon: one low cold note that has no breath in it, glass singing far over it, and the sea drawn up a beach.
  "voice.fallen": fx("effects", 2100, -7, 2, (s) =>
    room(s, 1.4, 1100, -8, (d) => {
      sung(d, 0, hz("D2"), 1.35, 210, 1.1, 0.94);
      sung(d, 0.06, hz("A1"), 1.4, 170, 0.8, 0.94);
      for (const [note, at, peak] of [["A5", 0.12, 0.26], ["D6", 0.4, 0.2], ["G6", 0.72, 0.11]] as const) warmth(d, at, hz(note), 0.3, 0.9, peak, 3);
      d.burst({ at: 0.1, dur: 1.2, type: "bandpass", freq: 380, to: 1500, q: 0.7, attack: 0.95, peak: 0.55 });
      thud(d, 0, 52, 0.4, 0.5);
    }),
  ),
  // Everything stops, and is ice.
  "cold.falls": fx("effects", 1300, -6, 2, (s) =>
    room(s, 1, 3400, -10, (d) => {
      d.burst({ at: 0, dur: 0.42, type: "bandpass", freq: 700, to: 4200, q: 0.9, attack: 0.38, peak: 0.7 });
      d.grains({ at: 0.3, span: 0.5, count: 30, dur: [0.002, 0.008], freq: [2600, 7200], q: 3, db: [-17, -7], accel: 0.7 });
      for (const [note, at] of [["D6", 0.36], ["A6", 0.4], ["D7", 0.46]] as const) lampglass(d, at, hz(note), 0.6, 0.34);
      thud(d, 0.36, 62, 0.3, 0.7);
    }),
  ),
  // The Beadle's staff on the flags, and the beads on it.
  "voice.staff": fx("effects", 720, -6, 2, (s) =>
    room(s, 0.8, 1200, -11, (d) => {
      rap(d, 0, 300, 0.8);
      rap(d, 0.19, 275, 1);
      for (let i = 0; i < 5; i++) d.modal(0.27 + i * d.vary(0.034, 0.2), [{ f: d.vary(1650, 0.08), decay: 0.02, amp: 0.13 }]);
    }),
  ),
  // The Verger's ring of keys, shaken, and the old door behind him moving on its hinges.
  "voice.doors": fx("effects", 1200, -6, 2, (s) =>
    room(s, 0.9, 1400, -10, (d) => {
      for (const [i, at] of [0, 0.05, 0.11, 0.24, 0.29, 0.36].entries()) iron(d, at + d.between(0, 0.012), d.vary(i % 2 ? 1180 : 880, 0.07), 0.09, 0.5 - 0.03 * i);
      creak(d, 0.42, 0.62, 98, 0.55);
      rap(d, 1.02, 190, 0.7);
    }),
  ),
  // Grief in a hood: a breath caught, and a long one let go.
  "voice.sob": fx("effects", 1250, -10, 2, (s) =>
    room(s, 0.8, 1500, -8, (d) => {
      for (const [at, dur, from, to, peak] of [[0, 0.2, 392, 440, 0.6], [0.27, 0.8, 440, 262, 1]] as const) {
        const o = d.osc("triangle", from, at, dur, to);
        const shake = d.ctx.createGain();
        shake.gain.value = from * 0.022;
        d.osc("sine", 6.8, at, dur).connect(shake).connect(o.frequency);
        d.chain(o, d.swell(at, dur * 0.2, dur * 0.2, dur * 0.55, 0.8 * peak));
        d.burst({ at, dur, type: "bandpass", freq: from * 3, to: to * 3, q: 1.6, attack: dur * 0.2, peak: 0.35 * peak });
      }
    }),
  ),
  // Breath blown over the mouth of a great old shell, and the same note after it from room to room, each one smaller.
  "voice.rooms": fx("effects", 1750, -9, 2, (s) =>
    room(s, 1.3, 850, -7, (d) => {
      thud(d, 0, 66, 0.3, 0.35);
      for (const [at, f, dur, peak] of [[0.02, hz("D3"), 0.95, 1], [0.44, hz("A3"), 0.6, 0.6], [0.74, hz("D4"), 0.42, 0.42], [0.96, hz("A4"), 0.3, 0.26], [1.12, hz("D5"), 0.22, 0.15]] as const) {
        const low = d.osc("sine", f * 0.94, at, dur, f), over = d.osc("triangle", f * 1.88, at, dur, f * 2), some = d.ctx.createGain(), all = d.swell(at, dur * 0.32, dur * 0.2, dur * 0.46, 0.9 * peak);
        some.gain.value = 0.6;
        low.connect(all);
        over.connect(some).connect(all);
        d.chain(all);
        d.burst({ at, dur, type: "bandpass", freq: f * 4, to: f * 6, q: 2.4, attack: dur * 0.3, peak: 0.9 * peak });
      }
      clicks(d, 0.3, 4, 0.13, 520, 0.16);
    }),
  ),
  // One pipe with water in it: the Pipe Eel's at twice the speed, the Organ Ray's a fifth down.
  "voice.pipe": fx("effects", 860, -10, 2, (s) => {
    rasp(s, 0, 0.2, 700, 1100, 2, 19, 0.8);
    pipe(s, 0.12, s.vary(hz("A3"), 0.006), 0.62, 0.8);
    for (let i = 0; i < 3; i++) bubble(s, 0.4 + i * s.vary(0.1, 0.2), s.between(300, 600), 0.2);
  }),

  // ---- What lives by no light ----
  // The lure, far down: two notes nearly one, and a jaw behind them.
  "voice.lure": fx("effects", 1200, -9, 2, (s) => {
    const mix = s.swell(0, 0.3, 0.2, 0.55, 0.8);
    for (const [f, amp] of [[hz("D3"), 0.35], [hz("D4"), 0.5], [hz("D4") + 6.5, 0.5], [hz("A4"), 0.12]] as const) {
      const g = s.ctx.createGain();
      g.gain.value = amp;
      s.osc("sine", f * 0.94, 0, 1.05, f).connect(g).connect(mix);
    }
    s.chain(mix);
    clicks(s, 0.86, 3, 0.045, 430, 0.4);
  }),
  // Dusk with nobody in it: a curtain drawn, and drawn back.
  "voice.dusk": fx("effects", 1050, -9, 2, (s) => {
    s.burst({ at: 0, dur: 0.6, type: "bandpass", freq: 420, to: 1500, q: 1.1, attack: 0.26, peak: 1 });
    s.burst({ at: 0.4, dur: 0.62, type: "bandpass", freq: 1200, to: 300, q: 1.1, attack: 0.16, peak: 0.9 });
    warmth(s, 0, hz("Ab3"), 0.35, 0.95, 0.16);
    warmth(s, 0, hz("G3"), 0.35, 0.95, 0.16);
  }),

  // ---- The keepers, and what each comes back as ----
  // The Buoy King: his bell rung by the swell, there and back, on a hull that booms.
  "voice.king": fx("effects", 1350, -5, 1, (s) =>
    room(s, 0.7, 1800, -14, (d) => {
      bell(d, 0, hz("D4"), 0.6, 0.55);
      for (let i = 0; i < 4; i++) iron(d, 0.24 + i * d.vary(0.055, 0.3), d.vary(620, 0.1), 0.06, 0.2);
      bell(d, 0.54, hz("D4") * 1.004, 0.75, 0.75);
      iron(d, 0.54, 139, 0.4, 0.5);
      slosh(d, 0.6, 0.6, 760, 300, 0.18, 4);
    }),
  ),
  // The Harbour Master: an old throat cleared under water, and the lamps he took knocking together over it.
  "voice.harbour": fx("effects", 1300, -6, 1, (s) =>
    room(s, 0.7, 1600, -13, (d) => {
      throat(d, 0, 0.34, 74, 98, 420, 1, 0.2);
      throat(d, 0.36, 0.62, 104, 58, 360, 1.1, 0.16);
      for (let i = 0; i < 4; i++) bubble(d, 0.28 + i * d.vary(0.09, 0.3), d.between(220, 480), 0.16);
      ["A4", "D5", "A4", "D4"].forEach((n, i) => lampglass(d, 0.5 + i * d.vary(0.1, 0.25), hz(n), 0.4, 0.34));
    }),
  ),
  // Grey Whiskers: two long croaks from the bottom of a very old throat, and the bell on the rod in its back, which has a bite.
  "voice.whiskers": fx("effects", 1400, -6, 1, (s) =>
    room(s, 0.8, 1300, -11, (d) => {
      thud(d, 0, 64, 0.3, 0.4);
      for (const [at, dur, f, to, peak] of [[0, 0.46, 88, 66, 1], [0.54, 0.6, 76, 50, 1.1]] as const) {
        throat(d, at, dur, f, to, 330, peak, 0.34);
        rasp(d, at, dur, 250, 170, 2.4, 21, 1.5 * peak);
      }
      for (const [at, peak] of [[0.5, 0.3], [0.61, 0.42], [0.7, 0.26], [0.86, 0.16]] as const) bell(d, at, hz("D5") * d.vary(1, 0.004), 0.42, peak, 1);
      for (let i = 0; i < 3; i++) bubble(d, 0.3 + i * d.vary(0.12, 0.3), d.between(190, 380), 0.16);
    }),
  ),
  // The Mother of Bells: her small ones falling over each other, and a choir's breath behind them.
  "voice.bells": fx("effects", 1500, -6, 1, (s) =>
    room(s, 0.8, 2000, -8, (d) => {
      ["D5", "A4", "D4"].forEach((n, i) => bell(d, i * 0.12, hz(n), 0.6 + 0.1 * i, 0.4 + 0.05 * i, 3));
      sung(d, 0.35, hz("A4"), 0.95, 740, 0.45);
    }),
  ),
  // The Great Bell: one, cracked, so it buzzes and beats against itself.
  "voice.cracked": fx("effects", 1500, -4, 1, (s) => {
    for (const [f, peak] of [[hz("D3"), 0.5], [hz("D3") * 1.031, 0.4]] as const) bell(s, 0, f, 1.5, peak);
    const buzz = s.osc("sawtooth", hz("D2"), 0, 1.3);
    s.chain(buzz, s.filter("bandpass", 1300, 1.2, { to: 560, at: 0, until: 1.1 }), s.env(0, 0.004, 1.2, 1.4));
  }),
  // The Drowned Organ: its stops drawn one over another, up through water.
  "voice.organ": fx("effects", 1400, -6, 1, (s) =>
    room(s, 0.8, 1300, -7, (d) => {
      ["D3", "A3", "D4", "A4"].forEach((n, i) => pipe(d, 0.15 * i, hz(n), 1.05 - 0.15 * i, 0.3 + 0.03 * i));
      for (let i = 0; i < 5; i++) bubble(d, 0.4 + i * d.vary(0.11, 0.3), d.between(260, 620), 0.12);
    }),
  ),
  // The Organist: no organ left, only four hands on the keys and the reed they still find.
  "voice.keys": fx("effects", 900, -8, 1, (s) => {
    for (let i = 0; i < 9; i++) rap(s, i * s.vary(0.068, 0.12), [310, 370, 340, 410][i % 4]!, 0.4 + 0.25 * s.rng());
    for (let i = 0; i < 6; i++) {
      const o = s.osc("sawtooth", hz(i % 2 === 0 ? "A4" : "G4"), 0.05 + i * 0.1, 0.09);
      s.chain(o, s.filter("bandpass", 1100, 1.5), s.swell(0.05 + i * 0.1, 0.012, 0.05, 0.028, 0.4));
    }
  }),
  // A brother of the Two Choirs: a penguin clears his throat, and out of it comes a note as clean as any. The other's is a
  // fifth over it.
  "voice.brother": fx("effects", 1150, -9, 2, (s) =>
    room(s, 1, 1900, -8, (d) => {
      [0, 0.09, 0.18].forEach((at, i) => throat(d, at, 0.1, 205 + 14 * i, 168, 980, 0.42 + 0.1 * i, 0.16));
      sung(d, 0.29, hz("D4"), 0.72, 700, 1);
      sung(d, 0.29, hz("D3"), 0.72, 420, 0.35);
    }),
  ),
  // A run of them, up to the octave and over.
  "sung.run": fx("effects", 760, -11, 2, (s) =>
    room(s, 1, 2400, -9, (d) => ["D4", "G4", "A4", "D5"].forEach((n, i) => sung(d, i * 0.1, hz(n), 0.2, 900, 0.7 + 0.1 * i))),
  ),
  // The Abbot: a breath that has been a long time coming, a word too low to be one, and the foot of his crook let down.
  "voice.abbot": fx("effects", 1700, -5, 1, (s) =>
    room(s, 1, 900, -7, (d) => {
      d.burst({ at: 0, dur: 0.6, type: "lowpass", freq: 300, to: 900, q: 0.8, attack: 0.45, peak: 0.5 });
      throat(d, 0.42, 1.0, hz("D2"), hz("A1"), 330, 1, 0.035);
      throat(d, 0.46, 0.95, hz("A2"), hz("D2") * 1.12, 520, 0.5, 0.03);
      rap(d, 1.3, 170, 0.8);
      bell(d, 1.31, hz("D4"), 0.4, 0.12, 3);
    }),
  ),
  // His beads, let run.
  beads: fx("effects", 420, -9, 2, (s) => { for (let i = 0; i < 9; i++) s.modal(i * s.vary(0.034, 0.3), [{ f: s.vary(1500, 0.09), decay: 0.024, amp: 0.4 }, { f: s.vary(3300, 0.06), decay: 0.012, amp: 0.2 }]); }),
  // The Last Eclipse: no voice, the sound going out of the air and coming back lower.
  "voice.eclipse": fx("effects", 1600, -4, 1, (s) =>
    room(s, 0.9, 800, -6, (d) => {
      d.burst({ at: 0, dur: 0.75, type: "lowpass", freq: 380, to: 1700, q: 0.8, attack: 0.68, peak: 0.9 });
      warmth(d, 0, hz("Eb4"), 0.68, 0.8, 0.3);
      warmth(d, 0, hz("A3"), 0.68, 0.8, 0.3);
      thud(d, 0.76, 72, 0.8, 1);
      warmth(d, 0.76, hz("D3"), 0.02, 1.0, 0.5);
    }),
  ),
  // The Diamond Ring: light run once round a rim.
  "voice.ring": fx("effects", 1150, -10, 1, (s) =>
    room(s, 0.8, 3000, -8, (d) => {
      ["A5", "D6", "G6", "D7"].forEach((n, i) => {
        for (const off of [1, 1.011]) d.tone({ type: "sine", freq: hz(n) * off, at: i * 0.05, dur: 1.0, attack: 0.09, peak: 0.36 - 0.08 * i });
      });
      d.burst({ at: 0, dur: 0.4, type: "bandpass", freq: 1500, to: 4200, q: 1.5, attack: 0.16, peak: 0.22 });
    }),
  ),
  // Totality: the light falls out of the sky, and then the wind that comes with it.
  "voice.total": fx("effects", 1350, -5, 1, (s) =>
    room(s, 0.8, 1200, -9, (d) => {
      d.tone({ type: "triangle", freq: hz("A4"), to: hz("D2"), at: 0, dur: 0.42, attack: 0.004, peak: 0.8 });
      d.tone({ type: "triangle", freq: hz("Eb4"), to: hz("D2"), at: 0, dur: 0.42, attack: 0.004, peak: 0.5 });
      for (const [at, from, to] of [[0.32, 520, 840], [0.62, 800, 450]] as const) d.burst({ at, dur: 0.62, type: "bandpass", freq: from, to, q: 16, attack: 0.24, peak: 3.4 });
    }),
  ),
  // The Last Dark: mouths shut, a half step apart, three times, each time further down.
  "voice.last": fx("effects", 1800, -4, 1, (s) =>
    room(s, 0.8, 900, -9, (d) => {
      for (const [at, dur, notes] of [[0, 0.42, ["A3", "Bb3", "A2"]], [0.45, 0.42, ["Eb3", "E3", "Eb2"]], [0.9, 0.85, ["D3", "Eb3", "D2"]]] as const) {
        const lips = d.filter("lowpass", 620, 1.2, { to: 260, at, until: at + dur });
        for (const n of notes) d.osc("sawtooth", hz(n), at, dur, hz(n) * 0.98).connect(lips);
        d.chain(lips, d.swell(at, dur * 0.25, dur * 0.15, dur * 0.6, 0.3));
      }
    }),
  ),
  // The Walking Eclipse: a claw on the inside of a tower, and its stones shifting.
  "voice.tower": fx("effects", 1350, -5, 1, (s) =>
    room(s, 0.8, 1100, -8, (d) => {
      for (const at of [0, 0.15, 0.42]) {
        thud(d, at, 124, 0.14, 0.4);
        rap(d, at, 390, 1);
      }
      grind(d, 0.56, 0.6, 230, 0.5);
    }),
  ),
  // The Keeper out of doors: bare claws on stone, and a small frightened noise.
  "voice.bare": fx("effects", 640, -8, 1, (s) => {
    clicks(s, 0, 11, 0.036, 1050, 0.4);
    throat(s, 0.14, 0.18, 330, 450, 1000, 0.9, 0.05);
    throat(s, 0.36, 0.22, 430, 290, 900, 0.7, 0.06);
  }),
  // The Ring of Fire: the lighthouse's horn, and the grunt a horn ends on.
  "voice.horn": fx("effects", 1400, -4, 1, (s) =>
    room(s, 0.9, 1500, -7, (d) => {
      const blast = (f: number, at: number, dur: number, peak: number) => {
        const lp = d.filter("lowpass", 1500, 0.9);
        for (const cents of [-9, 8]) d.osc("square", f * 2 ** (cents / 1200), at, dur).connect(lp);
        d.chain(lp, d.swell(at, 0.03, dur - 0.09, 0.05, peak));
      };
      blast(hz("D3"), 0, 0.62, 0.3);
      blast(hz("A3"), 0, 0.62, 0.26);
      blast(hz("A2"), 0.63, 0.3, 0.34);
    }),
  ),
  // The Eclipse's Whale: one long note that rises out of the deep and goes back into it, and its own echo a good way off.
  "voice.whale": fx("effects", 2600, -4, 1, (s) =>
    room(s, 1.9, 700, -5, (d) => {
      const sung = (at: number, dur: number, from: number, top: number, to: number, peak: number) => {
        const all = d.swell(at, dur * 0.3, dur * 0.25, dur * 0.45, peak);
        for (const [part, amp] of [[1, 0.75], [2, 0.3], [3.01, 0.09]] as const) {
          const o = d.osc("sine", from * part, at, dur), g = d.ctx.createGain(), shake = d.ctx.createGain();
          o.frequency.exponentialRampToValueAtTime(top * part, at + dur * 0.45);
          o.frequency.exponentialRampToValueAtTime(to * part, at + dur);
          shake.gain.value = from * part * 0.012;
          d.osc("sine", 5.2, at, dur).connect(shake).connect(o.frequency);
          g.gain.value = amp;
          o.connect(g).connect(all);
        }
        d.chain(all);
      };
      sung(0, 1.35, hz("D2"), hz("A2"), hz("G2"), 0.95);
      sung(0.85, 0.9, hz("D3"), hz("A3"), hz("D3"), 0.3);
      d.burst({ at: 0, dur: 0.9, type: "bandpass", freq: 260, to: 520, q: 0.8, attack: 0.35, peak: 0.16 });
    }),
  ),
  // A Rib: old bone bent, and let go.
  "voice.rib": fx("effects", 820, -8, 2, (s) =>
    room(s, 0.7, 900, -9, (d) => {
      creak(d, 0, 0.34, 96, 0.5);
      rap(d, 0.36, 210, 1);
      thud(d, 0.36, 84, 0.18, 0.5);
      clicks(d, 0.42, 3, 0.05, 640, 0.22);
    }),
  ),
  // Its Heart: two strokes through all that water, and the glass of the lamp against it ringing a little after each.
  "voice.heart": fx("effects", 1150, -3, 1, (s) =>
    room(s, 0.9, 500, -8, (d) => {
      for (const [at, f, peak] of [[0, 58, 1], [0.27, 47, 0.8]] as const) {
        thud(d, at, f, 0.32, peak);
        d.burst({ at, dur: 0.09, type: "lowpass", freq: 240, q: 0.8, attack: 0.004, peak: 0.6 * peak });
        lampglass(d, at + 0.05, hz("D5"), 0.7, 0.07 * peak);
      }
    }),
  ),
  // The White Horse: it blows through its nose, and the sea is in it; then it calls, high and shaking all the way down.
  "voice.horse": fx("effects", 1080, -7, 2, (s) =>
    room(s, 0.9, 1700, -10, (d) => {
      for (const at of [0, 0.13]) d.burst({ at, dur: 0.12, type: "bandpass", freq: 520, to: 300, q: 1.1, attack: 0.02, peak: 0.8 });
      const at = 0.26, dur = 0.72, all = d.swell(at, 0.07, 0.2, 0.42, 0.8), shake = d.ctx.createGain();
      shake.gain.setValueAtTime(18, at);
      shake.gain.linearRampToValueAtTime(74, at + dur * 0.7);
      d.osc("triangle", 13, at, dur, 9).connect(shake);
      for (const [part, amp] of [[1, 0.6], [2, 0.34], [3, 0.16]] as const) {
        const o = d.osc("sawtooth", 560 * part, at, dur), g = d.ctx.createGain();
        o.frequency.exponentialRampToValueAtTime(880 * part, at + 0.14);
        o.frequency.exponentialRampToValueAtTime(330 * part, at + dur);
        shake.connect(o.detune);
        g.gain.value = amp;
        o.connect(d.filter("bandpass", 1150 * (0.7 + 0.3 * part), 1.6)).connect(g).connect(all);
      }
      d.chain(all, d.filter("lowpass", 3200));
      slosh(d, 0.4, 0.6, 420, 900, 0.3, 4);
    }),
  ),
  // It is one, and then it is the other: a sea drawn up, and let go.
  "tide.turns": fx("effects", 1100, -9, 2, (s) => {
    s.burst({ at: 0, dur: 0.5, type: "bandpass", freq: 300, to: 1300, q: 0.8, attack: 0.36, peak: 0.9 });
    slosh(s, 0.32, 0.7, 1400, 460, 0.9, 9);
    thud(s, 0.4, 78, 0.24, 0.5);
  }),
  // Old Blackback: the great gull's long call, thrown out of the breast, each word of it lower than the last.
  "voice.blackback": fx("effects", 1240, -6, 2, (s) =>
    room(s, 0.8, 1900, -11, (d) => {
      for (const [at, dur, f, peak] of [[0, 0.34, 560, 0.9], [0.4, 0.17, 520, 0.8], [0.6, 0.16, 490, 0.7], [0.79, 0.16, 455, 0.55]] as const) {
        cry(d, at, dur, f, 0.6 * peak);
        throat(d, at, dur, f / 3, f / 4, 900, 0.9 * peak, 0.13);
      }
    }),
  ),
  // Somebody knocking from inside.
  "voice.egg": fx("effects", 420, -10, 3, (s) => {
    for (const [i, at] of [0, 0.09, 0.24].entries()) s.modal(at, [{ f: s.vary(1240, 0.05), decay: 0.03, amp: 0.8 - 0.14 * i }, { f: 2350, decay: 0.018, amp: 0.3 }]);
    s.tone({ type: "sine", freq: 1900, to: 2500, at: 0.31, dur: 0.07, attack: 0.012, peak: 0.24 });
  }),
  // A shell come open: the crack of it, and the halves gone different ways.
  "egg.opens": fx("effects", 640, -5, 2, (s) => {
    s.grains({ at: 0, span: 0.16, count: 16, dur: [0.003, 0.009], freq: [1200, 3000], q: 1.6, db: [-10, 0], accel: 0.8 });
    s.burst({ at: 0.13, dur: 0.05, type: "bandpass", freq: 2100, to: 900, q: 0.7, attack: 0.0008, peak: 1.3 });
    for (const [at, f] of [[0.3, 900], [0.37, 1120], [0.47, 840]] as const) s.modal(at, [{ f: s.vary(f, 0.05), decay: 0.05, amp: 0.4 }, { f: f * 2.3, decay: 0.03, amp: 0.2 }]);
  }),
  // The Albatross: a groan as long as a mast's, and the bill clapped to on it, over and over.
  "voice.albatross": fx("effects", 1500, -7, 2, (s) =>
    room(s, 1.4, 1200, -8, (d) => {
      throat(d, 0, 0.62, 176, 124, 640, 0.95, 0.05);
      throat(d, 0.04, 0.58, 264, 186, 980, 0.4, 0.05);
      for (let i = 0; i < 9; i++) rap(d, 0.6 + 0.052 * i + 0.002 * i * i, d.vary(610, 0.03), 0.62 - 0.045 * i);
    }),
  ),
  // And its wings, come open all at once over your head: one beat of a sail, and the air it held.
  "wings.open": fx("effects", 1200, -5, 2, (s) => {
    s.burst({ at: 0, dur: 0.16, type: "lowpass", freq: 700, to: 240, q: 0.7, attack: 0.012, peak: 1.5 });
    thud(s, 0.01, 88, 0.2, 0.6);
    for (const [at, peak] of [[0.1, 1], [0.52, 0.55]] as const) s.burst({ at, dur: 0.4, type: "bandpass", freq: 330, to: 860, q: 0.9, attack: 0.16, peak });
  }),
} satisfies Record<string, AudioSound>;

export type Voice = keyof typeof VOICES;
/** A voice, and how fast it is played for this one. */
export type Call = { readonly sound: Voice; readonly rate: number };

const FOURTH = 2 ** (5 / 12);
const FIFTH = 2 ** (7 / 12);
/** How much slower a foe's voice goes as it does: a fourth down, so a D ends on an A. */
export const GOING = 1 / FOURTH;

const as = (sound: Voice, rate = 1): Call => ({ sound, rate });
/** Whose voice is whose, by the foe's id. */
const VOICE_OF: Readonly<Record<string, Call>> = {
  moth_1_crab: as("voice.shell", 1.26),
  moth_1_jelly: as("voice.jelly", 1.19),
  moth_1_gull: as("voice.bird"),
  moth_1_post: as("voice.rope"),
  moth_1_clam: as("voice.clam"),
  moth_1_sprat: as("voice.fish"),
  moth_1_puff: as("voice.bellows"),
  moth_1_seal: as("voice.seal"),
  moth_1_ray: as("voice.deep"),
  moth_1_port: as("voice.lamp", 0.84),
  moth_1_star: as("voice.lamp", 1.19),
  moth_1_snuff: as("voice.snuff"),
  moth_1_boss: as("voice.king"),
  moth_1_master: as("voice.harbour"),
  moth_1_wright: as("voice.wright"),
  moth_1_catfish: as("voice.whiskers"),
  moth_1_horse: as("voice.horse"),
  moth_1_nest: as("voice.blackback"),
  moth_1_egg: as("voice.egg"),

  moth_2_crab: as("voice.shell"),
  moth_2_jelly: as("voice.chime"),
  moth_2_gull: as("voice.bird", 0.8),
  moth_2_wax: as("voice.wax"),
  moth_2_leech: as("voice.suck"),
  moth_2_beadle: as("voice.staff"),
  moth_2_stone: as("voice.stone"),
  moth_2_effigy: as("voice.lid"),
  moth_2_chorister: as("voice.choir"),
  moth_2_ray: as("voice.pipe", 1 / FIFTH),
  moth_2_pane: as("voice.pane", FIFTH),
  moth_2_window: as("voice.pane"),
  moth_2_cantor: as("voice.master"),
  moth_2_verger: as("voice.doors"),
  moth_2_boss: as("voice.bells"),
  moth_2_bell: as("voice.cracked"),
  moth_2_organ: as("voice.organ"),
  moth_2_pipe: as("voice.pipe", 2),
  moth_2_organist: as("voice.keys"),
  moth_2_ebb: as("voice.brother"),
  moth_2_flow: as("voice.brother", FIFTH),
  moth_2_abbot: as("voice.abbot"),
  moth_2_candle: as("voice.candle"),
  moth_2_sexton: as("voice.sexton"),

  moth_3_drop: as("voice.jelly", 1.7),
  moth_3_crab: as("voice.shell", 0.75),
  moth_3_gull: as("voice.croak"),
  moth_3_angler: as("voice.lure"),
  moth_3_gloam: as("voice.dusk"),
  moth_3_urchin: as("voice.quills"),
  moth_3_weight: as("voice.chain"),
  moth_3_lamprey: as("voice.suck", 1.35),
  moth_3_ray: as("voice.deep", 0.7),
  moth_3_dial: as("voice.clock"),
  moth_3_mourner: as("voice.sob"),
  moth_3_nautilus: as("voice.rooms"),
  moth_3_albatross: as("voice.albatross"),
  moth_3_fallen: as("voice.fallen"),
  moth_3_jelly: as("voice.jelly", 0.84),
  moth_3_boss: as("voice.eclipse"),
  moth_3_ring: as("voice.ring"),
  moth_3_total: as("voice.total"),
  moth_3_last: as("voice.last"),
  moth_3_light: as("voice.tower"),
  moth_3_keeper: as("voice.bare"),
  moth_3_lit: as("voice.horn"),
  moth_3_whale: as("voice.whale"),
  moth_3_rib: as("voice.rib"),
  moth_3_heart: as("voice.heart"),
};

/** The few moves that have a sound of their own, laid under the voice. */
export const MOVES: Readonly<Record<string, keyof typeof VOICES>> = { moth_1_wright_2: "slip", moth_1_wright_3: "tacks", moth_2_flow_0: "sung.run", moth_2_abbot_1: "beads", moth_2_candle_2: "fire.flung", moth_3_fallen_1: "cold.falls" };
/** The clam's bite: its own voice, and the clap of it is the blow. */
export const BITE = "moth_1_clam_0";
/** Whose Block is planks: heard going on, and coming off. */
export const PLANKED = "moth_1_wright";

/** What foe `def` sounds like; null for one nobody gave a voice, which test/audio.test.tsx does not let by. */
export const voiceOf = (def: string): Call | null => VOICE_OF[def] ?? null;
