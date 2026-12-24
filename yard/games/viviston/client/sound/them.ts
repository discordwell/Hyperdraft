// Them. There is nothing out there to carry a sound: they are heard when something of theirs strikes her, and through the
// hand she has on them. Everybody has a shield, and a shield is heard in the bone: a hand laid on one slowly is let in,
// what is fast stops dead at it, and two of them rubbing burn. Whoever is alongside is known by ear, in the dark, before
// one has looked: the Melk are iron and engines, the Bitaxi hollow bone and quick touches, the Court is hardly anything.

import type { Drawn } from "./flesh.ts";
import { GIVES, closes, grains, gust, hit, inside, presses, some, stretch, strike, thud, wet } from "./flesh.ts";
import type { Bench, Points } from "./kit.ts";
import { BAR, PLATE, along, line, mix, struck } from "./kit.ts";
import type { People } from "../peoples.ts";

/**
 * A shield, felt: two low notes that nearly agree, and beat against each other. `beat` is by how many turns a second they
 * differ: the more it is made to hold, the faster; at nothing it has let her in.
 */
function shield(b: Bench, note: Points, beat: Points, loud: Points, to: AudioNode): void {
  const from = note[0]![0], until = note.at(-1)![0];
  const g = b.gain(0, to);
  line(g.gain, loud);
  const at = [...new Set([...note, ...beat].map(([t]) => t))].sort((p, q) => p - q);
  for (const [r, l] of [[1, 0.5], [2, 0.34], [3, 0.3], [5, 0.12]] as const)
    for (const side of [0, 1]) line(b.osc("sine", 90, from, until, b.gain(l, g)).frequency, at.map((t) => [t, along(note, t) * r + side * along(beat, t)] as const));
}

/** Their shield gives out in her grip: it is asked for more than it has, and goes. */
const spent = (b: Bench, until: number, out: AudioNode): void => shield(b, [[0.06, 96], [until - 0.4, 132], [until, 71]], [[0.06, 8], [until - 0.4, 27], [until, 0]], [[0.06, 0], [0.2, 0.3], [until - 0.35, 0.46], [until, 0]], out);

/** A blow so hard that for a moment nothing is heard after it; then what it broke comes apart. */
const stunned = (b: Bench, out: AudioNode): GainNode => { const g = b.gain(1, out); line(g.gain, [[0, 1], [0.045, 1], [0.062, 0], [0.12, 0], [0.13, 1]]); return g; };
/** What a wrist of hers answers with: long, dark, and close. */
export const near = (b: Bench, wetness: number, out: AudioNode): GainNode => {
  const g = b.gain(1, out);
  g.connect(inside(b, wetness, out));
  return g;
};

// ---------------------------------------------------------------------------
// The Melk: iron under load, engines that knock and overrun, chain, a ram that grinds. No roar in it: it all comes through
// her own flank.

/** Iron that gives by small slips, each of which rings: `path` its lowest note by the second. */
export function grind(b: Bench, path: Points, loud: Points, out: AudioNode): void {
  const from = path[0]![0], until = path.at(-1)![0];
  const g = b.gain(0, out);
  line(g.gain, loud);
  const mouths = [[165, 5, 1], [392, 6, 0.8], [815, 7, 0.4], [1480, 8, 0.14]].map(([f, q, l]) => b.filter("bandpass", f!, q!, b.gain(l!, g)));
  const o = b.osc("sawtooth", path[0]![1], from, until, mouths[0]!);
  for (const m of mouths.slice(1)) o.connect(m);
  line(o.frequency, path);
  b.noise(from, until, b.filter("lowpass", 38, 0.7, b.into(path[0]![1] * 0.55, o.frequency)), 0.6);
  // It sticks and slips.
  const slip = b.filter("lowpass", 15, 0.7, b.into(1.5, g.gain));
  b.noise(from + 0.03, until - 0.05, slip, 0.5);
}
/** An engine: eight knocks to the second or so (`fast` by the second), and never quite. */
export function engine(b: Bench, from: number, until: number, fast: Points, loud: Points, out: AudioNode, pitch = 1): void {
  const one = struck(b, { freq: 58, ratios: PLATE.slice(0, 7), ring: 0.16, secs: 0.24, hard: 0.22 });
  for (let t = from; t < until; ) {
    b.play(one, t, b.gain(along(loud, t) * b.between(0.5, 1), out), pitch * b.between(0.92, 1.08));
    t += (1 / along(fast, t)) * b.between(0.86, 1.14) + (b.chance(0.1) ? 0.13 : 0);
  }
}
/** Bolts and rivets that let go. */
export const bolts = (b: Bench, from: number, to: number, n: number, loud: number, out: AudioNode): void => {
  for (let i = 0; i < n; i++) strike(b, mix(from, to, b.rng() ** 1.6), loud * b.between(0.4, 1), { freq: b.between(210, 560), ratios: PLATE.slice(0, 6), ring: 0.14, secs: 0.24, hard: 0.42 }, out);
};

