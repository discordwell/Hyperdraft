// The Masked Man (2026-12-22): once a fight, his next move burns open the last cell shut.

import type { Foe, FoeCtx } from "./foe.ts";

const BURN = "Burn It Open";

/** Whether his next move is the burning: he has gas, and a cell is left for him once each loose one in front of him has burned one. */
function burns(x: FoeCtx): boolean {
  if (x.me.spent === true) return false;
  const before = Object.entries(x.s.foes ?? {}).filter(([uid, me]) => Number(uid) < x.uid && me.ask === x.me.ask && me.spent !== true && !x.s.inCage.includes(Number(uid)));
  return x.s.cells.length > before.length;
}

export const masked: Foe = {
  says: () => "While he's loose, his next move burns open the last cell you shut, and he has gas for one.",
  spent: "He has no gas left, so he burns no more cells.",
  more: [
    "With no cell shut yet he makes his other moves and keeps his gas. A prize takes the move, and he burns with the next.",
    "A cell burned open pays nothing and counts for no step. What was in it is loose at half its nerve, with no panic and no marks, and makes no move that turn.",
    "Two of them burn the last cell, then the one before it. One that comes out of a cell has no gas.",
  ],
  enters: (x) => {
    if (x.s.opening === true) x.me.spent = true;
  },
  shut: (x) => {
    if (burns(x)) x.show(BURN);
  },
  shows: (x, picked) => (burns(x) ? BURN : picked),
  after: (x) => {
    if (x.move === BURN) x.me.spent = true;
  },
};
