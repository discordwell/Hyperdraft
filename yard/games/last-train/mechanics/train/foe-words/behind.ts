// A foe with more of its kind behind it (types.ts `FoeData.behind`; the Hounds): so many wait in the dark as the fight starts,
// for all that stand in the room together. As one falls the next comes in at once, where it stood (`nextComes`): whole, and
// with the move that one was to make, so it is in the pass that felled that one and bites with the others that turn. A great
// pass goes on finding work, and what each bites for each that stands (`pack`) stays what it was until none waits.
//
// - A hit that reaches every foe is over before the next one is there: it never lands on one it brought in.
// - One felled in the foes' own turn has its place taken too, and that one's first move is the next turn's.

import type { FoeData, TrainCtx } from "../../types.ts";
import type { FoeTrait, FoeTraitRow } from "./rows.ts";

/** What `fight.notes` calls how many still wait, once one has come in. */
export const BEHIND = "behind";

/** How many wait still behind a foe with this of its own, and the others of its kind. */
export const waiting = (ctx: Pick<TrainCtx, "s">, own: FoeData | null): number => (own?.behind === undefined ? 0 : (ctx.s.fight.notes[BEHIND] ?? own.behind));

/** How many wait behind the foes on the board now, or null where none there has others behind it. */
export function behindNow(ctx: TrainCtx): number | null {
  for (const f of ctx.port.foes()) {
    const own = ctx.foe(f.key);
    if (own?.behind !== undefined) return waiting(ctx, own);
  }
  return null;
}

/** A foe with this of its own has fallen, and is off the board: where one waits, `comes` brings it in. Told with how many wait after it. */
export function nextComes(ctx: TrainCtx, foe: number, own: FoeData | null, comes: () => void): void {
  const left = waiting(ctx, own) - 1;
  if (left < 0) return;
  ctx.s.fight.notes[BEHIND] = left;
  ctx.port.emit("leaps", left, { foe });
  comes();
}

export const BEHIND_TRAITS: Readonly<Record<Extract<FoeTrait, "behind">, FoeTraitRow>> = {
  behind: {
    now: (ctx, data) => {
      const { behind: _all, ...rest } = data;
      const left = waiting(ctx, data);
      return left === 0 ? rest : { ...rest, behind: left };
    },
    // Every hound's badge has the number that waits for all of them together.
    says: ({ behind }) => `As one falls, the next leaps into its place at once and moves with the others. In all, ${behind} more ${behind === 1 ? "waits" : "wait"}.`,
    more: () => "Fell as many as you can in one turn: once none waits, each that falls leaves one fewer.",
  },
};
