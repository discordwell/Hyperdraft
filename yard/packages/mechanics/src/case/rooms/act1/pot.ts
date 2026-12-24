// The Pot (fights.md 19): a dice game you can walk out of whenever you like, with what is in the pot. It grows as each of
// your turns starts for as long as they both roll, and what is in it is how hard they hit.

import type { EncSim, EnemyId } from "@yard/core";
import { clamp, emitMech } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who rolls (one of them down, and nobody puts in any more), what the pot opens with, grows by and stops at. */
type Data = { readonly roll: readonly EnemyId[]; readonly opens: number; readonly grows: number; readonly most: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

type Table = { readonly pot: number };

/** What the counts it keeps are called where an amount reads them. */
export const IN_THE_POT = "gold in the pot";
export const TENS_IN_THE_POT = "10 in the pot";

/** What a gold piece of it is worth to a test player, in health. */
const GOLD = 0.2;

const rolling = (es: EncSim): boolean => dataOf(es).roll.every((who) => es.enc.enemies.some((e) => e.enemy === who));
const grown = (es: EncSim, pot: number, by: number): number => clamp(pot + by, 0, dataOf(es).most);
/** A turn starts, and both put in. */
const antes = (es: EncSim, s: Table | null): void => {
  if (s === null) keep(es, { pot: dataOf(es).opens });
  else if (rolling(es)) keep(es, { pot: grown(es, s.pot, dataOf(es).grows) });
};

export const potRule: RoomRule<Table | null> = {
  id: "the_pot",
  hooks: { turnStart: antes },
  turnAhead: antes,
  counter: (_es, s, of) => (s === null ? 0 : of === TENS_IN_THE_POT ? Math.floor(s.pot / 10) : s.pot),
  hears: { pot: { apply: (es, s, n) => {
    if (s === null) return;
    const pot = grown(es, s.pot, n);
    keep(es, { pot });
    emitMech(es, "case", "pot", pot, () => `The pot: $${pot}.`);
  }, text: (n) => `put ${n} more in the pot` } },
  observe: (es, s) => (s === null ? null : { inThePot: s.pot, sign: { n: s.pot }, ...(rolling(es) ? {} : { short: "The pot stays as it is" }) }),
  narrate: (now) => (now === null ? [] : [`The pot: $${(now as { readonly inThePot: number }).inThePot}.`]),
  carries: true,
  value: (_es, s) => GOLD * (s?.pot ?? 0),
};
