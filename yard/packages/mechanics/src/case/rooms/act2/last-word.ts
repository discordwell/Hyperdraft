// Everybody Sit Down (fights.md 39): the case is full when you name him, and it is not over until he has fired. (That
// they all stand up on a turn you hit one of them is their own second move, content ActionDef.second.)

import type { ActionId, EncSim, EnemyId, EnemyState } from "@yard/core";
import { enemyByUid, progressSteps, rouse } from "@yard/core";
import { closeNow } from "../../steps.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who did it and the move he makes when you say so, and what it does (`shot`, and `talk` more a turn). */
type Data = { readonly who: EnemyId; readonly fires: ActionId; readonly shot: number; readonly talk: number };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

const killer = (es: EncSim): EnemyState | undefined => es.enc.enemies.find((e) => e.enemy === dataOf(es).who);
const named = (es: EncSim): boolean => progressSteps(es.enc.progress).every((x) => x.filled);

export const lastWordRule: RoomRule = {
  id: "last_word",
  holds: (es) => killer(es) !== undefined,
  stepFilled: (es) => {
    const him = killer(es);
    if (named(es) && him !== undefined) rouse(es, him.uid, dataOf(es).fires);
  },
  hooks: {
    // Somebody took his turn from him, and there is nothing more to say.
    turnStart: (es) => { if (named(es)) closeNow(es); },
  },
  foes: {
    acted: (es, _s, foe) => { if (named(es) && enemyByUid(es, foe)?.enemy === dataOf(es).who) closeNow(es); },
    gone: (es) => { if (named(es) && killer(es) === undefined) closeNow(es); },
    traits: (es, _s, foe) => {
      const { who, shot, talk } = dataOf(es);
      if (enemyByUid(es, foe)?.enemy !== who) return [];
      const n = shot + talk * es.enc.turn;
      return [{ id: "hand_in_his_pocket", name: "Hand in his pocket", n, says: `Name him this turn, and he fires for ${n}.` }];
    },
  },
};
