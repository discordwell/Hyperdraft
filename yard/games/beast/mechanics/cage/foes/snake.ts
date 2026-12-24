// SCP-8647 (2026-12-24): a snake of doors, and every lock along it is open. Once a fight its next move has the last cell shut open
// again, so which door to give away is the question. The rule is the Fire Eater's of 2026-12-22.

import type { Foe, FoeCtx } from "./foe.ts";

/** Whether its next move opens a cell: it has opened none, and a cell is left for it once each loose one in front of it that has a move to make has opened one. */
function opens(x: FoeCtx): boolean {
  if (x.me.spent === true) return false;
  const row = x.port.things();
  const before = row.slice(0, row.findIndex((th) => th.uid === x.uid)).filter((th) => {
    const me = x.s.foes?.[th.uid];
    return me?.ask === x.me.ask && me.spent !== true && !x.s.inCage.includes(th.uid) && th.move !== undefined && th.justIn !== true;
  });
  return x.s.cells.length > before.length;
}

/** Once a fight, with the move of its own named, it has the last cell shut open again. One that comes out of a cell has done it. */
export const opensLastCell = (move: string): Pick<Foe, "enters" | "puts" | "after"> => ({
  enters: (x) => {
    if (x.s.opening === true) x.me.spent = true;
  },
  puts: { move, when: opens },
  after: (x) => {
    if (x.move === move) x.me.spent = true;
  },
});

export const snake: Foe = {
  about: "A snake made of doors. The better a door is locked, the more it wants it.",
  says: () => "While it's loose, its next move opens the last cell you shut, once a fight.",
  spent: "It has opened its one cell, so it opens no more.",
  more: [
    "With no cell shut yet it makes its other moves. A prize takes the move, and it opens the cell with the next.",
    "A cell it opens pays nothing and counts for no step. What was in it is loose at half the Fright it breaks at, with no extra push and no marks, and makes no move that turn.",
    "Two of them open the last cell, then the one before it. One that comes out of a cell opens none.",
  ],
  ...opensLastCell("Come Unlocked"),
};
