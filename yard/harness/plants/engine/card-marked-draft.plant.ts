// The workshop on the player's screen (the owner, BRIEF 5.21: 'Excess "unmeasured"'; a link marked "draft, not
// measured"): every card's name carries "(draft)" and every lead's title the rule it was built from.
// `engine.player-text-words` must fail it.

import type { CardDef, Game, LeadDef } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function markedDraft(game: Game): Game {
  const cards = Object.fromEntries(Object.entries(game.content.cards).map(([id, d]) => [id, { ...d, name: `${d.name} (draft)` } as CardDef]));
  const leads = Object.fromEntries(Object.entries(game.content.leads).map(([id, l]) => [id, { ...l, title: `${l.title}, rule 112` } as LeadDef]));
  return { ...game, content: { ...game.content, cards: cards as Game["content"]["cards"], leads: leads as Game["content"]["leads"] } };
}

const plant: Plant = {
  id: "engine.card-marked-draft",
  rows: ["L102"],
  what: "every card's name marked (draft), every lead's title naming a rule number",
  async make(game, ctx) {
    return { game: markedDraft(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
