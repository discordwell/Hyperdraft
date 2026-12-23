// Between the fights: her feet on the road, by what the act is made of; an act's map that comes up out of the leaf; and the
// opening's four pictures, each heard as it moves (pages/acts.ts `heard`: one table for the eye and the ear). Each of these is
// asked for by one word of the page's, so whatever happens in it is in the one sound, on the page's own times.

import { ACTS } from "../pages/acts.ts";
import type { Act } from "../pages/acts.ts";
import { GROWS_MS, SLEEPS } from "../pages/times.ts";
import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Take } from "./matter.ts";
import { leaf } from "./things.ts";

/** A foot in plate comes down: the heel, the ground under it, and the greave that follows. */
const foot = (t: Take, at: number, peak: number, floor: (at: number, peak: number) => void): void => {
  floor(at, peak);
  t.strike(at + 0.004, horn(t.vary(980, 0.08), 0.02), 0.22 * peak, 0.0006, 0.4);
  t.strike(at + t.between(0.045, 0.06), plate(t.vary(690, 0.08), 0.024), 0.24 * peak, 0.0008, 0.4);
};
const onLeaves = (t: Take) => (at: number, peak: number): void => {
  t.strike(at, ground(t.vary(92, 0.08)), 0.7 * peak, 0.006, 0.4);
  t.grains(Math.max(0, at - 0.012), 0.13, { rate: 1300, f: [1300, 4100], peak: 0.8 * peak, shape: (u) => swell(u, 0.15, 0.75) });
};
const onStone = (t: Take) => (at: number, peak: number): void => {
  t.strike(at, [...ground(t.vary(148, 0.06)), { f: 620, t: 0.03, a: 0.5 }, { f: 1340, t: 0.018, a: 0.35 }], peak, 0.0016, 0.4);
  t.grains(at + 0.006, 0.07, { rate: 700, f: [1900, 4400], peak: 0.25 * peak, shape: (u) => (1 - u) ** 2 });
};
const onShell = (t: Take) => (at: number, peak: number): void => {
  t.strike(at, hollow(t.vary(122, 0.06), 0.12), peak, 0.0024, 0.3);
  t.strike(at + 0.002, plate(t.vary(560, 0.06), 0.03), 0.5 * peak, 0.0012, 0.4);
  t.thump(at, 66, 0.12, 0.4 * peak);
};
const onBoards = (t: Take) => (at: number, peak: number): void => {
  t.strike(at, timber(t.vary(108, 0.06), 0.11), peak, 0.0034, 0.3);
  t.thump(at, 72, 0.12, 0.6 * peak);
};

