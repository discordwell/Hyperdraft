// Ten Cards (fights.md 73): the hand you wake with is the fight. All of the case's cards come on the first turn, what you
// do not spend stays, and nothing is drawn again. It is too dark to read them, so each counts 1 on the lid, whatever it
// shows, and as each of your turns ends the man on the lid reaches in and takes the one on the right of your hand. Put him
// down, and they are all yours again, free.

import type { CardUid, EncSim, EnemyId, EnemyState } from "@yard/core";
import { takeCard } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: the cards in the hand, and who sits on the lid. */
type Numbers = { readonly cards: number; readonly lid: EnemyId };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;
const onTheLid = (es: EncSim): EnemyState | undefined => es.enc.enemies.find((e) => e.enemy === numbers(es).lid);

/** The hand from the right, and what you have back from him you hold on to. */
const fromTheRight = (es: EncSim): CardUid[] => es.enc.piles.hand.filter((h) => h.free !== true).map((h) => h.uid).reverse();

/** What a card still in the hand is worth to a test player, in health: there will be no other. */
const HELD = 5;

export const tenCardsRule: RoomRule = {
  id: "ten_cards",
  draw: (es) => (es.enc.turn <= 1 ? numbers(es).cards : 0),
  keepsHand: (es) => es.enc.piles.hand.map((h) => h.uid),
  symbolsOf: () => ["wild"],
  hooks: {
    turnEnd: (es) => {
      const [he, card] = [onTheLid(es), fromTheRight(es)[0]];
      if (he !== undefined && card !== undefined) takeCard(es, card, he.uid);
    },
  },
  value: (es) => HELD * es.enc.piles.hand.length,
  foes: {
    traits: (es, _s, foe) => (onTheLid(es)?.uid === foe ? [{ id: "on_the_lid", name: "Sits on the lid", says: "He takes the card on the right of your hand every turn. Put him down, and you get them all back, free." }] : []),
  },
  observe: (es) => {
    const he = onTheLid(es);
    return { wild: true, ...(he === undefined ? { short: "Nobody takes your cards now", sign: { off: true } } : {}), wants: he === undefined ? null : { by: he.uid, cards: fromTheRight(es), says: "He takes this" } };
  },
};
