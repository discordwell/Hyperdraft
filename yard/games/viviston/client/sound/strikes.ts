// What they strike her with, heard from the inside of the rib it is in (asked for by the lead, 2026-12-23: they come in
// close and strike, nothing is shot; eleven weapons, each known with the eyes shut). A blow is said in three: her shield
// gives (`dints`, mouth.ts), then the weapon, which is what is here and touches bone at 0, then her answer (`wound`).
// How long each stays in is the board's to say (client/fight/blows.ts); the times below follow it.
// The Melk are loud and dirty, the Bitaxi thin and quick, the Court heavy, square, and never at another pitch.

import type { People } from "../peoples.ts";
import type { Takes, Weapon } from "../weapons.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, hit, stretch, strike, thud, wet } from "./flesh.ts";
import type { Bench, Points } from "./kit.ts";
import { BAR, PLATE, line } from "./kit.ts";
import { bolts, engine, flurry, grind, near, shutters, sings, skin, tock, tone } from "./them.ts";

/** Teeth in bone: a rasp cut up so many times a second (`teeth`), with the bone's own two notes in it. */
function teeth(b: Bench, note: number, per: Points, loud: Points, out: AudioNode, bone: readonly (readonly [f: number, q: number, l: number])[]): void {
  const from = loud[0]![0], until = loud.at(-1)![0];
  const g = b.gain(0, out);
  line(g.gain, loud);
  const chop = b.gain(0.5, g);
  line(b.osc("sawtooth", per[0]![1], from, until, b.into(0.5, chop.gain)).frequency, per);
  const mouths = bone.map(([f, q, l]) => b.filter("bandpass", f, q, b.gain(l, chop)));
  const o = b.osc("sawtooth", note, from, until, mouths[0]!);
  for (const m of mouths.slice(1)) o.connect(m);
  for (const m of mouths) b.noise(from, until, m, b.between(0.5, 0.9));
  // It bites unevenly.
  b.noise(from, until, b.filter("lowpass", 22, 0.7, b.into(note * 0.5, o.frequency)), 0.7);
}
/** Bone that is asked to bend: slips that come faster and higher, and stop when it is let go. */
const bends = (b: Bench, from: number, until: number, loud: number, out: AudioNode, high = 420): void =>
  stretch(b, from, until - from, [[0, 170], [until - from, high]], [[0, 30], [(until - from) * 0.8, 170], [until - from, 60]], loud, out);

