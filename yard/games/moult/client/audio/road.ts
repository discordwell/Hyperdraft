// Between the fights: her feet on the road, by what the act is made of; an act's map that comes up out of the leaf; and the
// pictures of the story, each heard as it moves (pages/acts.ts `heard`: one table for the eye and the ear). Each of these is
// asked for by one word of the page's, so whatever happens in it is in the one sound, on the page's own times.

import { ACTS } from "../pages/acts.ts";
import type { Act } from "../pages/acts.ts";
import { GROWS_MS, SLEEPS } from "../pages/times.ts";
import { fx, ground, hollow, horn, plate, swell, timber } from "./matter.ts";
import type { Take } from "./matter.ts";
import { leaf, skin } from "./things.ts";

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

type Hears = (t: Take, at: number, k: number) => void;
type Word = Act["heard"][number][1];
/** Iron, small and thick. */
const iron = (t: Take, at: number, f: number, peak: number): void => t.strike(at, [{ f: t.vary(f, 0.04), t: 0.05, a: 1 }, { f: f * 2.32, t: 0.035, a: 0.6 }, { f: f * 4.1, t: 0.02, a: 0.35 }], peak, 0.0006, 0.4);
/** An arm in a coat goes out. */
const sleeve = (t: Take, at: number, peak = 1): void => t.band(at, 0.2, { f: [800, 2200], q: 0.7, peak: 0.5 * peak, shape: (u) => swell(u, 0.45, 0.35), rough: 0.7 });
/** What each word of the opening's pictures is (pages/acts.ts); in a picture after it, what TOLD does not say otherwise of. */
const HEARD: Readonly<Record<Word, Hears>> = {
  /** Oak on iron. The first time it falls to, the second it is let open. */
  door: (t, at, k) => {
    if (k === 0) {
      t.creak(at - 0.24, 0.22, { slips: [30, 118], body: timber(330, 0.05), peak: 0.4, rise: 0.6, fall: 0.1, loose: 0.3 });
      t.strike(at, timber(84, 0.24), 1.3, 0.004, 0.3);
      t.strike(at + 0.004, timber(196, 0.12), 0.7, 0.002, 0.4);
      t.thump(at, 58, 0.34, 1);
    } else t.creak(at, 0.42, { slips: [64, 21], body: timber(290, 0.06), peak: 0.8, rise: 0.12, fall: 0.5, loose: 0.3 });
  },
  /** Dropped on its ring it swings, and the key goes round in it twice. */
  lock: (t, at, k) => {
    if (k === 0) {
      iron(t, at, 720, 0.8);
      for (const [when, a] of [[0.24, 0.5], [0.4, 0.32], [0.53, 0.2], [0.66, 0.12]] as const) { t.creak(at + when - 0.05, 0.07, { slips: [90, 150], body: horn(1500, 0.012), peak: 0.3 * a }); iron(t, at + when, 910, a); }
    } else { iron(t, at, 980, 0.6); iron(t, at + 0.052, 760, 0.8); }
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
  /** Pask's cart rolls up on a dirt road: grit under the tyres, the axle at each turn; and it stands, and what is on it shifts. */
  cart: (t, at) => {
    t.band(at - 0.04, 0.72, { type: "low", f: [230, 130], q: 0.8, peak: 0.8, rough: 0.9, shape: (u) => swell(u, 0.2, 0.25) });
    t.grains(at - 0.04, 0.7, { rate: 1100, f: [1200, 3600], peak: 0.45, shape: (u) => swell(u, 0.2, 0.25) });
    for (const [when, a] of [[0.05, 1], [0.34, 0.8]] as const) t.creak(at + when, 0.2, { slips: [24, 52], body: timber(430, 0.05), peak: 0.45 * a, rise: 0.4, fall: 0.4, loose: 0.35 });
    t.strike(at + 0.61, timber(118, 0.14), 0.9, 0.004, 0.4);
    t.thump(at + 0.61, 62, 0.2, 0.6);
    t.strike(at + 0.645, hollow(205, 0.12), 0.5, 0.002, 0.4);
  },
};
/** A picture of the opening: the leaf goes over, or only who is in it changes; and then what it does. */
const told = (picture: string, seconds: number) => fx(seconds * 1000, 6, 1, (t) => {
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

/** One picture goes off to the side and the next comes in behind it (pages/times.ts PASSES). */
const slip = (t: Take, at: number, dur: number, peak: number): void => {
  t.band(at, 0.8 * dur, { f: [700, 1600], q: 0.7, peak: 0.6 * peak, rough: 0.7, shape: (u) => swell(u, 0.4, 0.4) });
  t.strike(at + 0.8 * dur, skin(t.vary(260, 0.05), 0.04), 0.5 * peak, 0.004, 0.6);
};
/** The beetles before the cart, on leaves. */
const HAULS: Partial<Record<Word, Hears>> = {
  step: (t, at, k) => {
    for (const late of [0, 0.034]) { t.strike(at + late, horn(t.vary(860, 0.1), 0.018), 0.3, 0.0008, 0.4); t.strike(at + late, ground(t.vary(126, 0.08)), 0.5 - 0.08 * k, 0.005, 0.4); }
    t.grains(at, 0.1, { rate: 1100, f: [1300, 4000], peak: 0.35, shape: (u) => swell(u, 0.15, 0.7) });
  },
};
/** The pictures after the opening (pages/acts.ts), so many seconds long: whether a leaf turns to it or it passes in the frame of the one before; what is under a foot in it; and what a word is there that is something else than in the opening. */
const TOLD = {
  "sold-stag": [1.6, leaf, onLeaves, HAULS], "sold-wallfish": [1.6, leaf, onLeaves, HAULS], "sold-hornet": [1.6, leaf, onLeaves, HAULS], "sold-dor": [1.6, leaf, onLeaves, HAULS], "sold-forty-legs": [1.6, leaf, onLeaves, HAULS],
  // The wing case goes up on its hinge, a little too far, and lies back.
  "loy-stag": [1.4, slip, onLeaves, { reach: (t, at) => sleeve(t, at), door: (t, at) => {
    t.creak(at - 0.14, 0.34, { slips: [28, 84], body: hollow(190, 0.07), peak: 0.7, rise: 0.4, fall: 0.2 });
    t.strike(at + 0.22, hollow(228, 0.1), 0.8, 0.0016);
    t.strike(at + 0.46, hollow(214, 0.08), 0.3, 0.002);
  } }],
  // His sleeve; and then his breath, with his head in it.
  "loy-wallfish": [1.3, slip, onLeaves, { reach: (t, at, k) => {
    if (k === 0) return sleeve(t, at);
    t.strike(at, hollow(150, 0.14), 0.7, 0.004);
    t.breath(at + 0.04, 0.38, { peak: 0.7, voice: 0.25 });
  } }],
  // Dry wings on a dead beast's back.
  "loy-hornet": [1.4, slip, onLeaves, { reach: (t, at, k) => {
    const a = k === 0 ? 1 : 0.6;
    t.band(at, 0.32, { f: [2700, 1500], q: 0.8, peak: 0.5 * a, rough: 0.9, shape: (u) => swell(u, 0.35, 0.5) });
    t.grains(at, 0.28, { rate: 1500, f: [2400, 5600], peak: 0.5 * a, shape: (u) => swell(u, 0.35, 0.5) });
    t.strike(at + 0.24, skin(340, 0.035), 0.5 * a, 0.003);
  } }],
  // He stands before the next one, and shifts his feet.
  "loy-dor": [1.2, slip, onLeaves, {}], "loy-forty-legs": [1.2, slip, onLeaves, {}],
  "loy-nine": [1.2, leaf, onStone, {}], "loy-upholsterer": [1.2, leaf, onStone, {}], "loy-porter": [1.2, leaf, onStone, {}],
  // The lid goes up, and falls back on its hinge.
  "loy-robber": [1.5, leaf, onStone, { door: (t, at) => {
    t.creak(at - 0.03, 0.36, { slips: [22, 70], body: hollow(168, 0.1), peak: 0.8, rise: 0.4, fall: 0.2, loose: 0.3 });
    t.strike(at + 0.33, hollow(146, 0.16), 1, 0.003);
    t.thump(at + 0.33, 64, 0.18, 0.5);
  }, lock: (t, at) => iron(t, at + 0.06, 1040, 0.45) }],
  // Up through the collar, out of breath, and he settles in it.
  "loy-victualler": [1.4, leaf, onStone, { reach: (t, at) => { sleeve(t, at); t.breath(at + 0.16, 0.36, { peak: 0.8, voice: 0.15 }); }, step: (t, at) => t.strike(at + 0.09, hollow(124, 0.14), 0.9, 0.004) }],
  // She holds the key out, and the others swing at her belt.
  "hasp": [1.5, slip, onStone, { reach: (t, at) => sleeve(t, at), lock: (t, at) => {
    for (const [when, a] of [[0, 1], [0.05, 0.6], [0.12, 0.45], [0.36, 0.6], [0.41, 0.4], [0.68, 0.3], [0.73, 0.18]] as const) iron(t, at + when, t.between(1250, 1900), a);
  } }],
  "acres": [1.2, slip, onShell, {}],
  // The bar comes down, hops, and lies; a key; and the door stands open by a hand.
  "door": [1.5, leaf, onShell, { stone: (t, at) => {
    for (const [when, a] of [[0.03, 1], [0.24, 0.35]] as const) { t.strike(at + when, timber(94, 0.2), 1.2 * a, 0.004, 0.4); t.strike(at + when + 0.004, timber(236, 0.1), 0.6 * a, 0.002, 0.4); t.thump(at + when, 58, 0.26, 0.9 * a); }
  }, lock: (t, at) => HEARD.lock(t, at, 1), door: (t, at) => HEARD.door(t, at, 1) }],
  // The King, with nothing on.
  "king-out": [1.4, leaf, onShell, { step: (t, at, k) => {
    t.strike(at, ground(t.vary(82, 0.05)), 0.9 - 0.1 * k, 0.009, 0.3);
    t.thump(at, 54, 0.16, 0.7);
    t.wet(at + 0.015, 0.13, { f: [520, 1150], peak: 0.4, bubbles: 2 });
  } }],
  "gone-off": [1.2, slip, onStone, {}],
} as const satisfies Readonly<Record<string, readonly [seconds: number, comes: (t: Take, at: number, dur: number, peak: number) => void, floor: (t: Take) => (at: number, peak: number) => void, own: Partial<Record<Word, Hears>>]>>;
const acted = (id: keyof typeof TOLD) => fx(TOLD[id][0] * 1000, 6, 1, (t) => {
  const [, comes, floor, own] = TOLD[id], times = new Map<Word, number>(), hears: Partial<Record<Word, Hears>> = own;
  comes(t, 0, 0.5, 0.42);
  for (const [ms, what] of ACTS[`scene/${id}`]!.heard) {
    const k = times.get(what) ?? 0;
    if (hears[what] !== undefined) hears[what](t, ms / 1000, k);
    else if (what === "step") foot(t, ms / 1000, 0.9 - 0.12 * k, floor(t));
    else HEARD[what](t, ms / 1000, k);
    times.set(what, k + 1);
  }
  t.trunks(-16);
}, "ui");
const PICTURES = Object.fromEntries(Object.keys(TOLD).map((id) => [`told.${id}`, acted(id as keyof typeof TOLD)])) as Readonly<Record<`told.${keyof typeof TOLD}`, ReturnType<typeof acted>>>;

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
  // ---- between the acts, and at the end ----
  ...PICTURES,
} as const;
