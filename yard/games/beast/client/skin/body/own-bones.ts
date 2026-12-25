// What some bodies out of a painting have that no man has: a coat that is a door, a mask on strands, a pool of tar, joints
// half way between two bones. Each kind is a file beside this one that asks for its bones by name, so a body without them is
// not touched. worn.ts builds them once and asks them once a frame, when the man's own bones stand.

import type * as THREE from "three";
import type { Stands } from "../../../../../packages/shell/src/cinema/figure/limbs.ts";
import { halves } from "./halves.ts";
import { leaf } from "./leaf.ts";
import { mask } from "./mask.ts";
import { slick } from "./slick.ts";

/** A body as its own pieces are given it. */
export type Wearing = {
  /** The man under it, whom the builder has told what they do (`SAYS` in each file). */
  readonly him: object;
  readonly model: THREE.Object3D;
  readonly bones: ReadonlyMap<string, THREE.Bone>;
  /** Where each bone rests, and where it is now, for these to change. */
  readonly rest: ReadonlyMap<string, Stands>;
  readonly now: ReadonlyMap<string, Stands>;
  /** His height in the file's metres. */
  readonly tall: number;
};
export type OwnBones = {
  /** Before what hangs on him is swung. */
  readonly moves?: () => void;
  /** Once it has swung. */
  readonly follows?: (time: number) => void;
  /** How large some of his bones are now, all ways or each way by itself. */
  readonly sizes?: () => Iterable<readonly [bone: string, size: number | readonly [number, number, number]]>;
};

export const ownBones = (it: Wearing): readonly OwnBones[] => [leaf, mask, slick, halves].flatMap((asks) => asks(it) ?? []);
