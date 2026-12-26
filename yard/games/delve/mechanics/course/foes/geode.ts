// The Geode (2026-12-24), a boss of Act 2: a stone full of ore that lies over all her blocks. While there is ore in it, it is
// shut; dug empty it stands open, and hits go in; what is left in it as its turn comes flies at her.
//
// So the row itself is the answer, every turn: what digs and what strikes small to the left, the great hit to the right.
// The ore in it is the fight's seam and every block is its face (`CourseState.seam.all`), or a digging card could only
// come last. Each ore she digs is hers, and is as loud as any. A hit on the shut stone knocks one ore out, which nobody has
// and nobody hears. Each ore that comes out takes some of its health, and one that a hit knocks out takes more than one she
// digs (as asked, 2026-12-24): a pack with hardly a digging card opened it by its hits, and had none left to go in; with the
// same for both only the packs that dig were better off. Each ore left in it is one hit at her, over her walls. Cracks bite it shut or open.
//
// It holds little ore, and each is heavy: a pack that stands here digs all of a plain seam with one Mattock. Its health
// bar has notches, and at each it comes past it grows one more ore for good, in it the next time it shuts (as asked,
// 2026-12-24). So a pack that strikes hard finds more in it sooner, a weak one is not buried, and digging it empty is
// always right. Its lid snaps shut on her every turn too, harder each time, so that nobody stands and waits, and it
// batters: her walls alone took a plain Snap whole, however hard.

import { onHardToo, rulesBlow } from "../../../content/hard.ts";
import type { Foe, FoeCtx } from "./foe.ts";
import { notchesBehind } from "./foe.ts";

/** Its moves by name (content/act2/foes.ts): with ore left in it, it throws that and snaps shut; with none it only snaps shut. */
export const GEODE_MOVES = { throws: "Throw", shuts: "Snap" } as const;
/**
 * What each ore it `throws` strikes for, what its lid `snaps` for the first time and how much `harder` each time after,
 * and the health an ore takes that is `dug`, and one that a hit has `knocked` out: Regular and Hard. Its bar is in `parts`:
 * one more ore at each notch.
 */
export const GEODE = { throws: rulesBlow(9, 13), snaps: rulesBlow(20, 30), harder: rulesBlow(8, 12), dug: [14, 25], knocked: [22, 40], parts: 6 } as const;

const on = (hard: boolean): 0 | 1 => (hard ? 1 : 0);
/** The times it has shut since it came. */
const times = ({ me }: Pick<FoeCtx, "me">): number => Number(me.own?.["shut"] ?? 0);

/** Whether what strikes it now finds it shut. As it throws it stands open, so what her walls strike back goes in. */
const shut = (x: FoeCtx): boolean => x.c.seam.ore > 0 && x.es.enc.phase === "player";

/** The move it shows is the one for what is in it. */
const turnsTo = (x: FoeCtx): void => {
  if (x.move !== null) x.show(x.c.seam.ore > 0 ? GEODE_MOVES.throws : GEODE_MOVES.shuts);
};

/** `card` has had ore out of it, and that takes `off` its health; it opens if the last is out and it still stands. */
const goesOut = (x: FoeCtx, card: number, off: number): void => {
  x.wounds(off, card);
  if (x.c.seam.ore === 0 && x.es.enc.enemies.some((e) => e.uid === x.foe)) x.sign("empties", { card });
};

export const geode: Foe = {
  // 2026-12-24, as asked: this and the first line of `more` word for word.
  says: () => "While there is ore in it, it is shut: a hit only knocks one ore out, and a digging card digs on any block. Dig it empty and your hits go in. What is left in it flies at you.",
  // 2026-12-24, as asked: this sentence word for word.
  brief: () => "While there is ore in it, it is shut. Dig it empty and your hits go in; what is left in it flies at you.",
  more: [
    `An ore you dig takes ${GEODE.dug[0]} of its health, ${GEODE.dug[1]} on Hard, and is yours when you win. One that a hit knocks out takes ${GEODE.knocked[0]}, or ${GEODE.knocked[1]} on Hard, and is lost. That makes no noise.`,
    "It opens in the middle of your Work, as the last ore goes. Every hit after that goes in, so lay what digs to the left and your biggest hit to the right.",
    `As its turn comes it throws what is left, one hit of ${GEODE.throws[0]} for each ore${onHardToo(GEODE.throws, `, or of ${GEODE.throws[1]} on Hard`)}. They fly over your walls, and only your Guard meets them.`,
    `Then its lid snaps shut on you, for ${GEODE.snaps[0]}${onHardToo(GEODE.snaps, `, or ${GEODE.snaps[1]} on Hard`)}, and ${GEODE.harder[0]} harder each time${onHardToo(GEODE.harder, `, or ${GEODE.harder[1]} on Hard`)}. It batters your walls, and what a wall strikes back goes in.`,
    `Its health bar has ${GEODE.parts - 1} notches. For each one it has come past there is one more ore in it, from the next time it shuts.`,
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
    const off = GEODE.knocked[on(x.hard)];
    x.c.seam.ore--;
    x.sign("knocks", { card: hit.card }, 1, undefined, { off });
    goesOut(x, hit.card, off);
    return 0;
  },
  dug: (x, { card }, n) => goesOut(x, card, GEODE.dug[on(x.hard)] * n),
  ends: turnsTo,
  blow: (x, as) => (as.flags?.includes("reach") === true ? { amount: as.amount, times: x.c.seam.ore } : { amount: as.amount + GEODE.harder[on(x.hard)] * times(x), times: as.times }),
  after: (x) => {
    const { hp, maxHp } = x.es.enc.enemies.find((e) => e.uid === x.foe)!, full = x.c.seam.start + notchesBehind(hp, maxHp, GEODE.parts);
    x.me.own = { shut: times(x) + 1 };
    x.c.seam.ore = full;
    x.sign("fills", { foe: x.foe }, full);
  },
  // Its moves in the content are one ore, and its lid as it is the first time. Of the ore in it a quarter is still there as it
  // throws (72 fights, 2026-12-24). Counted whole, the test player feared more ore than it met, and struck it no more.
  blows: (x) => (GEODE.throws[on(x.hard)] * (Math.max(1, x.c.seam.ore) - 1)) / 4 + GEODE.harder[on(x.hard)] * times(x),
};
