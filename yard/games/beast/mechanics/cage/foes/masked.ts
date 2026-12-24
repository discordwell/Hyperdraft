// The Fire Eater (2026-12-22): once a fight, his next move burns open the last cell shut.

import type { Foe, FoeCtx } from "./foe.ts";

const BURN = "Burn It Open";

/** Whether his next move is the burning: he has gas, and a cell is left for him once each loose one in front of him who has a move to make has burned one. */
function burns(x: FoeCtx): boolean {
  if (x.me.spent === true) return false;
  const row = x.port.things();
  const before = row.slice(0, row.findIndex((th) => th.uid === x.uid)).filter((th) => {
    const me = x.s.foes?.[th.uid];
    return me?.ask === x.me.ask && me.spent !== true && !x.s.inCage.includes(th.uid) && th.move !== undefined && th.justIn !== true;
  });
  return x.s.cells.length > before.length;
}

export const masked: Foe = {
  says: () => "While he's loose, his next move burns open the last cell you shut, and he has gas for one.",
  spent: "He has no gas left, so he burns no more cells.",
  more: [
    "With no cell shut yet he makes his other moves and keeps his gas. A prize takes the move, and he burns with the next.",
    "A cell burned open pays nothing and counts for no step. What was in it is loose at half the Fright it breaks at, with no extra push and no marks, and makes no move that turn.",
    "Two of them burn the last cell, then the one before it. One that comes out of a cell has no gas.",
  ],
  enters: (x) => {
    if (x.s.opening === true) x.me.spent = true;
  },
  puts: { move: BURN, when: burns },
  after: (x) => {
    if (x.move === BURN) x.me.spent = true;
  },
};
