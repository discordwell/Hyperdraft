// Five Chairs (fights.md 51): five men under hot towels, and one of them is the one you came for. Whose shoes stick out
// says who is under each, and where each sits is dealt with the fight (content `EnemySlot.dealt`). The man nearest you
// gets up at the end of every turn; any card spent on a chair lifts its towel now.

import type { ActionId, EncSim, EnemyId, EnemyUid, StepKey, Sym } from "@yard/core";
import { addEnemy, arrivalOrigin, defeatEnemy, enemyByUid, rouse } from "@yard/core";
import { didDeed } from "../../deeds.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The case's numbers: who is under each towel, a man's two moves there, the one you came for, the step that finds him, who takes a symbol off your cards while he is up, whose being up the razor counts, and who takes so much off every blow while he is up. */
type Numbers = { readonly under: { readonly [towel: string]: EnemyId }; readonly dozes: ActionId; readonly rises: ActionId; readonly he: EnemyId; readonly find: StepKey; readonly judge: EnemyId; readonly silences: Sym; readonly friends: readonly EnemyId[]; readonly spares?: { readonly who: EnemyId; readonly less: number } };
const numbers = (es: EncSim): Numbers => roomOf(es).rule as unknown as Numbers;

const chairs = (es: EncSim): readonly EnemyUid[] => es.enc.enemies.filter((e) => numbers(es).under[e.enemy] !== undefined).map((e) => e.uid);
const isHere = (es: EncSim, who: EnemyId): boolean => es.enc.enemies.some((e) => e.enemy === who);
/** What the man who stands between takes off every blow, while he is up. */
const spared = (es: EncSim): number => {
  const { spares } = numbers(es);
  return spares !== undefined && isHere(es, spares.who) ? spares.less : 0;
};
/** What a chair does as the turn ends. */
const move = (es: EncSim, chair: EnemyUid): ActionId => (chair === chairs(es)[0] ? numbers(es).rises : numbers(es).dozes);

/** The towel comes off, and he sits up where he sat. */
function lift(es: EncSim, chair: EnemyUid): void {
  const at = es.enc.enemies.findIndex((e) => e.uid === chair);
  const who = numbers(es).under[es.enc.enemies[at]!.enemy]!;
  addEnemy(es, who, { origin: arrivalOrigin(es, who), cast: null, ownStep: null, from: null, at: at + 1 });
  defeatEnemy(es, chair, "fled");
}

export const chairsRule: RoomRule = {
  id: "chairs",
  hooks: {
    turnStart: (es) => {
      // From the first turn on they get up, and a towel can be lifted.
      if (es.enc.turn === 1) for (const chair of chairs(es)) rouse(es, chair, move(es, chair));
      // He got up by himself.
      if (isHere(es, numbers(es).he)) didDeed(es, 1);
    },
  },
  counter: (es) => es.enc.enemies.filter((e) => numbers(es).friends.includes(e.enemy)).length,
  symbolsOf: (es, _s, _card, shows) => (isHere(es, numbers(es).judge) ? shows.filter((x) => x !== numbers(es).silences) : shows),
  foes: {
    attack: (es, _s, _foe, as) => (spared(es) > 0 ? { amount: Math.max(0, as.amount - spared(es)), times: as.times } : null),
    traits: (es, _s, foe) => (enemyByUid(es, foe)?.enemy === numbers(es).spares?.who ? [{ id: "stands_between", name: "He stands between you", says: `While he is up, every blow at you is ${spared(es)} less.` }] : []),
    move: (es, _s, foe, picked) => (chairs(es).includes(foe) ? move(es, foe) : picked),
    answered: (es, _s, chair) => {
      lift(es, chair);
      if (isHere(es, numbers(es).he)) didDeed(es, 1);
    },
  },
  stepFilled: (es, _s, step) => {
    if (step !== numbers(es).find) return;
    const his = es.enc.enemies.find((e) => numbers(es).under[e.enemy] === numbers(es).he);
    if (his !== undefined) lift(es, his.uid);
  },
  observe: (es) => (isHere(es, numbers(es).judge) ? { dead: [numbers(es).silences] } : null),
};
