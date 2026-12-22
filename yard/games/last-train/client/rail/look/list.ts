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

export const SHOTS: readonly Shot[] = [
  { name: "plain-3", spec: { act: 1, cars: THREE } },
  { name: "plain-8", spec: { act: 2, cars: EIGHT } },
  { name: "fire-3", spec: { act: 1, cars: THREE, alight: { 1: 2, 2: 1, 3: 2 } } },
  { name: "near-3", spec: { act: 1, cars: THREE, alight: { 1: 2, 2: 1, 3: 2 } }, clip: [640, 130, 820, 330], sharp: 2 },
  { name: "near-8", spec: { act: 2, cars: EIGHT, alight: { 1: 2, 2: 1, 3: 2, 4: 2, 5: 2, 6: 1, 7: 1, 8: 2 } }, clip: [360, 190, 820, 260], sharp: 2 },
  { name: "fire-5", spec: { act: 3, cars: FIVE, alight: { 1: 2, 2: 2, 3: 1, 4: 2, 5: 1 } } },
  { name: "fire-8", spec: { act: 2, cars: EIGHT, alight: all(8, 2) } },
  { name: "fire-8-last", spec: { act: 1, cars: EIGHT, alight: all(8, 1) } },
];
