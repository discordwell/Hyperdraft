// The King (2026-12-22): on his turn he takes the card or thing that did the most harm this Work, with the block it lay
// on, before he strikes. A Hall Miner with empty arms carries them; with none, he takes nothing and calls one in.

import type { EnemyState } from "../../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin } from "../../../../../packages/core/src/index.ts";
import { KING, act3FoeId } from "../../../content/act3/foes.ts";
import { KIT } from "../../../content/kit.ts";
import { onCourse } from "../ops/counts.ts";
import { harmOf } from "../tally.ts";
import type { Foe, FoeCtx, WorkDone } from "./foe.ts";
import { joinRank } from "./hallminer.ts";
import { armsEmpty, takeCard } from "./holds.ts";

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
  return most;
}

/** With no harm done, the thing that stands furthest right. */
function lastStanding({ c }: FoeCtx): Target | null {
  const b = c.built.filter(onCourse).sort((a, z) => z.at - a.at)[0];
  return b === undefined ? null : { card: b.uid, at: b.at };
}

export const stowe: Foe = {
  says: () => "Each turn he takes the card that hurt most, and its block. A Hall Miner carries them off.",
  more: [
    "He takes from the course before he strikes: the card or standing thing that did the most harm this Work, to any foe, and the block it lay on. Of two that did as much, the one further right. The course closes up over the block, so the face moves.",
    "If nothing did harm he takes the standing thing furthest right. With nothing standing he takes nothing. What lies beside the course and what fires from your hand he passes over.",
    "A card that was used up has left the fight, so he takes its block alone. A wide card loses one block. The course never goes below three blocks: at three he takes the card and leaves the block.",
    `If no Hall Miner has empty arms he takes nothing. One more comes in after his blow, while fewer than ${KING.rankCap} stand, unless you have the horn.`,
  ],
  counted: (x, done) => {
    const most = hurtMost(x, done);
    x.me.own = most === null ? {} : { card: most.card, at: most.at };
  },
  acts: (x) => {
    const { card, at } = x.me.own ?? {};
    delete x.me.own;
    const target = card === undefined || at === undefined ? lastStanding(x) : { card, at };
    const carrier = rank(x).find((e) => !e.justIn && armsEmpty(x.c.foes?.[e.uid]));
    const his = carrier === undefined ? undefined : x.c.foes?.[carrier.uid];
    if (carrier === undefined || his === undefined || target === null) return;
    const taken = takeCard(x, target.card, target.at);
    if (taken === null) return;
    Object.assign(his, taken);
    x.sign("hands", { foe: carrier.uid });
  },
  after: (x) => {
    const { es, foe } = x;
    const all = rank(x);
    if (es.run.flags.includes(KIT.song) || all.length >= KING.rankCap || all.some((e) => armsEmpty(x.c.foes?.[e.uid]))) return;
    x.sign("calls", { foe });
    joinRank({ es, foe: addEnemy(es, MINER, { origin: arrivalOrigin(es, MINER), cast: null, ownStep: null, from: null }) }, "delve_stowe");
  },
};
