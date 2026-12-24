// The sign over a foe says what it is about to do. As it does it, the sign becomes the deed: it swells, goes down into the
// foe that draws back for it, and is out as the blow lands (skin/pages.ts `sign-deed`). The next one comes with your turn.

import type { CSSProperties } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Delivered, FigureId, PlateModel } from "../../../packages/shell/src/game.ts";
import type { Placed } from "./table.tsx";

/** The foes who have had their turn, each with how long it took to come to its deed, in ms. */
export type Acted = Readonly<Record<FigureId, number>>;
export const NONE_ACTED: Acted = {};

export function actedBy({ cue, beats, dur }: Pick<Delivered<GameEvent>, "cue" | "beats" | "dur">, was: Acted): Acted {
  if (cue.t !== "block" || cue.edge !== "start" || cue.block.block !== "enemyAct") return was;
  const who = beats.find((b) => b.beat === "turn")?.who;
  return who == null ? was : { ...was, [who]: Math.round(dur) };
}

/** `hp`: with its last health its sign goes too; it means to do nothing more (from film, 2026-12-24: a dying ray's warning hung over the water it had gone into). */
export const signOf = (acted: Acted, who: FigureId, hp: number): CSSProperties => (hp <= 0 ? { opacity: 0, transition: "opacity 140ms ease-out" } : acted[who] === undefined ? {} : { animation: `sign-deed ${acted[who]}ms linear both` });

/** How far up a foe that has taken wing its feet are, of its height on the water: its sign hangs in the open air under them. */
const UNDER = 0.56;
/**
 * How far over its middle a foe's head is, in its body's own measure, where that is not the half of it that most have: the
 * gull on her nest stood with her sign on her neck, and over an egg there was a hand's width of air (from film,
 * 2026-12-24). test/sign.test.tsx measures the bodies.
 */
export const HEADS: Readonly<Record<string, number>> = {
  moth_1_clam: 0.4, moth_1_sprat: 0.33, moth_1_puff: 0.42, moth_1_wright: 0.64, moth_1_horse: 0.58, moth_1_nest: 0.74, moth_1_egg: 0.3, moth_1_master: 0.4,
  moth_2_gull: 0.57, moth_2_wax: 0.43, moth_2_chorister: 0.4, moth_2_cantor: 0.38, moth_2_pipe: 0.42, moth_2_candle: 0.56, moth_2_sexton: 0.43,
  moth_3_crab: 0.42, moth_3_weight: 0.39, moth_3_lit: 0.61, moth_3_keeper: 0.32, moth_3_fallen: 0.59,
};
/** Half a body, as most are high over their middle, and what a body is drawn at beside its place (skin/theatre.tsx `UNIT`). */
export const HALF = 0.5;
const UNIT = 0.92;

/** Where the sign of a foe `enemy` stands, its foot at the middle: over its head, but never higher than `least`, or under it while it is in the air (from film, 2026-12-24: the Albatross aloft had it on its breast). */
export const signAt = (f: Pick<Placed, "feet" | "height" | "intent">, { statuses }: Pick<PlateModel, "statuses">, enemy: string, least: number): Placed["intent"] =>
  statuses.some((s) => s.glyph === "foe-aloft") ? { x: f.feet.x, y: Math.round(f.feet.y - f.height * UNDER) } : { x: f.intent.x, y: Math.max(Math.min(least, f.intent.y), Math.round(f.intent.y - f.height * UNIT * ((HEADS[enemy] ?? HALF) - HALF))) };
