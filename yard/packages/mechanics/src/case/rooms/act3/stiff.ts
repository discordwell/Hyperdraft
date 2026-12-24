// After Hours at Lindauer's (fights.md 63): the dummies come a step nearer each turn you are not looking. Every lens you
// pitch holds one of them, the nearest first, and a scry holds them all: no step and no swing. At arm's length a turn
// unwatched is his swing.

import type { ActionId, EncSim, EnemyUid } from "@yard/core";
import { effectiveSymbols, enemyDef, parseSpendPayload, showMove } from "@yard/core";
import { keep, roomOf, ruledFoes } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: how many steps off they start, and the three things one of them does. */
type Numbers = { readonly steps: number; readonly nearer: ActionId; readonly swing: ActionId; readonly stiff: ActionId };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

/** How many steps nearer each has come, and the cards the fight had scried as the turn started. */
type Floor = { readonly come: { readonly [uid: string]: number }; readonly scried: number };
const floor = (s: unknown): Floor => (s as Floor | null) ?? { come: {}, scried: 0 };
const off = (es: EncSim, s: unknown, foe: EnemyUid): number => Math.max(0, numbers(es).steps - (floor(s).come[foe] ?? 0));

/** The dummies in the room: anybody else who came along walks and swings as he always does. */
const dummies = ruledFoes;
const isDummy = (es: EncSim, foe: EnemyUid): boolean => dummies(es).some((e) => e.uid === foe);
/** One who can stand stiff and does not walk: he stands where he is (the one in the door). */
const standing = (es: EncSim) => es.enc.enemies.filter((e) => { const p = enemyDef(es.game.content, e.enemy).pattern; return p !== null && p.ruled !== true && p.actions.some((a) => a.id === numbers(es).stiff); });

const OFF = ["Close enough to hit you", "One step off", "Two steps off", "Three steps off"] as const;

export const stiffRule: RoomRule = {
  id: "stiff",
  hooks: {
    turnStart: (es, s) => keep(es, { ...floor(s), scried: es.enc.scried }),
    turnEnd: (es, s, end) => {
      const spent = parseSpendPayload(end.payload)?.spend ?? [];
      const lenses = spent.flatMap((uid) => effectiveSymbols(es, uid)).filter((x) => x === "lens" || x === "wild").length;
      const nearest = dummies(es).sort((a, b) => off(es, s, a.uid) - off(es, s, b.uid));
      const scry = es.enc.scried > floor(s).scried;
      const held = scry ? nearest : nearest.slice(0, lenses);
      // One who is just in has no move yet to take from him.
      for (const e of scry ? [...held, ...standing(es)] : held) if (!e.justIn) showMove(es, e.uid, numbers(es).stiff);
      // One lying on the floor does not walk. One who is just in walks too: it is a step, not a swing.
      const come = Object.fromEntries(dummies(es).filter((e) => !held.includes(e)).map((e) => [e.uid, (floor(s).come[e.uid] ?? 0) + 1]));
      keep(es, { ...floor(s), come: { ...floor(s).come, ...come } });
    },
  },
  foes: {
    move: (es, s, foe, picked) => (!isDummy(es, foe) ? picked : off(es, s, foe) > 0 ? numbers(es).nearer : numbers(es).swing),
    traits: (es, s, foe) => {
      if (!isDummy(es, foe)) return [];
      const n = off(es, s, foe);
      return [{ id: "steps_off", name: OFF[n]!, n, says: n === 0 ? "He swings as your turn ends, unless a lens on the case or a scry holds him." : "He comes a step nearer as your turn ends, unless a lens on the case or a scry holds him." }];
    },
  },
  // The row stands as near as the nearest of them has come.
  observe: (es, s) => {
    const all = dummies(es).map((e) => off(es, s, e.uid));
    return { near: all.length === 0 ? 0 : 1 - Math.min(...all) / numbers(es).steps };
  },
};
