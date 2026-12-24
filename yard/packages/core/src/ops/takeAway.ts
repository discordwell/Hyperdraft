// The `takeAway` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: engine/down.ts for one lying where he fell, else encounter.defeatEnemy, then encounter.settle. He is beaten and never gets up.
// Text, for example: take away one person with 40 health or less, or anybody lying down, for good. No elite and no boss

import type { OpModule } from "../rules.ts";
import { defeatEnemy, settle } from "../engine/encounter.ts";
import { lying, takeAway as offTheFloor } from "../engine/down.ts";
import { yourDoing } from "../engine/pins.ts";
import { mayTakeAway } from "../engine/favors.ts";
import { quantity } from "../text/grammar.ts";
import { hardFight, wordsOf } from "../text/words.ts";

export const takeAway: OpModule<"takeAway"> = {
  execute(op, ctx, es) {
    const uid = ctx.target;
    if (uid === null) return;
    const fell = lying(es).find((d) => d.enemy.uid === uid)?.enemy;
    const stands = es.enc.enemies.find((e) => e.uid === uid);
    if (fell !== undefined && mayTakeAway(es, op, fell)) offTheFloor(es, uid, "fled");
    else if (stands !== undefined && mayTakeAway(es, op, stands)) defeatEnemy(es, uid, "fled", yourDoing(ctx.source));
    else return;
    settle(es, [uid]);
  },
  text(op, tc) {
    const hard = hardFight(wordsOf(tc.game)), but = hard === undefined ? "no elite and no boss" : `not a ${hard}'s man or a boss`;
    return op.atMost === null ? `take away one person who is ${but}` : `take away one person with ${quantity(tc, op.atMost, () => "health")} or less, or anybody lying down, but ${but}`;
  },
};
