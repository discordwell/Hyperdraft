// A card as a line of the fight names it: with a + where it has been made better (as asked, 2026-12-24: "cards should show
// if they have an upgrade or not. Little + next to the card title!").

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { cardLabel, defOf, tierMark } from "../../../../packages/core/src/index.ts";

export function cardSaid(es: EncSim, uid: CardUid): string {
  const def = defOf(es.game, es.run, uid);
  return cardLabel({ name: def.name, tierMark: tierMark(es.game, def, es.run.deck[uid]?.tier ?? 0) });
}
