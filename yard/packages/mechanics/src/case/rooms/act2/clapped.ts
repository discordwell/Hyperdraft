// The Mayor's Special (fights.md 29): he is worth as much as the crowd that claps for him, and so are they to you. Each of
// them puts so much on his speech; read them the paymaster's book, and every one of them turns on him, hits him and is off
// the train.

import type { ActionId, EncSim, EnemyId, EnemyState } from "@yard/core";
import { dealHit, defeatEnemy, emitMech, enemyByUid, enemyDef } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who claps, and for whom; his speech, and what each who claps puts on it. */
type Data = { readonly who: readonly EnemyId[]; readonly he: EnemyId; readonly speech: ActionId; readonly longer: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** Whoever is clapping, the nearest first. */
const clapping = (es: EncSim): readonly EnemyState[] => es.enc.enemies.filter((e) => dataOf(es).who.includes(e.enemy));

/** One of them turns on him, and is gone; with him down already they only go. */
function turnsOnHim(es: EncSim, one: EnemyState, each: number): void {
  const him = es.enc.enemies.find((e) => e.enemy === dataOf(es).he && e.hp > 0);
  es.log.open("enemyAct", enemyDef(es.game.content, one.enemy).name, one.uid);
  if (him !== undefined) {
    emitMech(es, "case", "turns", each, () => `One of them turns on him, ${each}.`);
    dealHit(es, { src: "case" }, null, { unit: "enemy", uid: him.uid }, each, false);
  }
  defeatEnemy(es, one.uid, "fled");
  es.log.close();
}

export const clappedRule: RoomRule = {
  id: "clapped",
  hears: { turns: {
    apply: (es, _s, each) => { for (const one of clapping(es)) turnsOnHim(es, one, each); },
    text: (each) => `everyone clapping turns on him for ${each} each and leaves`,
  } },
  foes: {
    attack: (es, _s, foe, as) => {
      const { he, speech, longer } = dataOf(es), him = enemyByUid(es, foe);
      return him?.enemy === he && him.intent?.action === speech ? { amount: as.amount + longer * clapping(es).length, times: as.times } : null;
    },
    traits: (es, _s, foe) => {
      const { he, longer } = dataOf(es);
      return enemyByUid(es, foe)?.enemy === he ? [{ id: "loves_a_crowd", name: "Loves a crowd", says: `His speech is ${longer} more for each one clapping.` }] : [];
    },
  },
  // `crowd`: who they are, one for each, for the step that turns them.
  observe: (es) => {
    const crowd = clapping(es).map((e) => e.enemy), n = crowd.length;
    return n === 0 ? { crowd, short: "Nobody is clapping", sign: { off: true } } : { crowd, short: `${n} clapping`, sign: { n } };
  },
};
