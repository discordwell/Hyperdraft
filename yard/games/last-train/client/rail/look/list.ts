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

const all = (n: number, left: number): Readonly<Record<number, number>> => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, left]));

const but = (cars: readonly string[], gone: number): readonly (string | null)[] => cars.map((k, i) => (i < gone ? null : k));
const left = (n: number, gone: number): Readonly<Record<number, number>> => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, i < gone ? 0 : 1]));
/** The first `n` carriages of a train go, one after another. */
const burns = (cars: readonly string[], n: number, ms: number): NonNullable<Shot["steps"]> =>
  Array.from({ length: n }, (_, i) => ({ beats: [{ beat: "scenery", cue: "burnUp", who: `car:${i + 1}`, ms }], then: { cars: but(cars, i + 1), alight: left(cars.length, i + 1) } }));

export const SHOTS: readonly Shot[] = [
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
