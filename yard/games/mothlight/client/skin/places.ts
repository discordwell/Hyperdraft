// Where else a fight can go on than under its act's sky. Who stands there says so: a foe's body names its place (foes.ts),
// and a fight whose next foes belong somewhere else goes there as the last of these falls.

import type * as THREE from "three";
import type { Skies } from "./night.ts";
import { makeBelly } from "./belly.ts";

export type Place = "belly";

/** What a place is told of a frame. */
export type Within = {
  readonly time: number; readonly half: number; readonly ground: number; readonly eye: THREE.Vector3;
  /** The two lights that carry far enough to show its walls: Pip's lantern, and the strongest of the rest. */
  readonly lights: readonly { readonly x: number; readonly y: number; readonly z: number; readonly power: number; readonly reach: number; readonly color: THREE.Color }[];
  /** 0 to 1: every light but the last put out. */
  readonly dark: number;
};

/** A place, ready to stand where the shore stands: `root` over the water and mirrored in it, `back` behind everything. */
export type Elsewhere = {
  readonly skies: Skies;
  readonly root: THREE.Group;
  readonly back: THREE.Mesh;
  /** What closes over the picture on the way there and back, before everything else. `way` runs from 0, outside, by 1, all dark but the lantern's flame, to 2, within. */
  readonly gate: THREE.Mesh;
  pass(way: number, half: number, lamp: { readonly x: number; readonly y: number } | null, time: number): void;
  set(f: Within): void;
};

export const PLACES: Readonly<Record<Place, () => Elsewhere>> = { belly: makeBelly };

/** How long the way there takes, and at what share of it all is dark and the one place becomes the other. */
export const PASSAGE = { ms: 1500, dark: 0.46, wait: 120 } as const;

/** How far along the way a passage is, `t` ms after it began: 0 to 2, and down again on the way out. */
export function wayAt(t: number, into: boolean): number {
  const u = Math.min(1, Math.max(0, (t - PASSAGE.wait) / PASSAGE.ms)), ease = (x: number) => x * x * (3 - 2 * x);
  const way = u < PASSAGE.dark ? ease(Math.min(1, u / (PASSAGE.dark - 0.05))) : 1 + ease(Math.max(0, (u - PASSAGE.dark - 0.05) / (0.95 - PASSAGE.dark)));
  return into ? way : 2 - way;
}
