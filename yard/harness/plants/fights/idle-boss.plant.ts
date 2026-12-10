// A boss that mends and waits (BRIEF 5.24, the owner: "The final boss just kind of sits around and does nothing."):
// every enemy that stands in a boss fight at its start, in place of its pattern, mends itself and then waits, turn
// after turn. Nothing it does asks anything of the player; `fights.boss-acts` must fail every boss it reads.

import type { ActionDef, EnemyDef, EnemyId, Game } from "../../../packages/core/src/index.ts";
import { actionId } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function idleBosses(game: Game): Game {
  const ids = new Set<EnemyId>(Object.values(game.content.cases).filter((c) => c.tier === "boss").flatMap((c) => c.enemies.map((s) => s.enemy)));
  const enemies: Record<string, EnemyDef> = { ...game.content.enemies };
  for (const id of ids) {
    const e = enemies[id];
    if (e === undefined) continue;
    const mend: ActionDef = { id: actionId(`${id}_mends`), name: "Mends", effect: [{ op: "mend", amount: 5, target: { sel: "self" } }] };
    const wait: ActionDef = { id: actionId(`${id}_waits`), name: "Waits", effect: [] };
    enemies[id] = { ...e, pattern: { actions: [mend, wait], opener: [], then: { kind: "cycle", order: [mend.id, wait.id] }, swaps: [] }, triggers: [] };
  }
  return { ...game, content: { ...game.content, enemies: enemies as Game["content"]["enemies"] } };
}

const plant: Plant = {
  id: "fights.idle-boss",
  rows: ["B5.24-boss-acts"],
  what: "every enemy of every boss fight mends itself and waits, turn after turn",
  async make(game, ctx) {
    return { game: idleBosses(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
