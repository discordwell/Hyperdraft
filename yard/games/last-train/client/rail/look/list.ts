// The pictures shots.ts takes: each a train, and for a moment the beats that play and when to look.

export type Shot = {
  readonly name: string;
  readonly spec: Readonly<Record<string, unknown>>;
  readonly phone?: boolean;
  /** The part of the page kept: left, top, width, height. */
  readonly clip?: readonly [number, number, number, number];
  readonly settle?: number;
  readonly steps?: readonly { readonly beats: readonly Readonly<Record<string, unknown>>[]; readonly then?: Readonly<Record<string, unknown>> }[];
  /** Ms after the beats start. */
  readonly at?: readonly number[];
  readonly cols?: number;
  readonly sharp?: number;
};

const THREE = ["hot_box", "steam_hammer", "brace"];
const FIVE = ["coal_shovel", "steam_hammer", "dining_car", "flywheel", "headbutt"];
const EIGHT = ["coal_shovel", "steam_hammer", "brace", "runaway_boiler", "headbutt", "mail_car", "scalding_jet", "dining_car"];

const DANCERS = [1, 2].map((uid) => ({ uid, kind: "gandy_dancer", place: { at: "ahead" } }));

const all = (n: number, left: number): Readonly<Record<number, number>> => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, left]));

const but = (cars: readonly string[], gone: number): readonly (string | null)[] => cars.map((k, i) => (i < gone ? null : k));
const left = (n: number, gone: number): Readonly<Record<number, number>> => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, i < gone ? 0 : 1]));
/** The first `n` carriages of a train go, one after another. */
const burns = (cars: readonly string[], n: number, ms: number): NonNullable<Shot["steps"]> =>
  Array.from({ length: n }, (_, i) => ({ beats: [{ beat: "scenery", cue: "burnUp", who: `car:${i + 1}`, ms }], then: { cars: but(cars, i + 1), alight: left(cars.length, i + 1) } }));

/** The lever at Wide open, and the train catching front to back. */
const wide = (n: number, ms: number): NonNullable<Shot["steps"]> => [
  { beats: [{ beat: "scenery", cue: "wide", ms: 340 }] },
  ...Array.from({ length: n }, (_, i) => ({ beats: [{ beat: "scenery", cue: "light", who: `car:${i + 1}`, ms }], then: { alight: Object.fromEntries(Array.from({ length: i + 1 }, (_, j) => [j + 1, 2])) } })),
  { beats: [{ beat: "scenery", cue: "highball", ms: 480 }] },
];

