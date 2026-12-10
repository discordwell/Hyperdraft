// The caller who calls two at once (BRIEF 5.13, the owner: "there was one guy who was calling two dudes and that felt
// broken"): every enemy's pattern is a call of two of its own kind, made again and again. `content.summons-census` must
// list it.

import type { ActionDef, EnemyDef, Game } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function callingTwo(game: Game): Game {
  const enemies: Record<string, EnemyDef> = {};
  for (const [id, e] of Object.entries(game.content.enemies)) {
    const call: ActionDef = { id: actionId(`${id}_calls_two`), name: "Calls Two", effect: [{ op: "summon", enemy: e.id, count: 2, upTo: null }] };
    enemies[id] = { ...e, pattern: { actions: [call], opener: [], then: { kind: "cycle", order: [call.id] }, swaps: [] } };
  }
  return { ...game, content: { ...game.content, enemies: enemies as Game["content"]["enemies"] } };
}

const plant: Plant = {
  id: "content.two-called-at-once",
  rows: ["B5.13-summons"],
  what: "every enemy calls two of its own kind at once, again and again",
  async make(game, ctx) {
    return { game: callingTwo(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