/** What each word of the opening's pictures is (pages/acts.ts). */
const HEARD: Readonly<Record<Act["heard"][number][1], (t: Take, at: number, k: number) => void>> = {
  /** Oak on iron. The first time it falls to, the second it is let open. */
  door: (t, at, k) => {
    if (k === 0) {
      t.creak(at - 0.24, 0.22, { slips: [30, 118], body: timber(330, 0.05), peak: 0.4, rise: 0.6, fall: 0.1, loose: 0.3 });
      t.strike(at, timber(84, 0.24), 1.3, 0.004, 0.3);
      t.strike(at + 0.004, timber(196, 0.12), 0.7, 0.002, 0.4);
      t.thump(at, 58, 0.34, 1);
    } else t.creak(at, 0.42, { slips: [64, 21], body: timber(290, 0.06), peak: 0.8, rise: 0.12, fall: 0.5, loose: 0.3 });
  },
  /** Iron, small and thick: dropped on its ring it swings, and the key goes round in it twice. */
  lock: (t, at, k) => {
    const iron = (when: number, f: number, peak: number): void => t.strike(when, [{ f: t.vary(f, 0.04), t: 0.05, a: 1 }, { f: f * 2.32, t: 0.035, a: 0.6 }, { f: f * 4.1, t: 0.02, a: 0.35 }], peak, 0.0006, 0.4);
    if (k === 0) {
      iron(at, 720, 0.8);
      for (const [when, a] of [[0.24, 0.5], [0.4, 0.32], [0.53, 0.2], [0.66, 0.12]] as const) { t.creak(at + when - 0.05, 0.07, { slips: [90, 150], body: horn(1500, 0.012), peak: 0.3 * a }); iron(at + when, 910, a); }
    } else { iron(at, 980, 0.6); iron(at + 0.052, 760, 0.8); }
  },
  step: (t, at, k) => foot(t, at, 0.9 - 0.12 * k, onBoards(t)),
  /** She throws herself forward, with nothing on: linen, a bare knee, and the breath she takes for it. */
  reach: (t, at) => {
    t.band(at, 0.2, { f: [700, 2100], q: 0.7, peak: 0.5, shape: (u) => swell(u, 0.5, 0.3), rough: 0.6 });
    t.strike(at + 0.09, timber(128, 0.06), 0.5, 0.006, 0.2);
    t.breath(at + 0.03, 0.26, { into: true, peak: 0.5 });
  },
  /** A stout man in a good coat goes down on one knee. */
  bow: (t, at, k) => {
    t.band(at - 0.05, 0.16, { f: [1300 - 140 * k, 560], q: 0.6, peak: 0.42, shape: (u) => swell(u, 0.3, 0.5), rough: 0.7 });
    t.strike(at + 0.07, timber(t.vary(132 + 14 * k, 0.05), 0.06), 0.6, 0.005, 0.2);
  },
  /** The King's back: he draws his breath, and it runs on down him. */
  crack: (t, at) => {
    t.creak(at - 0.3, 0.32, { slips: [9, 34], body: hollow(76, 0.16), peak: 0.8, rise: 0.8, fall: 0.08 });
    for (let i = 0; i < 9; i++) t.crack(at + 0.34 * (i / 9) ** 0.8, { f: t.vary(360 - 20 * i, 0.12), bits: 5, spread: 0.06, peak: (0.5 + 0.06 * i) * t.between(0.7, 1), give: 1 });
    t.thump(at + 0.31, 44, 0.6, 1.1);
    t.grains(at + 0.1, 0.8, { rate: 900, f: [900, 3000], peak: 0.3, size: 0.0008, shape: (u) => (1 - u) ** 1.8 });
  },
  /** A stone on the builders' crane, that swings. */
  stone: (t, at) => {
    for (const [when, a] of [[0, 1], [0.34, 0.7], [0.66, 0.45]] as const) t.creak(at + when, 0.26, { slips: [22, 58], body: timber(410, 0.05), peak: 0.35 * a, rise: 0.4, fall: 0.4, loose: 0.35 });
  },
};
/** A picture of the opening: the leaf goes over, or only who is in it changes; and then what it does. */
const told = (picture: string, seconds: number) => fx(seconds * 1000, 1, 1, (t) => {
  const act = ACTS[picture]!, times = new Map<string, number>();
  if (act.same !== true) leaf(t, 0, 0.5, 0.42);
  for (const [ms, what] of act.heard) {
    // The second picture's door is let open and its key goes round; the first one's falls to.
    const k = (times.get(what) ?? (act.same === true && what !== "step" ? 1 : 0));
    HEARD[what](t, ms / 1000, k);
    times.set(what, k + 1);
  }
  t.trunks(-16);
}, "ui");

