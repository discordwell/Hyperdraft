// The Horn-blower (2026-12-22): a Work with no noise in it, and he calls a King's Miner, who stands in front of him.

import { enemyId } from "../../../../../packages/core/src/index.ts";
import { ringsAnyway } from "../keepsakes.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The most King's Miners he calls to. */
export const MINERS = 2;
const MINER = enemyId("delve_household");
const CALL = "Sound the Horn";
/** The move he makes when he does not call, never one of his order (content/act3/foes.ts). */
const JAB = "Jab";

/** The move he shows for a Work as quiet as this one. */
const answer = (x: FoeCtx, noise: number): void => x.show(noise === 0 && x.es.enc.enemies.filter((e) => e.enemy === MINER).length < MINERS ? CALL : JAB);

export const hornblower: Foe = {
  says: () => "Make no noise in a Work, and he calls a King's Miner.",
  more: [
    "He counts every ore you dig and every ring, less what is muffled or hushed. What the noise wakes is not part of it.",
    `The King's Miner he calls stands in front of him. While ${MINERS === 2 ? "two" : MINERS} King's Miners stand he calls no more, and he Jabs.`,
  ],
  puts: { move: JAB, says: `He Jabs after a Work with noise in it, and while ${MINERS === 2 ? "two" : MINERS} King's Miners stand.` },
  turns: true,
  // 2026-12-22: a keepsake that rings at every Work is heard in this one too. In the dark the page said he would call, and he Jabbed.
  readies: (x) => answer(x, ringsAnyway(x.es, x.c)),
  counted: (x, done) => {
    // The Work's own noise, which the fight keeps only in its sum: the wiki's check reads it (wiki/readings.ts).
    x.me.own = { noise: done.noise };
    answer(x, done.noise);
  },
  // The one he called stands right in front of him, with no move to show until the foes' turn is over. Nobody came where
  // the forecast could not see the call (`ShownIntent.unseen`), or two Miners stood by then.
  after: (x) => {
    const foes = x.es.enc.enemies;
    const called = foes[foes.findIndex((e) => e.uid === x.foe) - 1];
    if (x.move === CALL && called?.enemy === MINER && called.intent === null) x.sign("calls", { foe: called.uid });
  },
};
