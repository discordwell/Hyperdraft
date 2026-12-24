// The new look on trial (asked for so, 2026-12-23): what strikes there is another thing than what strikes in the old one, and her hands are bare. Each
// sound is of what one sees: one gesture, heavy, their metal in something that lives; and what her hands do is skin and weight, no metal in it.
// It begins as it touches her, at 0: what opens, flies or swings out there on its way is not heard, for nothing carries it. How long it
// stays is the board's to say (client/fight/blows.ts, `ram`: 0.55 s, then it goes home), and the times below follow it.

import type { Drawn } from "./flesh.ts";
import { GIVES, grains, gust, hit, stretch, strike, thud, wet } from "./flesh.ts";
import type { Bench, Points } from "./kit.ts";
import { BAR, PLATE, line, mix } from "./kit.ts";
import { grind, near } from "./them.ts";

/** Metal as heavy as a house, laid against her: it is dull, and what rings of it is over at once, for she lies on it. */
export const slab = (b: Bench, at: number, freq: number, loud: number, out: AudioNode, ring = 0.16): void => strike(b, at, loud, { freq, ratios: PLATE.slice(0, 7), ring, secs: ring * 1.6, hard: 0.2 }, out);
/** She gives under it: what is alive bends, slip after slip, before it breaks. */
export const yields = (b: Bench, from: number, until: number, freq: Points, loud: number, out: AudioNode): void =>
  stretch(b, from, until - from, freq, [[0, 24], [(until - from) * 0.75, 130], [until - from, 30]], loud, out);
/** Points that go in one after another, each a small dull blow with flesh round it. */
function points(b: Bench, from: number, until: number, n: number, low: number, loud: number, out: AudioNode): void {
  for (let i = 0; i < n; i++) {
    const at = mix(from, until, n === 1 ? 0 : i / (n - 1)) + b.between(0, 0.006), f = low * b.between(0.86, 1.2);
    thud(b, at, f, f * 0.5, 0.08, loud * b.between(0.7, 1), out);
    gust(b, [[at, 0], [at + 0.004, 0.5 * loud], [at + 0.03, 0]], "bandpass", b.between(700, 1300), 1.2, out);
  }
}
/** Skin that rubs: it sticks and slips, softly, and is higher the harder it is pressed. */
export function rubs(b: Bench, loud: Points, freq: Points, out: AudioNode, slips = 24): void {
  const from = loud[0]![0], until = loud.at(-1)![0], g = b.gain(0.6, out);
  b.noise(from, until, b.filter("lowpass", slips, 0.7, b.into(1.7, g.gain)), 0.6);
  gust(b, loud, "bandpass", freq, 1.1, g);
  gust(b, loud.map(([t, v]) => [t, v * 0.35] as const), "bandpass", freq.map(([t, f]) => [t, f * 2.3] as const), 1.4, g);
}
/** Muscle at work, some eighteen times a second: felt more than heard, and the tighter it is the more of it there is. */
export function trembles(b: Bench, loud: Points, freq: number, out: AudioNode): void {
  const from = loud[0]![0], until = loud.at(-1)![0], g = b.gain(0, out);
  line(g.gain, loud);
  for (const [r, l] of [[1, 0.6], [2, 0.42], [3, 0.24]] as const) {
    const shakes = b.gain(0.55, g);
    b.osc("sine", 18.3 + r, from, until, b.into(0.45, shakes.gain));
    const o = b.osc("sine", freq * r, from, until, b.gain(l, shakes));
    b.noise(from, until, b.filter("lowpass", 14, 0.7, b.into(freq * r * 0.12, o.frequency)), 0.5);
  }
}
/** A finger of hers comes to lie on something, or leaves it: `loud` less than 0.5 is hardly there. */
export function finger(b: Bench, at: number, low: number, loud: number, out: AudioNode): void {
  thud(b, at, low, low * 0.6, 0.09, 0.55 * loud, out);
  gust(b, [[at, 0], [at + 0.007, loud], [at + 0.06, 0]], "bandpass", b.between(380, 620), 0.9, out);
}

