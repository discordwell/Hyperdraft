// The Shell Game (fights.md 6): the shell man's take is what the case pays, and every turn he goes on he has less of it left.

import type { EncSim } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What is there as you sit down, and how much less each turn after. */
type Data = { readonly opens: number; readonly less: number };

/** What the count is called where an amount reads it. */
export const THE_TAKE = "gold in his take";

/** What a gold piece of it is worth to a test player, in health. */
const GOLD = 0.2;

const left = (es: EncSim): number => {
  const { opens, less } = roomOf(es).rule as unknown as Data;
  return Math.max(0, opens - less * (es.enc.turn - 1));
};

export const takeRule: RoomRule = {
  id: "the_take",
  counter: (es) => left(es),
  observe: (es) => ({ take: left(es), sign: { n: left(es) }, short: `His take: $${(roomOf(es).rule as unknown as Data).less} less every turn` }),
  narrate: (now) => [`His take: $${(now as { readonly take: number }).take}.`],
  carries: true,
  value: (es) => GOLD * left(es),
};
