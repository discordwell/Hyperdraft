// The Mason (2026-12-22): before his blow, everything standing on the course moves one block right at once, and what
// would leave it is thrown down.
//
// What answers his Break is her digging: it is less for each ore she has dug since the last one, and it shakes ore loose
// for the next. 2026-12-22, from the players' decks of one kind on Hard: he ended Ore, Cracks, Cairns and Edges by the
// Breaks of his second and sixth turns, and nothing in those decks answered them. On ten of their boards of each at
// his door he ended 15 of 40 as he was and 11 so: Ore 4 of 10 where it was 8, the other three 7 of 30 where they were 7.

import { oreDugOf } from "../ops/dig.ts";
import type { Foe, FoeCtx } from "./foe.ts";

const BREAK = "Break";
/** The ore his Break shakes into the seam. */
const LOOSENS = 4;
/** What each ore she digs takes off his next Break. */
export const ORE_OFF_BREAK = 3;
/** What his Break strikes for, Regular and Hard (content/act2/foes.ts). */
export const BREAKS_FOR = [25, 38] as const;
/** The ore dug since his last Break, or since he came. */
const dugSince = ({ c, me }: Pick<FoeCtx, "c" | "me">): number => oreDugOf(c) - Number(me.own?.["from"] ?? 0);

export const maren: Foe = {
  says: () => `Each turn everything standing on your course moves one block right. What is on the last block falls off. Each ore you dig takes ${ORE_OFF_BREAK} off his next ${BREAK}, which shakes ${LOOSENS} more loose.`,
  more: [
    "It all moves at once, before his blow, whether or not things touch. What lies flat moves too, and a wall keeps its health.",
    "What has fallen off is thrown down like anything else. Things beside the course do not move, and a card that leaves its block after the Work is gone before he pushes.",
    "When he loses his move, nothing moves.",
    `All the ore you have dug since his last ${BREAK} counts, or since the fight began, from the seam or shaken loose. What his Rise adds stays.`,
    `The ore comes loose once his ${BREAK} has landed, whatever took the blow, and a seam already dug out has ore again. You dig it as any other, and all you dig past what the seam first held is ore beyond the seam's own.`,
  ],
  has: (me) => ((me.n ?? 0) === 0 ? null : `You have dug ${me.n} ore since his last ${BREAK}, so the next is ${ORE_OFF_BREAK * me.n!} less.`),
  ends: (x) => void (x.me.n = dugSince(x)),
  acts: (x) => {
    // From the right, so a thing moves into the block the one before it has left.
    for (const thing of x.c.built.filter((b) => b.at >= 0).sort((a, b) => b.at - a.at)) {
      if (thing.at + thing.width >= x.c.len) x.throwDown(thing.uid);
      else {
        x.sign("pushes", { card: thing.uid });
        thing.at++;
      }
    }
  },
  enters: ({ c, me }) => void (me.own = { from: oreDugOf(c) }),
  blow: (x, as) => (x.move !== BREAK ? null : { amount: Math.max(0, as.amount - ORE_OFF_BREAK * dugSince(x)), times: as.times }),
  after: (x) => {
    if (x.move !== BREAK) return;
    x.me.own = { from: oreDugOf(x.c) };
    x.me.n = 0;
    x.c.seam.ore += LOOSENS;
    x.sign("loosens", { block: x.c.len - 1 }, LOOSENS);
  },
  // Once in the four moves of his order, and never below nothing.
  blows: (x) => -Math.min(ORE_OFF_BREAK * dugSince(x), BREAKS_FOR[x.hard ? 1 : 0]) / 4,
  works: ({ c }, thing) => c.len - thing.at - thing.width + 1,
};