const GROWS = GROWS_MS / 1000;
export const ROAD = {
  "foot.wood": fx(220, -7, 4, (t) => foot(t, 0.012, 1, onLeaves(t))),
  "foot.stone": fx(200, -9, 4, (t) => foot(t, 0, 1, onStone(t))),
  "foot.shell": fx(240, -9, 4, (t) => foot(t, 0, 1, onShell(t))),
  /** Something small comes in on its own feet: five quick ones, 90 ms apart, as they are seen. */
  "patters": fx(520, -11, 4, (t) => {
    for (let k = 0; k < 5; k++) for (const [late, f] of [[0, 1180], [0.021, 1420]] as const) {
      t.strike(0.004 + 0.09 * k + late, horn(t.vary(f, 0.1), 0.016), (0.55 + 0.1 * k) * t.between(0.7, 1), 0.0006, 0.4);
      t.strike(0.004 + 0.09 * k + late, ground(t.vary(240, 0.08)), 0.1 + 0.02 * k, 0.002, 0.3);
    }
  }),

  // ---- an act's map, the first time it is seen: it grows from its foot up (pages/times.ts GROWS_MS) ----
  /** The beech: it goes up in the trunk, and then the leaves come out all over it. */
  "grows.wood": fx(1500, -1, 1, (t) => {
    leaf(t, 0, 0.5, 0.5);
    t.creak(0.1, GROWS * 0.8, { slips: [13, 74], body: timber(170, 0.09), peak: 0.9, rise: 0.4, fall: 0.25, loose: 0.3 });
    for (let i = 0; i < 6; i++) t.strike(0.16 + 0.1 * i, timber(t.vary(150 + 34 * i, 0.05), 0.07), 0.4, 0.002, 0.4);
    t.grains(0.3, 1, { rate: 1500, f: [1500, 4600], peak: 0.75, shape: (u) => swell(u, 0.55, 0.4) });
    t.trunks(-15);
  }, "ui"),
  /** The town: course on course, and each house a little smaller than the one below it. */
  "grows.town": fx(1400, 0, 1, (t) => {
    leaf(t, 0, 0.5, 0.5);
    for (let i = 0; i < 15; i++) {
      const u = i / 15, at = 0.08 + GROWS * u ** 0.85 + t.between(0, 0.015);
      t.strike(at, [...ground(t.vary(104 + 120 * u, 0.06)), { f: 560 + 420 * u, t: 0.03, a: 0.4 }], (0.95 - 0.5 * u) * t.between(0.7, 1), 0.0022, 0.4);
      if (i % 4 === 3) t.strike(at + 0.03, timber(t.vary(210 + 130 * u, 0.05), 0.06), 0.5 - 0.2 * u, 0.0016);
    }
    t.grains(0.1, GROWS, { rate: 600, f: [1300, 3400], peak: 0.25, shape: (u) => swell(u, 0.3, 0.5) });
    t.trunks(-16);
  }, "ui"),
  /** The King's back: it was there all the time, and moves. */
  "grows.king": fx(1700, 1, 1, (t) => {
    leaf(t, 0, 0.5, 0.45);
    t.creak(0.05, GROWS * 0.95, { slips: [8, 25], body: hollow(66, 0.2), peak: 1, rise: 0.5, fall: 0.3, loose: 0.25 });
    for (let i = 0; i < 5; i++) t.strike(0.18 + 0.16 * i, plate(t.vary(215 + 26 * i, 0.04), 0.09), 0.7 - 0.08 * i, 0.003, 0.3);
    t.thump(0.86, 46, 0.6, 1);
    t.trunks(-13);
  }, "ui"),

  /**
   * A night (pages/sleeper.tsx, on its own times): the wood falls in on itself and the fire goes down, and her back rises once,
   * and falls. The music has gone under it.
   */
  "sleeps": fx(1500, -5, 2, (t) => {
    const [up, down, sinks] = [(0.46 * SLEEPS.breath) / 1000, (0.54 * SLEEPS.breath) / 1000, SLEEPS.sinks / 1000];
    t.grains(0, sinks + 0.2, { rate: 260, f: [900, 3800], peak: 0.6, size: 0.0011, shape: (u) => (1 - u) ** 1.3 });
    t.strike(0.13, timber(176, 0.09), 0.7, 0.004, 0.5);
    t.strike(0.21, timber(232, 0.07), 0.4, 0.004, 0.5);
    t.grains(0.14, 0.4, { rate: 1100, f: [1500, 4600], peak: 0.3, shape: (u) => (1 - u) ** 2 });
    t.band(0.1, sinks, { f: [420, 130], q: 0.6, type: "low", peak: 0.35, rough: 0.6, shape: (u) => swell(u, 0.1, 0.85) });
    t.breath(0.06, up, { into: true, peak: 0.42 });
    t.breath(0.08 + up, down + 0.3, { peak: 0.75, voice: 0.12 });
  }),

  // ---- the opening ----
  "told.1": told("scene/open-1", 1.5),
  "told.2": told("scene/open-2", 1.3),
  "told.3": told("scene/open-3", 1.2),
  "told.4": told("scene/open-4", 1.9),
} as const;
