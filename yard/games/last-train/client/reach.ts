// How far a foe's picture reaches from where it stands. A figure stands by its feet, and they are seldom under the middle
// of its picture: a bull's lantern is all on one side of him, a dancer's lifted boot on the other.

import type { StageFigure } from "../../../packages/shell/src/game.ts";
import { paintedFacing } from "./rail/ride.ts";
import STANDS from "./rail/stands.json" with { type: "json" };
import { SIZES } from "./sizes.tsx";

const FEET = STANDS.feet as Readonly<Record<string, Readonly<Record<string, number>>>>;

/** From its feet to its picture's sides at rest, in shares of its width. */
export type Reach = { readonly left: number; readonly right: number };

/** A foe's reach as the stage draws it where it `faces`; one with no picture stands on its middle. */
export function reachOf(art: string, faces: StageFigure["faces"]): Reach {
  const id = art.replace(/^enemy\//, "");
  const box = SIZES[`char.${id}.idle`]?.box;
  const feet = FEET[id]?.["idle"];
  if (box === undefined || feet === undefined) return { left: 0.5, right: 0.5 };
  const [before, behind] = [(feet - box[0]) / (box[2] - box[0]), (box[2] - feet) / (box[2] - box[0])];
  const painted = paintedFacing(art, "idle");
  return painted === null || painted === faces ? { left: before, right: behind } : { left: behind, right: before };
}
