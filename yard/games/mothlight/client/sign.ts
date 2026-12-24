// The sign over a foe says what it is about to do. As it does it, the sign becomes the deed: it swells, goes down into the
// foe that draws back for it, and is out as the blow lands (skin/pages.ts `sign-deed`). The next one comes with your turn.

import type { CSSProperties } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Delivered, FigureId } from "../../../packages/shell/src/game.ts";

/** The foes who have had their turn, each with how long it took to come to its deed, in ms. */
export type Acted = Readonly<Record<FigureId, number>>;
export const NONE_ACTED: Acted = {};

export function actedBy({ cue, beats, dur }: Pick<Delivered<GameEvent>, "cue" | "beats" | "dur">, was: Acted): Acted {
  if (cue.t !== "block" || cue.edge !== "start" || cue.block.block !== "enemyAct") return was;
  const who = beats.find((b) => b.beat === "turn")?.who;
  return who == null ? was : { ...was, [who]: Math.round(dur) };
}

export const signOf = (acted: Acted, who: FigureId): CSSProperties => (acted[who] === undefined ? {} : { animation: `sign-deed ${acted[who]}ms linear both` });
