// Everybody Sit Down (fights.md 39): the case is full when you name him, and it is not over until he has fired. Hit any of
// them before that, and all of them are on their feet for good.

import type { ActionId, EncSim, EnemyId, EnemyState } from "@yard/core";
import { enemyByUid, progressSteps, rouse } from "@yard/core";
import { closeNow } from "../../steps.ts";
import { keep, roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** Who did it and the move he makes when you say so, what it does (`shot`, and `talk` more a turn), and what each of them does standing. */
type Data = { readonly who: EnemyId; readonly fires: ActionId; readonly shot: number; readonly talk: number; readonly up: Readonly<Record<string, ActionId>> };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** They are on their feet. */
type Up = { readonly up: true };

const killer = (es: EncSim): EnemyState | undefined => es.enc.enemies.find((e) => e.enemy === dataOf(es).who);
const named = (es: EncSim): boolean => progressSteps(es.enc.progress).every((x) => x.filled);

export const lastWordRule: RoomRule<Up | null> = {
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
    struck: (es, s) => {
      if (s !== null) return;
      keep(es, { up: true });
      for (const e of es.enc.enemies) {
        const swing = dataOf(es).up[e.enemy];
        if (swing !== undefined) rouse(es, e.uid, swing);
      }
    },
    move: (es, s, foe, picked) => (s === null ? picked : dataOf(es).up[enemyByUid(es, foe)?.enemy ?? ""] ?? picked),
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
