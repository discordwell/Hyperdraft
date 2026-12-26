// The Stair Watch (2026-12-22): his lamp lights one block, one nearer Wren each turn, and a card laid there draws his
// spear once it has fired. While he stands his lamp is one of her lights (types.ts `FoeState.lamp`). On Hard he throws it
// as he falls too, at the card in his light: he fell in the Work he came in, and his question was asked of nobody.

import { rulesBlow } from "../../../content/hard.ts";
import type { Foe, FoeCtx } from "./foe.ts";
import { inHerWork } from "./foe.ts";
import { go, ready, take, under } from "./place.ts";

/** The spear, Regular and Hard. */
const SPEAR = rulesBlow(8, 12);

/** The move he opens on where a fight says so (content/act2/fights.ts `turnOne`), by name: until he has made it his spear is up. */
export const LOWERS = "Lower the Spear";

/** The spear at a card, once for that card: what he still had to throw this Work is thrown. */
function throws(x: FoeCtx, card: number): void {
  delete x.me.own;
  x.strike("spear", { card });
}

export const watch: Foe = {
  says: (hard, n = SPEAR[hard ? 1 : 0]) => `A card laid in his lamplight draws his spear${hard ? ", even as he falls" : ""}: ${n}, past walls. The lamp moves one block each turn.`,
  beside: { n: SPEAR, flags: ["reach"] },
  brief: (hard, n = SPEAR[hard ? 1 : 0]) => `A card laid in his lamplight draws his spear${hard ? ", even as he falls" : ""}: ${n}, past walls; the lamp moves one block each turn.`,
  more: [
    "The lamp lights the last block as he comes in. Each turn he moves it one block nearer to you, and from block 1 it goes back to the last. If he loses his move, the lamp stays where it is.",
    "The spear comes once for a card, after the card has activated for the last time. If he falls first, on Hard he throws it as he falls, and on Regular he throws nothing. What already stands on the lit block draws nothing. Guard stops the spear.",
    `Where he opens a fight on ${LOWERS}, his spear is up on that turn, and a card laid in his light draws nothing.`,
    "While he stands, his lamp is one of your lights. It settles the caves' night things, and a card that counts lights counts it. Two Stair Watches never light one block.",
  ],
  enters: (x) => {
    x.me.lamp = true;
    take(x, x.c.len - 1);
  },
  readies: (x) => {
    ready(x);
    if (x.move === LOWERS) x.me.up = true;
    else delete x.me.up;
  },
  starts: (x, laid) => {
    const lit = x.me.up === true ? undefined : laid.find((l) => under(x, l.at, l.at + l.width - 1));
    if (lit === undefined) delete x.me.own;
    else x.me.own = { lit: lit.uid };
  },
  fired: (x, at) => {
    if (x.me.up !== true && at.laid && at.card !== null && under(x, at.block, at.block + at.width - 1)) throws(x, at.card);
  },
  falls: (x) => {
    const lit = x.me.own?.["lit"];
    if (x.hard && lit !== undefined && inHerWork(x)) throws(x, Number(lit));
  },
  after: (x) => x.sign("lamp", { block: go(x) }),
};