const MELK = {
  /** One comes alongside: an engine, through her flank. */
  "comes.melk": {
    bus: "effects", takes: 1, ms: 2500, level: -8,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), flank = b.filter("lowpass", 620, 0.7, g);
      engine(b, 0.02, 2.1, [[0, 6], [0.9, 9], [1.5, 13], [2.1, 7]], [[0, 0.1], [1.2, 0.9], [1.6, 1], [2.1, 0.2]], flank);
      grind(b, [[0.5, 44], [1.4, 52], [2.3, 40]], [[0.5, 0], [1.4, 0.3], [2.3, 0]], flank);
      gust(b, [[0, 0], [1.3, 0.3], [2.4, 0]], "lowpass", [[0, 110], [1.3, 260], [2.4, 110]], 0.7, g);
    },
  },
  /** One more of them comes, in the middle of a fight: what it pushes before it is on her first, as a weight that grows; its wake goes against her flank, and what stands in her knocks. Whose it is, is said by its own coming, which begins under this (asked for so, 2026-12-23). */
  arrives: {
    bus: "effects", takes: 2, ms: 1900, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), f = 1 - take * 0.06, swell = b.gain(0, g), at = ARRIVES;
      line(swell.gain, [[0, 0], [at * 0.6, 0.3], [at, 0.9], [at + 0.25, 0.4], [1.5, 0]]);
      for (const [r, l] of [[1, 0.8], [2, 0.5], [3, 0.34], [5, 0.16]] as const) line(b.osc("sine", 40 * f * r, 0, 1.51, b.gain(l * 0.6, swell)).frequency, [[0, 40 * f * r], [at, 57 * f * r], [1.5, 44 * f * r]]);
      gust(b, [[0, 0], [at, 0.9], [at + 0.2, 0.4], [1.5, 0]], "lowpass", [[0, 90], [at, 330], [1.5, 100]], 0.7, g);
      thud(b, at, 88 * f, 34, 0.45, 1.1, g);
      thud(b, at + 0.11, 66 * f, 31, 0.42, 0.6, g);
      for (const [i, after] of [0.16, 0.27, 0.43].entries()) thud(b, at + after + take * 0.02, 168 - i * 21, 84, 0.09, 0.34 - i * 0.07, g);
    },
  },
  /** A hand closes on iron. */
  "grip.melk": {
    bus: "effects", takes: 2, ms: 1500, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      closes(b, take, b.gain(0.7, g));
      grind(b, [[0.25, 58], [0.85, 82 + take * 7], [1.02, 70]], [[0.25, 0], [0.7, 0.95], [0.9, 0.8], [1.02, 0]], g);
      hit(b, "chain", 0, 0.3 + take * 0.12, 0.7, g);
      strike(b, 0.965 + take * 0.012, 0.5, { freq: 92 + take * 9, ratios: PLATE, ring: 0.5, secs: 0.5, hard: 0.2 }, g);
    },
  },
  /** Plate that was flat gives a little, and says so. */
  "squeeze.melk": {
    bus: "effects", takes: 2, ms: 950, level: -2,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out);
      presses(b, take, b.gain(0.7, g));
      grind(b, [[0.01, 66], [GIVES, 104 + take * 10], [0.36, 58]], [[0.01, 0], [0.07, 0.6], [GIVES, 1], [0.25, 0.3], [0.36, 0]], g);
      strike(b, GIVES + 0.005, 0.7, { freq: 104 + take * 11, ratios: PLATE, ring: 0.4, secs: 0.5, hard: 0.24 }, g);
      bolts(b, GIVES + 0.05, 0.72, 3, 0.42, g);
    },
  },
  /** Something heavy hits it, out there: iron takes it, rings, and drops a bolt or two. The blow is at the very beginning. */
  "dent.melk": {
    bus: "effects", takes: 1, ms: 800, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.25, out);
      thud(b, 0, 132, 40, 0.34, 1, g);
      strike(b, 0.004, 0.75, { freq: 88, ratios: PLATE, ring: 0.5, secs: 0.7, hard: 0.26 }, g);
      grind(b, [[0.03, 104], [0.2, 74], [0.36, 58]], [[0.03, 0], [0.06, 0.7], [0.2, 0.35], [0.36, 0]], g);
      bolts(b, 0.12, 0.62, 3, 0.3, g);
    },
  },
  /** Held fast: the engine knocks harder, runs away with itself, chokes, and stops. */
  "caught.melk": {
    bus: "effects", takes: 1, ms: 2700, level: -3,
    draw: (b, _take, out) => {
      const g = near(b, 0.3, out);
      thud(b, 0, 124, 48, 0.3, 0.7, g);
      spent(b, 1.5, g);
      engine(b, 0.12, 1.72, [[0.1, 8], [0.7, 16], [1.05, 19], [1.4, 9], [1.72, 5]], [[0.1, 0.4], [0.9, 1], [1.3, 0.8], [1.72, 0.45]], g);
      grind(b, [[0.15, 54], [1, 92], [1.75, 48]], [[0.15, 0], [0.9, 0.55], [1.4, 0.35], [1.75, 0]], g);
      stretch(b, 0.1, 1.7, [[0, 160], [1.1, 290], [1.7, 240]], [[0, 24], [0.9, 95], [1.4, 60], [1.7, 6]], 0.4, g);
      hit(b, "chain", 0, 1.62, 0.55, g);
      thud(b, 1.95, 92, 40, 0.42, 1, g);
      strike(b, 1.955, 0.4, { freq: 62, ratios: PLATE, ring: 0.6, secs: 0.7, hard: 0.16 }, g);
    },
  },
  /** One breaks in her hands: iron tears, four plates one after another, and the engine goes on without a ship round it until it has noticed. */
  "hull.melk": {
    bus: "effects", takes: 1, ms: 3900, level: -2,
    draw: (b, take, out) => {
      const g = near(b, 0.35, stunned(b, out)), hard = b.strain(2, g);
      thud(b, 0, 176, 40, 0.42, 1, hard);
      gust(b, [[0, 0], [0.003, 0.8], [0.05, 0.3], [0.2, 0]], "lowpass", [[0, 2400], [0.2, 420]], 0.6, hard);
      grind(b, [[0.04, 104], [0.5, 86], [1.35, 44]], [[0.04, 0], [0.09, 1], [0.7, 0.8], [1.35, 0]], hard);
      for (const [i, at] of [0.05, 0.38, 0.6, 1.05].entries()) {
        const t = at + take * 0.04;
        strike(b, t, 0.7 - i * 0.1, { freq: [58, 77, 49, 66][i]! * (1 + take * 0.07), ratios: PLATE, ring: 1.1, secs: 1.3, hard: 0.28 }, g);
        thud(b, t, 110, 38, 0.34, 0.55, g);
      }
      bolts(b, 0.1, 2.2, 12, 0.4, g);
      engine(b, 1.3, 3.4, [[1.3, 17], [2, 13], [2.8, 6], [3.4, 2.2]], [[1.3, 0.8], [2, 0.6], [3.4, 0.3]], g, 1.15);
      hit(b, "chain", 0, 1.8 + take * 0.2, 0.5, g);
    },
  },
} as const satisfies Record<string, Drawn>;

