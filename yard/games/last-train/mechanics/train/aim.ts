// The sight: where the train's hits land. The foe the player set it on (`s.aim`) while that foe stands, else the weakest
// (least health, then board order), among the foes the train can reach: while any foe stands in the way (`inWay`), only
// those. Left to itself it never goes to a herd while another foe stands: nobody needs that felled, and it costs health. A
// card from the hand lands on its own target and a hit on every foe on them all; this is for a car's single hits. Nor does it
// go to one a hit can take nothing of (foe-words/sings.ts `holdsOn`), its own sight or not, while there is any but a herd to
// go to; and with no other it stays there, for a herd is not to be hit in its place.
//
// One that was thrown and has not come down (`aloft`) is no foe to any hit, a card's or a carriage's: `foesThere` is who
// there is to hit, and every reader of a target asks it.
//
// The player moves the sight with the act `aim:<foe uid>`, free, at any time in the turn. The menu names the other foes
// only until it has moved once this turn, so a player that takes whatever is listed does not move it for ever; the act
// itself is always taken.

import type { FoeView, TrainCtx, TrainState } from "../types.ts";
import { holdsOn } from "./foe-words/sings.ts";

/** Whether this foe was thrown and has not come down yet (types.ts `TrainState.thrown`): nothing reaches it. */
export const aloft = (s: Pick<TrainState, "thrown">, foe: number): boolean => s.thrown?.foe === foe && !s.thrown.down;

/** The foes there are to hit, in board order. */
export function foesThere(ctx: TrainCtx): readonly FoeView[] {
  const foes = ctx.port.foes();
  return ctx.s.thrown === undefined || ctx.s.thrown.down ? foes : foes.filter((f) => !aloft(ctx.s, f.uid));
}

/** The foes a car's hit can land on, of those given. */
function reached<F extends Pick<FoeView, "inWay">>(foes: readonly F[]): readonly F[] {
  const way = foes.filter((f) => f.inWay);
  return way.length > 0 ? way : foes;
}

/** The foe a car's hit lands on now, or null. `past`: the foes already felled by this hit, skipped (fork town's `carry`). */
export function aimOf(ctx: TrainCtx, past: readonly number[] = []): number | null {
  const there = foesThere(ctx).filter((f) => !past.includes(f.uid));
  return aimAmong(there, ctx.s.aim, there.filter((f) => holdsOn(ctx, f)).map((f) => f.uid));
}

/** The foe a hit lands on among `standing`, the sight set on `aim` or on none. `held`: those it can take nothing of. */
export function aimAmong(standing: readonly Pick<FoeView, "uid" | "hp" | "role" | "inWay">[], aim: number | null, held: readonly number[] = []): number | null {
  const foes = reached(standing);
  const open = foes.filter((f) => !held.includes(f.uid));
  if (open.some((f) => f.uid === aim)) return aim;
  const wanted = [open, foes].map((all) => all.filter((f) => f.role !== "herd")).find((all) => all.length > 0) ?? foes;
  return wanted.reduce<(typeof foes)[number] | null>((best, f) => (best === null || f.hp < best.hp ? f : best), null)?.uid ?? null;
}

/** What the sight says on the foe it is on, where there is another to hit. */
export const SIGHTED = "Your carriages hit this one first";
/** The foe that stands under it: nobody where there are not several to hit. */
export const sightedNow = (ctx: TrainCtx): number | null => (foesThere(ctx).length > 1 ? aimOf(ctx) : null);

export const aimPayload = (foe: number): string => `aim:${foe}`;

/** The foe an act's payload sets the sight on, or null for one that sets none. */
export function aimedAt(payload: string): number | null {
  const m = /^aim:([1-9][0-9]{0,8})$/.exec(payload);
  return m === null ? null : Number(m[1]);
}

/** Why nothing can be aimed at this foe now, or null. `name`: the foe as the screens name it, where they do. */
export function hitProblem(ctx: TrainCtx, foe: number, name = "that foe"): string | null {
  if (!ctx.port.foes().some((f) => f.uid === foe)) return "that foe is not in this fight now";
  return aloft(ctx.s, foe) ? `${name} is still coming down, and nothing can hit it before the pass of your next turn` : null;
}

/** Why the sight cannot be set so now, or null. `name`: a foe as the screens name it. */
export function aimProblem(ctx: TrainCtx, payload: string, name: (foe: number) => string): string | null {
  const foe = aimedAt(payload);
  if (foe === null) return `"${payload}" sets the sight on no foe: write it aim:foe`;
  const problem = hitProblem(ctx, foe, name(foe));
  if (problem !== null) return problem;
  const foes = foesThere(ctx);
  const reach = reached(foes);
  if (reach.some((f) => f.uid === foe)) return null;
  const [first, ...more] = reach.map((f) => name(f.uid));
  return `your train can't reach ${name(foe)} while ${more.length === 0 ? `${first} stands` : `${[first, ...more].slice(0, -1).join(", ")} and ${more.at(-1)} stand`} in the way`;
}

/** The moves of the sight a list offers: each other foe the train can reach, until it has moved this turn. */
export function aimMenu(ctx: TrainCtx): string[] {
  if (ctx.s.turn.aimed) return [];
  const now = aimOf(ctx);
  return reached(foesThere(ctx)).flatMap((f) => (f.uid === now ? [] : [aimPayload(f.uid)]));
}

/** The sight moves, and stays there until it is moved or that foe falls (foes.ts `settleFoes`). */
export function setAim(ctx: TrainCtx, foe: number): void {
  ctx.s.aim = foe;
  ctx.s.turn.aimed = true;
  ctx.port.emit("aim", 0, { foe });
}
