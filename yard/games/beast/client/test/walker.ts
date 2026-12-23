// The player that walks a page test's run. Such a test wants to stand on a page, not to play well, so it is the sim's
// greedy one: a whole run in seconds. The expert weighs each card of a fight for most of a second, and run-pages.test.tsx,
// which walked on it, gave no answer in 40 minutes on a busy machine (2026-12-23). A test of how well a run is played
// belongs in ../../test, with the player it is about.

import { makeBot, parseFlags } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";

/** A quick player, new for each run. */
export function walker(): ReturnType<typeof makeBot> {
  const bot = makeBot(game, parseFlags(["--skill", "greedy", "--game", "beast"]).spec);
  bot.reset();
  return bot;
}
