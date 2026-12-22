// The Ice House (fights.md 21): nothing melts in here. Block stays from turn to turn, yours and theirs.

import type { RoomRule } from "../rule.ts";

/** What a point of Block still up is worth to the next turns, in health: it meets a later swing, if one comes. */
const KEPT = 0.6;
/** More than this is more than a turn's swings, and may never be hit. */
const ENOUGH = 30;

export const blockStays: RoomRule = {
  id: "block_stays",
  keepsBlock: (es) => es.enc.player.block,
  foesKeepBlock: () => true,
  observe: () => ({ blockStays: true }),
  value: (es) => KEPT * Math.min(ENOUGH, es.enc.player.block),
};