// ---------------------------------------------------------------------------
// The Bitaxi: hollow bone and stretched skin, a thin whistle that is really a spar singing, many small quick touches.

/** A hollow bone, tapped. */
export const tock = (b: Bench, at: number, f: number, loud: number, out: AudioNode): void => strike(b, at, loud, { freq: f, ratios: [1, 3.93, 9.1], ring: 0.16, secs: 0.24, hard: 0.42 }, out);
/** A flurry of touches. */
export function flurry(b: Bench, from: number, to: number, n: number, loud: number, out: AudioNode): void {
  const one = struck(b, { freq: 520, ratios: [1, 2.7, 5.2], ring: 0.05, secs: 0.09, hard: 0.5 });
  let t = from;
  for (let i = 0; i < n && t < to; i++) {
    b.play(one, t, b.gain(loud * b.between(0.35, 1), out), b.between(0.62, 1.7));
    t += ((to - from) / n) * b.between(0.3, 1.7);
  }
}
/** A spar that sings while something bends it. */
export function sings(b: Bench, path: Points, loud: Points, out: AudioNode): void {
  const from = path[0]![0], until = path.at(-1)![0], f = path[0]![1];
  const g = b.gain(0, out);
  line(g.gain, loud);
  for (const [r, l] of [[1, 0.6], [2, 0.09]] as const) {
    const o = b.osc("sine", f * r, from, until, b.gain(l, g));
    line(o.frequency, path.map(([t, x]) => [t, x * r] as const));
    b.osc("sine", 5.2, from, until, b.into(f * r * 0.006, o.frequency));
  }
  const breath = b.filter("bandpass", f, 28, b.gain(5, g));
  line(breath.frequency, path);
  b.noise(from, until, breath);
}
/** Skin stretched between two of them, beaten. */
export const skin = (b: Bench, at: number, f: number, loud: number, out: AudioNode): void => {
  for (const [r, l, s] of [[1, 1, 0.2], [1.59, 0.5, 0.13], [2.14, 0.3, 0.1], [2.65, 0.2, 0.07]] as const) {
    const g = b.gain(0, out);
    line(g.gain, [[at, 0], [at + 0.004, loud * l * 0.7], [at + s, 0]]);
    line(b.osc("sine", f * r, at, at + s + 0.01, g).frequency, [[at, f * r * 1.12], [at + s, f * r]]);
  }
};

