// SCP-914, the Clockworks (2026-12-22): each turn it works on the last card he aimed at it, as its dial stands. Before, only
// 1:1 did anything: on the turns after it every card of a hand was played, and nothing he chose mattered.

import type { FoeState, Remade, SignKind } from "../../types.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The setting of its dial that copies, and the move it makes there once a card has been aimed at it, by their names (content/act2/things.ts). */
export const EVEN = "1:1";
export const COPIES = "A Wrong Copy";
/** How much louder each of the two is that come out on Very Fine. */
export const LOUDER = 2;
/**
 * How many copies walk out of it in a fight. 2026-12-24: one came every fifth turn without end, each a head more for the
 * prize money, so a won fight paid the more the longer he kept the machine loose and aimed at it.
 */
export const COPIES_MOST = 2;

/** What each other setting makes of the card, by its move's name: the change, the sign it gives, and the setting in words. */
const SETTINGS: Readonly<Record<string, { readonly to: Remade; readonly sign: SignKind; readonly n?: number; readonly says: string }>> = {
  Fine: { to: "better", sign: "refines", says: "that card is upgraded for this fight" },
  "Very Fine": { to: "twice", sign: "doubles", n: LOUDER, says: `that card is two for this fight, each Loud ${LOUDER} more` },
  Rough: { to: "gone", sign: "wrecks", says: "that card is gone for this fight" },
  Coarse: { to: "half", sign: "halves", says: "that card has half its numbers for this fight" },
};
const ON_EVEN = "a Wrong Copy walks out";

/** Whether it has put out all it does. */
export const outOfCopies = (me: Pick<FoeState, "copies"> | undefined): boolean => (me?.copies ?? 0) >= COPIES_MOST;

const isEven = (move: string | null): boolean => move === EVEN || move === COPIES;

/** What a setting does, by its move's name; null for a move that is no setting. */
export const settingSays = (move: string, me?: Pick<FoeState, "copies">): string | null => (isEven(move) ? `${EVEN} today: ${outOfCopies(me) ? "two copies have walked out, so no more come" : ON_EVEN}.` : SETTINGS[move] === undefined ? null : `${move} today: ${SETTINGS[move]!.says}.`);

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
  says: () => "Its dial goes round and round, one setting a turn. Each works on the last card you aimed at it.",
  today: settingSays,
  more: [
    ...Object.entries(SETTINGS).map(([name, { says }]) => `${name}: ${says}.`),
    "Aim nothing at it and it works on nothing. Noise and Fright on every loose thing are not aimed at it.",
    "Take its move and it works on nothing that turn. Its dial turns all the same.",
    "What comes out goes to your discard pile, a card you had used up too. One that is upgraded already comes out of Fine as it was.",
    "Half a number is rounded up.",
  ],
  puts: { move: COPIES, says: `On ${EVEN} ${ON_EVEN} if you aimed at it that turn, two a fight at most.`, when: (x) => isEven(x.move) && x.me.card !== undefined && !outOfCopies(x.me) },
  starts: (x) => void delete x.me.card,
  at: {
    aim: (x, { mine }) => {
      const card = x.port.card();
      if (!mine || card === null || x.move === null) return;
      x.me.card = card.uid;
      if (isEven(x.move) && !outOfCopies(x.me)) x.show(COPIES);
    },
  },
  // Once it has made its move, so that the card comes out of it as it stands at home again.
  after: (x) => {
    if (x.move === COPIES) x.me.copies = (x.me.copies ?? 0) + 1;
    works(x);
    delete x.me.card;
  },
};
