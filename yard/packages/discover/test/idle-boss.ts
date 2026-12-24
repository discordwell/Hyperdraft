// A game whose bosses mend and wait, turn after turn (the owner: "The final boss just kind of sits around and does
// nothing."), and the overrides that hand such a changed game to the sim's workers, which load a game by its module.

import type { ActionDef, EnemyDef, EnemyId, Game } from "../../core/src/index.ts";
import { actionId } from "../../core/src/index.ts";
import type { Override } from "../../sim/src/index.ts";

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

/**
 * The content overrides that make `base` into `planted`: every table entry (a card, an enemy, a case, a lead) and every
 * top-level part (the economy, the starter deck) that differs, set whole. Empty for the game itself.
 */
export function overridesOf(base: Game, planted: Game): Override[] {
  if (base === planted || base.content === planted.content) return [];
  const out: Override[] = [];
  const b = base.content as unknown as Record<string, unknown>;
  const p = planted.content as unknown as Record<string, unknown>;
  for (const k of Object.keys(p)) {
    if (JSON.stringify(b[k]) === JSON.stringify(p[k])) continue;
    const bt = b[k];
    const pt = p[k];
    if (typeof pt === "object" && pt !== null && !Array.isArray(pt) && typeof bt === "object" && bt !== null && ["cards", "enemies", "cases", "leads", "relics", "flags"].includes(k)) {
      for (const id of Object.keys(pt)) if (JSON.stringify((bt as Record<string, unknown>)[id]) !== JSON.stringify((pt as Record<string, unknown>)[id])) out.push({ path: [k, id], value: (pt as Record<string, unknown>)[id] });
    } else out.push({ path: [k], value: pt });
  }
  return out;
}
