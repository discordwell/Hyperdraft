// The King (2026-12-22): on his turn he takes the card or thing that did the most harm this Work, with the block it lay
// on, before he strikes, and holds them in his own fist. On his next turn a Hall Miner with empty arms carries them off;
// with none he lets them go. The fist is the critic's: when he handed them on at once, felling the Miner in front, which
// every front hit does, left him nothing to take with on more than half his turns.

import type { EnemyState } from "../../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin } from "../../../../../packages/core/src/index.ts";
import { KING, act3FoeId } from "../../../content/act3/foes.ts";
import { KIT } from "../../../content/kit.ts";
import { onCourse } from "../ops/counts.ts";
import { harmOf } from "../tally.ts";
import type { Foe, FoeCtx, WorkDone } from "./foe.ts";
import { joinRank } from "./hallminer.ts";
import { armsEmpty, giveBack, heldSaid, takeCard } from "./holds.ts";

const MINER = act3FoeId("hallminer");

type Target = { readonly card: number; readonly at: number };

/** The Hall Miners standing, the one nearest Wren first. */
const rank = ({ es }: FoeCtx): readonly EnemyState[] => es.enc.enemies.filter((e) => e.enemy === MINER);

/** What did the most harm from a block this Work, of two alike the one further right; null when nothing did any. What now lies beside the course is passed over. */
function hurtMost({ c }: FoeCtx, { tally }: WorkDone): Target | null {
  const beside = new Set(c.built.filter((b) => b.at < 0).map((b) => b.uid));
  let most: (Target & { readonly harm: number }) | null = null;
  for (const { card, block } of tally) {
    if (block < 0 || beside.has(card)) continue;
    const harm = harmOf(tally, card);
    if (most === null || harm > most.harm || (harm === most.harm && block > most.at)) most = { card, at: block, harm };
  }
  return most === null ? null : { card: most.card, at: most.at };
}

/** With no harm done, the thing that stands furthest right. */
function lastStanding({ c }: FoeCtx): Target | null {
  const b = c.built.filter(onCourse).sort((a, z) => z.at - a.at)[0];
  return b === undefined ? null : { card: b.uid, at: b.at };
}

/** He opens his fist: a Hall Miner with empty arms carries off what is in it, or with none it is hers again. */
function passOn(x: FoeCtx): void {
  const { c, me } = x;
  if (armsEmpty(me)) return;
  const carrier = rank(x).find((e) => !e.justIn && armsEmpty(c.foes?.[e.uid]));
  const his = carrier === undefined ? undefined : c.foes?.[carrier.uid];
  if (carrier === undefined || his === undefined) giveBack(x);
  else {
    Object.assign(his, { holds: me.holds, n: me.n });
    x.sign("hands", { foe: carrier.uid });
  }
  Object.assign(me, { holds: [], n: 0 });
}

export const stowe: Foe = {
  says: () => "Each turn he takes the card that hurt most, and its block. A Hall Miner carries them off.",
  more: [
    "Before he strikes he takes the card or standing thing that did the most harm this Work, to any foe, and the block it lay on. The Cracks a card lays count for it, 1 health a point. Of two that did as much, the one further right. The course closes up over the block, so the face moves. You still draw as many cards as before.",
    "He holds them until his next turn. Then the Hall Miner nearest you with empty arms carries them off. If there is none, he lets go: the card is in your hand as your next turn starts, and the block at the right end of the course.",
    "If nothing did harm he takes the standing thing furthest right. With nothing standing he takes nothing. What lies beside the course and what fires from your hand he passes over.",
    "A card that was used up has left the fight, so he takes its block alone. A wide card loses one block. The course never goes below three blocks: at three he takes the card and leaves the block.",
    `One more Hall Miner comes in after his blow when none has empty arms, while fewer than ${KING.rankCap} stand, unless you have the horn.`,
  ],
  has: (me, thing) => heldSaid(me, thing, "holds"),
  counted: (x, done) => {
    const most = hurtMost(x, done);
    x.me.own = most === null ? {} : { most };
  },
  acts: (x) => {
    const most = x.me.own?.["most"] as Target | undefined;
    delete x.me.own;
    passOn(x);
    const target = most ?? lastStanding(x);
    if (target !== null) Object.assign(x.me, takeCard(x, target.card, target.at));
  },
  after: (x) => {
    const { es, foe } = x;
    const all = rank(x);
    if (es.run.flags.includes(KIT.song) || all.length >= KING.rankCap || all.some((e) => armsEmpty(x.c.foes?.[e.uid]))) return;
    x.sign("calls", { foe });
    joinRank({ es, foe: addEnemy(es, MINER, { origin: arrivalOrigin(es, MINER), cast: null, ownStep: null, from: null }) }, "delve_stowe");
  },
};
