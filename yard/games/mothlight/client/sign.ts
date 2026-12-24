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
/** Where a foe's sign stands, its foot at the middle: over its head, or under it while it is in the air (from film, 2026-12-24: the Albatross aloft had it on its breast). */
export const signAt = (f: Pick<Placed, "feet" | "height" | "intent">, { statuses }: Pick<PlateModel, "statuses">): Placed["intent"] =>
  statuses.some((s) => s.glyph === "foe-aloft") ? { x: f.feet.x, y: Math.round(f.feet.y - f.height * UNDER) } : f.intent;
