// What a foe has of its own for a train that goes round more than once in her turn (types.ts `FoeData`): it costs a train
// that goes round once nothing.
//
// - `quick`: as she Highballs, and before the train goes round, it makes the move it shows. It has none left then as the
//   foes' turn comes (core `movesNow`). So it meets what she has Blocked by then, and what the Highball itself gives comes
//   after it. One that has moved waits like any other foe, whatever more she Highballs. Wide open is a Highball too, and so
//   is a card's (whistle.ts `highball`); an activation by anything else is none.

import type { TrainCtx } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

/** She Highballs: each quick foe with a move still to make makes it now, in their order. */
export function moveFirst(ctx: TrainCtx): void {
  const { port } = ctx;
  for (const { uid } of port.foes()) {
    // As it stands now: what the one before it did can have felled it.
    const it = port.foes().find((f) => f.uid === uid);
    if (port.over() || it === undefined || it.moved === true || ctx.foe(it.key)?.quick !== true) continue;
    port.emit("quick", 0, { foe: uid });
    port.movesNow(uid);
  }
}

export const ROUND_TRAITS: Readonly<Record<Extract<FoeTrait, "quick">, FoeTraitRow>> = {
  quick: {
    // Wide open is named, as the Sawyer's sign names it (wreck.ts).
    says: () => "If you Highball or go Wide open, it makes its move first. It doesn't move again after your turn.",
    more: () => "Only the Block you have by then helps against it.",
  },
};
