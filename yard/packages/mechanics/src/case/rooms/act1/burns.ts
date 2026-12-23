// Four Pieces of a Letter (fights.md 11): the janitor burns the card on top of your draw pile, which lies face up
// (content CaseDef.faceUp), so you see what goes next and can draw it first.

import { emitMech, toExhausted } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

export const burnsRule: RoomRule = {
  id: "burns",
  // Said over the card that lies face up, on a turn he will burn it.
  observe: (es) => ({ fate: es.enc.enemies.some((e) => e.enemy === roomOf(es).rule!["who"] && !e.justIn && e.intent?.hesitate === false) ? "He burns this next" : null }),
  hears: { burn: {
    apply: (es, _s, n) => {
      for (let i = 0; i < n; i++) {
        const top = es.enc.piles.window[0] ?? es.enc.piles.unseen[0];
        if (top === undefined) return;
        toExhausted(es, top);
        emitMech(es, "case", "burn", top, () => "Into the stove with it.");
      }
    },
    text: (n) => (n === 1 ? "burn the card on top of your draw pile" : `burn the ${n} cards on top of your draw pile`),
  } },
};
