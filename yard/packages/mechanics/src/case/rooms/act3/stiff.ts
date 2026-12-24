// After Hours at Lindauer's (fights.md 63): the dummies come a step nearer each turn you are not looking. Every lens you
// pitch holds one of them, the nearest first, and a scry holds them all: no step and no swing. At arm's length a turn
// unwatched is his swing.

import type { ActionId, EncSim, EnemyState, EnemyUid } from "@yard/core";
import { effectiveSymbols, enemyDef, hesitate, parseSpendPayload, showMove } from "@yard/core";
import { WAITS, isRuled, keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: how many steps off they start, and the three things one of them does. */
type Numbers = { readonly steps: number; readonly nearer: ActionId; readonly swing: ActionId; readonly stiff: ActionId };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** How many steps nearer each has come, and whether you have scried this turn. */
type Floor = { readonly come: { readonly [uid: string]: number }; readonly scried?: true };
const floor = (s: unknown): Floor => (s as Floor | null) ?? { come: {} };
const off = (es: EncSim, s: unknown, foe: EnemyUid): number => Math.max(0, numbers(es).steps - (floor(s).come[foe] ?? 0));

/** One who can stand stiff and does not walk: he stands where he is (the one in the door). */
const stands = (es: EncSim, e: EnemyState): boolean => { const p = enemyDef(es.game.content, e.enemy).pattern; return p !== null && p.ruled !== true && p.actions.some((a) => a.id === numbers(es).stiff); };
/** Everybody else walks, the dummies and whoever came along with them: he has moves of his own once he is there. */
const walkers = (es: EncSim): EnemyState[] => es.enc.enemies.filter((e) => !stands(es, e));
const walks = (es: EncSim, foe: EnemyUid): boolean => walkers(es).some((e) => e.uid === foe);
/** Held: a dummy stands stiff, and anybody else just stands. */
const hold = (es: EncSim, e: EnemyState): boolean => (enemyDef(es.game.content, e.enemy).pattern?.actions.some((a) => a.id === numbers(es).stiff) === true ? showMove(es, e.uid, numbers(es).stiff) : hesitate(es, e.uid));

/** A scry holds everybody. One who is just in has no move yet to take from him. */
const holdAll = (es: EncSim): void => { for (const e of [...es.enc.enemies]) if (!e.justIn) hold(es, e); };

const OFF = ["Close enough to hit you", "One step off", "Two steps off", "Three steps off"] as const;

export const stiffRule: RoomRule = {
  id: "stiff",
  hooks: {
    turnStart: (es, s) => keep(es, { come: floor(s).come }),
    // At once, so that what stands over them is what comes: nobody swings this turn, however it ends.
    scried: (es, s) => {
      keep(es, { ...floor(s), scried: true });
      holdAll(es);
    },
    turnEnd: (es, s, end) => {
      const spent = parseSpendPayload(end.payload)?.spend ?? [];
      const lenses = spent.flatMap((uid) => effectiveSymbols(es, uid)).filter((x) => x === "lens" || x === "wild").length;
      const nearest = walkers(es).sort((a, b) => off(es, s, a.uid) - off(es, s, b.uid));
      const scry = floor(s).scried === true;
      const held = scry ? nearest : nearest.slice(0, lenses);
      if (scry) holdAll(es);
      for (const e of held) if (!e.justIn) hold(es, e);
      // One lying on the floor does not walk. One who is just in walks too: it is a step, not a swing.
      const come = Object.fromEntries(walkers(es).filter((e) => !held.includes(e)).map((e) => [e.uid, (floor(s).come[e.uid] ?? 0) + 1]));
      keep(es, { ...floor(s), come: { ...floor(s).come, ...come } });
    },
  },
  foes: {
    move: (es, s, foe, picked) => {
      if (!walks(es, foe)) return picked;
      const near = off(es, s, foe) === 0;
      if (isRuled(es, foe)) return near ? numbers(es).swing : numbers(es).nearer;
      return near ? picked : WAITS;
    },
    traits: (es, s, foe) => {
      if (!walks(es, foe)) return [];
      const n = off(es, s, foe);
      return [{ id: "steps_off", name: OFF[n]!, n, says: n === 0 ? `He ${isRuled(es, foe) ? "swings" : "makes his move"} as your turn ends, unless a lens on the case or a scry holds him.` : "He comes a step nearer as your turn ends, unless a lens on the case or a scry holds him." }];
    },
  },
  // The row stands as near as the nearest of them has come.
  observe: (es, s) => {
    const all = walkers(es).map((e) => off(es, s, e.uid));
    return { near: all.length === 0 ? 0 : 1 - Math.min(...all) / numbers(es).steps };
  },
};
