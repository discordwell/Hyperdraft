// The Horn-blower (2026-12-22): a Work with no noise in it, and he calls a King's Miner, who stands in front of him.

import { enemyId } from "../../../../../packages/core/src/index.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The most King's Miners he calls to. */
export const MINERS = 2;
const MINER = enemyId("delve_household");
const CALL = "Sound the Horn";

/** The move he shows for a Work as quiet as this one. */
const answer = (x: FoeCtx, noise: number): void => x.show(noise === 0 && x.es.enc.enemies.filter((e) => e.enemy === MINER).length < MINERS ? CALL : "Jab");

export const hornblower: Foe = {
  says: () => "Make no noise in a Work, and he calls a King's Miner.",
  more: [
    "He counts every ore you dig and every ring, less what is muffled or hushed. What the noise wakes is not part of it.",
    `The King's Miner he calls stands in front of him. While ${MINERS === 2 ? "two" : MINERS} King's Miners stand he calls no more, and he Jabs.`,
  ],
  turns: true,
  readies: (x) => answer(x, 0),
  counted: (x, done) => answer(x, done.noise),
  // The one he called stands right in front of him.
  after: (x) => {
    if (x.move === CALL) x.sign("calls", { foe: x.es.enc.enemies[x.es.enc.enemies.findIndex((e) => e.uid === x.foe) - 1]!.uid });
  },
};
