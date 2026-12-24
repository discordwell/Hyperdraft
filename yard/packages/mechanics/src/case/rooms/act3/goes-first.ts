// The Other Mr. Sloane (fights.md 58): he fights with your deck, and he has been here before you. As your first turn ends
// he takes the best cover left in your draw pile, and stands behind it through your second. It is his until he is put down,
// and then yours again, free. From the second turn on his own move plays the three that lie face up (core ops/playsYours.ts).

import type { CardUid, EncSim, EnemyId } from "@yard/core";
import { addBlock, cardSaid, emitMech, takeCard, turned } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who it is that goes first. */
const himOf = (es: EncSim) => es.enc.enemies.find((e) => e.enemy === (roomOf(es).rule as unknown as { readonly who: EnemyId }).who);

const coverOf = (es: EncSim, card: CardUid): number => turned(es, card, 0).reduce((n, t) => n + (t.does === "block" ? t.amount : 0), 0);

/** The card in your draw pile that covers most, wherever in it that lies; null with none that does, or with him gone, or after the first turn. */
function first(es: EncSim): { readonly card: CardUid; readonly name: string; readonly block: number } | null {
  if (es.enc.turn !== 1 || himOf(es) === undefined) return null;
  const [best] = [...es.enc.piles.window, ...es.enc.piles.unseen].map((card) => ({ card, block: coverOf(es, card) })).sort((a, b) => b.block - a.block || a.card - b.card);
  return best === undefined || best.block === 0 ? null : { ...best, name: cardSaid(es.game, es.run, best.card) };
}

export const goesFirstRule: RoomRule = {
  id: "goes_first",
  hooks: {
    turnEnd: (es) => {
      const [him, his] = [himOf(es), first(es)];
      if (him === undefined || his === null) return;
      emitMech(es, "case", "goes_first", his.block, () => `He goes first. He has your ${his.name}, and it covers him for ${his.block}.`);
      takeCard(es, his.card, him.uid);
      addBlock(es, { unit: "enemy", uid: him.uid }, his.block);
    },
  },
  observe: (es) => {
    const his = first(es);
    return his === null ? null : { short: `First he takes your ${his.name}`, sign: { word: his.name } };
  },
};
