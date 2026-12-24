// Visiting Hours (fights.md 17): the ward stirs on a turn you play more cards than there are of them. They stand still
// that turn (their own move asks the same, as the condition `busy`), and enough such turns wake it.

import type { EncSim } from "@yard/core";
import { didDeed } from "../../deeds.ts";
import type { RoomRule } from "../rule.ts";

const need = (es: EncSim): number => es.enc.enemies.length + 1;

export const ward: RoomRule = {
  id: "ward",
  hooks: { turnEnd: (es) => { if (es.enc.turnState.played >= need(es)) didDeed(es, es.enc.turnState.played); } },
  observe: (es) => {
    const n = need(es), more = Math.max(0, n - es.enc.turnState.played);
    return { short: more === 0 ? "They stand still" : `${more} more ${more === 1 ? "card" : "cards"}, and they stop`, sign: more === 0 ? { done: true } : { n: more } };
  },
};
