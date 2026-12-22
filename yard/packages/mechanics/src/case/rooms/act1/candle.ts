// Down in the Wine Cellar (fights.md 6): one tallow candle, and the rats are after it. Each one standing as your turn ends
// eats 1 of it, and with it gone every rat bites twice.

import type { EncSim, EnemyId, EnemyUid } from "@yard/core";
import { emitMech } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** How much candle there is, and who eats it. */
type Data = { readonly tallow: number; readonly who: EnemyId };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** `dark` from the turn after the last of it went, so that nobody bites twice who had not said so. */
type Candle = { readonly left: number; readonly dark: boolean };
const candle = (es: EncSim, s: Candle | null): Candle => s ?? { left: dataOf(es).tallow, dark: false };

const eats = (es: EncSim): number => es.enc.enemies.filter((e) => e.enemy === dataOf(es).who).length;
const bitesTwice = (es: EncSim, s: Candle | null, foe: EnemyUid): boolean => candle(es, s).dark && es.enc.enemies.some((e) => e.uid === foe && e.enemy === dataOf(es).who);

/** What each bit of it left is worth to a test player, in health. */
const LIGHT = 0.5;

export const candleRule: RoomRule<Candle | null> = {
  id: "the_candle",
  hooks: {
    turnStart: (es, s) => {
      const now = candle(es, s);
      if (now.left > 0 || now.dark) return;
      keep(es, { ...now, dark: true });
      emitMech(es, "case", "candle", 0, () => "The candle is gone. In the dark every rat bites twice.");
    },
    turnEnd: (es, s) => {
      const now = candle(es, s), n = Math.min(now.left, eats(es));
      if (n === 0) return;
      keep(es, { ...now, left: now.left - n });
      emitMech(es, "case", "candle", n, () => `The rats eat ${n} of the candle.`);
    },
  },
  foes: {
    attack: (es, s, foe, as) => (bitesTwice(es, s, foe) ? { amount: as.amount, times: as.times * 2 } : null),
    traits: (es, s, foe) => (bitesTwice(es, s, foe) ? [{ id: "in_the_dark", name: "In the dark", says: "It bites twice." }] : []),
  },
  observe: (es, s) => {
    const { left, dark } = candle(es, s);
    return { left: { n: left, of: dataOf(es).tallow }, short: dark ? "Dark: every rat bites twice" : "Each rat eats 1 of the candle a turn" };
  },
  narrate: (now) => [`Candle left: ${(now as { readonly left: { readonly n: number } }).left.n}.`],
  value: (es, s) => LIGHT * candle(es, s).left,
};