/** One bone of hers cracks: a dry blow with nothing after it, and the hollow of the rib round it. */
export function cracks(b: Bench, at: number, freq: number, loud: number, out: AudioNode): void {
  strike(b, at, loud, { freq, ratios: BAR.slice(0, 3), ring: 0.045, secs: 0.09, hard: 0.55 }, out);
  gust(b, [[at, 0], [at + 0.002, 0.9 * loud], [at + 0.028, 0]], "bandpass", [[at, 1500], [at + 0.028, 620]], 1.1, out);
  thud(b, at, freq * 0.5, freq * 0.27, 0.1, 0.6 * loud, out);
}

export const BITES = {
  // What strikes her.
  /** The Raider bites: both halves of its bow shut on the rib, the lower a little after the upper, teeth sink in; it bears down, and comes out of her. */
  "raider.look": {
    bus: "effects", takes: 2, ms: 1100, level: 0,
    draw: (b, take, out) => {
      const g = near(b, 0.14, out), hard = b.strain(2.8, g), under = 0.024 + take * 0.006;
      // Shut: two halves of a bow, and the rib between them.
      for (const [at, f, l] of [[0, 168 - take * 9, 0.85], [under, 122 - take * 6, 1]] as const) {
        thud(b, at, f, f * 0.36, 0.26, l, hard);
        slab(b, at, f * 1.4, 0.7 * l, hard, 0.09);
        gust(b, [[at, 0], [at + 0.002, 1.1 * l], [at + 0.03, 0.5 * l], [at + 0.05, 0]], "bandpass", [[at, 1500], [at + 0.05, 620]], 0.8, hard);
      }
      points(b, 0.03, 0.12, 5, 230, 0.4, g);
      // It has her between its teeth and does not let go: bone gives by single cracks, far apart.
      stretch(b, 0.16, 0.36, [[0, 210], [0.36, 330 + take * 24]], [[0, 9], [0.36, 26]], 1.5, g);
      trembles(b, [[0.12, 0], [0.24, 0.45], [0.5, 0.5], [0.55, 0]], 88, g);
      // And out.
      wet(b, 0.54, 0.8, 340, 1200, 0.75, g);
      thud(b, 0.55, 128, 70, 0.12, 0.35, g);
    },
  },
  /** The Slick runs its row of teeth along the rib, tooth after tooth, from one end of it to the other: a rasp as long as a ship. */
  "slick.look": {
    bus: "effects", takes: 2, ms: 950, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.1, out), hard = b.strain(1.6, g), way = b.gain(0, hard), chop = b.gain(0.5, way);
      thud(b, 0, 150, 90, 0.08, 0.35, hard);
      line(way.gain, [[0, 0], [0.03, 0.9], [0.3, 1], [0.52, 0.85], [0.57, 0]]);
      // Slower as she holds it back, and off at the end.
      line(b.osc("sawtooth", 40, 0, 0.6, b.into(0.5, chop.gain)).frequency, [[0, 44], [0.22, 24 - take * 2], [0.4, 28], [0.58, 54]]);
      // Where it is on the bone: near the thick end it is lower, and higher at the thin one.
      for (const [r, q, l] of [[1, 3, 1], [1.9, 3.6, 0.8], [3.3, 4.4, 0.3]] as const) { const at = b.filter("bandpass", 340 * r, q, b.gain(l * 2.1, chop)); line(at.frequency, [[0, 340 * r], [0.58, (560 + take * 40) * r]]); b.noise(0, 0.6, at, 0.8); b.osc("sawtooth", 147 + take * 9, 0, 0.6, b.gain(0.45, at)); }
      wet(b, 0.03, 0.74, 420, 1500, 0.7, g);
    },
  },
  /** The Snatcher's hook goes in; its chain draws tight; it hauls at what it has caught, which comes away. */
  "snatcher.look": {
    bus: "effects", takes: 2, ms: 1350, level: -0.5,
    draw: (b, take, out) => {
      const g = near(b, 0.16, out), hard = b.strain(1.8, g);
      thud(b, 0, 142 - take * 9, 52, 0.12, 0.8, hard);
      slab(b, 0.001, 124 + take * 9, 0.4, hard, 0.12);
      wet(b, 0.004, 0.13, 260, 900, 0.6, g);
      // Link upon link, until there is none left that hangs.
      for (const [at, l, r] of [[0.08, 1, 0.84], [0.12, 1.2, 0.76], [0.155, 1.5, 0.7]] as const) hit(b, "chain", 0, at, l, g, r);
      // It hauls, and what it has caught comes after it, higher and higher, until it is torn.
      stretch(b, 0.17, 0.38, [[0, 260], [0.38, 920 + take * 50]], [[0, 40], [0.36, 210], [0.38, 90]], 1.1, g);
      grind(b, [[0.18, 62], [0.55, 118]], [[0.18, 0], [0.3, 0.3], [0.53, 0.6], [0.55, 0]], g);
      wet(b, 0.54, 0.84, 420, 1700, 1.1, g);
      thud(b, 0.555, 190, 62, 0.2, 0.9, hard);
      hit(b, "chain", 0, 0.7, 0.8, g, 0.86);
    },
  },
  /** The Scavenger swings its lump of wrecks: the heaviest thing there is, and it is not one thing. What it is made of gives way after it, and its chains come down. */
  "scavenger.look": {
    bus: "effects", takes: 2, ms: 1500, level: 0.5,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out), hard = b.strain(2.1, g);
      thud(b, 0, 92, 33, 0.42, 1.2, hard);
      for (const [at, f, l] of [[0.002, 71, 0.7], [0.026, 103, 0.55], [0.06, 58, 0.6], [0.11, 139, 0.35]] as const) slab(b, at + take * 0.005, f * (1 + take * 0.06), l, hard, 0.2);
      yields(b, 0.03, 0.34, [[0, 210], [0.31, 130]], 0.7, g);
      grains(b, 0.05, 0.95, 24, 170, 720, 0.85, g, 1.7, 0.05);
      for (const [at, l, r] of [[0.36, 0.9, 0.6], [0.5, 0.7, 0.68]] as const) hit(b, "chain", 0, at + take * 0.03, l, g, r);
      thud(b, 0.6, 84, 42, 0.26, 0.5, hard);
    },
  },
  /** The Boarder is on her wrist: eight cutters round it, each in its place, and then all of them press in, and it stays. */
  "boarder.look": {
    bus: "effects", takes: 2, ms: 1150, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.14, out), hard = b.strain(1.8, g);
      // Eight, one after another round her wrist, each a little faster on the one before.
      for (let i = 0; i < 8; i++) { const at = 0.3 * (1 - (1 - i / 8) ** 1.7); points(b, at, at, 1, 300 - i * 12 - take * 16, 0.28 + i * 0.045, g); slab(b, at, 262 + take * 18, 0.2, g, 0.05); }
      stretch(b, 0.22, 0.34, [[0, 230], [0.34, 330 + take * 26]], [[0, 30], [0.3, 150], [0.34, 60]], 0.7, g);
      wet(b, 0.2, 0.62, 260, 820, 0.8, g);
      trembles(b, [[0.12, 0], [0.5, 0.7], [0.555, 0]], 82, hard);
      // Shut: there is a ring of iron round her wrist.
      thud(b, 0.555, 124, 46, 0.26, 1.25, hard);
      slab(b, 0.557, 118 + take * 8, 0.8, hard, 0.16);
    },
  },
  /** The Lurker's missile is a slab, blunt and slow: it lies against her, all of it, goes on leaning, and slides off. */
  "lurker.look": {
    bus: "effects", takes: 2, ms: 1500, level: -2,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), hard = b.strain(1.6, g);
      thud(b, 0, 70 - take * 4, 33, 0.55, 1.2, hard);
      // Its flat side, a moment after its nose.
      thud(b, 0.09 + take * 0.01, 58, 30, 0.5, 1, hard);
      slab(b, 0.002, 47 + take * 4, 0.6, hard, 0.36);
      gust(b, [[0, 0], [0.02, 0.5], [0.25, 0.2], [0.6, 0]], "lowpass", [[0, 300], [0.6, 100]], 0.8, hard);
      yields(b, 0.14, 0.5, [[0, 92], [0.36, 118]], 0.7, g);
      rubs(b, [[0.42, 0], [0.58, 0.5], [1, 0]], [[0.42, 240], [1, 140]], g, 9);
    },
  },
  /** The Fuse goes: six tanks, one lights the next, and all of it is one push against the whole of her; then its frames come after, in pieces. */
  "fuse.look": {
    bus: "effects", takes: 1, ms: 2200, level: -2,
    draw: (b, _take, out) => {
      const g = near(b, 0.5, out), hard = b.strain(2.4, g), push = b.gain(0, hard);
      for (const [i, at] of [0, 0.055, 0.1, 0.136, 0.166, 0.19].entries()) thud(b, at, 86 + i * 13, 34, 0.3, 0.55 + i * 0.13, hard);
      line(push.gain, [[0, 0], [0.19, 0.9], [0.45, 0.7], [1.4, 0]]);
      for (const [f, l] of [[44, 0.6], [88, 0.5], [132, 0.4], [176, 0.2]] as const) line(b.osc("sine", f, 0, 1.41, b.gain(l, push)).frequency, [[0, f * 0.9], [0.19, f * 1.4], [1.4, f * 0.7]]);
      gust(b, [[0, 0], [0.19, 1], [0.5, 0.45], [1.6, 0]], "lowpass", [[0, 300], [0.19, 620], [1.6, 90]], 0.7, hard);
      yields(b, 0.2, 0.7, [[0, 190], [0.5, 120]], 0.7, g);
      grains(b, 0.24, 1.85, 24, 150, 640, 0.9, g, 1.5, 0.07);
    },
  },
  /** The Catcher's net draws shut on what was thrown: a weight falls into cable, and one after another every cable of it is tight. */
  "catcher.look": {
    bus: "effects", takes: 2, ms: 1200, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.22, out);
      thud(b, 0, 108 - take * 6, 60, 0.24, 0.45, g);
      for (const [i, n] of [40, 43, 41, 46, 48, 52, 55].entries()) hit(b, "wire", n + take, 0.03 + 0.5 * (1 - (1 - i / 7) ** 1.5), 0.9 - i * 0.05, g);
      stretch(b, 0.1, 0.48, [[0, 220], [0.48, 640]], [[0, 16], [0.4, 150], [0.48, 40]], 0.5, g);
      thud(b, 0.59, 146, 66, 0.18, 0.7, g);
      hit(b, "wire", 33 + take, 0.592, 0.8, g);
    },
  },
  /** The Ambush has come in silence. Its touch is the heaviest there is before the end of the act: five blades out of their slots at once, as one weight with five edges; they stand in her, and go back into their slots all together. */
  "ambush.look": {
    bus: "effects", takes: 2, ms: 1700, level: 1,
    draw: (b, take, out) => {
      const g = near(b, 0.28, out), hard = b.strain(2.6, g);
      thud(b, 0, 80 - take * 4, 27, 0.55, 1.4, hard);
      for (const [i, f] of [61, 83, 108, 139, 181].entries()) {
        const at = 0.001 + i * 0.0025;
        slab(b, at, f * (1 + take * 0.05), 0.8 - i * 0.07, hard, 0.24 - i * 0.02);
        thud(b, at, f * 2.1, f * 0.7, 0.13, 0.45, hard);
      }
      gust(b, [[0, 0], [0.002, 1.2], [0.04, 0.5], [0.09, 0]], "bandpass", [[0, 1250], [0.09, 420]], 0.7, hard);
      // They stand in her as deep as they are long.
      yields(b, 0.06, 0.46, [[0, 170], [0.4, 112]], 0.9, g);
      trembles(b, [[0.1, 0], [0.24, 0.7], [0.5, 0.6], [0.56, 0]], 60 + take * 2, g);
      // All five out of her, and shut away.
      wet(b, 0.53, 0.72, 240, 980, 1, g);
      thud(b, 0.7, 98, 42, 0.22, 0.8, hard);
      slab(b, 0.702, 74 + take * 5, 0.55, hard, 0.12);
    },
  },
  /** The Capstan, on a turn on which its press has not got her: the two plates come together on a bay as far as they reach, and the drum takes them back by one tooth. No edge on them. */
  "capstan.look": {
    bus: "effects", takes: 2, ms: 950, level: 0,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out), hard = b.strain(2.3, g), f = 1 - take * 0.07;
      for (const [at, h, l] of [[0, 104, 1], [0.022 + take * 0.005, 83, 0.9]] as const) { thud(b, at, h * f, 34, 0.32, l, hard); slab(b, at, 1.7 * h * f, 0.6 * l, hard, 0.12); }
      yields(b, 0.03, 0.24, [[0, 150 * f], [0.21, 108 * f]], 0.7, g);
      strike(b, 0.5, 0.5, { freq: 236 * f, ratios: PLATE.slice(0, 5), ring: 0.08, secs: 0.14, hard: 0.36 }, g);
      thud(b, 0.5, 112 * f, 52, 0.16, 0.6, g);
    },
  },
  /** One of the Muster rams a bay with all of itself, which is not much: a knock, hollow, with an engine in it that stops for a moment. */
  "muster.look": {
    bus: "effects", takes: 3, ms: 520, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.16, out), hard = b.strain(1.8, g), f = [1, 1.09, 0.92][take]!;
      thud(b, 0, 158 * f, 58, 0.18, 1, hard);
      strike(b, 0.001, 0.7, { freq: 201 * f, ratios: PLATE.slice(0, 6), ring: 0.09, secs: 0.16, hard: 0.3 }, hard);
      thud(b, 0.16 + take * 0.02, 132 * f, 76, 0.09, 0.4, g);
      strike(b, 0.27 + take * 0.015, 0.22, { freq: 262 * f, ratios: PLATE.slice(0, 5), ring: 0.05, secs: 0.09, hard: 0.36 }, g);
    },
  },
  /** The Harrow shuts its jaw: two halves of a bow as long as a street, the one a little after the other, with a rib of hers between them. Only its own ram is heavier than all that bites in the first act (`rams.look`; asked for so, 2026-12-23): what is under it gives far down, all of her shakes with it, and it is a while until that is still. */
  "harrow.look": {
    bus: "effects", takes: 2, ms: 2300, level: 0.5,
    draw: (b, take, out) => {
      const g = near(b, 0.34, out), hard = b.strain(3, g), second = 0.105 + take * 0.012;
      for (const [at, f, l] of [[0, 74 - take * 3, 1], [second, 57 - take * 2, 1.15]] as const) {
        thud(b, at, f, f * 0.4, 0.6, 1.4 * l, hard);
        thud(b, at + 0.003, f * 2.3, f * 0.9, 0.2, 0.7 * l, hard);
        for (const [i, r] of [1, 1.46, 2.09, 2.9].entries()) slab(b, at + i * 0.002, f * r, (0.8 - i * 0.14) * l, hard, 0.3 - i * 0.04);
        gust(b, [[at, 0], [at + 0.002, 1.3 * l], [at + 0.05, 0.55 * l], [at + 0.11, 0]], "bandpass", [[at, 1150], [at + 0.11, 360]], 0.7, hard);
      }
      // Forty teeth, from the hinge to the tip.
      grains(b, second + 0.01, second + 0.15, 16, 300, 1100, 0.6, hard, 1.2);
      // It bears down, and she gives: slowly, and deep.
      yields(b, 0.18, 0.55, [[0, 150], [0.37, 86]], 1.3, g);
      grind(b, [[0.14, 41], [0.55, 33]], [[0.14, 0], [0.26, 0.4], [0.5, 0.45], [0.56, 0]], g);
      trembles(b, [[0.1, 0], [0.26, 0.8], [0.52, 0.8], [1.3, 0.12], [1.7, 0]], 46, g);
      // It opens, and what it held comes back up.
      wet(b, 0.55, 0.9, 200, 820, 1, g);
      thud(b, 0.58, 58, 84, 0.5, 0.8, g);
    },
  },

  // Her hands.
  /** Her bare hand closes: the palm lies down, four fingers and a thumb come round, skin draws over what it holds, and then she has the weight of it. */
  "grip.look": {
    bus: "effects", takes: 3, ms: 1450, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.22, out);
      thud(b, 0.01, 108 - take * 5, 58, 0.2, 0.7, g);
      gust(b, [[0, 0], [0.012, 0.8], [0.13, 0]], "lowpass", 520, 0.7, g);
      for (let i = 0; i < 5; i++) finger(b, 0.17 + i * 0.075 + b.between(-0.012, 0.012), 150 - i * 7, 0.6, g);
      rubs(b, [[0.12, 0], [0.4, 0.5], [0.78, 0.75], [0.96, 0]], [[0.12, 300], [0.96, 520 + take * 30]], g);
      trembles(b, [[0.45, 0], [0.92, 0.75], [1.2, 0]], 58 + take * 2, g);
      thud(b, 0.62 + take * 0.014, 98, 52, 0.2, 0.4, g);
      // It is held. It weighs what a ship weighs.
      thud(b, 0.96 + take * 0.012, 84, 37, 0.38, 1.1, g);
    },
  },
  /** And presses: all of the hand draws tight, shakes with it, and what is in it gives way under the skin. */
  "squeeze.look": {
    bus: "effects", takes: 3, ms: 900, level: 0,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out);
      thud(b, 0.008, 96, 56, 0.12, 0.4, g);
      rubs(b, [[0, 0], [0.05, 0.6], [GIVES, 1], [0.27, 0.25], [0.5, 0]], [[0, 360], [GIVES, 760 + take * 40], [0.5, 280]], g, 34);
      trembles(b, [[0, 0], [GIVES, 1], [0.24, 0.2], [0.5, 0]], 66 + take * 3, g);
      thud(b, GIVES, 104 - take * 5, 38, 0.34, 1.2, g);
      gust(b, [[GIVES, 0], [GIVES + 0.01, 0.7], [GIVES + 0.16, 0]], "lowpass", 480, 0.7, g);
      wet(b, GIVES + 0.01, 0.46, 170, 480, 0.4, g);
    },
  },
  /** And lets go: the skin comes away a finger at a time, the weight is off it, and the arm rises. */
  "letGo.look": {
    bus: "effects", takes: 3, ms: 1100, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out);
      let t = 0.015;
      for (let i = 0; i < 5; i++) { finger(b, t, 128 + i * 11, 0.85 - i * 0.1, g); t += b.between(0.055, 0.085); }
      rubs(b, [[0, 0], [0.06, 0.6], [t, 0.35], [t + 0.16, 0]], [[0, 480 + take * 30], [t + 0.16, 250]], g);
      gust(b, [[t - 0.05, 0], [t + 0.12, 0.6], [t + 0.6, 0]], "bandpass", [[t - 0.05, 260], [t + 0.12, 330], [t + 0.6, 110]], 0.9, g);
      thud(b, t + 0.02, 72, 98, 0.3, 0.6, g);
    },
  },
  /** The Flayer runs along her with every spine turned over: they go in against the grain, one row upon the next, and lift what they are under; then they lie down again, from bow to stern. */
  "flayer.look": {
    bus: "effects", takes: 2, ms: 1200, level: -3.5,
    draw: (b, take, out) => {
      const g = near(b, 0.12, out), hard = b.strain(1.7, g);
      points(b, 0, 0.05, 6, 270, 0.55, hard);
      // Row after row, quicker as it runs: each catches, lifts, and lets go.
      for (let i = 0; i < 9; i++) {
        const at = 0.04 + 0.47 * (1 - (1 - i / 9) ** 1.25), f = 190 + i * 17 + take * 12;
        stretch(b, at, 0.055, [[0, f], [0.055, f * 1.9]], [[0, 60], [0.04, 210], [0.055, 60]], 0.75, hard);
        thud(b, at + 0.05, 150 - i * 4, 74, 0.07, 0.42, g);
      }
      gust(b, [[0, 0], [0.04, 0.6], [0.5, 0.8], [0.58, 0]], "bandpass", [[0, 700], [0.55, 1350]], 0.9, g);
      wet(b, 0.05, 0.7, 380, 1500, 0.9, g);
      // Down they lie, a rattle of dull iron.
      for (let i = 0; i < 6; i++) slab(b, 0.62 + i * 0.036, 250 - i * 14, 0.2 - i * 0.02, g, 0.05);
    },
  },
  /** The Precedent knocks, once, with all of its square ram: there is no edge on it and nothing goes in, the whole rib takes it. Then its three doors shut, one after the other. */
  "precedent.look": {
    bus: "effects", takes: 2, ms: 1700, level: 1,
    draw: (b, take, out) => {
      const g = near(b, 0.26, out), hard = b.strain(2, g);
      thud(b, 0, 84 - take * 4, 36, 0.36, 1.25, hard);
      for (const [i, f] of [88, 132].entries()) slab(b, 0.002 + i * 0.008, f + take * 5, 0.6 - i * 0.2, hard, 0.15);
      gust(b, [[0, 0], [0.003, 0.8], [0.06, 0]], "bandpass", [[0, 720], [0.06, 300]], 0.8, hard);
      yields(b, 0.05, 0.3, [[0, 164], [0.25, 108]], 0.8, g);
      trembles(b, [[0.04, 0], [0.14, 0.5], [0.5, 0]], 54, g);
      for (const [i, at] of [0.8, 0.9, 0.99].entries()) { const l = [0.6, 0.6, 1][i]!; thud(b, at, 116 - i * 12, 56, 0.16, 0.6 * l, g); slab(b, at + 0.002, 172 - i * 22, 0.45 * l, g, 0.13); }
    },
  },
  /** Stone comes down into the stone that it was cut out of: deep, dry and all at once, with nothing that rings and nothing of her in it. A little of it runs down beside it; and then it is drawn up again, slowly, stone along stone (SEALS, look/moves.ts; asked for so, 2026-12-24). */
  "stone.look": {
    bus: "effects", takes: 2, ms: 1900, level: 0,
    draw: (b, take, out) => {
      const g = near(b, 0.16, out), hard = b.strain(2.4, g), f = [1, 0.94][take]!;
      for (const [low, l] of [[62, 1.3], [93, 0.9], [147, 0.5]] as const) thud(b, 0, low * f, low * 0.42, 0.3, l, hard);
      gust(b, [[0, 0], [0.002, 1.2], [0.03, 0.45], [0.09, 0]], "bandpass", [[0, 1250], [0.09, 330]], 0.8, hard);
      gust(b, [[0, 0], [0.004, 0.8], [0.22, 0.2], [0.34, 0]], "lowpass", [[0, 420], [0.34, 120]], 0.7, hard);
      for (const [i, at] of [0.13, 0.21, 0.24, 0.37].entries()) gust(b, [[at, 0], [at + 0.002, 0.24 - i * 0.045], [at + 0.02, 0]], "bandpass", [1500, 1120, 1720, 1300][i]! * f, 1.6, g);
      rubs(b, [[0.52, 0], [0.8, 0.2], [1.4, 0.16], [1.75, 0]], [[0.52, 190], [1.75, 250]], g, 19);
      thud(b, 1.62, 88 * f, 52, 0.14, 0.18, g);
    },
  },
  /** A Runner is hardly more than a point: it pricks, turns once in there with its small engine, and is gone. */
  "runner.look": {
    bus: "effects", takes: 3, ms: 900, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.12, out), hard = b.strain(1.5, g);
      thud(b, 0, 196 - take * 10, 82, 0.1, 0.9, hard);
      gust(b, [[0, 0], [0.002, 0.8], [0.03, 0]], "bandpass", [[0, 1300], [0.03, 700]], 1, hard);
      slab(b, 0.001, 286 + take * 16, 0.3, hard, 0.05);
      grind(b, [[0.05, 92], [0.3, 124], [0.54, 104]], [[0.05, 0], [0.16, 0.45], [0.48, 0.4], [0.56, 0]], g);
      stretch(b, 0.08, 0.4, [[0, 250], [0.4, 330 + take * 18]], [[0, 26], [0.4, 70]], 0.5, g);
      wet(b, 0.53, 0.72, 420, 1400, 0.7, g);
    },
  },
} as const satisfies Record<string, Drawn>;
export type Bite = Exclude<keyof typeof BITES, "grip.look" | "squeeze.look" | "letGo.look">;

/** With which sound each strikes there, or takes something: by their ids in the rules. Whoever has no picture of its own stands as a Raider, and bites as one. */
const SOUNDS: Readonly<Record<string, Bite>> = {
  picket: "raider.look", greaser: "slick.look", bailiff: "snatcher.look", wrecker: "scavenger.look", limpet: "boarder.look", tagalong: "lurker.look", fireship: "fuse.look", bumboat: "catcher.look",
  bosun: "stone.look", knowYourStation: "stone.look", turretA: "stone.look", turretB: "stone.look", turretC: "stone.look", turretD: "stone.look",
  seenAndNotHeard: "ambush.look", usualChannels: "harrow.look", handsToYourself: "flayer.look", ifEveryoneDidThat: "precedent.look", capstan: "capstan.look", clerk: "runner.look", muster: "muster.look",
};
export const biteOf = (kind: string): Bite => SOUNDS[kind] ?? "raider.look";
