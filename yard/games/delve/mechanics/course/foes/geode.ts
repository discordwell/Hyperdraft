// The Geode (2026-12-24), a boss of Act 2: a stone full of ore that lies over all her blocks. While there is ore in it, it is
// shut; dug empty it stands open, and hits go in; what is left in it as its turn comes flies at her.
//
// So the row itself is the answer, every turn: what digs and what strikes small to the left, the great hit to the right.
// The ore in it is the fight's seam and every block is its face (`CourseState.seam.all`), or a digging card could only
// come last. Each ore she digs goes deep and is hers, and is as loud as any. A hit on the shut stone knocks one ore out,
// which nobody has and nobody hears. Each ore left in it is one hit at her. Cracks bite it shut or open. It grows full again after each of its turns, with a little more than the last time, so that sooner or
// later no row empties it.

import type { Foe, FoeCtx } from "./foe.ts";

/** Its moves by name (content/act2/foes.ts): what it does with ore left in it, and with none. */
export const GEODE_MOVES = { throws: "Throw", shuts: "Shut" } as const;
/** What each ore it throws strikes for, Regular and Hard. */
export const THROWN = [3, 5] as const;
/** The health each ore she digs out of it takes. */
export const DEEP = 8;
/** How much more it is full of each time. */
export const FULLER = 2;

const on = (hard: boolean): 0 | 1 => (hard ? 1 : 0);
/** What it was full of last. */
const held = ({ c, me }: Pick<FoeCtx, "c" | "me">): number => Number(me.own?.["held"] ?? c.seam.start);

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
  brief: () => "While there is ore in it, it is shut. Dig it empty and your hits go in; what is left in it flies at you.",
  more: [
    `Each ore you dig takes ${DEEP} of its health and is yours when you win. Ore that a hit knocks out is lost, and makes no noise.`,
    "It opens in the middle of your Work, as the last ore goes. Every hit after that goes in, so lay what digs to the left and your biggest hit to the right.",
    `As its turn comes it throws what is left, one hit of ${THROWN[0]} for each ore, or of ${THROWN[1]} on Hard. Your Guard and your walls meet them like any hit, and what a wall strikes back goes in.`,
    `Then it shuts, with ${FULLER} more ore in it than the last time.`,
    "Cracks bite it shut or open.",
    "When it loses its move, it stays as it is: what is left stays in it, and empty it stays open for your next turn.",
  ],
  puts: { move: GEODE_MOVES.shuts, says: "With no ore left in it, it throws nothing and only shuts." },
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
    x.wounds(DEEP * n, card);
  },
  ends: turnsTo,
  blow: (x, as) => (x.move === GEODE_MOVES.throws ? { amount: as.amount, times: x.c.seam.ore } : null),
  after: (x) => {
    const full = held(x) + FULLER;
    x.me.own = { held: full };
    x.c.seam.ore = full;
    x.sign("fills", { foe: x.foe }, full);
  },
  // Its Throw in the content is one ore.
  blows: (x) => THROWN[on(x.hard)] * (Math.max(1, x.c.seam.ore) - 1),
};
