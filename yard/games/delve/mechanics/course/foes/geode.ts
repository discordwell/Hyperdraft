// The Geode (2026-12-24), a boss of Act 2: a stone full of ore that lies over all her blocks. While there is ore in it, it is
// shut; dug empty it stands open, and hits go in; what is left in it as its turn comes flies at her.
//
// So the row itself is the answer, every turn: what digs and what strikes small to the left, the great hit to the right.
// The ore in it is the fight's seam and every block is its face (`CourseState.seam.all`), or a digging card could only
// come last. Each ore she digs goes deep and is hers, and is as loud as any. A hit on the shut stone knocks one ore out,
// which nobody has and nobody hears. Each ore left in it is one hit at her, over her walls. Cracks bite it shut or open.
//
// Its ore is few and heavy, one more each time it shuts: a pack that stands here digs all of a plain seam with one
// Mattock, so at 6 ore and two more each turn 24 packs from the Mason's door went home with 44 in the middle of them, and
// it never struck one. So its lid snaps shut on her every turn too, a plain blow, a little harder each time.

import type { Foe, FoeCtx } from "./foe.ts";

/** Its moves by name (content/act2/foes.ts): with ore left in it, it throws that and snaps shut; with none it only snaps shut. */
export const GEODE_MOVES = { throws: "Throw", shuts: "Snap" } as const;
/**
 * What each ore it `throws` strikes for, what its lid `snaps` for the first time and how much `harder` each time after,
 * Regular and Hard; the health each ore she digs takes, `deep`; and how much `fuller` of ore it is each time.
 */
export const GEODE = { throws: [7, 10], snaps: [17, 26], harder: [2, 4], deep: 15, fuller: 1 } as const;

const on = (hard: boolean): 0 | 1 => (hard ? 1 : 0);
/** The times it has shut since it came. */
const times = ({ me }: Pick<FoeCtx, "me">): number => Number(me.own?.["shut"] ?? 0);

/** Whether what strikes it now finds it shut. As it throws it stands open, so what her walls strike back goes in. */
const shut = (x: FoeCtx): boolean => x.c.seam.ore > 0 && x.es.enc.phase === "player";

/** The move it shows is the one for what is in it. */
const turnsTo = (x: FoeCtx): void => {
  if (x.move !== null) x.show(x.c.seam.ore > 0 ? GEODE_MOVES.throws : GEODE_MOVES.shuts);
};

/** Says that `card` has the last ore out of it, if it has. */
const opens = (x: FoeCtx, card: number): void => {
  if (x.c.seam.ore === 0) x.sign("empties", { card });
};

export const geode: Foe = {
  says: () => "While there is ore in it, it is shut: a hit does it no harm and knocks one ore out, and a digging card digs on any block. Dig it empty and your hits go in. What is left in it flies at you.",
  // 2026-12-24, as asked: this sentence word for word.
  brief: () => "While there is ore in it, it is shut. Dig it empty and your hits go in; what is left in it flies at you.",
  more: [
    `Each ore you dig takes ${GEODE.deep} of its health and is yours when you win. Ore that a hit knocks out is lost, and makes no noise.`,
    "It opens in the middle of your Work, as the last ore goes. Every hit after that goes in, so lay what digs to the left and your biggest hit to the right.",
    `As its turn comes it throws what is left, one hit of ${GEODE.throws[0]} for each ore, or of ${GEODE.throws[1]} on Hard. They fly over your walls, and only your Guard meets them.`,
    `Then its lid snaps shut on you, for ${GEODE.snaps[0]}, or ${GEODE.snaps[1]} on Hard, and ${GEODE.harder[0]} or ${GEODE.harder[1]} harder each time. Your walls meet that, and what a wall strikes back goes in.`,
    `Each time it shuts there is ${GEODE.fuller} more ore in it than the time before.`,
    "Cracks bite it shut or open.",
    "When it loses its move, it stays as it is: what is left stays in it, and empty it stays open for your next turn.",
  ],
  puts: { move: GEODE_MOVES.shuts, says: "With no ore left in it, it only snaps shut." },
  turns: true,
  // What it throws is her own seam, which she sees in the dark as well.
  seen: true,
  enters: ({ c }) => void (c.seam = { ...c.seam, all: true }),
  readies: turnsTo,
  lets: (x, hit) => {
    if (!shut(x)) return hit.amount;
    x.c.seam.ore--;
    x.sign("knocks", { card: hit.card }, 1);
    opens(x, hit.card);
    return 0;
  },
  dug: (x, { card }, n) => {
    opens(x, card);
    x.wounds(GEODE.deep * n, card);
  },
  ends: turnsTo,
  blow: (x, as) => (as.flags?.includes("reach") === true ? { amount: as.amount, times: x.c.seam.ore } : { amount: as.amount + GEODE.harder[on(x.hard)] * times(x), times: as.times }),
  after: (x) => {
    const shut = times(x) + 1, full = x.c.seam.start + GEODE.fuller * shut;
    x.me.own = { shut };
    x.c.seam.ore = full;
    x.sign("fills", { foe: x.foe }, full);
  },
  // Its moves in the content are one ore, and its lid as it is the first time.
  blows: (x) => GEODE.throws[on(x.hard)] * (Math.max(1, x.c.seam.ore) - 1) + GEODE.harder[on(x.hard)] * times(x),
};
