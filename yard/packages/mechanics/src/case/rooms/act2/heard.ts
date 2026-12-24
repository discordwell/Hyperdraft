// The Wire Chief (fights.md 34): he has heard what you pitched last turn, so it counts for nothing in this one. While he
// is on the line you can hear what he hears, and one of the calls is yours as the case closes; beaten, he is off it.

import type { EnemyId, EncSim, Sym } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The symbols that count for nothing now. A wild is never one of them. */
type Heard = { readonly dead: readonly Sym[] };

/** Who listens, and the calls you may choose from. */
type Data = { readonly by: EnemyId; readonly calls: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;
const listening = (es: EncSim): boolean => es.enc.enemies.some((e) => e.enemy === dataOf(es).by);

/** What a call you overheard is worth to a test player, in health. */
const A_CALL = 4;

export const heardRule: RoomRule<Heard | null> = {
  id: "heard",
  pitched: (es, _s, symbols) => keep(es, { dead: SYMBOLS.filter((x) => symbols.includes(x)) }),
  symbolsOf: (_es, s, _card, shows) => (s === null ? shows : shows.filter((x) => x === "wild" || !s.dead.includes(x))),
  foes: {
    traits: (es, _s, foe) => (es.enc.enemies.some((e) => e.uid === foe && e.enemy === dataOf(es).by) ? [{ id: "on_the_line", name: "On the line", says: `Close the case with him on the line, and you choose your next lead from ${dataOf(es).calls} he overheard. Beat him, and they hang up.` }] : []),
  },
  counter: (es) => (listening(es) ? 1 : 0),
  carries: true,
  value: (es) => (listening(es) ? A_CALL : 0),
  observe: (_es, s) => s,
  narrate: (now) => {
    const dead = (now as Heard | null)?.dead ?? [];
    return dead.length === 0 ? [] : [`Dead this turn, for you spent ${dead.length === 1 ? "it" : "them"} last turn: ${dead.join(", ")}.`];
  },
};
