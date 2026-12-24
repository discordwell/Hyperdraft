// The Mason (2026-12-22): before his blow, everything standing on the course moves one block right at once, and what
// would leave it is thrown down.
//
// What answers his Break is her digging: it is less for each ore she has dug since the last one, and it shakes ore loose
// for the next. 2026-12-22, from the players' decks of one kind on Hard: he ended Ore, Cracks, Cairns and Edges by the
// Breaks of his second and sixth turns, and nothing in those decks answered them. On ten of their boards of each at
// his door he ended 15 of 40 as he was and 11 so: Ore 4 of 10 where it was 8, the other three 7 of 30 where they were 7.
//
// He builds his stair up to her (2026-12-23, as asked: "one thing he DOES from turn 2 on, that stands on the stage a turn
// before it bites, that a strong deck has to answer, and that the one biggest block does not answer by itself"): with three
// of his moves he lays his next steps on the course, cut stones by the course's own rule, and comes up them on his next.
// Strong decks felled him in three or four turns and never met him, so it asks in the turn they meant to win: which cards
// go on his steps. Walls that did not meet him cost no deck anything, and steps on bare blocks leave a full course alone.

import { oreDugOf } from "../ops/dig.ts";
import type { Foe, FoeCtx } from "./foe.ts";

const BREAK = "Break";
/** The ore his Break shakes into the seam. */
const LOOSENS = 4;
/** What each ore she digs takes off his next Break. */
export const ORE_OFF_BREAK = 3;
/** What his Break strikes for, Regular and Hard (content/act2/foes.ts). */
export const BREAKS_FOR = [25, 38] as const;
/**
 * The moves he lays steps with, how many each time, and what each one he treads strikes for, Regular and Hard. On Hard 10
 * until 2026-12-24: he took 27.8 health in 16 meetings of the strongest player and 21.2 in 20 others, and ended 5 of the
 * 36, where about 22 health is asked of him.
 */
const LAYS: ReadonlySet<string> = new Set(["First Step", "Break", "Stand and Jab"]);
const STEPS = 2;
export const TREADS_FOR = [7, 8] as const;
/** What a step strikes for as he treads it now, his Rise in it. */
const treadsFor = (x: FoeCtx): number => x.lands(TREADS_FOR[x.hard ? 1 : 0]);
/** The ore dug since his last Break, or since he came. */
const dugSince = ({ c, me }: Pick<FoeCtx, "c" | "me">): number => oreDugOf(c) - Number(me.own?.["from"] ?? 0);

export const maren: Foe = {
  says: (hard) => `Each turn all that stands on your blocks moves a block right, and off the end. Some turns he lays ${STEPS} steps there, and next turn treads each for ${TREADS_FOR[hard ? 1 : 0]}, past walls. Any card laid on one breaks it. Each ore you dig takes ${ORE_OFF_BREAK} off his ${BREAK}.`,
  brief: (hard) => `Each turn all on your blocks moves one right; each ore dug takes ${ORE_OFF_BREAK} off his ${BREAK}. Cards on his steps break them, or he treads each for ${TREADS_FOR[hard ? 1 : 0]}.`,
  more: [
    "It all moves at once, before his blow, whether or not things touch. A wall that is down moves too, and a wall keeps its health.",
    "What has fallen off is thrown down like anything else. Things beside the blocks do not move, and a card that leaves its block after the Work is gone before he pushes.",
    `He lays his steps after each of these moves: ${[...LAYS].join(", ")}. They lie on the free blocks nearest you, and with none free he lays none. A card that digs breaks a step and activates. Any other card laid on one breaks it and does not activate.`,
    "He treads them before anything moves. Each is a blow of its own: your Guard meets it, your walls do not, and his Rise adds to it. Then the step is gone.",
    "When he loses his move, nothing moves, and his steps lie there until his next one.",
    `All the ore you have dug since his last ${BREAK} counts, or since the fight began, from the seam or shaken loose. What his Rise adds stays.`,
    `His ${BREAK} shakes ${LOOSENS} ore loose once it has landed, whatever took the blow, and a seam already dug out has ore again. You dig it as any other, and all you dig past what the seam first held is ore beyond the seam's own.`,
  ],
  has: (me) => ((me.n ?? 0) === 0 ? null : `You have dug ${me.n} ore since his last ${BREAK}, so the next is ${ORE_OFF_BREAK * me.n!} less.`),
  ends: (x) => void (x.me.n = dugSince(x)),
  spares: treadsFor,
  acts: (x) => {
    for (const [block, by] of Object.entries(x.c.stones ?? {})) {
      if (by !== x.foe) continue;
      delete x.c.stones![block];
      x.sign("treads", { block: Number(block) }, treadsFor(x));
      x.strike(TREADS_FOR[x.hard ? 1 : 0], ["reach"]);
    }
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
    // From her side, on the block his push has just bared first of all.
    if (LAYS.has(x.move!)) for (let block = 0, laid = 0; block < x.c.len && laid < STEPS; block++) if (x.stone(block)) laid++;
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
