// The Doorman and the fire (2026-12-24, asked for so): one of the three ways he comes back at the front gate. A furnace
// stands open beside him with a burning man in it, who eats a card a turn and hits for all he has eaten.
//
// One card is always lit, from the turn's start on, so he sees before he ends the turn what goes and what the next hit
// comes to. It is the last he played: each card played takes the fire from the one before. Two turns would have been the
// good one every time, and are not:
// - A turn with nothing played. Then the fire has its pick of the hand, and takes the card with the biggest number.
// - A turn that ends on a card he loses anyway. One that is used up or stays at work leaves the fire nothing, so the card
//   before it stays lit.
//
// It takes the biggest number on the card as its words read when he plays it, "(18 now)" too: a card that is worth most
// at the end of the turn is the one that feeds the fire most there.

import type { Burns, Fire } from "../../types.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The card that is lit, and what the fire takes from it: the last he played, or else the one of his hand with the biggest number, the first of two alike. Null where there is none. */
export const litIn = (fire: Fire): Burns | null => fire.last ?? fire.hand.reduce<Burns | null>((most, x) => (most !== null && most.n >= x.n ? most : x), null);

/** What the next hit has in it beyond its own size: all it has burned, and the card that is lit. */
export const heatOf = (fire: Fire): number => fire.fed + (litIn(fire)?.n ?? 0);

/** Each card of his hand it can burn, but the one he has just played. */
const inHand = (x: FoeCtx, but: number | null = null): readonly Burns[] =>
  x.port.hand().flatMap((c) => (c.junk === true || c.usedUp || c.uid === but ? [] : [{ card: c.uid, name: c.name ?? "", n: x.port.biggestOn(c.uid) }]));

export const gateFire: Foe = {
  says: () => "Each turn he burns the last card you played, and hits harder by the biggest number on it.",
  more: [
    "A burned card is gone for this fight.",
    "The number is the biggest one on the card as you play it, its Loud and what it counts to by then too.",
    "A card that is used up or stays at work doesn't burn: the card you played before it does.",
    "Play no card that burns, and he takes the one with the biggest number from your hand.",
    "He burns it as he makes his move, before he hits. Shut him in or take his move, and he burns nothing that turn.",
    "He hits every other turn, and keeps all he has burned.",
  ],
  starts: (x) => void (x.me.fire = { fed: x.me.fire?.fed ?? 0, last: null, hand: inHand(x) }),
  drew: (x) => {
    const { fire } = x.me;
    if (fire !== undefined && x.s.whole === undefined) x.me.fire = { ...fire, hand: inHand(x) };
  },
  done: (x, { card }) => {
    const { fire } = x.me;
    if (fire === undefined || card === null) return;
    const last = card.usedUp ? fire.last : (fire.hand.find((c) => c.card === card.uid) ?? { card: card.uid, name: card.name ?? "", n: 0 });
    x.me.fire = { fed: fire.fed, last, hand: inHand(x, card.uid) };
  },
  blow: (x, as) => ({ amount: as.amount + (x.me.fire === undefined ? 0 : heatOf(x.me.fire)), times: as.times }),
  acts: (x) => {
    const { fire } = x.me, lit = fire === undefined ? null : litIn(fire);
    if (fire === undefined || lit === null) return;
    x.port.remake(lit.card, "gone", 0);
    x.me.fire = { fed: fire.fed + lit.n, last: null, hand: [] };
    x.sign("feeds", { card: lit.card }, lit.n);
  },
};
