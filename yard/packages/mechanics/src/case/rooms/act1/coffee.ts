// Coffee in the Jungle (fights.md 6): the men by the fire want the coffee the new man is taking. Give one of them a cup
// (his moves say with what) and he sits down with it, out of the fight. One you have hit wants none of yours. Each cup
// makes the new man angrier, until all of them sit: then nobody stands by him, and he comes clean.

import type { ActionId, EncSim, EnemyId, EnemyUid } from "@yard/core";
import { changeStacks, defeatEnemy, emitMech, rouse, showMove, yourDoing } from "@yard/core";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's own: who has the coffee, the Grit each cup gives him, what he does as you walk up and what he does when nobody stands by him; who wants a cup, and what they do once you have hit them. */
type Data = { readonly host: EnemyId; readonly grit: number; readonly pours: ActionId; readonly clean: ActionId; readonly men: readonly EnemyId[]; readonly swings: ActionId };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** Whom you have hit, and how many never got their cup because you put them down. */
type Fire = { readonly hit: readonly EnemyUid[]; readonly down: number };
const fire = (s: Fire | null): Fire => s ?? { hit: [], down: 0 };

const wantsOne = (es: EncSim, foe: EnemyUid): boolean => es.enc.enemies.some((e) => e.uid === foe && dataOf(es).men.includes(e.enemy));
/** Every one of them has his cup. */
const allSit = (es: EncSim, s: Fire | null): boolean => fire(s).down === 0 && !es.enc.enemies.some((e) => dataOf(es).men.includes(e.enemy));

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
      return enemyIs(es, foe, dataOf(es).host) && allSit(es, s) ? dataOf(es).clean : picked;
    },
    struck: (es, s, foe, source) => {
      if (!wantsOne(es, foe) || !yourDoing(source) || fire(s).hit.includes(foe)) return;
      keep(es, { ...fire(s), hit: [...fire(s).hit, foe] });
      showMove(es, foe, dataOf(es).swings);
    },
    answered: (es, s, foe) => {
      if (!wantsOne(es, foe)) return;
      defeatEnemy(es, foe, "fled");
      const host = es.enc.enemies.find((e) => e.enemy === dataOf(es).host);
      if (host === undefined) return;
      if (!allSit(es, s)) return changeStacks(es, { unit: "enemy", uid: host.uid }, "grit", dataOf(es).grit);
      showMove(es, host.uid, dataOf(es).clean);
      emitMech(es, "case", "alone", host.uid, () => "They all have a cup but him. Nobody stands by him now.");
    },
    gone: (es, s, _foe, { was }) => {
      if (dataOf(es).men.includes(was.enemy) && es.enc.defeated.at(-1)?.left !== true) keep(es, { ...fire(s), down: fire(s).down + 1 });
    },
    traits: (es, s, foe) => (enemyIs(es, foe, dataOf(es).host) && fire(s).down === 0 ? [{ id: "his_coffee", name: "Calls it his", says: "With the other three sitting, nobody stands by him, and he comes clean." }] : []),
  },
  observe: (es, s) => {
    const left = es.enc.enemies.filter((e) => wantsOne(es, e.uid) && !fire(s).hit.includes(e.uid)).length;
    return allSit(es, s) ? { short: "Nobody stands by him now", sign: { done: true } } : left === 0 ? { short: "Nobody left wants a cup", sign: { off: true } } : { sign: { n: left } };
  },
};

const enemyIs = (es: EncSim, foe: EnemyUid, who: EnemyId): boolean => es.enc.enemies.some((e) => e.uid === foe && e.enemy === who);
