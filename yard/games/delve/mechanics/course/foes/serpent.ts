// The Lake Serpent (2026-12-22): its health is six coils, and one card takes it no further than the end of the coil it
// was in when that card first struck it. Cracks are no card's and run through every coil.

import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { harmOf } from "../tally.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What one of its six coils holds, Regular and Hard: a sixth of its health in content/act2/foes.ts. */
export const COIL = [30, 40] as const;

/** Its own words about a card: the health it may be taken down to (`end`), what it has taken so far (`took`), and whether the coil's end has been said (`said`). */
const word = (k: "end" | "took" | "said", card: number): string => `${k}${card}`;

/** Each card's count begins anew: as Wren's turn starts, and as the foes act, for what a wall strikes back (the design's rule 7). */
const afresh = (x: FoeCtx): void => {
  x.me.own = {};
};

/** Says once that a card has come to the end of a coil, with all it takes. */
function ends(x: FoeCtx, card: number, took: number): void {
  if (x.me.own?.[word("said", card)] !== undefined) return;
  x.me.own = { ...x.me.own, [word("said", card)]: 1 };
  x.sign("cap", { card }, took);
}

export const serpent: Foe = {
  says: () => "One card can take it no further than the end of a coil.",
  more: [
    `Its health is six coils, ${COIL[0]} each on Regular and ${COIL[1]} on Hard. A card, or a thing that stands, takes it no further than the end of the coil it was in when that card first struck it this Work. The rest of that card's harm is lost.`,
    "A card that ends on the end of a coil leaves the next card a whole one. A card that fires twice has the same end both times.",
    "Its Guard goes first and is no part of a coil. Cracks belong to no card and run through every coil.",
  ],
  enters: (x) => void (x.me.n = COIL[x.hard ? 1 : 0]),
  readies: afresh,
  counted: afresh,
  most: (x, hit) => {
    const e = enemyByUid(x.es, x.foe as EnemyUid)!;
    const size = COIL[x.hard ? 1 : 0];
    const end = x.me.own?.[word("end", hit.card)] ?? Math.floor((e.hp - 1) / size) * size;
    x.me.own = { ...x.me.own, [word("end", hit.card)]: end };
    if (e.hp <= end) ends(x, hit.card, x.me.own[word("took", hit.card)] ?? 0);
    return Math.max(0, e.hp - end) + (e.hp <= end ? 0 : e.block);
  },
  landed: (x, hit, dealt, tally) => {
    const took = harmOf(tally, hit.card, x.foe);
    x.me.own = { ...x.me.own, [word("took", hit.card)]: took };
    if (dealt.amount > dealt.lost + (dealt.guard ?? 0)) ends(x, hit.card, took);
  },
};
