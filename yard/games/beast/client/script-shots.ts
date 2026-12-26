// The cuts of the camera the last room's two scenes are told in (content/act3/script.ts AFTER_FIVE and CLOSING): which part
// of the stage each line is seen in and where it stands there. Read by the scene (table.tsx `sceneWith`), which cuts the
// stage's own picture to it (packages/shell/src/game.ts `Shot`), and by the lines over it (script-stage.tsx). No React here.

import type { Point, Rect, Shot } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { foeId } from "../content/act3/index.ts";
import { CAGE } from "../mechanics/types.ts";
import type { GateStage } from "../mechanics/types.ts";
import { PREPARES } from "../content/act3/script.ts";
import { CLOSES_ON, heldAt, linesAt, sceneAt, turnHold } from "./script-lines.ts";
import type { BeastObs, ClosePart, Model } from "./shape.tsx";
import { HERO, RUTH_FIGURE } from "./shape.tsx";

/** Where the script stands on the page: the turn whose lines are on, and the line of a scene the replay waits on, or null; `waits`: it waits on the turn's own line, the machine's or what is typed on it (script-lines.ts `turnHold`). */
export type ScriptNow = { readonly turn: number | null; readonly held: { readonly turn: number; readonly line: number; readonly part: ClosePart } | null; readonly waits: boolean };

/** The turn of the last room's script an observation is in, or null. */
export function scriptTurn(o: BeastObs | null): number | null {
  const cage = o !== null && o.screen.view === "encounter" ? (o.screen.mech?.[CAGE] as { readonly gate?: { readonly stage: GateStage; readonly turn: number } } | undefined) : undefined;
  return cage?.gate?.stage === "script" ? cage.gate.turn : null;
}

/** The script as the page tells it now, or null off it. As a turn ends its lines go, and the next turn's come as they are told. */
export function scriptNow(m: Pick<Model, "obs" | "shown" | "told"> & { readonly shell: Pick<Model["shell"], "replayKind"> }): ScriptNow | null {
  const turn = scriptTurn(m.shown ?? m.obs);
  const told = m.told?.script;
  // The lines of the turn to prepare come as it ends.
  if (told === undefined) return turn === null ? null : { turn: m.shell.replayKind === "other" || turn === PREPARES ? null : turn, held: null, waits: false };
  const inScene = told.line < heldAt(told.turn);
  if (told.over !== true && inScene) return { turn: null, held: { turn: told.turn, line: told.line, part: told.part ?? "still" }, waits: false };
  return { turn: inScene && linesAt(told.turn, true).length > 0 ? null : told.turn, held: null, waits: told.over !== true && turnHold(told.turn, told.line, false) > 0 };
}

/** The line of a scene the replay waits on, or null: at Instant it waits on none. */
export const heldNow = (m: Pick<Model, "obs" | "shown" | "told" | "shell">): ScriptNow["held"] => (speedFactor[m.shell.settings.speed] === 0 ? null : (scriptNow(m)?.held ?? null));

/** The close, whose room is still but while her finger comes down: no figure moves, and nothing plays under it. */
export const closing = (m: Pick<Model, "obs" | "shown" | "told" | "shell">): ClosePart | null => {
  const held = heldNow(m);
  return held?.turn === CLOSES_ON ? held.part : null;
};

/** The computer Ruth sits down at, as the pack names it. */
export const AT_LAPTOP: string = foeId("terminal");

/** A cut, and where its line stands in it, on the page, right of who says it; null for her finger on the key, which nobody says a word of. */
export type Cut = { readonly shot: Shot; readonly line: Rect | null };

/** Ruth's finger on ENTER, a figure as large as the picture (skin/enter_key.ts): it stands off the stage's edge, for a cut alone. */
export const ENTER_KEY = { id: "enter_key", art: "enemy/beast_a3_enter" } as const;
export const enterStands = (stage: Rect): { readonly feet: Point; readonly height: number } => ({ feet: { x: stage.w * 2.5, y: stage.h * 1.4 }, height: stage.h * 1.7 });

/** Who a cut may show: where he stands and how tall, on the page. */
type Stands = { readonly id: string; readonly feet: Point; readonly height: number };

/** A part of the stage `tall` high with `at` standing in it at these shares of its width and height. */
function partOf(stage: Rect, at: Point, tall: number, across: number, down: number): Rect {
  const h = tall, w = (tall * stage.w) / stage.h;
  return { x: at.x - stage.x - w * across, y: at.y - stage.y - h * down, w, h };
}

/**
 * The cut the scene now waited on is told in: his face for what he says, hers over the laptop for what she does, and
 * the key under her finger.
 */
export function cutOf(m: Pick<Model, "obs" | "shown" | "told" | "shell">, stage: Rect, him: Stands | undefined, her: Stands | undefined): Cut | null {
  const held = heldNow(m);
  if (held === null) return null;
  if (held.turn === CLOSES_ON) return held.part === "still" || held.part === "asks" ? null : { shot: { part: { x: stage.w * 2, y: -stage.h * 0.07, w: stage.w, h: stage.h }, who: [ENTER_KEY.id] }, line: null };
  // As she comes in they talk across the room: both are seen, and what hangs over them (2026-12-25).
  if (held.turn === PREPARES) return null;
  const by = sceneAt(held.turn)[held.line]?.by;
  const line = (left: number, right: number): Rect => ({ x: stage.x + stage.w * left, y: stage.y + stage.h * 0.1, w: stage.w * (right - left), h: stage.h * 0.8 });
  if (by === "player" && him !== undefined) {
    const face = { x: him.feet.x + him.height * 0.115, y: him.feet.y - him.height * 0.76 };
    return { shot: { part: partOf(stage, face, him.height * 0.62, 0.3, 0.5), who: [HERO] }, line: line(0.5, 0.94) };
  }
  if (by === "keeper" && her !== undefined) {
    // The line stands behind her, off the lid: beside the lid it would be the machine that speaks.
    const face = { x: her.feet.x + her.height * 0.2, y: her.feet.y - her.height * 0.6 };
    return { shot: { part: partOf(stage, face, her.height * 0.78, 0.4, 0.48), who: [her.id, RUTH_FIGURE] }, line: line(0.58, 0.95) };
  }
  return null;
}
