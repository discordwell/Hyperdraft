// What a game's sound table (packages/shell/src/game.ts `GameAudio`) reads of the chassis's run, for every game on it:
// where the run stands, as a bed is chosen by it. A game's audio stage writes its own table (its sounds, its beds and
// the rules that choose them, by the event's own values and by the beat) and hands `at: bedAt(game)` with it.
//
// Pelagic has no sound yet (the T7 words unit, round 1, 2026-12-20): its client gives `audio: null`, and the ambient bed
// under its pages (LN202) is the audio stage's (J1, G5), which writes yard/games/pelagic/audio/ and its table here.

import type { Game, Observation } from "../../../packages/core/src/index.ts";
import type { BedAt } from "../../../packages/shell/src/game.ts";

/** Its act (its depth), and whether the fight under way holds a boss (an enemy whose role is "boss"). */
export const bedAt =
  (game: Game) =>
  (o: Observation): BedAt => {
    const enc = o.screen.view === "encounter" ? o.screen : null;
    const boss = enc !== null && enc.enemies.some((e) => (game.content.enemies as Readonly<Record<string, { readonly role: string } | undefined>>)[e.enemy]?.role === "boss");
    return { act: o.run.act, boss };
  };
