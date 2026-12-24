// A way to look at a wave of the pool's changed cards in a run (2026-12-24, asked for so: "one start with a deck that
// holds all eight"): the page of `?start=try-pool-1` opens a run on Hard whose deck has the eight of the first wave
// beside some of the starter. One of the shell's starts (`Engine.starts`), so it is saved and counted nowhere, and the run
// he has under way stays as he left it.

import type { GameState } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, newRun } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { runOf } from "./acts.ts";

/** What stands beside a wave's cards: enough to frighten, to shut a door and to be hit behind, and few enough that each of the eight comes round in every fight. */
const BESIDE = ["surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "duck", "hello"] as const satisfies readonly KindKey[];

export const WAVES = {
  "try-pool-1": ["boo", "peer_pressure", "brace", "measure", "wall_of_sound", "louder", "cardboard_box", "clear_shelves"],
} as const satisfies Readonly<Record<string, readonly KindKey[]>>;

const runWith = (n: number, cards: readonly KindKey[]): GameState =>
  newRun(game, { ...runOf({ seed: n, difficulty: "hard", variant: null }, NEW_PROFILE), deck: [...BESIDE, ...cards].map((k) => ({ card: kindId(k), upgraded: false })) });

/** The game's starts for a look at a wave, by the names the page's address says. */
export const POOL_STARTS: Readonly<Record<string, (n: number) => GameState>> = Object.fromEntries(Object.entries(WAVES).map(([name, cards]) => [name, (n: number) => runWith(n, cards)]));
