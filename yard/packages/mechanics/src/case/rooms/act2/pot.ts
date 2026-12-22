// Coffee on the Picket Line (fights.md 6): so many cups in the pot, one a turn, to drink or to hand on. What is left of
// it at the end is the old man's, and he is a better talker with a cup in his hand.

import type { CardId, EncSim } from "@yard/core";
import { lendToHand } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly cup: CardId; readonly cups: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const isCup = (es: EncSim, uid: number): boolean => es.run.deck[uid as never]?.card === dataOf(es).cup;
const held = (es: EncSim) => es.enc.piles.hand.filter((h) => isCup(es, h.uid)).map((h) => h.uid);
const left = (es: EncSim): number => Math.max(0, dataOf(es).cups - es.enc.piles.exhausted.filter((u) => isCup(es, u)).length);

export const potRule: RoomRule = {
  id: "pot",
  hooks: { afterDraw: (es) => { if (held(es).length === 0 && left(es) > 0) lendToHand(es, dataOf(es).cup); } },
  keepsHand: held,
  counter: (es, _s, of) => (of === "cups" ? left(es) : 0),
  observe: (es) => ({ short: `${left(es)} ${left(es) === 1 ? "cup" : "cups"} in the pot` }),
};
