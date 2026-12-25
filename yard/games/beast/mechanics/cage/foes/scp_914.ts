// SCP-914, the Clockworks (2026-12-22): each turn it works on the last card he aimed at it, as its dial stands. Before, only
// 1:1 did anything: on the turns after it every card of a hand was played, and nothing he chose mattered.

import type { FoeState, Remade, SignKind } from "../../types.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The setting of its dial that copies, and the move it makes there once a card has been aimed at it, by their names (content/act2/things.ts). */
export const EVEN = "1:1";
export const COPIES = "A Wrong Copy";
/** The Wrong Copies that walk out of it in one fight, and no more (as asked, 2026-12-25): one came each time round before, for as long as the fight was kept open. */
export const COPIES_MOST = 2;
/** How much louder each of the two is that come out on Very Fine. */
export const LOUDER = 2;

/** What each other setting makes of the card, by its move's name: the change, the sign it gives, and the setting in words. */
const SETTINGS: Readonly<Record<string, { readonly to: Remade; readonly sign: SignKind; readonly n?: number; readonly says: string }>> = {
  Fine: { to: "better", sign: "refines", says: "that card is upgraded for this fight" },
  "Very Fine": { to: "twice", sign: "doubles", n: LOUDER, says: `that card is two for this fight, each Loud ${LOUDER} more` },
  Rough: { to: "gone", sign: "wrecks", says: "that card is gone for this fight" },
  Coarse: { to: "half", sign: "halves", says: "that card has half its numbers for this fight" },
};
const ON_EVEN = "a Wrong Copy walks out";
const IN_A_FIGHT = "Two come out in a fight.";
const TURNS = "Its dial goes round and round, one setting a turn.";

const isEven = (move: string | null): boolean => move === EVEN || move === COPIES;

/** Whether all the Wrong Copies of this fight have come out of it. */
export const allOut = (me: Pick<FoeState, "copies">): boolean => (me.copies ?? 0) >= COPIES_MOST;

/** What 1:1 does once they have: nothing with his card. */
export const EVEN_ALL_OUT = `${EVEN} today: no Wrong Copy walks out any more. ${IN_A_FIGHT}`;
/** What a setting does, by its move's name; null for a move that is no setting. */
export const settingSays = (move: string): string | null => (isEven(move) ? `${EVEN} today: ${ON_EVEN}, two at most in a fight.` : SETTINGS[move] === undefined ? null : `${move} today: ${SETTINGS[move]!.says}.`);

/** The machine works on the card in it. */
function works(x: FoeCtx): void {
  const { card } = x.me;
  const set = SETTINGS[x.move ?? ""];
  if (card === undefined || set === undefined) return;
  const done = x.port.remake(card, set.to, set.n ?? 0);
  x.sign(done ? set.sign : "leaves", { card }, set.n);
}

export const scp914: Foe = {
  // 2026-12-24, as asked: that the dial goes round again and again, for the room is lost by whoever takes his time in it.
  says: () => `${TURNS} Each works on the last card you aimed at it.`,
  today: settingSays,
  stands: (me, move) => (isEven(move) && allOut(me) ? `${TURNS} ${EVEN_ALL_OUT}` : null),
  more: [
    `On ${EVEN} ${ON_EVEN} if you aimed at it, two at most in a fight. After that it takes Fright off itself there, whatever you aim at it.`,
    ...Object.entries(SETTINGS).map(([name, { says }]) => `${name}: ${says}.`),
    "Aim nothing at it and it works on nothing. Noise and Fright on every loose thing are not aimed at it.",
    "Take its move and it works on nothing that turn. Its dial turns all the same.",
    "What comes out goes to your discard pile, a card you had used up too. One that is upgraded already comes out of Fine as it was.",
    "Half a number is rounded up.",
  ],
  puts: { move: COPIES, says: `On ${EVEN} ${ON_EVEN}, if you aimed at it that turn. ${IN_A_FIGHT}`, when: (x) => isEven(x.move) && x.me.card !== undefined && !allOut(x.me) },
  starts: (x) => void delete x.me.card,
  at: {
    aim: (x, { mine }) => {
      const card = x.port.card();
      if (!mine || card === null || x.move === null) return;
      x.me.card = card.uid;
      if (isEven(x.move) && !allOut(x.me)) x.show(COPIES);
    },
  },
  // Once it has made its move, so that the card comes out of it as it stands at home again.
  after: (x) => {
    works(x);
    if (x.move === COPIES) x.me.copies = (x.me.copies ?? 0) + 1;
    delete x.me.card;
  },
};
