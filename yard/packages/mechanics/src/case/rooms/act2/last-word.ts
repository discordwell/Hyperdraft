// Everybody Sit Down (fights.md 39): the case is full when you name him, and it is not over until he has fired. (That
// they all stand up on a turn you hit one of them is their own second move, content ActionDef.second.) Dinner is served on a
// turn of its own, and from then on they are all on their feet.

import type { ActionId, EncSim, EnemyId, EnemyState } from "@yard/core";
import { enemyByUid, intentNow, progressSteps, rouse } from "@yard/core";
import { closeNow } from "../../steps.ts";
import { roomOf, saysLeft } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who did it and the move he makes when you say so; the turn dinner is served, and what each of them does once it is. */
type Data = { readonly who: EnemyId; readonly fires: ActionId; readonly dinner: number; readonly up: Readonly<Record<EnemyId, ActionId>> };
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
    // Asked as a turn ends, for the one after it.
    move: (es, _s, foe, picked) => (es.enc.turn + 1 < dataOf(es).dinner ? picked : dataOf(es).up[enemyByUid(es, foe)!.enemy] ?? picked),
    acted: (es, _s, foe) => { if (named(es) && enemyByUid(es, foe)?.enemy === dataOf(es).who) closeNow(es); },
    gone: (es) => { if (named(es) && killer(es) === undefined) closeNow(es); },
    traits: (es, _s, foe) => {
      const { who, fires } = dataOf(es);
      if (enemyByUid(es, foe)?.enemy !== who) return [];
      // As every swing is told: with his Shaken and your Exposed in it, and your Block still to come. Regression (a player,
      // 2026-12-25): it said 31, and he was Shaken, and 20 landed.
      const n = intentNow(es, foe, fires)!.parts.reduce((sum, p) => sum + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
      return [{ id: "hand_in_his_pocket", name: "Hand in his pocket", n, says: `Name him this turn, and he fires for ${n}.` }];
    },
  },
  observe: (es) => {
    const { dinner } = dataOf(es);
    const n = dinner - es.enc.turn;
    return n > 0 ? { left: { n, of: dinner - 1, says: `${n === 1 ? "1 turn" : `${n} turns`} until dinner, this one counted` } } : { short: "Dinner is served", sign: { off: true } };
  },
  narrate: saysLeft,
};
