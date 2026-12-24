// Forty Men at the Pay Window (fights.md 60): they come up out of the lake, and the ink runs where they put a hand. As you
// draw, each of them on his feet has his on a card of yours, and it shows no symbols this turn. One who is paid or on the
// floor touches nothing.

import type { CardUid, EncSim, EnemyId } from "@yard/core";
import { emitMech } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Whose hands are wet. */
const who = (es: EncSim): EnemyId => (roomOf(es).rule as unknown as { readonly who: EnemyId }).who;
const hands = (es: EncSim): number => es.enc.enemies.filter((e) => e.enemy === who(es)).length;

/** The cards of this turn's hand whose ink has run. */
type Run = readonly CardUid[];
const runOf = (s: Run | null): Run => s ?? [];

export const wetRule: RoomRule<Run | null> = {
  id: "wet_hands",
  hooks: {
    afterDraw: (es) => {
      const wet = es.enc.piles.hand.map((h) => h.uid).slice(0, hands(es));
      keep(es, wet);
      if (wet.length === 0) return;
      emitMech(es, "case", "wet", wet.length, () => `${wet.length === 1 ? "A wet hand" : `${wet.length} wet hands`} on your cards. The ink runs.`);
    },
  },
  symbolsOf: (_es, s, card, shows) => (runOf(s).includes(card) ? [] : shows),
  foes: {
    traits: (es, _s, foe) => (es.enc.enemies.some((e) => e.uid === foe && e.enemy === who(es)) ? [{ id: "wet_hands", name: "Wet hands", says: "On his feet as you draw, he takes the symbols off one of your cards for the turn. Pay him or put him down, and he touches nothing." }] : []),
  },
  observe: (es, s) => {
    const n = hands(es);
    const here = es.enc.piles.hand.map((h) => h.uid).filter((uid) => runOf(s).includes(uid));
    return { short: n === 0 ? "Your next hand stays dry" : `${n} ${n === 1 ? "card gets" : "cards get"} wet next turn`, sign: { n }, marked: here.length === 0 ? null : { cards: here, says: "The ink ran" } };
  },
};
