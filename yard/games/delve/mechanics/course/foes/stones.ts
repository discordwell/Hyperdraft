// A stone a foe leaves on a block (2026-12-22, the foes' rule 4): the Great Digger's, the Hod-carrier's and the Mason's
// step. It outlasts its foe, so it is the course's (`CourseState.stones`). A card may be laid on it: one that digs breaks
// it and fires, any other breaks it and is spent without firing (work.ts). It is no thing of hers.

import type { CourseState } from "../../types.ts";

/** Takes the stones off the blocks a card laid from `at` lies on: each block that held one, with the foe that left it. */
export function breakStones(c: CourseState, at: number, width: number): { readonly block: number; readonly foe: number }[] {
  const out: { block: number; foe: number }[] = [];
  for (let block = at; block < at + width; block++) {
    const foe = c.stones?.[block];
    if (foe === undefined) continue;
    delete c.stones![block];
    out.push({ block, foe });
  }
  return out;
}

/** Whether nothing stands on a block and no stone lies there, so a stone may. */
export const bare = (c: CourseState, block: number): boolean => block >= 0 && block < c.len && c.stones?.[block] === undefined && !c.built.some((b) => b.at <= block && block < b.at + b.width);
