// Knock Three Times (fights.md 42): each knock is one symbol, and the door does not say which. Every symbol you pitch is
// tried on the knock that is open until one is right, one knock a turn; a wrong one is crossed off, and the man on the
// step swings harder for it.

import type { EncSim, EnemyId, Json, Sym, SymbolsGoal } from "@yard/core";
import { SYMBOLS, emitMech, foundOutLater, progressSteps, rngKeys, shuffled } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who minds the noise, and what each wrong knock puts on his swing. */
type Data = { readonly enemy: EnemyId; readonly more: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How many knocks were wrong, this fight. */
type Wrong = { readonly wrong: number };
const wrongOf = (s: Json): number => (s as Wrong | null)?.wrong ?? 0;

/**
 * The symbol a knock wants: the first of a dealt order that is not crossed off. It is worked out when it is needed and
 * kept nowhere, so a test player's guess at the seed is a guess at the door.
 */
function wants(es: EncSim, at: number, left: readonly Sym[]): Sym {
  return shuffled(es.run.seed, rngKeys.calls(es.enc.key, at), SYMBOLS).find((x) => left.includes(x))!;
}

export const knocksRule: RoomRule = {
  id: "knocks",
  tries: (es, s, pool) => {
    // A try is something done at the door, whatever comes of it, so no Floor opens it for you.
    es.enc.turnState.placed = true;
    const at = progressSteps(es.enc.progress).findIndex((x) => !x.filled);
    const step = progressSteps(es.enc.progress)[at];
    if (step === undefined) return pool;
    const goal = step.def.goals.find((g): g is SymbolsGoal => g.goal === "symbols")!;
    let left: readonly Sym[] = goal.accepts;
    // The screen's own look ahead does not know what the door wants, unless there is one thing left it can be.
    const asked = es.run.ahead === true && left.length > 1;
    if (asked && pool.symbols.some((x) => left.includes(x))) foundOutLater(es, "case");
    const no: Sym[] = [];
    let yes: Sym | null = null;
    for (const x of new Set(pool.symbols)) {
      if (yes !== null || !left.includes(x) || asked) continue;
      if (x === wants(es, at, left)) yes = x;
      else {
        no.push(x);
        left = left.filter((y) => y !== x);
      }
    }
    if (no.length > 0) {
      keep(es, { wrong: wrongOf(s) + no.length });
      emitMech(es, "case", "knock", no.length, () => `You knock with ${no.join(", then ")}. Nothing.`);
      const crossed: SymbolsGoal = { ...goal, accepts: left as SymbolsGoal["accepts"] };
      rewriteStep(es, { step: "key", key: step.key }, { ...step.def, goals: [crossed] }, null);
    }
    // One knock a turn: the right symbol, or a wild when none of them was.
    return yes !== null ? { symbols: [yes], wilds: 0 } : { symbols: [], wilds: Math.min(1, pool.wilds) };
  },
  foes: {
    attack: (es, s, foe, as) => {
      const { enemy, more } = dataOf(es);
      const he = es.enc.enemies.some((e) => e.uid === foe && e.enemy === enemy);
      return he ? { amount: as.amount + more * wrongOf(s), times: as.times } : null;
    },
  },
};
