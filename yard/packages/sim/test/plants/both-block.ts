// A fight neither side can finish: the
// first act's cold open has foes that only raise their own Block, and every card of the starter only blocks. Nobody
// can hurt anybody, so the fight never ends under any player.

import type { ActionCardDef, ActionDef, EnemyDef, Game } from "../../../core/src/index.ts";
import { actionId } from "../../../core/src/index.ts";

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
