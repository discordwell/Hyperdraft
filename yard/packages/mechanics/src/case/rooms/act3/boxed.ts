// The Undertaker (fights.md 55): on Hard the first thing he nails up is the best card you begin the turn with. It is
// marked in your hand, and it goes in his box as you play it, or as the turn ends where you have not. A key stops him, and
// the box gives the card back.

import type { CardUid, EncSim, EnemyState } from "@yard/core";
import { actionDef, cardSaid, dearestFirst, enemyDef, isFavor, opsIn, takeCard, zoneOf } from "@yard/core";
import { chargeForNothing } from "../for-nothing.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { worth } from "./wake.ts";

const EV = "boxed";

/** The best card in your hand: the rarest, then the better made, then the dearer. A favor is not yours to lose. */
export const bestInHand = (es: EncSim): CardUid | null => dearestFirst(es).filter((uid) => !isFavor(es.run, uid)).sort((a, b) => worth(es, b) - worth(es, a))[0] ?? null;

/** Whether what he shows he is about to do puts a card in the box. */
const boxes = (es: EncSim, e: EnemyState): boolean =>
  e.intent !== null && !e.intent.hesitate && opsIn(actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).effect).some((op) => op.op === "mech" && op.ev === EV);

/** Whether the card is still to be had: somewhere in this fight, and not in his box yet. */
const there = (es: EncSim, card: CardUid | null): card is CardUid => card !== null && !["deck", "taken"].includes(zoneOf(es.enc, card));

const mark = (es: EncSim): void => keep(es, bestInHand(es));

/** `s` is the card he has his eye on this turn. */
export const boxedRule: RoomRule<CardUid | null> = {
  id: "boxed",
  hooks: {
    afterDraw: mark,
    // What a keepsake draws as the turn starts is in the hand it begins with.
    cardDrawn: (es) => { if (es.enc.turnState.played === 0 && es.enc.piles.resolving === null) mark(es); },
    cardDone: (es, s, card) => {
      const him = card === s ? es.enc.enemies.find((e) => boxes(es, e)) : undefined;
      if (him !== undefined && there(es, card)) takeCard(es, card, him.uid);
      chargeForNothing(es, card, (roomOf(es).rule as { readonly bills?: number } | undefined)?.bills);
    },
  },
  observe: (es, s) => {
    const goes = there(es, s) && es.enc.enemies.some((e) => boxes(es, e));
    return { marked: goes ? { cards: [s], says: "He takes this as you play it, or as the turn ends" } : null, name: goes ? cardSaid(es.game, es.run, s) : null };
  },
  narrate: (now) => { const { name } = now as { readonly name: string | null }; return name === null ? [] : [`In his box as you play it, or as the turn ends: ${name}.`]; },
  hears: {
    [EV]: {
      apply: (es, card, _n, by) => { if (by !== null && there(es, card)) takeCard(es, card, by); },
      now: (es, card) => (there(es, card) ? 1 : 0),
      text: (n) => (n === 0 ? "no card goes in the box" : "the best card you begin the turn with goes in the box, as you play it or as the turn ends"),
    },
  },
};
