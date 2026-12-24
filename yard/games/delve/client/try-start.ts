// A run to try the cards of the day with (2026-12-24, asked for so): `?start=what-a-block-holds` sets out on the first morning,
// on Hard, past the first choice of cards: with ten, the four that leave something on a block come in the first two hands. One
// of the shell's starts (`Engine.starts`), as a boss's is: it counts in no row of wins and is written nowhere, and the run she
// has under way stays as it was.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, cardId, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { DelveState } from "./shape.tsx";

const PACK = ["mark", "drillline", "flaws", "freezethaw", "pick", "hammer", "hatchet", "featherplug", "brace", "brace"] as const;

function pastFirst(s: GameState): GameState {
  const r = step(game, s, { t: "skipCard" });
  if (!r.ok) throw new Error(`the first choice is not passed: ${JSON.stringify(r.rejected)}`);
  return r.state;
}

export const TRY_STARTS: Readonly<Record<string, (n: number) => DelveState>> = {
  "what-a-block-holds": (n) => ({
    inner: pastFirst(newRun(game, { seed: seed(n >>> 0), difficulty: "hard", profile: NEW_PROFILE, deck: PACK.map((k) => ({ card: cardId(`delve_${k}`), upgraded: false })), relics: [], flags: [] })),
    row: [],
  }),
};
