// A lab fight's start where a deck names its cards' tiers (Slot's third member; tiers.ts): the lab's own start
// (lab.ts `fightStart`) with each named tier passed to the run, so a card is read at the tier a run's growth gives it.
// A slot that names none starts where the lab's own start puts it.

import type { CardId, FlagId, Game, GameState, RelicId } from "@yard/core";
import { encounterState } from "@yard/sim";
import type { Build, Fight } from "./types.ts";

export function fightAt(game: Game, build: Build, fight: Fight, seed: number): GameState {
  return encounterState(
    game,
    {
      caseId: fight.case as Parameters<typeof encounterState>[1]["caseId"],
      difficulty: fight.difficulty,
      soured: false,
      deck: build.deck.map(([card, upgraded, tier]) => ({ card: card as CardId, upgraded, ...(tier === undefined ? {} : { tier }) })),
      relics: build.relics as RelicId[],
      flags: [] as FlagId[],
      hp: fight.hp,
    },
    seed,
  );
}
