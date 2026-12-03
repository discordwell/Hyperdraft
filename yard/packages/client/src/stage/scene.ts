// What the stage draws, as plain data the encounter screen hands it on every
// render: the plate, Augie, and each enemy in its slot. Rectangles are in the
// stage's own pixels (the stage region's top left is 0, 0).

import type { Content, EncounterView, EnemyId, View } from "@yard/core";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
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
  /** The pose Augie shows when a card is played (SPEC §8.2, theme/poses.ts). Unused by the stage, which reads the card itself; kept for callers. */
  readonly poseOfPlay?: (cardUid: number) => string;
  readonly reducedMotion: boolean;
};

/**
 * The scene from one encounter layout: Augie and the presented View's enemies
 * in their slots, with names and roles from the newest encounter observation.
 */
export function sceneOf(layout: EncounterLayout, presented: NonNullable<View["encounter"]>, enc: EncounterView, act: number, content: Content, reducedMotion: boolean): StageScene {
  const stage = layout.stage;
  return {
    width: stage.w,
    height: stage.h,
    act,
    caseId: enc.case.id,
    augie: { feet: { x: layout.augie.feet.x - stage.x, y: layout.augie.feet.y - stage.y }, height: layout.augie.height },
    enemies: presented.enemies.map((e, i) => {
      const def = enc.enemies.find((x) => x.uid === e.uid)?.enemy;
      const role = def === undefined ? "minion" : (content.enemies[def as EnemyId]?.role ?? "minion");
      const feet = layout.enemyFeet[i] ?? { x: 0, y: 0 };
      return { uid: e.uid, id: def ?? "goon", role, feet: { x: feet.x - stage.x, y: feet.y - stage.y }, height: layout.personHeight, slotWidth: layout.enemySlots[i]?.w ?? 100 };
    }),
    reducedMotion,
  };
}
