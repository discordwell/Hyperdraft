// A way to look at a wave of the pool's changed cards in a run (2026-12-24, asked for so: "one start with a deck that
// holds all eight"): the page of `?start=try-pool-1` opens a run on Hard whose deck has the eight of the first wave
// beside some of the starter. `?start=try-pool-2` is the second wave's, already in a fight, asked for so the same day:
// "a `?start=` in which all eight lie in the first two hands". `?start=try-pool-dare` has Nothing Up My Sleeve in its first
// hand, and `?start=try-pool-3` all six large cards in the first two, asked for so the same day. All are the shell's starts (`Engine.starts`), so they are
// saved and counted nowhere, and the run he has under way stays as he left it.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, newRun } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { pieceCaseId } from "../content/act1/index.ts";
import { fightId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { runOf } from "./acts.ts";
import { onFight } from "./try-cards.ts";

/** What stands beside a wave's cards: enough to frighten, to shut a door and to be hit behind, and few enough that each of the eight comes round in every fight. */
const BESIDE = ["hello", "surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "duck"] as const satisfies readonly KindKey[];

export const WAVES = {
  "try-pool-1": ["boo", "peer_pressure", "brace", "measure", "wall_of_sound", "louder", "cardboard_box", "clear_shelves"],
  "try-pool-dare": ["nothing_up"],
  "try-pool-2": ["turn_it_up", "monster_vents", "stage_dive", "trick_or_treat", "crowd_barrier", "final_round", "dinner_gong", "reaction_shot"],
  "try-pool-3": ["leave_the_light_on", "switcheroo", "group_photo", "house", "just_a_rehearsal", "nothing_up"],
} as const satisfies Readonly<Record<string, readonly KindKey[]>>;

const runWith = (n: number, cards: readonly KindKey[]): GameState =>
  newRun(game, { ...runOf({ seed: n, difficulty: "hard", variant: null }, NEW_PROFILE), deck: cards.map((k) => ({ card: kindId(k), upgraded: false })) });

/** The game's starts for a look at a wave, by the names the page's address says. The second opens on the D-Class of D Block, who all go in as one breaks, with Help Me Out in the second hand, whose bars Fire Drill has them put up again. */
export const POOL_STARTS: Readonly<Record<keyof typeof WAVES, (n: number) => GameState>> = {
  "try-pool-1": (n) => runWith(n, [...BESIDE, ...WAVES["try-pool-1"]]),
  "try-pool-dare": (n) => onFight(runWith(n, [...WAVES["try-pool-dare"], "put_up_bars", "put_up_bars", "surprise", "hello", ...BESIDE]), fightId("moths"), 1),
  "try-pool-2": (n) => onFight(runWith(n, [...WAVES["try-pool-2"], "help_me_out", ...BESIDE, "pile_in"]), fightId("moths"), 2),
  // One can be shut in alone with the first hand, for the photo in the second; and one behind the shield stays out, so Switcheroo has somebody to change.
  "try-pool-3": (n) => onFight(runWith(n, ["leave_the_light_on", "switcheroo", "surprise", "hello", "put_up_bars", "group_photo", "house", "just_a_rehearsal", "nothing_up", "put_up_bars", ...BESIDE]), pieceCaseId({ key: "lockers" }), 2),
};
