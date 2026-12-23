// The Lake Serpent (2026-12-22): its health is six coils, and one card takes it no further than the end of the coil it
// was in when that card first struck it. Cracks are no card's and run through every coil.

import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { harmOf } from "../tally.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What one of its six coils holds, Regular and Hard: a sixth of its health in content/act2/foes.ts. */
export const COIL = [30, 40] as const;

/** What it holds of each card this Work, by uid: the health the card may take it down to, what the card has taken, and whether its coming to that end has been said. */
type Struck = { readonly end: number; readonly took: number; readonly said: boolean };
const struck = (x: FoeCtx, card: number): Struck | undefined => x.me.own?.[card] as Struck | undefined;
const keep = (x: FoeCtx, card: number, now: Struck): void => {
  x.me.own = { ...x.me.own, [card]: now };
};

/** Each card's count begins anew: as Wren's turn starts, and as the foes act, for what a wall strikes back (the design's rule 7). */
const afresh = (x: FoeCtx): void => {
  x.me.own = {};
};

/** Says once that a card has come to the end of a coil, with all it takes. */
function ends(x: FoeCtx, card: number, by: Struck): void {
  if (!by.said) x.sign("cap", { card }, by.took);
  keep(x, card, { ...by, said: true });
}

export const serpent: Foe = {
  says: () => "One card can take it no further than the end of a coil.",
  more: [
    `Its health is six coils, ${COIL[0]} each on Regular and ${COIL[1]} on Hard. A card, or a thing that stands, takes it no further than the end of the coil it was in when that card first struck it this Work. The rest of that card's harm is lost.`,
    "A card that ends on the end of a coil leaves the next card a whole one. A card that activates twice has the same end both times.",
    "Its Guard goes first and is no part of a coil. Cracks belong to no card and run through every coil.",
  ],
  enters: (x) => void (x.me.n = COIL[x.hard ? 1 : 0]),
  readies: afresh,
  counted: afresh,
  most: (x, hit) => {
    const { hp, block } = enemyByUid(x.es, x.foe as EnemyUid)!;
    const size = COIL[x.hard ? 1 : 0];
    const by = struck(x, hit.card) ?? { end: Math.floor((hp - 1) / size) * size, took: 0, said: false };
    if (hp <= by.end) return ends(x, hit.card, by), 0;
    keep(x, hit.card, by);
    return hp - by.end + block;
  },
  landed: (x, hit, dealt, tally) => {
    const by = { ...struck(x, hit.card)!, took: harmOf(tally, hit.card, x.foe) };
    if (dealt.amount > dealt.lost + (dealt.guard ?? 0)) ends(x, hit.card, by);
    else keep(x, hit.card, by);
  },
};
