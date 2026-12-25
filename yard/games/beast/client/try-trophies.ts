// A way to look at the trophies that are SCPs (2026-12-25), as try-cards.ts has one for a card: the page of `?start=scps-lockers-1`
// (to -6) opens on three of them in the lockers after a Hard room, and `?start=scps-fight-1` and `-2` on a fight with nine of them in
// the bar. Saved and counted nowhere.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, createLog, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { fightId, trophyId } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { TROPHIES } from "../content/relics.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";

const SCPS = (Object.keys(TROPHIES) as readonly TrophyKey[]).filter((k) => TROPHIES[k].number !== undefined);
const LOCKERS = 3, IN_BAR = 9;
/** The same, `many` at a time. */
const byMany = (many: number): readonly (readonly TrophyKey[])[] => Array.from({ length: Math.ceil(SCPS.length / many) }, (_, k) => SCPS.slice(k * many, (k + 1) * many));

function begun(n: number, held: readonly TrophyKey[]): GameState {
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })) });
  if (state.run.map !== undefined) delete state.run.map.scenes;
  state.run.relics = held.map(trophyId);
  return state;
}
function inLockers(n: number, keys: readonly TrophyKey[]): GameState {
  const state = begun(n, []);
  state.screen = { screen: "reward", queue: [{ choice: "eliteRelic", options: keys.map(trophyId) }], later: [], followUps: [], bossClosed: false };
  return state;
}
function inFight(n: number, keys: readonly TrophyKey[]): GameState {
  const state = begun(n, keys);
  startEncounter({ game, state, log: createLog(false) }, { caseId: fightId("moths") as never, soured: false, street: null });
  return state;
}

/** The game's starts for a look at them, by the names the page's address says. */
export const TROPHY_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries([
  ...byMany(LOCKERS).map((keys, k) => [`scps-lockers-${k + 1}`, (n: number) => inLockers(n, keys)] as const),
  ...byMany(IN_BAR).map((keys, k) => [`scps-fight-${k + 1}`, (n: number) => inFight(n, keys)] as const),
]);