export const STRIKES = {
  // A ram: weight that does not stop when it has arrived. It pushes and grinds, half a second and more.
  "ram.melk": {
    bus: "effects", takes: 1, ms: 1300, level: -1,
    draw: (b, _take, out) => {
      const g = near(b, 0.1, out), hard = b.strain(1.9, g);
      thud(b, 0, 112, 46, 0.24, 0.8, hard);
      // It has arrived, and it goes on arriving: louder at the end than at the beginning.
      grind(b, [[0.02, 64], [0.3, 88], [0.5, 116], [0.56, 70]], [[0.02, 0], [0.08, 0.7], [0.3, 1], [0.5, 1.2], [0.57, 0]], hard);
      engine(b, 0.05, 0.55, [[0.05, 13], [0.55, 21]], [[0.05, 0.6], [0.55, 1]], hard, 1.3);
      bends(b, 0.1, 0.55, 0.6, g, 380);
      bolts(b, 0.3, 0.9, 5, 0.4, g);
    },
  },
  "ram.court": {
    bus: "effects", takes: 2, ms: 1200, level: -1,
    draw: (b, _take, out) => {
      const hard = b.strain(1.6, out);
      thud(b, 0, 98, 41, 0.6, 1, hard);
      // It comes in as evenly as a drawer, and it is over as if somebody had shut one.
      tone(b, 0.01, 0.55, 0.85, hard);
      gust(b, [[0.01, 0], [0.04, 0.4], [0.53, 0.4], [0.55, 0]], "lowpass", 240, 0.8, out);
      bends(b, 0.08, 0.54, 0.3, out, 300);
      thud(b, 0.55, 88, 44, 0.24, 0.6, out);
    },
  },
  // A hammer: one blow, and it is off again.
  "hammer.melk": {
    bus: "effects", takes: 1, ms: 1700, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.22, out), hard = b.strain(2.4, g);
      thud(b, 0, 176, 56, 0.2, 0.95, hard);
      gust(b, [[0, 0], [0.003, 1], [0.03, 0]], "lowpass", 1900, 0.7, hard);
      // Iron as large as a square, and it is off again and rings: that is all there is of it.
      strike(b, 0.001, 1.8, { freq: 233, ratios: BAR, ring: 1.3, secs: 1.5, hard: 0.4 }, g);
      strike(b, 0.001, 1.3, { freq: 311, ratios: PLATE.slice(0, 7), ring: 0.9, secs: 1.1, hard: 0.36 }, g);
    },
  },
  "hammer.bitaxi": {
    bus: "effects", takes: 1, ms: 1200, level: -0.5,
    draw: (b, _take, out) => {
      // A whole fan of plates, flat on: a skin as wide as her side, beaten once, and a hundred small bones that jump.
      const g = near(b, 0.3, out), hard = b.strain(1.7, g);
      thud(b, 0, 150, 66, 0.34, 0.9, hard);
      skin(b, 0, 112, 1.3, hard);
      skin(b, 0.012, 151, 0.8, g);
      for (const [at, f] of [[0.004, 415], [0.021, 523], [0.038, 349], [0.062, 466]] as const) tock(b, at, f, 0.7, g);
      flurry(b, 0.05, 0.4, 16, 0.6, g);
    },
  },
  "hammer.court": {
    bus: "effects", takes: 2, ms: 900, level: 0,
    draw: (b, take, out) => {
      // Square: as loud at its end as at its beginning, and nothing after.
      const block = b.gain(0, b.strain(2.2, out));
      line(block.gain, [[0, 0], [0.003, 1], [0.24, 0.94], [0.25, 0]]);
      for (const [f, l] of [[55, 0.5], [110, 0.5], [165, [0.4, 0.16][take]!], [220, [0.26, 0.44][take]!], [330, [0.16, 0.05][take]!]] as const) b.osc("sine", f, 0, 0.26, b.gain(l, block));
      thud(b, 0, [176, 138][take]!, 55, [0.24, 0.3][take]!, 1, out);
      shutters(b, 0.001, 0.9, out);
      shutters(b, [0.25, 0.31][take]!, 0.7, out);
    },
  },
  // A saw: it runs.
  "saw.melk": {
    bus: "effects", takes: 1, ms: 1200, level: -2.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.1, out), hard = b.strain(1.8, g);
      // It bogs down in the bone, is through, and races.
      teeth(b, 196, [[0, 92], [0.1, 46], [0.34, 38], [0.5, 84], [0.74, 120]], [[0, 0], [0.012, 1], [0.36, 1], [0.52, 0.7], [0.76, 0]], hard, [[590, 3, 0.8], [1180, 4, 1.1], [1960, 5, 0.8]]);
      const race = b.gain(0, hard);
      line(race.gain, [[0, 0], [0.02, 0.25], [0.34, 0.14], [0.56, 0.4], [0.8, 0]]);
      for (const [r, l] of [[1, 0.5], [2, 0.3]] as const) line(b.osc("triangle", 700 * r, 0, 0.81, b.gain(l, race)).frequency, [[0, 760 * r], [0.12, 430 * r], [0.34, 380 * r], [0.56, 820 * r], [0.8, 990 * r]]);
      grains(b, 0.04, 0.85, 20, 700, 1900, 0.55, g, 1);
    },
  },
  "saw.bitaxi": {
    bus: "effects", takes: 1, ms: 1100, level: -1,
    draw: (b, _take, out) => {
      // A line with teeth, drawn from one to the other and back: there, and here, and there.
      const g = near(b, 0.2, out), hard = b.strain(1.5, g);
      for (const [at, f, l] of [[0, 262, 1], [0.19, 330, 0.85], [0.37, 247, 0.95]] as const) {
        teeth(b, f, [[at, 88], [at + 0.09, 128], [at + 0.17, 80]], [[at, 0], [at + 0.03, l], [at + 0.11, l * 0.9], [at + 0.17, 0]], hard, [[760, 4, 0.9], [1420, 6, 1], [2150, 7, 0.4]]);
        thud(b, at, 170, 92, 0.1, 0.45 * l, g);
      }
      sings(b, [[0, 988], [0.3, 1108], [0.95, 932]], [[0, 0], [0.1, 0.2], [0.5, 0.16], [0.95, 0]], g);
    },
  },
  // A press: from two sides, one after the other, and then closer.
  "press.melk": {
    bus: "effects", takes: 1, ms: 1200, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.12, out), hard = b.strain(1.8, g);
      for (const [at, f, l] of [[0, 147, 0.8], [0.1, 98, 1]] as const) {
        thud(b, at, f, f * 0.45, 0.09, l, hard);
        strike(b, at + 0.001, 0.8 * l, { freq: f * 1.4, ratios: PLATE, ring: 0.09, secs: 0.14, hard: 0.3 }, g);
      }
      // Closer, and closer. Bone says so first in slips, and then in a crack.
      bends(b, 0.13, 0.55, 1.1, g, 760);
      const oil = b.gain(0, hard);
      line(oil.gain, [[0.14, 0], [0.5, 0.42], [0.55, 0]]);
      for (const [r, l] of [[1, 0.5], [1.5, 0.3], [2, 0.3]] as const) line(b.osc("triangle", 98 * r, 0.14, 0.56, b.gain(l, oil)).frequency, [[0.14, 82 * r], [0.55, 164 * r]]);
      strike(b, 0.47, 0.9, { freq: 420, ratios: [1, 2.3, 4.1], ring: 0.05, secs: 0.09, hard: 0.6 }, hard);
      gust(b, [[0.56, 0], [0.6, 0.5], [0.95, 0]], "bandpass", [[0.56, 1100], [0.95, 320]], 0.8, g);
    },
  },
  "press.court": {
    bus: "effects", takes: 2, ms: 1000, level: -1,
    draw: (b, _take, out) => {
      const g = near(b, 0.12, out), hard = b.strain(1.7, out);
      thud(b, 0, 112, 55, 0.22, 0.9, hard);
      thud(b, 0.1, 112, 55, 0.22, 0.9, hard);
      shutters(b, 0.1, 0.6, out);
      // Nothing moves. What sounds is her.
      tone(b, 0.12, 0.55, 0.16, hard);
      bends(b, 0.12, 0.55, 1.5, g, 940);
      shutters(b, 0.55, 0.9, out);
    },
  },
  // A guillotine: it falls, and stands still in the bone.
  "guillotine.melk": {
    bus: "effects", takes: 1, ms: 1200, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.18, out), hard = b.strain(2, g);
      chop(b, 0, 1, hard);
      strike(b, 0.001, 0.7, { freq: 196, ratios: BAR, ring: 0.16, secs: 0.24, hard: 0.5 }, g);
      // The blade shivers in its slot; then it is hauled out.
      grains(b, 0.03, 0.2, 9, 300, 700, 0.6, g, 1.4, 0.04);
      grind(b, [[0.45, 66], [0.62, 92], [0.78, 80]], [[0.45, 0], [0.5, 0.6], [0.66, 0.45], [0.78, 0]], g);
      hit(b, "chain", 0, 0.5, 0.45, g);
    },
  },
  "guillotine.court": {
    bus: "effects", takes: 2, ms: 800, level: 0,
    draw: (b, take, out) => {
      shutters(b, 0, [0.6, 0.2][take]!, out);
      chop(b, [0.004, 0.02][take]!, 1.1, b.strain(2, out));
      const edge = b.gain(0, out);
      line(edge.gain, [[0.004, 0], [0.006, 0.5], [0.07, 0.3], [0.075, 0]]);
      for (const [f, l] of [[880, [0.4, 0.26][take]!], [1320, [0.3, 0.42][take]!], [1760, 0.14]] as const) b.osc("sine", f, 0.004, 0.08, b.gain(l, edge));
      shutters(b, [0.45, 0.35][take]!, 0.8, out);
    },
  },
  // A weight that swings: a blow with a chain behind it.
  "weight.melk": {
    bus: "effects", takes: 1, ms: 1500, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.12, out), hard = b.strain(1.9, g);
      thud(b, 0, 104, 36, 0.3, 1.2, hard);
      strike(b, 0.001, 0.5, { freq: 63, ratios: PLATE, ring: 0.2, secs: 0.3, hard: 0.16 }, g);
      // It is thrown back by it; and then its chain comes down, link upon link, and it falls against her once more.
      for (const [at, l, r] of [[0.34, 1.6, 0.9], [0.45, 1.8, 0.8], [0.58, 1.5, 0.95], [0.72, 1.1, 0.75]] as const) hit(b, "chain", 0, at, l, g, r);
      thud(b, 0.66, 92, 44, 0.24, 0.6, hard);
    },
  },
  "weight.court": {
    bus: "effects", takes: 2, ms: 1500, level: -0.5,
    draw: (b, _take, out) => {
      const hard = b.strain(1.8, out);
      thud(b, 0, 82, 36, 0.7, 1.2, hard);
      tone(b, 0.005, 0.22, 0.8, hard);
      // And it goes back the way it came, no faster and no slower.
      gust(b, [[0.35, 0], [0.8, 0.5], [1.25, 0]], "lowpass", [[0.35, 130], [0.8, 210], [1.25, 130]], 1.2, out);
    },
  },
  // A lance: in, and it stays, and it is drawn out.
  "lance.bitaxi": {
    bus: "effects", takes: 1, ms: 1200, level: -0.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.2, out), hard = b.strain(1.6, g);
      thud(b, 0, 196, 104, 0.12, 0.9, hard);
      tock(b, 0.001, 392, 1, hard);
      gust(b, [[0, 0], [0.01, 0.7], [0.18, 0.4], [0.2, 0]], "bandpass", [[0, 700], [0.2, 2100]], 2.4, hard);
      sings(b, [[0.02, 1046], [0.2, 1318], [0.55, 1296], [1.05, 1174]], [[0.02, 0], [0.06, 0.5], [0.2, 0.34], [0.55, 0.2], [1.05, 0]], g);
      wet(b, 0.55, 0.78, 420, 1500, 0.8, g);
      tock(b, 0.77, 330, 0.4, g);
    },
  },
  "lance.court": {
    bus: "effects", takes: 2, ms: 1000, level: -0.5,
    draw: (b, _take, out) => {
      const hard = b.strain(1.6, out);
      shutters(b, 0, 0.7, out);
      thud(b, 0, 147, 82, 0.16, 0.9, hard);
      // Level: it goes in at one speed, and out at the same.
      gust(b, [[0, 0], [0.01, 0.55], [0.19, 0.55], [0.2, 0]], "bandpass", [[0, 520], [0.2, 1040]], 3, out);
      tone(b, 0, 0.55, 0.6, hard);
      gust(b, [[0.55, 0], [0.56, 0.45], [0.74, 0.45], [0.75, 0]], "bandpass", [[0.55, 1040], [0.75, 520]], 3, out);
      shutters(b, 0.75, 0.6, out);
    },
  },
  // A drill: it bites, and goes on biting, deeper.
  "drill.melk": {
    bus: "effects", takes: 1, ms: 1300, level: -1.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.2, out), hard = b.strain(2, g);
      thud(b, 0, 140, 60, 0.16, 0.7, hard);
      // Its ring of cutters goes round some eleven times a second, slower the deeper it is.
      teeth(b, 92, [[0, 15], [0.3, 11.5], [0.7, 8]], [[0, 0], [0.02, 1], [0.6, 1], [0.72, 0]], hard, [[270, 2, 1.2], [640, 3, 1], [1240, 4, 0.4]]);
      teeth(b, 146, [[0, 90], [0.7, 48]], [[0.02, 0], [0.08, 0.45], [0.6, 0.4], [0.7, 0]], hard, [[830, 4, 1], [1500, 5, 0.4]]);
      grains(b, 0.05, 0.9, 20, 300, 1100, 0.55, g, 1, 0.04);
    },
  },
  "drill.bitaxi": {
    bus: "effects", takes: 1, ms: 1500, level: -1,
    draw: (b, _take, out) => {
      const g = near(b, 0.2, out), hard = b.strain(1.5, g);
      tock(b, 0, 294, 0.9, hard);
      thud(b, 0, 180, 110, 0.1, 0.6, hard);
      // Hollow, thin and quick, a trill that sinks; and then what it is for: it drinks.
      teeth(b, 330, [[0, 34], [0.4, 27], [0.7, 19]], [[0, 0], [0.03, 0.9], [0.55, 0.8], [0.7, 0]], hard, [[990, 7, 1.1], [1760, 9, 0.7]]);
      wet(b, 0.35, 1.35, 260, 880, 0.9, g);
      for (const [at, f] of [[0.62, 196], [0.84, 220], [1.03, 247], [1.2, 277]] as const) thud(b, at, f, f * 1.35, 0.1, 0.4, g);
    },
  },
  // A blade that passes: nothing strikes. Something long goes by, and it was her side that it went through.
  "blade.bitaxi": {
    bus: "effects", takes: 1, ms: 1000, level: -2,
    draw: (b, _take, out) => {
      const g = near(b, 0.2, out);
      // A thousand of them, loose and soft.
      for (const [f, l] of [[720, 1], [1180, 0.8], [1750, 0.4]] as const) teeth(b, f / 3, [[0, 46], [0.22, 71], [0.45, 39]], [[0, 0], [0.12, l], [0.3, l * 0.9], [0.5, 0]], g, [[f, 3, 0.8]]);
      gust(b, [[0, 0], [0.16, 0.7], [0.32, 0.5], [0.5, 0]], "bandpass", [[0, 700], [0.25, 1900], [0.5, 800]], 1.4, g);
      flurry(b, 0, 0.62, 26, 0.6, g);
      thud(b, 0.02, 150, 88, 0.2, 0.5, g);
    },
  },
  "blade.court": {
    bus: "effects", takes: 2, ms: 900, level: -5,
    draw: (b, _take, out) => {
      const g = near(b, 0.1, out), hard = b.strain(1.4, out);
      // One line, drawn with a ruler: up by a fifth from her one side to her other.
      for (const [r, l] of [[1, 0.5], [2, 0.3], [3, 0.14]] as const) {
        const e = b.gain(0, hard);
        line(e.gain, [[0, 0], [0.02, l], [0.43, l], [0.45, 0]]);
        line(b.osc("sine", 440 * r, 0, 0.46, e).frequency, [[0, 440 * r], [0.45, 660 * r]]);
      }
      gust(b, [[0, 0], [0.02, 0.8], [0.43, 0.8], [0.45, 0]], "bandpass", [[0, 880], [0.45, 1980]], 4, hard);
      thud(b, 0, 110, 55, 0.3, 0.7, hard);
      wet(b, 0.45, 0.7, 380, 1100, 0.5, g);
      shutters(b, 0.45, 0.7, out);
    },
  },
  // Shears: two edges that meet, with her between.
  "shears.bitaxi": {
    bus: "effects", takes: 1, ms: 1000, level: -0.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.22, out), hard = b.strain(1.8, g);
      for (const [at, f] of [[0, 587], [0.028, 494]] as const) {
        strike(b, at, 0.9, { freq: f, ratios: BAR, ring: 0.3, secs: 0.4, hard: 0.5 }, hard);
        tock(b, at, f / 2, 0.8, hard);
      }
      thud(b, 0.028, 190, 84, 0.16, 0.95, hard);
      stretch(b, 0.03, 0.2, [[0, 620], [0.2, 240]], [[0, 160], [0.2, 20]], 0.7, g);
      // And they open: the same two edges, the other way.
      gust(b, [[0.35, 0], [0.44, 0.34], [0.56, 0]], "bandpass", [[0.35, 1900], [0.56, 900]], 4, g);
      tock(b, 0.56, 440, 0.5, g);
    },
  },
  // A missile that has crept all this way: a push from within, and no fire to be heard in it.
  "missile.melk": {
    bus: "effects", takes: 1, ms: 2100, level: -2.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.6, out), hard = b.strain(2.4, g);
      // From within, and all round: it has no edge to it, it swells and then it is everywhere.
      const push = b.gain(0, hard);
      line(push.gain, [[0, 0], [0.06, 1], [0.3, 0.8], [1.3, 0]]);
      for (const [f, l] of [[41, 0.6], [82, 0.5], [123, 0.4], [164, 0.22]] as const) line(b.osc("sine", f * 1.5, 0, 1.31, b.gain(l, push)).frequency, [[0, f * 1.5], [0.12, f * 1.06], [1.3, f * 0.72]]);
      gust(b, [[0, 0], [0.07, 1], [0.4, 0.5], [1.5, 0]], "lowpass", [[0, 420], [0.4, 230], [1.5, 80]], 0.7, hard);
      grains(b, 0.16, 1.8, 30, 160, 720, 0.85, g, 1.5, 0.06);
      bolts(b, 0.25, 1.5, 6, 0.4, g);
    },
  },
  "missile.bitaxi": {
    bus: "effects", takes: 1, ms: 1500, level: -0.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(2, g);
      thud(b, 0, 132, 52, 0.6, 1.2, hard);
      gust(b, [[0, 0], [0.012, 0.9], [0.14, 0.4], [0.5, 0]], "lowpass", [[0, 900], [0.5, 180]], 0.7, hard);
      skin(b, 0.004, 98, 1, hard);
      for (let i = 0; i < 9; i++) tock(b, 0.04 + 0.1 * i * b.between(0.6, 1.2), 560 * 0.92 ** i, 0.7 - i * 0.05, g);
      grains(b, 0.05, 1.1, 20, 500, 1600, 0.5, g, 1.8, 0.02);
    },
  },
} as const satisfies Record<string, Drawn>;

