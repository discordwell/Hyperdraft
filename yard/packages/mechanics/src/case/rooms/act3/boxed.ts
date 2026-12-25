// The Undertaker (fights.md 55): on Hard the first thing he nails up is the best card you begin the turn with. It is
// marked in your hand, and it goes in his box as you play it, or as the turn ends where you have not. A key stops him, and
// the box gives the card back.

import type { CardUid, EncSim, EnemyState } from "@yard/core";
import { actionDef, cardSaid, dearestFirst, defOf, enemyDef, isFavor, opsIn, takeCard, zoneOf } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";
import { hitFromRoom, openStrike, roomBlow, strikesNow, strikesOpen } from "../strikes.ts";
import { worth } from "./wake.ts";

const EV = "boxed";

/** The best card in your hand: the rarest, then the better made, then the dearer. A favor is not yours to lose. */
export const bestInHand = (es: EncSim): CardUid | null => dearestFirst(es).filter((uid) => !isFavor(es.run, uid)).sort((a, b) => worth(es, b) - worth(es, a))[0] ?? null;

/** Whether what he shows he is about to do puts a card in the box. */
const boxes = (es: EncSim, e: EnemyState): boolean =>
  e.intent !== null && !e.intent.hesitate && opsIn(actionDef(enemyDef(es.game.content, e.enemy).pattern, e.intent.action, es.run.difficulty).effect).some((op) => op.op === "mech" && op.ev === EV);

/** What the mark on it says. A Habit works only while it is in play, and he has it out of there at once. */
const goesSaid = (es: EncSim, card: CardUid): string =>
  defOf(es.game, es.run, card).type === "habit" ? "He takes this as the turn ends. Play it and it goes in his box at once, before it has done anything" : "He takes this as you play it, or as the turn ends";

/** Whether the card is still to be had: somewhere in this fight, and not in his box yet. */
const there = (es: EncSim, card: CardUid | null): card is CardUid => card !== null && !["deck", "taken"].includes(zoneOf(es.enc, card));

const mark = (es: EncSim): void => keep(es, bestInHand(es));

/** What a card that costs you nothing brings down on you on Hard. A favor somebody owes you is no card, and spending one is not playing it. */
const billOf = (es: EncSim): number | undefined => (roomOf(es).rule as { readonly bills?: number } | undefined)?.bills;

/** `s` is the card he has his eye on this turn. */
export const boxedRule: RoomRule<CardUid | null> = {
  id: "boxed",
  hooks: {
    afterDraw: mark,
    // What a keepsake draws as the turn starts is in the hand it begins with.
    cardDrawn: (es) => { if (es.enc.turnState.played === 0 && es.enc.piles.resolving === null) mark(es); },
    cardDone: (es, s, card, _target, free) => {
      const him = card === s ? es.enc.enemies.find((e) => boxes(es, e)) : undefined;
      if (him !== undefined && there(es, card)) takeCard(es, card, him.uid);
      const bill = billOf(es);
      if (bill !== undefined && free === true) hitFromRoom(es, "Crale's bill", bill);
    },
  },
  observe: (es, s) => {
    const goes = there(es, s) && es.enc.enemies.some((e) => boxes(es, e));
    const bill = billOf(es), open = strikesOpen(es);
    return { marked: goes ? { cards: [s], says: goesSaid(es, s) } : null, name: goes ? cardSaid(es.game, es.run, s) : null, ...(bill === undefined ? {} : { strikes: strikesNow(es), ...(open == null ? { sign: { n: `−${roomBlow(es, bill)}` } } : openStrike(open)) }) };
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
