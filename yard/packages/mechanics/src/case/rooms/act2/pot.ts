// Coffee on the Picket Line (fights.md 6): so many cups in the pot, one a turn, to drink or to hand on. What is left of
// it at the end is the old man's, and he is a better talker with a cup in his hand. Whoever gets through to you knocks one over.

import type { CardId, EncSim } from "@yard/core";
import { lendToHand } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly cup: CardId; readonly cups: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const isCup = (es: EncSim, uid: number): boolean => es.run.deck[uid as never]?.card === dataOf(es).cup;
const held = (es: EncSim) => es.enc.piles.hand.filter((h) => isCup(es, h.uid)).map((h) => h.uid);
/** Your health as they came at you, and the cups gone over since. */
type Pot = { readonly hp: number; readonly spilled: number };
const left = (es: EncSim, s: Pot | null): number => Math.max(0, dataOf(es).cups - (s?.spilled ?? 0) - es.enc.piles.exhausted.filter((u) => isCup(es, u)).length);

export const potRule: RoomRule<Pot | null> = {
  id: "pot",
  hooks: {
    turnEnd: (es, s) => keep(es, { hp: es.run.hp, spilled: s?.spilled ?? 0 }),
    afterDraw: (es, s) => {
      const now = s !== null && es.run.hp < s.hp ? { hp: es.run.hp, spilled: s.spilled + 1 } : s;
      if (now !== s) keep(es, now);
      if (held(es).length === 0 && left(es, now) > 0) lendToHand(es, dataOf(es).cup);
    },
  },
  keepsHand: held,
  counter: (es, s, of) => (of === "cups" ? left(es, s) : 0),
  observe: (es, s) => ({ short: `${left(es, s)} ${left(es, s) === 1 ? "cup" : "cups"} in the pot${s === null || s.spilled === 0 ? "" : `, ${s.spilled} spilled`}`, sign: { n: left(es, s) } }),
};