export const SHOTS: readonly Shot[] = [
  { name: "wide-5", spec: { act: 1, cars: FIVE, heat: 8 }, clip: [0, 0, 1728, 520], steps: wide(5, 80), at: [0, 67, 133, 200, 267, 333, 433, 533, 633, 733, 900, 1200, 1600, 2000], cols: 2 },
  { name: "wide-near", spec: { act: 2, cars: THREE, heat: 8 }, clip: [0, 0, 860, 440], steps: wide(3, 80), at: [67, 133, 200, 267, 333, 467, 733, 1300], cols: 2, sharp: 1 },
  { name: "cows-5", spec: { act: 1, cars: FIVE, cows: { 1: 1, 2: 2, 3: 3, 4: 5, 5: 9 } } },
  { name: "cows-near", spec: { act: 1, cars: FIVE, cows: { 1: 1, 2: 2, 3: 3, 4: 5, 5: 9 } }, clip: [440, 130, 1280, 330], sharp: 2 },
  { name: "cows-8", spec: { act: 2, cars: EIGHT, cows: { 1: 1, 2: 3, 4: 7, 5: 2, 7: 4, 8: 6 } } },
  { name: "cows-phone", phone: true, spec: { act: 1, cars: EIGHT, cows: { 1: 1, 2: 3, 4: 7, 5: 2, 7: 4, 8: 6 } } },
  { name: "cows-cab", spec: { act: 3, cars: [null, null, null], cab: 7 }, clip: [0, 100, 900, 400] },
  { name: "climb", spec: { act: 1, cars: FIVE, cows: { 4: 1 } }, clip: [480, 60, 1000, 440], steps: [{ beats: [{ beat: "scenery", cue: "cows", who: "car:3", ms: 160 }], then: { cows: { 3: 1, 4: 1 } } }, { beats: [{ beat: "scenery", cue: "cows", who: "car:4", ms: 160 }], then: { cows: { 3: 1, 4: 4 } } }], at: [33, 100, 200, 300, 400, 500, 600, 700, 900, 1200], cols: 2 },
  { name: "jump", spec: { act: 2, cars: ["hot_box", "steam_hammer", null], alight: { 1: 1, 2: 1 }, cows: { 1: 3 } }, clip: [300, 30, 1000, 440], steps: [
    { beats: [{ beat: "scenery", cue: "burnUp", who: "car:1", ms: 280 }], then: { cars: [null, "steam_hammer", null], alight: { 2: 1 }, cows: {} } },
    { beats: [{ beat: "scenery", cue: "cows", who: "car:2", ms: 60 }], then: { cows: { 2: 3 } } },
    { beats: [{ beat: "scenery", cue: "rest", ms: 700 }] },
    { beats: [{ beat: "scenery", cue: "burnUp", who: "car:2", ms: 280 }], then: { cars: [null, null, null], alight: {}, cows: {} } },
    { beats: [{ beat: "scenery", cue: "cab", ms: 60 }], then: { cab: 3 } },
  ], at: [0, 100, 233, 400, 500, 600, 700, 900, 1100, 1300, 1400, 1500, 1600, 1700, 1900, 2300], cols: 2 },
  { name: "leap", spec: { act: 1, cars: THREE, foes: DANCERS }, clip: [0, 60, 1000, 640], steps: [{ beats: [{ beat: "turn", who: "e1" }, { beat: "attack", who: "e1", at: ["engine"], hits: 1, swing: "blow", weight: "medium" }] }, { beats: [{ beat: "hit", who: "engine", amount: 6, blocked: false, by: "medium" }] }, { beats: [{ beat: "hold", ms: 300 }] }], at: [0, 133, 200, 267, 333, 400, 467, 533, 600, 700, 800, 900, 1000, 1100, 1200, 1400], cols: 4 },
  { name: "falls", spec: { act: 1, cars: THREE, foes: DANCERS }, clip: [0, 60, 1000, 640], steps: [{ beats: [{ beat: "hit", who: "e1", amount: 9, blocked: false, by: "medium" }] }, { beats: [{ beat: "defeat", who: "e1", how: "fall", weight: "medium" }], then: { foes: [DANCERS[1]] } }], at: [0, 67, 133, 200, 267, 333, 400, 500, 600, 700, 800, 900, 1000, 1200, 1400, 1700], cols: 4 },
  { name: "boards", spec: { act: 1, cars: THREE, foes: [{ uid: 1, kind: "rustler", place: { at: "alongside" } }] }, clip: [200, 0, 1000, 700], steps: [{ beats: [{ beat: "attack", who: "e1", at: ["engine"], hits: 1, swing: "blow", weight: "medium" }] }, { beats: [{ beat: "hit", who: "engine", amount: 6, blocked: false, by: "medium" }] }, { beats: [{ beat: "hold", ms: 150 }], then: { foes: [{ uid: 1, kind: "rustler", place: { at: "aboard", flatcar: 2 } }] } }, { beats: [{ beat: "hold", ms: 1200 }] }], at: [0, 133, 267, 333, 400, 467, 533, 600, 667, 733, 800, 867, 933, 1000, 1100, 1300], cols: 4 },
  { name: "still-5", spec: { act: 1, cars: FIVE, alight: { 1: 2, 3: 1, 4: 2 }, cows: { 2: 2, 3: 1, 4: 3, 5: 8 }, motion: "reduced" } },
  { name: "both-5", spec: { act: 3, cars: FIVE, alight: { 2: 2, 3: 1, 5: 2 }, cows: { 1: 2, 2: 3, 3: 1, 4: 7, 5: 5 } } },
  { name: "burn-1", spec: { act: 1, cars: THREE, alight: { 1: 2, 2: 1, 3: 2 } }, clip: [640, 60, 1080, 420], steps: [{ beats: [{ beat: "scenery", cue: "burnUp", who: "car:2", ms: 280 }], then: { cars: ["hot_box", null, "brace"], alight: { 1: 2, 3: 2 } } }], at: [0, 33, 67, 100, 167, 233, 333, 433, 567, 733, 933, 1200], cols: 2 },
  { name: "catch", spec: { act: 3, cars: FIVE }, clip: [480, 90, 1000, 400], steps: [{ beats: [{ beat: "scenery", cue: "light", who: "car:3", ms: 160 }], then: { alight: { 3: 2 } } }, { beats: [{ beat: "scenery", cue: "light", who: "car:4", ms: 160 }], then: { alight: { 3: 2, 4: 2 } } }], at: [0, 33, 67, 133, 200, 267, 367, 600], cols: 2 },
  { name: "phone-fire", phone: true, spec: { act: 1, cars: EIGHT, alight: { 1: 2, 2: 2, 3: 1, 4: 2, 5: 1, 6: 2 } } },
  { name: "phone-fire-3", phone: true, spec: { act: 2, cars: THREE, alight: { 1: 2, 2: 1 } } },
  { name: "burn-8", spec: { act: 2, cars: EIGHT, alight: all(8, 1) }, clip: [0, 30, 1728, 520], steps: burns(EIGHT, 8, 280), at: [0, 100, 380, 700, 1000, 1400, 1800, 2100, 2300, 2700, 3200, 4200], cols: 2 },
  { name: "plain-3", spec: { act: 1, cars: THREE } },
  { name: "plain-8", spec: { act: 2, cars: EIGHT } },
  { name: "fire-3", spec: { act: 1, cars: THREE, alight: { 1: 2, 2: 1, 3: 2 } } },
  { name: "near-3", spec: { act: 1, cars: THREE, alight: { 1: 2, 2: 1, 3: 2 } }, clip: [640, 130, 820, 330], sharp: 2 },
  { name: "near-8", spec: { act: 2, cars: EIGHT, alight: { 1: 2, 2: 1, 3: 2, 4: 2, 5: 2, 6: 1, 7: 1, 8: 2 } }, clip: [360, 190, 820, 260], sharp: 2 },
  { name: "fire-5", spec: { act: 3, cars: FIVE, alight: { 1: 2, 2: 2, 3: 1, 4: 2, 5: 1 } } },
  { name: "fire-8", spec: { act: 2, cars: EIGHT, alight: all(8, 2) } },
  { name: "fire-8-last", spec: { act: 1, cars: EIGHT, alight: all(8, 1) } },
];
