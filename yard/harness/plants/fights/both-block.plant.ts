// A fight neither side can finish (ledger B5.29-fights-end; the third game's Cell Nine, the first game's Graves): the
// first act's cold open has foes that only raise their own Block, and every card of the starter only blocks. Nobody
// can hurt anybody, so the fight never ends under any player; `fights.every-fight-ends` must fail it as the game's.

import type { ActionCardDef, ActionDef, EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function bothBlock(game: Game): Game {
  const c = game.content;
  const enemies: Record<string, EnemyDef> = { ...c.enemies };
  for (const id of c.acts[0].coldOpens)
    for (const slot of c.cases[id]?.enemies ?? []) {
      const e = enemies[slot.enemy];
      if (e === undefined) continue;
      const hold: ActionDef = { id: actionId(`${slot.enemy}_holds`), name: "Holds", effect: [{ op: "gainBlock", amount: 5, target: { sel: "self" } }] };
      enemies[slot.enemy] = { ...e, pattern: { actions: [hold], opener: [], then: { kind: "cycle", order: [hold.id] }, swaps: [] }, triggers: [] };
    }
  // Every card of the starter's own only blocks (each kept under its id, so the sim's workers take the change whole).
  const cards: Record<string, unknown> = { ...c.cards };
  for (const id of new Set(c.starterDeck)) {
    const d = c.cards[id] as ActionCardDef | undefined;
    if (d === undefined || !("base" in d)) continue;
    cards[id] = { ...d, type: "skill", base: { ...d.base, effect: [{ op: "block", amount: 5 }] }, upgraded: { ...d.upgraded, effect: [{ op: "block", amount: 8 }] } };
  }
  return { ...game, content: { ...c, cards: cards as Game["content"]["cards"], enemies: enemies as Game["content"]["enemies"] } };
}

const plant: Plant = {
  id: "fights.both-block",
  rows: ["B5.29-fights-end"],
  what: "the first act's cold open: foes that only raise their Block, and a starter whose every card only blocks",
  async make(game, ctx) {
    return { game: bothBlock(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