const BITAXI = {
  /** One comes alongside: it is here, it is there, and something thin is singing. */
  "comes.bitaxi": {
    bus: "effects", takes: 1, ms: 2400, level: -9,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out);
      sings(b, [[0, 1020], [1, 1180], [2.3, 1100]], [[0, 0], [1, 0.3], [1.5, 0.24], [2.3, 0]], g);
      flurry(b, 0.25, 0.75, 9, 0.7, g);
      flurry(b, 1.2, 1.55, 7, 0.9, g);
      for (const [at, f] of [[0.5, 392], [0.62, 523], [1.4, 440], [1.5, 587]] as const) tock(b, at, f, 0.5, g);
      skin(b, 1.72, 128, 0.5, g);
    },
  },
  /** A hand closes on hollow bone: it bends, it sings, and there are small quick touches all over the fingers. */
  "grip.bitaxi": {
    bus: "effects", takes: 2, ms: 1500, level: -2,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      closes(b, take, b.gain(0.7, g));
      sings(b, [[0.1, 760], [0.85, 1080 + take * 90], [1.05, 1020]], [[0.1, 0], [0.7, 0.32], [0.9, 0.26], [1.05, 0]], g);
      flurry(b, 0.08, 0.86, 18, 0.62, g);
      for (const [at, f] of [[0.34, 294], [0.62, 247]] as const) tock(b, at + take * 0.03, f, 0.5, g);
      tock(b, 0.97, 196, 0.8, g);
    },
  },
  /** Thin bones, close together, that begin to go. */
  "squeeze.bitaxi": {
    bus: "effects", takes: 2, ms: 900, level: -1.5,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out);
      presses(b, take, b.gain(0.7, g));
      sings(b, [[0.01, 940], [GIVES, 1330 + take * 80], [0.28, 1200]], [[0.01, 0], [GIVES - 0.02, 0.36], [0.21, 0.26], [0.28, 0]], g);
      grains(b, GIVES, 0.62, 14, 420, 1500, 0.75, g, 1, 0.018);
      for (const [at, f] of [[0, 340], [0.08, 262], [0.15, 208]] as const) tock(b, GIVES + at + take * 0.02, f, 0.8, g);
    },
  },
  /** Something heavy hits it: a hollow spar knocks, sings on, and small things fall about inside. */
  "dent.bitaxi": {
    bus: "effects", takes: 1, ms: 800, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.25, out);
      thud(b, 0, 126, 46, 0.26, 0.9, g);
      tock(b, 0.004, 236, 1, g); tock(b, 0.05, 172, 0.5, g);
      skin(b, 0.01, 118, 0.9, g);
      sings(b, [[0.02, 1080], [0.5, 900]], [[0.02, 0], [0.05, 0.26], [0.5, 0]], g);
      grains(b, 0.08, 0.5, 9, 420, 1400, 0.5, g, 1, 0.018);
    },
  },
  /** Held fast: skin beats against her palm, quick, slower, and then only now and then; and the singing goes out. */
  "caught.bitaxi": {
    bus: "effects", takes: 1, ms: 2600, level: -6.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.3, out);
      thud(b, 0, 124, 50, 0.28, 0.7, g);
      spent(b, 1.3, g);
      for (let t = 0.12, i = 0; t < 1.7; i++) {
        skin(b, t, 138 + 16 * Math.sin(i), 0.95 - 0.3 * (t / 1.7), g);
        if (i % 3 === 0) flurry(b, t, t + 0.08, 3, 0.5, g);
        t += mix(0.058, 0.3, (t / 1.7) ** 2.4) * b.between(0.85, 1.15);
      }
      sings(b, [[0.1, 1250], [0.7, 1330], [1.9, 880]], [[0.1, 0], [0.4, 0.26], [1.2, 0.18], [1.9, 0]], g);
      stretch(b, 0.1, 1.6, [[0, 170], [1.1, 280], [1.6, 240]], [[0, 24], [0.9, 80], [1.6, 6]], 0.3, g);
      thud(b, 1.96, 96, 44, 0.36, 0.85, g);
      tock(b, 1.965, 165, 0.7, g);
    },
  },
  /** One breaks in her hands: bone after bone, skin that tears, a whistle that sinks and is gone; and then, for a moment, leaves, and water that drips. */
  "hull.bitaxi": {
    bus: "effects", takes: 1, ms: 3900, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.4, stunned(b, out)), hard = b.strain(1.6, g);
      thud(b, 0, 190, 52, 0.36, 1, hard);
      for (let i = 0; i < 13; i++) tock(b, 0.01 + 1.15 * (i / 13) ** 1.5 + b.between(0, 0.04), 620 * 0.9 ** i * b.between(0.9, 1.1), 1 - i * 0.045, i < 5 ? hard : g);
      grains(b, 0.02, 1.5, 44, 420, 1700, 0.7, g, 1.7, 0.018);
      wet(b, 0.12, 0.7, 520, 1700, 0.34, g);
      for (const at of [0.3, 0.52, 0.86]) skin(b, at, 116 - at * 20, 0.8, g);
      sings(b, [[0.05, 1396], [0.6, 1174], [2.1, 698 - take * 40]], [[0.05, 0], [0.12, 0.42], [0.9, 0.26], [2.1, 0]], g);
      const glass = b.filter("highpass", 380, 0.6, g);
      hit(b, "leaves", 0, 1.1, 0.8, glass, 1.25);
      for (const [at, n] of take === 0 ? ([[2.2, 81], [2.72, 76], [3.3, 79]] as const) : ([[2.05, 79], [2.5, 83], [3.15, 74]] as const)) hit(b, "drip", n, at, 0.5, glass);
    },
  },
} as const satisfies Record<string, Drawn>;

