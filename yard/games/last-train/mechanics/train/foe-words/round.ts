// What a foe has of its own for a train that is done with it before it has moved (types.ts `FoeData`). Both words have it
// make the move it shows while it is still her turn, and it has none left then as the foes' turn comes (core `movesNow`).
// A train that goes round once, or takes two turns to fell a foe, never meets either.
//
// - `quick`: as she Highballs, and before the train goes round. So it meets what she has Blocked by then, and what the
//   Highball itself gives comes after it. One that has moved waits like any other foe, whatever more she Highballs. Wide
//   open is a Highball too, and so is a card's (whistle.ts `highball`); an activation by anything else is none.
// - `parting`: before the hit that fells it lands, where it had more than half its health as her turn started, the pass that
//   opens the turn not yet made. That hit fells it all the same: what Block the move gave it goes. From the foes' turn on
//   it owes nothing: it has its own move there.

import type { By, TrainCtx } from "../../types.ts";
import { foeOwn } from "../foes.ts";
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

/** Her turn starts: which foes would move before they fall in it. */
export function countParting(ctx: TrainCtx): void {
  const all = ctx.port.foes().filter((f) => foeOwn(ctx, f.uid)?.parting === true && f.moved !== true && f.hp * 2 > f.maxHp).map((f) => f.uid);
  if (all.length > 0) ctx.s.turn.parting = all;
}

/** A hit of hers is about to land on a foe (`TrainPort.hit`'s own arguments): one it would fell makes its move first, if it is one of those. */
export function movesBeforeItFalls(ctx: TrainCtx, foe: number, n: number, by: By, most?: number): void {
  const { s, port } = ctx;
  const { parting } = s.turn;
  if (parting?.includes(foe) !== true || s.turn.lineup !== null || port.foes().find((f) => f.uid === foe)?.moved === true || !port.fells(foe, n, by, true, most)) return;
  // Out of it first: what answers its hits can fell it.
  s.turn.parting = parting.filter((x) => x !== foe);
  port.emit("parting", 0, { foe });
  port.movesNow(foe);
  if (!port.over()) port.bares(foe);
}

export const ROUND_TRAITS: Readonly<Record<Extract<FoeTrait, "quick" | "parting">, FoeTraitRow>> = {
  quick: {
    // Wide open is named, as the Sawyer's sign names it (wreck.ts).
    says: () => "If you Highball or go Wide open, it makes its move first. It doesn't move again after your turn.",
    more: () => "Only the Block you have by then helps against it.",
  },
  parting: {
    says: () => "If you fell it in a turn it starts with more than half its health, it makes its move first.",
    more: () => "Bring it to half in one turn and fell it in the next, and it falls without that move.",
  },
};
