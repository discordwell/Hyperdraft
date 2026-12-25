// The Fire Eater (2026-12-22): once a fight, his next move burns open the last cell shut. No room deals him since 2026-12-24 (SCP-8647
// has his rule); he is here for the runs saved with him in them.

import type { Foe } from "./foe.ts";
import { opensLastCell } from "./snake.ts";

export const masked: Foe = {
  says: () => "While he's loose, his next move burns open the last cell you shut, and he has gas for one.",
  spent: "He has no gas left, so he burns no more cells.",
  more: [
    "With no cell shut yet he makes his other moves and keeps his gas. A prize takes the move, and he burns with the next.",
    "A cell burned open pays nothing and counts for no step. What was in it is loose at half the Fright it breaks at, with no extra push and no marks, and makes no move that turn.",
    "Two of them burn the last cell, then the one before it. One that comes out of a cell has no gas.",
  ],
  ...opensLastCell("Burn It Open"),
};
