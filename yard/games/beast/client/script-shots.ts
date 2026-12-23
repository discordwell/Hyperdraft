// The cuts of the camera the last room's two scenes are told in (content/act3/script.ts AFTER_FIVE and CLOSING): which part
// of the stage each line is seen in and where it stands there. Read by the scene (table.tsx `sceneWith`), which cuts the
// stage's own picture to it (packages/shell/src/game.ts `Shot`), and by the lines over it (script-stage.tsx). No React here.

import type { Point, Rect, Shot } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { foeId } from "../content/act3/index.ts";
import { CAGE } from "../mechanics/types.ts";
import type { GateStage } from "../mechanics/types.ts";
import { linesAt, sceneAt } from "./script-lines.ts";
import type { BeastObs, Model } from "./shape.tsx";
import { HERO } from "./shape.tsx";

/** Where the script stands on the page: the turn whose lines are on, and the line of a scene the replay waits on, or null. */
export type ScriptNow = { readonly turn: number | null; readonly held: { readonly turn: number; readonly line: number } | null };

/** The script as the page tells it now, or null off it. As a turn ends its lines go, and the next turn's come as they are told. */
export function scriptNow(m: Pick<Model, "obs" | "shown" | "told"> & { readonly shell: Pick<Model["shell"], "replayKind"> }): ScriptNow | null {
  const o: BeastObs | null = m.shown ?? m.obs;
  const cage = o !== null && o.screen.view === "encounter" ? (o.screen.mech?.[CAGE] as { readonly gate?: { readonly stage: GateStage; readonly turn: number } } | undefined) : undefined;
  const turn = cage?.gate?.stage === "script" ? cage.gate.turn : null;
  const told = m.told?.script;
  if (told === undefined) return turn === null ? null : { turn: m.shell.replayKind === "other" ? null : turn, held: null };
  const inScene = told.line < sceneAt(told.turn).length;
  if (told.over !== true && inScene) return { turn: null, held: { turn: told.turn, line: told.line } };
  return { turn: inScene && linesAt(told.turn, true).length > 0 ? null : told.turn, held: null };
}

/** Nothing of the script moves or holds: motion off, and Instant. */
export const scriptStill = (settings: Model["shell"]["settings"]): boolean => levelOf(settings.motion) === "off" || speedFactor[settings.speed] === 0;

/** The laptop with Ruth at it, as the pack names it. */
export const AT_LAPTOP: string = foeId("terminal");

/** A line's cut, and where the line stands in it, on the page: right of who says it. */
export type Cut = { readonly shot: Shot; readonly line: Rect };

/** Who a cut may show: where he stands and how tall, on the page. */
type Stands = { readonly id: string; readonly feet: Point; readonly height: number };

/** A part of the stage `tall` high with `at` standing in it at these shares of its width and height. */
function partOf(stage: Rect, at: Point, tall: number, across: number, down: number): Rect {
  const h = tall, w = (tall * stage.w) / stage.h;
  return { x: at.x - stage.x - w * across, y: at.y - stage.y - h * down, w, h };
}

/** The cut the scene now waited on is told in: his face for what he says, and hers over the laptop for what she does. */
export function cutOf(m: Pick<Model, "obs" | "shown" | "told" | "shell">, stage: Rect, him: Stands | undefined, her: Stands | undefined): Cut | null {
  const held = scriptNow(m)?.held ?? null;
  if (held === null || scriptStill(m.shell.settings)) return null;
  const by = sceneAt(held.turn)[held.line]?.by;
  const line = (left: number, right: number): Rect => ({ x: stage.x + stage.w * left, y: stage.y + stage.h * 0.1, w: stage.w * (right - left), h: stage.h * 0.8 });
  if (by === "player" && him !== undefined) {
    const face = { x: him.feet.x + him.height * 0.115, y: him.feet.y - him.height * 0.76 };
    return { shot: { part: partOf(stage, face, him.height * 0.62, 0.3, 0.5), who: [HERO] }, line: line(0.5, 0.94) };
  }
  if (by === "keeper" && her !== undefined) {
    // The line stands behind her, off the lid: beside the lid it would be the machine that speaks.
    const face = { x: her.feet.x + her.height * 0.12, y: her.feet.y - her.height * 0.72 };
    return { shot: { part: partOf(stage, face, her.height * 0.78, 0.4, 0.48), who: [her.id] }, line: line(0.54, 0.95) };
  }
  return null;
}