// ---------------------------------------------------------------------------
// The Lishanist Court: hardly anything. One pure low tone, exactly the same each time; shutters that open all at once, one
// dry tick; and then the silence, which is worse.

/** The tone. It begins at once, is the same all through, and stops. */
export function tone(b: Bench, from: number, until: number, loud: number, out: AudioNode, off = 0): void {
  const g = b.gain(0, out);
  line(g.gain, [[from, 0], [from + 0.05, loud], [until - 0.012, loud], [until, 0]]);
  for (const [r, l] of [[1, 0.44], [2, 0.36], [3, 0.34], [4, 0.2], [6, 0.13]] as const) b.osc("sine", 55 * r + off * r, from, until + 0.01, b.gain(l, g));
}
export const shutters = (b: Bench, at: number, loud: number, out: AudioNode): void => hit(b, "click", 0, at, loud, out);

const COURT = {
  /** One of theirs is there. It ticks once. */
  "comes.court": {
    bus: "effects", takes: 2, ms: 2300, level: -9.5,
    draw: (b, take, out) => {
      shutters(b, 0.02, 0.9, out);
      if (take === 1) shutters(b, 0.2, 0.6, out);
      tone(b, [0.3, 0.42][take]!, 1.8, 0.8, out);
    },
  },
  /** A hand closes on something without a seam or a scratch. It does not mind. */
  "grip.court": {
    bus: "effects", takes: 2, ms: 1500, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      closes(b, take, b.gain(0.5, g));
      gust(b, [[0.05, 0], [0.3, 0.2], [0.85, 0.12], [0.95, 0]], "bandpass", [[0.05, 900], [0.95, 1250]], 5, g);
      tone(b, 0.3, 1.3, 0.55, out);
    },
  },
  /** She presses, and it is she who gives; once, somewhere in it, there is a tick. */
  "squeeze.court": {
    bus: "effects", takes: 2, ms: 900, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out);
      presses(b, take, b.gain(0.7, g));
      stretch(b, 0.02, 0.22, [[0, 300], [0.17, 380 + take * 24]], [[0, 50], [0.15, 150], [0.22, 24]], 0.4, g);
      tone(b, 0.02, 0.66, 0.55, out);
      shutters(b, GIVES, 0.8, out);
    },
  },
  /** Something heavy hits it: one low blow, one shutter that jumps, and its tone for a moment. */
  "dent.court": {
    bus: "effects", takes: 2, ms: 800, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      thud(b, 0, [118, 96][take]!, [42, 48][take]!, [0.36, 0.26][take]!, 1, g);
      shutters(b, 0.012, 0.8, out); shutters(b, [0.13, 0.21][take]!, [0.35, 0.6][take]!, out);
      tone(b, 0.02, 0.6, 0.5, out);
    },
  },
  /** Held fast: the tone, and her tendon that shakes against it; the shutters close; and the tone has stopped. */
  "caught.court": {
    bus: "effects", takes: 2, ms: 2500, level: -5.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.3, out);
      thud(b, 0, 124, 48, 0.3, 0.7, g);
      spent(b, 1.4, g);
      tone(b, 0.1, 1.6, 0.66, out);
      stretch(b, 0.1, 1.5, [[0, 170], [1, 320], [1.5, 300]], [[0, 24], [0.9, 125], [1.4, 90], [1.5, 6]], 0.55, g);
      shutters(b, 1.6, 1, out);
      thud(b, 1.95, 92, 40, 0.42, 0.9, g);
    },
  },
  /** One breaks in her hands: what stood parallel since before there was writing does not any more. The tone comes apart into eight; then the staves, one after another, each longer than the last. */
  "hull.court": {
    bus: "effects", takes: 2, ms: 4000, level: -3.5,
    draw: (b, take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(1.7, g), next = [0.235, 0.205][take]!, first = [0.34, 0.46][take]!;
      thud(b, 0, 168, 40, 0.46, 1, hard);
      shutters(b, 0.002, 0.8, hard);
      const apart = b.gain(0, g);
      line(apart.gain, [[0.02, 0], [0.08, 0.62], [0.9, 0.5], [2.3, 0]]);
      for (let i = 0; i < 8; i++) for (const [r, l] of [[1, 0.3], [2, 0.24], [3, 0.2], [4, 0.1]] as const) line(b.osc("sine", 55 * r, 0.02, 2.31, b.gain(l * 0.5, apart)).frequency, [[0.02, 55 * r], [0.2, 55 * r], [2.3, 55 * r * 2 ** ((i - 4.5) * 0.045)]]);
      // Eight staves, a fifth of a second and a little more from each to the next.
      for (let i = 0; i < 8; i++) {
        strike(b, first + i * next, 0.62 - i * 0.035, { freq: 466 * 0.891 ** i, ratios: BAR, ring: 1.5, secs: 1.6, hard: 0.3 }, g);
        thud(b, first + i * next, [120, 104][take]!, 60, 0.14, 0.3, g);
      }
      shutters(b, [3.2, 2.9][take]!, 0.5, out);
    },
  },
} as const satisfies Record<string, Drawn>;

