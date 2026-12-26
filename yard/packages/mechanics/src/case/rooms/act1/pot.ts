// The Pot (fights.md 19): a dice game you can walk out of whenever you like, with what is in the pot. All of it lies there
// as you come in, and each blow of theirs that hurts you knocks some of it out. Nothing puts any back, so it is never
// fatter a turn later (docs/yard/four-dollars/staying.md).

import type { EncSim } from "@yard/core";
import { emitMech } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What the pot opens with, and what a blow that hurts takes out of it. */
type Data = { readonly opens: number; readonly takes: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

type Table = { readonly pot: number };

/** What a gold piece of it is worth to a test player, in health. */
const GOLD = 0.2;

export const potRule: RoomRule<Table | null> = {
  id: "the_pot",
  hooks: { turnStart: (es, s) => { if (s === null) keep(es, { pot: dataOf(es).opens }); } },
  afterHit: (es, s, hit) => {
    if (s === null || s.pot === 0 || !hit.attack || (hit.lost ?? 0) <= 0) return;
    const pot = Math.max(0, s.pot - dataOf(es).takes);
    keep(es, { pot });
    emitMech(es, "case", "pot", pot, () => `The pot: $${pot}.`);
  },
  counter: (_es, s) => s?.pot ?? 0,
  comesTo: (_es, s) => s?.pot ?? null,
  observe: (_es, s) => (s === null ? null : { inThePot: s.pot, sign: { n: s.pot } }),
  narrate: (now) => (now === null ? [] : [`The pot: $${(now as { readonly inThePot: number }).inThePot}.`]),
  carries: true,
  value: (_es, s) => GOLD * (s?.pot ?? 0),
};
