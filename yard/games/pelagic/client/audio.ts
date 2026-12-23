// What a game's sound table (packages/shell/src/game.ts `GameAudio`) reads of the chassis's run, for every game on it:
// where the run stands, as a bed is chosen by it. A game's audio stage writes its own table (its sounds, its beds and
// the rules that choose them, by the event's own values and by the beat) and hands `at: bedAt(game)` with it.
//
// Pelagic's table is audio/play.ts's; index.tsx hands it this.

import type { Game, Observation } from "../../../packages/core/src/index.ts";
import type { BedAt } from "../../../packages/shell/src/game.ts";

/** Its act (its depth), whether the fight under way holds a boss (an enemy whose role is "boss"), and which. */
export const bedAt =
  (game: Game) =>
  (o: Observation): BedAt => {
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const boss = enc?.enemies.find((e) => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[e.enemy]?.role === "boss");
    return { act: o.run.act, boss: boss !== undefined, ...(boss === undefined ? {} : { who: boss.enemy }) };
  };
