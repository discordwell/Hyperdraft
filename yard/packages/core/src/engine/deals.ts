// The cards a case puts in your hand and pile itself (docs/yard/four-dollars/fights.md, part 11, dealt cards): somebody
// who hands you one as each of your turns starts (content EnemyDef `deals`), and a case's own cards shuffled in with
// yours (CaseDef `shuffledIn`). They last as long as the fight (rule 144). Unit: engine (U1).

import type { CardId } from "../ids.ts";
import type { EnemyDef } from "../content.ts";
import type { EncSim } from "../rules.ts";
import { caseDef, createCard, enemyDef, gainPlace } from "./lookup.ts";
import { toHandOrDiscard } from "./zones.ts";

function lend(es: EncSim, card: CardId): ReturnType<typeof createCard> {
  const uid = createCard(es.run, card, 0, "encounter", gainPlace(es.state));
  es.log.emit({ e: "cardGained", card: uid, def: card, tier: 0, lifetime: "encounter" });
  return uid;
}

/** One of the case's own cards comes to your hand now (a room's rule). */
export const lendToHand = (es: EncSim, card: CardId): void => toHandOrDiscard(es, lend(es, card));

/** How many he hands you as turn `turn` starts. */
export function dealtOn(deals: NonNullable<EnemyDef["deals"]>, turn: number): number {
  return deals.more !== undefined && turn >= deals.more.from ? deals.more.n : 1;
}

/** As your turn starts, once you have drawn: each who deals and still stands puts his in your hand. */
export function runDeals(es: EncSim): void {
  for (const e of es.enc.enemies) {
    const deals = enemyDef(es.game.content, e.enemy).deals;
    if (deals === undefined || (deals.beside !== undefined && (e.intent === null || !deals.beside.includes(e.intent.action)))) continue;
    for (let i = dealtOn(deals, es.enc.turn); i > 0; i--) toHandOrDiscard(es, lend(es, deals.card));
  }
}

/** Before the first draw pile is made: the case's own cards go in with yours. */
export function lendCaseCards(es: EncSim): void {
  for (const card of caseDef(es.game.content, es.enc.caseId).shuffledIn ?? []) lend(es, card);
}
