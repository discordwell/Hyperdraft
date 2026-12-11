// A fight neither side can finish (ledger B5.29-fights-end; the third game's Cell Nine, the first game's Graves): the
// first act's cold open has foes that only raise their own Block, and the starter deck is cards that only block. Nobody
// can hurt anybody, so the fight never ends under any player; `fights.every-fight-ends` must fail it as the game's.

import type { ActionCardDef, ActionDef, CardId, EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { actionId, cardId } from "../../../packages/core/src/index.ts";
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
  const guard = cardId("plant_only_blocks");
  const only: ActionCardDef = { id: guard, name: "Only Blocks", rarity: "starter", archetype: "starter", type: "skill", symbols: [], base: { cost: 1, keywords: [], effect: [{ op: "block", amount: 5 }] }, upgraded: { cost: 1, keywords: [], effect: [{ op: "block", amount: 8 }] } };
  const starterDeck: CardId[] = Array.from({ length: c.starterDeck.length }, () => guard);
  return { ...game, content: { ...c, cards: { ...c.cards, [guard]: only } as Game["content"]["cards"], enemies: enemies as Game["content"]["enemies"], starterDeck } };
}

const plant: Plant = {
  id: "fights.both-block",
  rows: ["B5.29-fights-end"],
  what: "the first act's cold open: foes that only raise their Block, and a starter deck of cards that only block",
  async make(game, ctx) {
    return { game: bothBlock(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
