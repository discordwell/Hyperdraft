// The Doorman checks the bag (2026-12-22; types.ts `ThingData.bag`). The owner, 2026-12-22: "Skip is already a meaningful
// choice in a normal deck builder because adding a card that's kind of mid is a cost." Here a middling card cost next to
// nothing (counted that day), so the last boss of every run looks into the deck: each card past the free ones is 1 on
// every hit of his, in both his forms. It is a status of its own, not his count, so Lose Count does not undo a deck.

import type { EncSim, EnemyUid, Game } from "../../../../packages/core/src/index.ts";
import { changeStacks } from "../../../../packages/core/src/index.ts";
import { BAG } from "../../content/keys.ts";
import type { Bag } from "./bag-words.ts";
import { thingDataOf } from "./data.ts";

/** What a deck of `cards` puts on every hit of a thing that lets `free` in. */
export const bagOver = (cards: number, free: number): number => Math.max(0, cards - free);

/** A thing that checks the bag does it as it comes in. */
export function checkBag(es: EncSim, uid: EnemyUid): void {
  const e = es.enc.enemies.find((x) => x.uid === uid);
  const free = e === undefined ? undefined : thingDataOf(es.game, e.enemy)?.bag;
  const over = free === undefined ? 0 : bagOver(Object.keys(es.run.deck).length, free);
  if (over > 0) changeStacks(es, { unit: "enemy", uid }, BAG, over);
}

/** How many cards the one who checks the bag lets in free, or null in a game where nobody does. */
export const freeCards = (g: Game): number | null => Object.keys(g.content.enemies).map((e) => thingDataOf(g, e)?.bag).find((n) => n !== undefined) ?? null;

/** A deck of `cards` as he counts it, or null in a game where nobody looks into it. */
export function bagOf(g: Game, cards: number): Bag | null {
  const free = freeCards(g);
  return free === null ? null : { cards, free, over: bagOver(cards, free) };
}