/** An edge that stops in bone: all of it at once, and nothing rings on. */
function chop(b: Bench, at: number, loud: number, out: AudioNode): void {
  thud(b, at, 220, 120, 0.07, 0.8 * loud, out);
  gust(b, [[at, 0], [at + 0.002, 1.5 * loud], [at + 0.024, 0.8 * loud], [at + 0.04, 0]], "bandpass", [[at, 2300], [at + 0.04, 900]], 0.8, out);
  strike(b, at + 0.001, 0.9 * loud, { freq: 310, ratios: [1, 2.2, 3.7], ring: 0.05, secs: 0.09, hard: 0.6 }, out);
}

export type Blow = keyof typeof STRIKES;
/** With each weapon, whose blow it is heard as where a people has none of its own. */
const FIRST: Readonly<Record<Weapon, Blow>> = { ram: "ram.melk", hammer: "hammer.melk", saw: "saw.melk", press: "press.melk", guillotine: "guillotine.melk", weight: "weight.melk", lance: "lance.bitaxi", drill: "drill.melk", blade: "blade.bitaxi", shears: "shears.bitaxi", missile: "missile.melk" };
export const blowOf = (weapon: Weapon, people: People): Blow => (`${weapon}.${people}` in STRIKES ? (`${weapon}.${people}` as Blow) : FIRST[weapon]);

