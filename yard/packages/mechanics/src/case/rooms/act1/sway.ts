// The Man on the Flagpole (fights.md 18): a man sits on a flagpole over the fight. Every Attack you play shakes it, and so does the
// saw. What the case pays is read from how much, and at the end of it he comes down and nobody pays.

import type { EncSim } from "@yard/core";
import { defOf, emitMech } from "@yard/core";
import { keep, roomOf, saysLeft } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** At how much he falls. For the test players: what each costs them, in health, and what is lost past `kind` (who owes you one). */
type Data = { readonly falls: number; readonly each: number; readonly kind: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

type Pole = { readonly sway: number };

/** What the count is called where an amount reads it. */
export const SWAY = "Sway";

/** What somebody who owes you one is worth, in health, as the sim has it. */
const OWED = 12;

function shake(es: EncSim, s: Pole | null, n: number): void {
  const sway = Math.min(dataOf(es).falls, (s?.sway ?? 0) + n);
  keep(es, { sway });
  emitMech(es, "case", "sway", sway, () => (sway < dataOf(es).falls ? `The pole leans: ${sway} Sway.` : "Down he comes."));
  if (sway < dataOf(es).falls || es.enc.outcome !== null) return;
  es.enc.unpaid = true;
  es.enc.outcome = "victory";
}

export const swayRule: RoomRule<Pole | null> = {
  id: "sway",
  hooks: {
    turnStart: (es, s) => { if (s === null) keep(es, { sway: 0 }); },
    cardPlayed: (es, s, card) => { if (defOf(es.game, es.run, card).type === "attack") shake(es, s, 1); },
  },
  counter: (_es, s) => s?.sway ?? 0,
  hears: { sway: { apply: (es, s, n) => shake(es, s, n), text: (n) => `shake the pole, ${n} Sway` } },
  observe: (es, s) => {
    const [sway, of] = [s?.sway ?? 0, dataOf(es).falls];
    return { sway, left: { n: of - sway, of, says: `${of - sway} more, and he comes down` } };
  },
  narrate: (now) => {
    return [`The pole: ${(now as { readonly sway: number }).sway} Sway.`, ...saysLeft(now)];
  },
  carries: true,
  value: (es, s) => {
    const { each, kind } = dataOf(es), sway = s?.sway ?? 0;
    return -each * sway - (sway > kind ? OWED : 0);
  },
};
