// The places the fights stand in, one line a spot: which fights stand there, whose country it lies in (its sky, its far
// skyline, its inks and the flat picture a page with no 3D draws), what she rides, and where everybody's feet are. The
// layout (table.tsx, phone/table.ts) reads it through shape.tsx `SET`, the stage by the fight's backdrop, and the page
// fetches a spot's set ahead of the fight by it (sets-ahead.ts). A fight with no line stands in its act's own place.
//
// A spot's set is `skin/spots/<its id>.ts`, found by that name (skin/sets.ts): a new spot is one line here and one file
// there, or one line that names another's set (`set`) for the same place at another hour. A line whose file is not written yet stands in its country's near set, at the line's own levels.

import type { SetLevels, Share } from "./shape.tsx";

/** Whose sky, skyline and inks: the place a fight of the act stands in with no spot of its own. */
export type Country = "holy-ground" | "no-mans-land" | "deep-end" | "last-park" | "undercity";

export type Spot = SetLevels & {
  readonly in: Country;
  /** The fights that stand here, by their keys in the story. */
  readonly fights: readonly string[];
  /** Whose set it is, where it is another spot's at another hour, or that place broken: the set knows which by `k.id`. */
  readonly set?: string;
  /** The thing under her wheels. No two sets of an act have her ride the same. */
  readonly rides: string;
  /** The hour, weather and light, by its name in skin/hours.ts. */
  readonly hour: string;
  /** Where the sign of the spot's trick stands, on the thing the trick is done to. */
  readonly sign: Share;
  /** What moves here, by the names spot-play.ts `play` takes. */
  readonly moves: readonly string[];
};

export const SPOTS = {
  // The Bell Tower: the great cracked bell in the open top of the tower, and the ramp of old bells down from it.
  bells: { in: "holy-ground", fights: ["a1-bells"], rides: "the lip of a ramp of old bells", hour: "windy-dusk", hero: { x: 0.165, y: 0.588 }, floor: 0.733, perches: [{ x: 0.86, y: 0.676 }], sign: { x: 0.395, y: 0.3 }, moves: ["great-bell", "bell-1", "bell-2", "bell-3", "fall-1", "fall-2", "fall-3"] },
} as const satisfies Readonly<Record<string, Spot>>;

export type SpotId = keyof typeof SPOTS;

export const SPOT_IDS = Object.keys(SPOTS) as SpotId[];
export const spotOf = (id: SpotId): Spot => SPOTS[id];

const BY_FIGHT: ReadonlyMap<string, SpotId> = new Map(SPOT_IDS.flatMap((id) => spotOf(id).fights.map((f) => [f, id] as const)));

/** The spot a fight has of its own, by the fight's key in the story ("a1-bells"), or null. */
export const spotOfFight = (key: string): SpotId | null => BY_FIGHT.get(key) ?? null;

const PLATE = "spot/";
/** A spot's backdrop key (`StageScene.backdrop`), and the spot of one. */
export const plateOfSpot = (id: SpotId): string => PLATE + id;
export function spotOfPlate(key: string): SpotId | null {
  const id = key.startsWith(PLATE) ? key.slice(PLATE.length) : "";
  return id in SPOTS ? (id as SpotId) : null;
}
