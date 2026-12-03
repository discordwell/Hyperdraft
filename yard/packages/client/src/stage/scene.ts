// What the stage draws, as plain data the encounter screen hands it on every
// render: the picture behind the whole screen, whether it rains there, Augie,
// and each enemy in its slot. Rectangles are in the canvas's pixels, which are
// the design box's (the canvas is the whole screen).

import type { Content, EncounterView, EnemyId, View } from "@yard/core";
import { plateKeyOf, rainsOn } from "../shared/assets/resolve.ts";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";

export type StageActor = {
  readonly uid: number;
  /** The catalog id: an enemy id, or "augie". */
  readonly id: string;
  readonly role: string;
  readonly feet: Point;
  /** The detective's idle height on screen; a figure's own height is its manifest share of `unit` (stage/actors.ts). */
  readonly height: number;
  readonly slotWidth: number;
};

export type StageScene = {
  readonly width: number;
  readonly height: number;
  readonly act: number;
  readonly caseId: string;
  /** The background's catalog key: the case's own picture, or its act's. */
  readonly plateKey: string;
  /**
   * Whether it rains there (the finals' manifest). owner 2026-12-03: "if you can do the rain effects for scenes where
   * it's raining I kinda dig it ... we just don't want rain all the time! Occasionally is good!"
   */
  readonly raining: boolean;
  /** The background picture's rectangle: the screen's width, its top at or above the screen's. */
  readonly picture: Rect;
  /** The picture's height: a stage unit, which every manifest height is a share of. */
  readonly unit: number;
  /** Where the bottom band (the hand, the window column, the clip) starts: the shade under it rises from here. */
  readonly bandTop: number;
  /** No enemy's head stands above this (the layout's `ceiling`, under the whole intent lane). */
  readonly ceiling: number;
  readonly augie: { readonly feet: Point; readonly height: number };
  readonly enemies: readonly StageActor[];
  readonly reducedMotion: boolean;
};

/**
 * The scene from one encounter layout: Augie and the presented View's enemies
 * in their slots, with names and roles from the newest encounter observation.
 */
export function sceneOf(layout: EncounterLayout, presented: NonNullable<View["encounter"]>, enc: EncounterView, act: number, content: Content, reducedMotion: boolean): StageScene {
  const plateKey = plateKeyOf(enc.case.id, act);
  return {
    width: layout.backdrop.w,
    height: layout.backdrop.h,
    act,
    caseId: enc.case.id,
    plateKey,
    raining: rainsOn(plateKey),
    picture: layout.picture,
    unit: layout.unit,
    bandTop: layout.bottom.y,
    ceiling: layout.ceiling,
    augie: { feet: layout.augie.feet, height: layout.augie.height },
    enemies: presented.enemies.map((e, i) => {
      const def = enc.enemies.find((x) => x.uid === e.uid)?.enemy;
      const role = def === undefined ? "minion" : (content.enemies[def as EnemyId]?.role ?? "minion");
      return { uid: e.uid, id: def ?? "goon", role, feet: layout.enemyFeet[i] ?? { x: 0, y: 0 }, height: layout.augie.height, slotWidth: layout.enemySlots[i]?.w ?? 100 };
    }),
    reducedMotion,
  };
}
