// A first turn no hand can answer (BRIEF 5.24, the owner: "if you don't get defense, that's in your first turn and
// they're attacking the first turn. That's really rough"): the starter deck is ten of the game's junk card, which no
// hand can play, and every foe of the first act's cold open opens with a blow of half the hero's health. Every opening
// hand there holds no answer and loses half the hero's health before the player has a choice; `fights.first-turn`
// must list the cold open.

import type { ActionDef, CardId, EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function bareFirstTurn(game: Game): Game {
  const c = game.content;
  const blow = Math.ceil(c.economy.maxHp / 2);
  const enemies: Record<string, EnemyDef> = { ...c.enemies };
  for (const id of c.acts[0].coldOpens)
    for (const slot of c.cases[id]?.enemies ?? []) {
      const e = enemies[slot.enemy];
      if (e === undefined || e.pattern.opener.some((a) => String(a).endsWith("_opening_blow"))) continue;
      const opening: ActionDef = { id: actionId(`${slot.enemy}_opening_blow`), name: "Opening Blow", effect: [{ op: "attack", amount: blow, times: 1 }], how: "fist" };
      enemies[slot.enemy] = { ...e, pattern: { ...e.pattern, actions: [opening, ...e.pattern.actions], opener: [opening.id, ...e.pattern.opener] } };
    }
  const starterDeck: CardId[] = Array.from({ length: 10 }, () => c.hardJunk);
  return { ...game, content: { ...c, enemies: enemies as Game["content"]["enemies"], starterDeck } };
}

const plant: Plant = {
  id: "fights.first-turn-bare",
  rows: ["B5.24-first-turn"],
  what: "a starter deck of junk no hand can play, and a cold open whose foes open with a blow of half the hero's health",
  async make(game, ctx) {
    return { game: bareFirstTurn(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
