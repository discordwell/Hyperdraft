// Coffee in the Jungle (fights.md 6): the men by the fire want the coffee the new man is taking. Give one of them a cup
// (his moves say with what) and he sits down with it, out of the fight. One you have hit wants none of yours. Each cup
// makes the new man angrier, until all of them sit: then nobody stands by him, and he comes clean.

import type { ActionId, EncSim, EnemyId, EnemyUid } from "@yard/core";
import { changeStacks, defeatEnemy, emitMech, lying, rouse, showMove, yourDoing } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's own: who has the coffee, the Grit each cup gives him, what he does as you walk up and what he does when nobody stands by him; who wants a cup, and what they do once you have hit them. */
type Data = { readonly host: EnemyId; readonly grit: number; readonly pours: ActionId; readonly clean: ActionId; readonly men: readonly EnemyId[]; readonly swings: ActionId };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** Whom you have hit. */
type Fire = { readonly hit: readonly EnemyUid[] };
const fire = (s: Fire | null): Fire => s ?? { hit: [] };

const wantsOne = (es: EncSim, foe: EnemyUid): boolean => es.enc.enemies.some((e) => e.uid === foe && dataOf(es).men.includes(e.enemy));
/** One of them never got his cup because you put him down; one who gets up again may yet. */
const without = (es: EncSim): boolean => [...es.enc.defeated.filter((d) => d.left !== true), ...lying(es).map((d) => d.enemy)].some((d) => dataOf(es).men.includes(d.enemy));
/** Every one of them has his cup. */
const allSit = (es: EncSim): boolean => !without(es) && !es.enc.enemies.some((e) => dataOf(es).men.includes(e.enemy));

export const coffeeRule: RoomRule<Fire | null> = {
  id: "the_coffee",
  hooks: {
    // He is pouring as you walk up, and the first of his bottle is yours.
    turnStart: (es) => {
      const host = es.enc.turn === 1 ? es.enc.enemies.find((e) => e.enemy === dataOf(es).host) : undefined;
      if (host !== undefined) rouse(es, host.uid, dataOf(es).pours);
    },
  },
  foes: {
    move: (es, s, foe, picked) => {
      if (fire(s).hit.includes(foe)) return dataOf(es).swings;
      return enemyIs(es, foe, dataOf(es).host) && allSit(es) ? dataOf(es).clean : picked;
    },
    struck: (es, s, foe, source) => {
      if (!wantsOne(es, foe) || !yourDoing(source) || fire(s).hit.includes(foe)) return;
      keep(es, { ...fire(s), hit: [...fire(s).hit, foe] });
      showMove(es, foe, dataOf(es).swings);
    },
    answered: (es, _s, foe) => {
      if (!wantsOne(es, foe)) return;
      defeatEnemy(es, foe, "fled");
      const host = es.enc.enemies.find((e) => e.enemy === dataOf(es).host);
      if (host === undefined) return;
      if (!allSit(es)) return changeStacks(es, { unit: "enemy", uid: host.uid }, "grit", dataOf(es).grit);
      showMove(es, host.uid, dataOf(es).clean);
      emitMech(es, "case", "alone", host.uid, () => "They all have a cup but him. Nobody stands by him now.");
    },
    traits: (es, _s, foe) => (enemyIs(es, foe, dataOf(es).host) && !without(es) ? [{ id: "his_coffee", name: "Calls it his", says: "With the other three sitting, nobody stands by him, and he comes clean." }] : []),
  },
  observe: (es, s) => {
    const left = es.enc.enemies.filter((e) => wantsOne(es, e.uid) && !fire(s).hit.includes(e.uid)).length;
    return allSit(es) ? { short: "Nobody stands by him now", sign: { done: true } } : left === 0 ? { short: "Nobody left wants a cup", sign: { off: true } } : { sign: { n: left } };
  },
};

const enemyIs = (es: EncSim, foe: EnemyUid, who: EnemyId): boolean => es.enc.enemies.some((e) => e.uid === foe && e.enemy === who);
