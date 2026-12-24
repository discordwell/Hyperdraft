// A foe that falls joins the train (language.ts `hire`): what it had ready as it fell, and the card it becomes, the Hired
// Hand (content/cards/tools.ts), whose two sides deal that.
//
// - What it had ready is read before the hit that fells it (strike.ts), for once it is off the board nobody knows its move,
//   and it is handed on with its fall, to the act the hit does then (`fells`) and to whatever hears it.
// - It is made off the fight's own list (`TrainState.hired`), by the card it became, so what it deals is one number for the
//   whole fight: a cow aboard adds 1 to it, as to any carriage's hit, and nothing that happens to foes changes it.

import type { TrainCtx, TrainState } from "../types.ts";
import type { Doing } from "./acts.ts";
import { settleIn, stand } from "./couple.ts";
import { emptyPlaces } from "./places.ts";
import { flatcarOf, newChain } from "./run.ts";

/** A foe that has fallen: which, of what kind, and the damage it was about to deal her, 0 for none and null where nobody knows (types.ts `TrainPort.blow`). */
export type Fell = { readonly foe: number; readonly key: string; readonly blow: number | null };

/** What a foe who joined deals, by the card he became, for its words; nothing for any other card. */
export function blowOf(s: TrainState, card: number | undefined): { readonly blow?: number } {
  const h = s.hired?.[String(card)];
  return h === undefined ? {} : { blow: h.blow };
}

/**
 * What a foe is, should it fall now. It has nothing ready that has had its turn; nor has one that becomes another as it
 * falls: that one has not left the fight. Nothing is read where nothing of the run has a foe join.
 */
export function fallsAs(ctx: TrainCtx, foe: number): Fell {
  const key = ctx.port.foes().find((f) => f.uid === foe)?.key ?? "";
  const stays = !ctx.port.uses("hire") || ctx.s.turn.moves?.[String(foe)] !== undefined || ctx.foe(key)?.then !== undefined;
  return { foe, key, blow: stays ? 0 : ctx.port.blow(foe) };
}

/** Whether a foe that fell is one that joins: it was about to hit, and it has not joined yet. */
const joins = (ctx: TrainCtx, { foe, blow }: Fell): boolean => blow !== 0 && !Object.values(ctx.s.hired ?? {}).some((h) => h.foe === foe);

/** The act `hire`: each foe the hit before it felled, or the one it heard fall. */
export function hire(ctx: TrainCtx, d: Doing): void {
  for (const fell of d.fell ?? (d.about?.fell === undefined ? [] : [d.about.fell])) if (!ctx.port.over() && joins(ctx, fell)) takesOn(ctx, fell, d);
}

/** One joins: on the first empty carriage, where it activates at once, or in the hand; as the turn ends, in the next one's. Of one nobody knows enough about, a reading is told so and no more. */
function takesOn(ctx: TrainCtx, { foe, key, blow }: Fell, d: Doing): void {
  const { s, port, t } = ctx;
  const flatcar = emptyPlaces(s).find((f) => !s.laid.some((l) => l.flatcar === f)) ?? null;
  ctx.sees?.hire?.({ foe, blow, flatcar });
  if (blow === null) return port.emit("hire", 0, { foe, ...(flatcar === null ? {} : { flatcar }) });
  const card = port.hire();
  if (card === null) return;
  (s.hired ??= {})[String(card)] = { key, foe, blow };
  port.emit("hire", blow, { card, foe, ...(flatcar === null ? {} : { flatcar }) });
  if (flatcar === null) {
    if (s.turn.ending !== null && s.turn.lineup === null) {
      port.toDiscard(card);
      s.next.hand.push(card);
    } else port.toHand(card);
    return;
  }
  port.couple(card);
  stand(ctx, { card, flatcar });
  // It deals its blow as it joins, in a chain of its own, and the pass under way does not come to it again.
  d.chain.pass.had.add(card);
  if (flatcarOf(ctx, card) !== null) settleIn(ctx, card, t.firesAtCoupling ? 1 : 0, newChain("hand"));
}
