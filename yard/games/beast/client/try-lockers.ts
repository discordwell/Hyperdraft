// A way to look at an SCP in the lockers (25 December 2026, asked for so), as meet.ts has one for a fight: the page of
// `?trial&start=lockers` opens on three of them with the Loud Hawk between two ordinary things, `?trial&start=lockers-<key>`
// with any other trophy that has a number (content/relics.ts) in its place, `-boss` and `-hard` after either in the lockers
// of a boss and of a Hard room. He may take one or leave them, and the run goes on from there. One of the shell's starts
// (`Engine.starts`), so it is saved and counted nowhere, and the run he has under way stays as he left it.

import type { GameState, RelicId, RewardChoice } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, cardId, newRun, relicId, seed } from "../../../packages/core/src/index.ts";
import { TROPHIES } from "../content/relics.ts";
import { game } from "../content/index.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import type { TrophyKey } from "../mechanics/types.ts";

const LOUD_HAWK: TrophyKey = "feedback_loop";
/** The two ordinary things it stands between: the first of these that are no SCP. */
const ORDINARY: readonly TrophyKey[] = ["hard_hat", "ring_light", "stunt_mat", "poker_chip"];
const WHERE = { "": "prizeRelic", "-boss": "bossRelic", "-hard": "eliteRelic" } as const satisfies Readonly<Record<string, RewardChoice["choice"]>>;

const named = (k: TrophyKey): RelicId => relicId(`beast_${k}`);
const plain = (): readonly TrophyKey[] => ORDINARY.filter((k) => TROPHIES[k].number === undefined);

function lockers(n: number, k: TrophyKey, choice: (typeof WHERE)[keyof typeof WHERE]): GameState {
  const state = newRun(game, { seed: seed(n >>> 0), difficulty: "regular", profile: NEW_PROFILE, deck: STARTER.map((x) => ({ card: cardId(kindId(x)), upgraded: false })) });
  if (state.run.map !== undefined) delete state.run.map.scenes;
  const [one, other] = plain();
  // A Hard room pays one of two.
  const options = [one!, k, ...(choice === "eliteRelic" ? [] : [other!])].map(named);
  state.screen = { screen: "reward", queue: [{ choice, options }], later: [], followUps: [], bossClosed: false };
  return state;
}

/** The game's starts for a look at the lockers, by the names the page's address says. */
export const LOCKER_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries(
  (Object.keys(TROPHIES) as TrophyKey[]).filter((k) => TROPHIES[k].number !== undefined).flatMap((k) =>
    [`lockers-${k.replaceAll("_", "-")}`, ...(k === LOUD_HAWK ? ["lockers"] : [])].flatMap((name) => Object.entries(WHERE).map(([after, choice]) => [`${name}${after}`, (n: number) => lockers(n, k, choice)] as const)),
  ),
);