// ---------------------------------------------------------------------------

/** So long after it is said, the wake of one that arrives strikes her: it has its place then. s */
export const ARRIVES = 0.5;
export const THEM = {
  /** Something fast on a shield: one short crack, that stops dead. */
  stops: {
    bus: "effects", takes: 2, ms: 480, level: -5,
    draw: (b, take, out) => {
      gust(b, [[0, 0], [0.001, 1.3], [0.022, 0.8], [0.03, 0]], "lowpass", [[0, 3600], [0.03, 1400]], 0.7, out);
      const f = 150 + take * 14;
      shield(b, [[0, f], [0.09, f * 1.7]], [[0, 30], [0.09, 60]], [[0, 0], [0.004, 1], [0.07, 0.9], [0.086, 0]], b.strain(1.6, out));
      thud(b, 0.001, 210, 130, 0.08, 0.8, out);
    },
  },
  /** A hand laid on one, slowly: it gives, deep, and closes round the fingers, humming, and the humming slows until it is only a hand. */
  through: {
    bus: "effects", takes: 4, ms: 1700, level: -7,
    draw: (b, take, out) => {
      // It gives sooner or later, higher or lower, and beats more or less fast before it does.
      const f = [88, 97, 82, 92][take]!, at = [0.5, 0.36, 0.62, 0.44][take]!, fast = [13, 10, 11, 15][take]!;
      shield(b, [[0, f * 1.06], [at, f * 1.12], [1.25, f * 0.94], [1.6, f * 0.9]], [[0, fast], [at - 0.05, fast * 0.77], [1.1, 3], [1.35, 0.4], [1.6, 0]], [[0, 0], [at - 0.16, 0.6], [0.95, 0.85], [1.3, 0.6], [1.56, 0]], out);
      gust(b, [[0, 0], [at, 0.3], [1.2, 0.18], [1.5, 0]], "lowpass", [[0, 360], [1.5, 150]], 0.7, out);
      stretch(b, 0.1, 1.15, [[0, 150 + take * 9], [1.15, 210 - take * 8]], [[0, 10], [at + 0.2, 40], [1.15, 12]], 0.22, out);
    },
  },
  /** The end of a turn: two shields rub, hers and theirs. Long, sour, and there is heat in it. */
  burn: {
    bus: "effects", takes: 3, ms: 1700, level: -10,
    draw: (b, take, out) => {
      const rasp = b.gain(0, out), most = [0.9, 0.55, 1.15][take]!;
      line(rasp.gain, [[0, 0], [0.3, 0.5], [most, 0.62], [1.62, 0]]);
      // Two notes a little less than a half step apart, sawn by their own beat.
      const saw = b.strain(2.6, b.filter("lowpass", 1500, 0.6, b.filter("peaking", 620, 1.6, rasp, 7)));
      for (const [f, l] of [[196, 0.4], [[207, 210, 205][take]!, 0.4], [294, 0.18]] as const) line(b.osc("sawtooth", f, 0, 1.63, b.gain(l, saw)).frequency, [[0, f * 0.97], [most, f], [1.63, f * 0.94]]);
      const chop = b.gain(1, rasp);
      b.noise(0, 1.63, b.filter("lowpass", 34, 0.7, b.into(1.4, chop.gain)), 0.8);
      gust(b, [[0, 0], [0.35, 0.36], [0.9, 0.42], [1.6, 0]], "bandpass", [[0, 900], [0.8, 1900], [1.6, 1000]], 0.8, chop);
    },
  },
  ...MELK,
  ...BITAXI,
  ...COURT,
  /** The last ship is met: all of her stops humming, one after another, and there is a low tone left that is not hers. */
  absolute: {
    bus: "effects", takes: 1, ms: 5600, level: -5,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out);
      for (const [n, long, l] of [[62, 0.9, 0.42], [57, 1.4, 0.42], [50, 1.9, 0.4], [57, 2.3, 0.3]] as const) some(b, 0.4, [[0, n, long]], l, { unit: 1, vowel: "oo", singers: 5, loose: 0.1, low: 0, breath: 0.8 }, g);
      shutters(b, 3.2, 0.7, out);
      tone(b, 3.21, 5.2, 0.8, out);
    },
  },
} as const satisfies Record<string, Drawn> & Record<`${"comes" | "grip" | "squeeze" | "dent" | "caught" | "hull"}.${People}`, Drawn>;
