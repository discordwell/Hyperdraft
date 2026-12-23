// A fight with the foes it is written with and no more: the one more foe Hard brings in (content/second.ts) has come and
// gone, for an example that asks something of those who stand there.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";

/** The state, changed in place, with every wave only Hard has come already. */
export function alone(s: GameState): GameState {
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  const own = game.content.cases[s.screen.enc.caseId]!.waves.length;
  s.screen.enc.waves.forEach((w, i) => void (w.came = i < own ? w.came : 1));
  return s;
}
