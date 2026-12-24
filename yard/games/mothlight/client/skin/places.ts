// Where else a fight can go on than under its act's sky. Who stands there says so: a foe's body names its place (foes.ts),
// and a fight whose next foes belong somewhere else goes there as the last of these falls.

import type * as THREE from "three";
import type { Frame, Glow, Maps, Skies } from "./night.ts";
import type { Pen } from "./pen.ts";
import { makeBelly } from "./belly.ts";
import { makeEnd } from "./scenes/end.ts";

/** `home` is no fight's: the last page of a run won stands there (scenes/end.ts). */
export type Place = "belly" | "home";

/** What a place is told of a frame. */
export type Within = {
  readonly time: number; readonly half: number; readonly ground: number; readonly eye: THREE.Vector3;
  /** The two lights that carry far enough to show its walls: Pip's lantern, and the strongest of the rest. */
  readonly lights: readonly { readonly x: number; readonly y: number; readonly z: number; readonly power: number; readonly reach: number; readonly color: THREE.Color }[];
  /** 0 to 1: every light but the last put out. */
  readonly dark: number;
};

/** A lamp that burns over a place's water, from the water up, and how strong: it has its road there. `way`: where its beam goes over the sea. */
export type Lamp = { readonly at: THREE.Vector3; power: number; readonly way: THREE.Vector2; beam: number };
/** What a place that a page stands in is told before a frame: how long it has been there, in ms, where Pip's feet are on the glass, how much of the picture from its top the page leaves free, and where the water lay before it came. */
export type Arrives = { readonly ms: number; readonly time: number; readonly half: number; readonly feet: { readonly x: number; readonly y: number }; readonly free: number; readonly water: number };
/** From where it is seen then: the water on the glass, the eye and the moon (night.ts `Frame.view`), how much of the morning, how far Pip lifts his lantern, what of his light reaches the water, and what else lights it. */
export type Seen = { readonly ground: number; readonly view: NonNullable<Frame["view"]>; readonly dawn: number; readonly lifts: number; readonly pool: number; /** How far what stands before it hides Pip from the water. */ readonly hides: number; readonly glows: readonly Glow[] };

/** A place, ready to stand where the shore stands: `root` over the water and mirrored in it, `back` behind everything; null where the act's own sky stays. */
export type Elsewhere = {
  readonly skies: Skies;
  readonly root: THREE.Group;
  readonly back: THREE.Mesh | null;
  /** Where its fog begins, and where nothing is seen through it any more. */
  readonly air: readonly [near: number, far: number];
  /** What closes over the picture on the way there and back, before everything else. `way` runs from 0, outside, by 1, all dark but the lantern's flame, to 2, within. Null where nothing does. */
  readonly gate: THREE.Mesh | null;
  /** Builds the next piece of it; false: all of it is there. Without it, it was built whole. */
  grows?(): boolean;
  readonly lamps?: readonly Lamp[];
  /** What of it is too small to be made out in the water: the water's picture is drawn without. */
  readonly dry?: readonly THREE.Object3D[];
  comes?(f: Arrives): Seen;
  /** What flies about Pip's lantern there. */
  drifts?(pen: Pen, lamp: { readonly x: number; readonly y: number }, time: number): void;
  pass(way: number, half: number, lamp: { readonly x: number; readonly y: number } | null, time: number): void;
  set(f: Within): void;
};

export const PLACES: Readonly<Record<Place, (maps: Maps) => Elsewhere>> = { belly: makeBelly, home: makeEnd };

/** How long the way there takes, and at what share of it all is dark and the one place becomes the other. */
export const PASSAGE = { ms: 1500, dark: 0.46, wait: 120 } as const;

/** How far along the way a passage is, `t` ms after it began: 0 to 2, and down again on the way out. */
export function wayAt(t: number, into: boolean): number {
  const u = Math.min(1, Math.max(0, (t - PASSAGE.wait) / PASSAGE.ms)), ease = (x: number) => x * x * (3 - 2 * x);
  const way = u < PASSAGE.dark ? ease(Math.min(1, u / (PASSAGE.dark - 0.05))) : 1 + ease(Math.max(0, (u - PASSAGE.dark - 0.05) / (0.95 - PASSAGE.dark)));
  return into ? way : 2 - way;
}
