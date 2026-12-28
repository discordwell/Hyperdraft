// Knock Three Times (fights.md 42): each knock is one symbol, and the door does not say which. Every symbol you pitch is
// tried on the knock that is open until one is right, one knock a turn; a wrong one is crossed off, and the man on the
// step swings harder for it. Put him down, and his head hits the door: that is a knock too, whichever it was, and the
// next man opens to see who it is.

import type { EncSim, EnemyId, Json, Sym, SymbolsGoal } from "@yard/core";
import { SYMBOLS, addEnemy, arrivalOrigin, emitMech, foundOutLater, progressSteps, rngKeys, shuffled } from "@yard/core";
import { rewriteStep } from "../../progress.ts";
import { fillStep } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who minds the noise, and what each wrong knock puts on his swing. */
type Data = { readonly enemy: EnemyId; readonly more: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** How many knocks were wrong, this fight, and the last turn a card of yours filled one. */
type Wrong = { readonly wrong: number; readonly filled?: number };
const openKnock = (es: EncSim) => progressSteps(es.enc.progress).find((x) => !x.filled);
const wrongOf = (s: Json): number => (s as Wrong | null)?.wrong ?? 0;
const knocked = (es: EncSim, s: Json): boolean => (s as Wrong | null)?.filled === es.enc.turn;

/**
 * The symbol a knock wants: the first of a dealt order that is not crossed off. It is worked out when it is needed and
 * kept nowhere, so a test player's guess at the seed is a guess at the door.
 */
function wants(es: EncSim, at: number, left: readonly Sym[]): Sym {
  return shuffled(es.run.seed, rngKeys.calls(es.enc.key, at), SYMBOLS).find((x) => left.includes(x))!;
}

export const knocksRule: RoomRule = {
  id: "knocks",
  // A card that fills is one knock like any other, and it is the turn's.
  fills: (es, s, n) => (knocked(es, s) ? 0 : Math.min(1, n)),
  hasFilled: (es, s) => keep(es, { wrong: wrongOf(s), filled: es.enc.turn }),
  tries: (es, s, pool) => {
    const at = progressSteps(es.enc.progress).findIndex((x) => !x.filled);
    const step = progressSteps(es.enc.progress)[at];
    // A try is something done at the door, whatever comes of it, so no Floor opens it for you.
    if (step === undefined) return { ...pool, tried: true };
    if (knocked(es, s)) return { symbols: [], wilds: 0, tried: true };
    const goal = step.def.goals.find((g): g is SymbolsGoal => g.goal === "symbols")!;
    let left: readonly Sym[] = goal.accepts;
    // The screen's own look ahead does not know what the door wants, unless there is one thing left it can be.
    const asked = es.run.ahead === true && left.length > 1;
    const tried = new Set(pool.symbols.filter((x) => left.includes(x))).size;
    if (asked && tried > 0) foundOutLater(es, "case", tried);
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
    return yes !== null ? { symbols: [yes], wilds: 0, tried: true } : { symbols: [], wilds: Math.min(1, pool.wilds), tried: true };
  },
  // Regression (a newcomer, 2026-12-28): a card had made the turn's knock already, and what he spent did nothing and nobody said why.
  observe: (es, s) => (knocked(es, s) ? { short: "No more knocks this turn", sign: { done: true } } : null),
  foes: {
    attack: (es, s, foe, as) => {
      const { enemy, more } = dataOf(es);
      const he = es.enc.enemies.some((e) => e.uid === foe && e.enemy === enemy);
      return he ? { amount: as.amount + more * wrongOf(s), times: as.times } : null;
    },
    gone: (es, _s, _foe, { was }) => {
      const { enemy } = dataOf(es);
      const knock = openKnock(es);
      if (was.enemy !== enemy || was.hp > 0 || knock === undefined) return;
      emitMech(es, "case", "head", 1, () => "His head hits the door. It counts as a knock.");
      fillStep(es, knock.key, false);
      if (openKnock(es) !== undefined && es.enc.outcome === null) addEnemy(es, enemy, { origin: arrivalOrigin(es, enemy), cast: null, ownStep: null, from: null });
    },
    traits: (es, _s, foe) => {
      const { enemy } = dataOf(es);
      return es.enc.enemies.some((e) => e.uid === foe && e.enemy === enemy) ? [{ id: "hard_head", name: "Knocks as he falls", says: "Put him down, and his head knocks for you: the knock that is open is done. The next man comes out to see who it is." }] : [];
    },
  },
};