// What takes something of hers, felt through what she holds it with, or along her side.
export const TAKING = {
  /** Thrown on its chain; it bites; and it hauls. */
  hook: {
    bus: "effects", takes: 1, ms: 1200, level: -4,
    draw: (b, _take, out) => {
      const g = near(b, 0.25, out);
      strike(b, 0, 1, { freq: 148, ratios: PLATE, ring: 0.35, secs: 0.5, hard: 0.36 }, g);
      thud(b, 0, 130, 62, 0.16, 0.6, g);
      hit(b, "chain", 0, 0.14, 0.9, g);
      hit(b, "chain", 0, 0.38, 1, g, 1.12);
      grind(b, [[0.2, 62], [0.95, 96]], [[0.2, 0], [0.4, 0.5], [0.8, 0.6], [0.95, 0]], g);
    },
  },
  /** Nothing touches it, and it goes: a pull that hums, and iron on iron. */
  magnet: {
    bus: "effects", takes: 1, ms: 1200, level: -4,
    draw: (b, _take, out) => {
      const g = near(b, 0.25, out), pull = b.gain(0, g);
      line(pull.gain, [[0, 0], [0.5, 0.5], [0.72, 0.9], [0.74, 0]]);
      for (const [f, l] of [[98, 0.4], [147, 0.4], [196, 0.2], [294, 0.14]] as const) line(b.osc("sawtooth", f, 0, 0.75, b.filter("lowpass", 520, 0.6, b.gain(l, pull))).frequency, [[0, f], [0.72, f * 1.12]]);
      strike(b, 0.73, 1, { freq: 82, ratios: PLATE, ring: 0.4, secs: 0.45, hard: 0.26 }, g);
      thud(b, 0.73, 120, 48, 0.28, 0.9, g);
    },
  },
  /** A long lip under it, and it slides off its rack into somebody else's hold. */
  scoop: {
    bus: "effects", takes: 1, ms: 1200, level: -4,
    draw: (b, _take, out) => {
      const g = near(b, 0.25, out);
      grind(b, [[0, 130], [0.5, 104], [0.62, 90]], [[0, 0], [0.08, 0.6], [0.5, 0.7], [0.62, 0]], g);
      gust(b, [[0, 0], [0.1, 0.4], [0.6, 0]], "bandpass", [[0, 600], [0.6, 340]], 1.2, g);
      thud(b, 0.74, 128, 52, 0.26, 0.9, g);
      strike(b, 0.741, 0.6, { freq: 118, ratios: PLATE, ring: 0.3, secs: 0.4, hard: 0.24 }, g);
    },
  },
  /** Cables that take the weight, one after another. */
  net: {
    bus: "effects", takes: 1, ms: 1200, level: -9,
    draw: (b, _take, out) => {
      const g = near(b, 0.25, out);
      thud(b, 0, 118, 66, 0.24, 0.6, g);
      for (const [i, n] of [38, 45, 41, 50, 43, 48, 36].entries()) hit(b, "wire", n, 0.02 + i * 0.045, 0.8 - i * 0.06, g);
      stretch(b, 0.08, 0.6, [[0, 210], [0.6, 330]], [[0, 20], [0.35, 110], [0.6, 14]], 0.5, g);
    },
  },
  /** A loop of cable, tighter, and tighter, and it holds. */
  noose: {
    bus: "effects", takes: 1, ms: 1200, level: -4,
    draw: (b, _take, out) => {
      const g = near(b, 0.2, out);
      gust(b, [[0, 0], [0.05, 0.4], [0.3, 0.1], [0.32, 0]], "bandpass", [[0, 1300], [0.32, 700]], 2, g);
      stretch(b, 0.1, 0.72, [[0, 240], [0.72, 560]], [[0, 26], [0.6, 190], [0.7, 60], [0.72, 8]], 0.85, g);
      thud(b, 0.82, 126, 70, 0.2, 0.95, g);
      hit(b, "wire", 45, 0.82, 0.6, g);
    },
  },
  /** What creeps through the dark toward her: a low double pulse. How near it is, is said by how loud and how often. */
  creeps: {
    bus: "effects", takes: 1, ms: 900, level: -8,
    draw: (b, _take, out) => {
      const g = near(b, 0.35, out);
      thud(b, 0.01, 74, 55, 0.26, 0.9, g);
      thud(b, 0.2, 66, 49, 0.36, 0.65, g);
    },
  },
} as const satisfies Record<Takes | "creeps", Drawn>;
