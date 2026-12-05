// What the stage draws, as plain data the encounter screen hands it on every
// render: the picture behind the whole screen (mirrored for a reverse shot),
// whether it rains there, Augie at his step's spot in its pose, each enemy in
// its slot, the bystanders and the waiting figures (rule 184). Rectangles are
// in the canvas's pixels, which are the design box's (the canvas is the whole
// screen).

import type { AugiePose, Content, EncounterView, EnemyId, Facing, View } from "@yard/core";
import type { PresentedStage } from "../shared/app/stage.ts";
import { catalogRow, drawnPose, plateKeyOf, rainsOn } from "../shared/assets/resolve.ts";
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import { enemyShare, personShare } from "../shared/layout/figures.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";
import { UPSTAGE, markLift, markX, standAt } from "../shared/layout/stand.ts";

export type StageActor = {
  readonly uid: number;
  /** The catalog id: the figure it is drawn as (an enemy id, or a cast figure's), or "augie". */
  readonly id: string;
  readonly role: string;
  readonly feet: Point;
  /** The figure's idle height on screen (the layout's `enemyHeights`, its story size), before a crowded row's fit. */
  readonly height: number;
  readonly slotWidth: number;
};

/** A bystander (rule 184): in the picture, a step upstage of the fight, never in it. */
export type StagePerson = { readonly key: string; readonly who: string; readonly name: string; readonly feet: Point; readonly height: number };

/** An enemy of a wave still to come, standing where it waits (rule 184); `due` while its wave's tell shows (rule 179). */
export type StageWaiting = { readonly key: string; readonly wave: number; readonly id: string; readonly role: string; readonly name: string; readonly cast: string | null; readonly feet: Point; readonly height: number; readonly due: boolean };

export type StageScene = {
  readonly width: number;
  readonly height: number;
  readonly act: number;
  readonly caseId: string;
  /** The background's catalog key: the picture the stage stands on now, or, without its art row, the case's own or its act's. */
  readonly plateKey: string;
  /** The reverse shot: the plate drawn flipped left to right (encounter v2 2.6). */
  readonly mirror: boolean;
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
  /** The fight line the enemies' feet stand on. */
  readonly floor: number;
  /** Augie at the spot of the step he last worked, in its pose (encounter v2 2.6; ui-v2 D14). */
  /** His pose as drawn: the step's, or its left-facing painting ("lips.left") where the step faces left and the art has it. */
  readonly augie: { readonly feet: Point; readonly height: number; readonly pose: string };
  readonly enemies: readonly StageActor[];
  readonly people: readonly StagePerson[];
  readonly waiting: readonly StageWaiting[];
  readonly reducedMotion: boolean;
};

export type SceneInput = {
  readonly layout: EncounterLayout;
  readonly presented: NonNullable<View["encounter"]>;
  readonly enc: EncounterView;
  readonly act: number;
  readonly content: Content;
  readonly reducedMotion: boolean;
  /** An enemy's kind (a dying one's included). */
  readonly kindOf: (uid: number) => string | null;
  /** The figure it is drawn as: the person its cast shows (art top-up 3), else its kind (EncounterModel `drawnAs`). */
  readonly drawnAs: (uid: number) => string | null;
  /** The pose of Augie's step as presented, and the way it faces (core StepView.faces). */
  readonly pose: AugiePose;
  readonly faces: Facing;
  /** The stage as presented (shared/app/stage.ts); null before an encounter's first observation. */
  readonly stage: PresentedStage | null;
};

/**
 * The bystanders and the waiting figures as the stage stands them: a step upstage of the fight line, at their spots,
 * smaller as the picture's perspective makes them (layout/stand.ts). The stage draws them and the screen lays their
 * tooltips, the tell and the line over the same places.
 */
export function standersOf(layout: EncounterLayout, stage: Pick<PresentedStage, "people" | "waiting">, content: Content): { readonly people: readonly StagePerson[]; readonly waiting: readonly StageWaiting[] } {
  const upstage = (at: Parameters<typeof standAt>[1], share: number) => {
    const s = standAt(layout.picture, at, UPSTAGE);
    return { feet: { x: s.x, y: s.y }, height: layout.figureH * share * s.scale };
  };
  const waves = new Map<number, number>();
  // A wave's figures wait at one spot; side by side there, half a figure apart, so each is seen.
  const together = (w: PresentedStage["waiting"][number]) => stage.waiting.filter((x) => x.wave === w.wave && markX(x.at) === markX(w.at) && markLift(x.at) === markLift(w.at)).length;
  return {
    people: stage.people.map((p) => ({ key: `p:${p.who}`, who: p.who, name: p.name, ...upstage(p.at, personShare(p.who)) })),
    waiting: stage.waiting.map((w) => {
      const n = waves.get(w.wave) ?? 0;
      waves.set(w.wave, n + 1);
      const at = upstage(w.at, enemyShare(content, w.enemy));
      const spread = (n - (together(w) - 1) / 2) * 0.36 * at.height;
      return { key: `w:${w.wave}:${n}`, wave: w.wave, id: w.enemy, role: content.enemies[w.enemy]?.role ?? "minion", name: w.cast ?? w.name, cast: w.cast, due: w.due, feet: { x: at.feet.x + spread, y: at.feet.y }, height: at.height };
    }),
  };
}

/**
 * The scene from one encounter layout: Augie at his spot and the presented View's enemies in their slots at the
 * layout's heights, each enemy's kind as the encounter model knows it and its role from content; the bystanders and
 * the waiting figures behind them (`standersOf`).
 */
export function sceneOf(i: SceneInput): StageScene {
  const { layout, presented, enc, act, content } = i;
  const place = i.stage?.place ?? enc.stage.place;
  const plateKey = catalogRow(place.plate) !== null ? place.plate : plateKeyOf(enc.case.id, act);
  const standers = standersOf(layout, i.stage ?? { people: enc.stage.people, waiting: enc.stage.waiting }, content);
  return {
    width: layout.backdrop.w,
    height: layout.backdrop.h,
    act,
    caseId: enc.case.id,
    plateKey,
    mirror: place.mirror,
    raining: rainsOn(plateKey),
    picture: layout.picture,
    unit: layout.unit,
    bandTop: layout.bottom.y,
    floor: layout.floor,
    augie: { feet: layout.augie.feet, height: layout.augie.height, pose: drawnPose(i.pose, i.faces) },
    enemies: presented.enemies.map((e, n) => {
      const def = i.kindOf(e.uid);
      const role = def === null ? "minion" : (content.enemies[def as EnemyId]?.role ?? "minion");
      return { uid: e.uid, id: i.drawnAs(e.uid) ?? def ?? "goon", role, feet: layout.enemyFeet[n] ?? { x: 0, y: 0 }, height: layout.enemyHeights[n] ?? layout.augie.height, slotWidth: layout.enemySlots[n]?.w ?? 100 };
    }),
    people: standers.people,
    waiting: standers.waiting,
    reducedMotion: i.reducedMotion,
  };
}
