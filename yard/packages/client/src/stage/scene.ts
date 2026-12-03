// What the stage draws, as plain data the encounter screen hands it on every
// render: the plate, Augie, and each enemy in its slot. Rectangles are in the
// stage's own pixels (the stage region's top left is 0, 0).

import type { Point } from "../shared/layout/screens.ts";

export type StageActor = {
  readonly uid: number;
  /** The catalog id: an enemy id, or "augie". */
  readonly id: string;
  readonly role: string;
  readonly feet: Point;
  readonly height: number;
  readonly slotWidth: number;
};

export type StageScene = {
  readonly width: number;
  readonly height: number;
  readonly act: number;
  readonly caseId: string;
  readonly augie: { readonly feet: Point; readonly height: number };
  readonly enemies: readonly StageActor[];
  /** The pose Augie shows when a card is played (SPEC §8.2, theme/poses.ts). */
  readonly poseOfPlay: (cardUid: number) => string;
  readonly reducedMotion: boolean;
};
