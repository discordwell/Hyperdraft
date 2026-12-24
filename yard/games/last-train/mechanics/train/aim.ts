// The sight: where the train's hits land. The foe the player set it on (`s.aim`) while that foe stands, else the weakest
// (least health, then board order), among the foes the train can reach: while any foe stands in the way (`inWay`), only
// those. Left to itself it never goes to a herd while another foe stands: nobody needs that felled, and it costs health. A
// card from the hand lands on its own target and a hit on every foe on them all; this is for a car's single hits.
//
// The player moves the sight with the act `aim:<foe uid>`, free, at any time in the turn. The menu names the other foes
// only until it has moved once this turn, so a player that takes whatever is listed does not move it for ever; the act
// itself is always taken.

import type { FoeView, TrainCtx } from "../types.ts";

/** The foes a car's hit can land on, of those given. */
function reached<F extends Pick<FoeView, "inWay">>(foes: readonly F[]): readonly F[] {
  const way = foes.filter((f) => f.inWay);
  return way.length > 0 ? way : foes;
}

/** The foe a car's hit lands on now, or null. `past`: the foes already felled by this hit, skipped (fork town's `carry`). */
export function aimOf(ctx: TrainCtx, past: readonly number[] = []): number | null {
  return aimAmong(ctx.port.foes().filter((f) => !past.includes(f.uid)), ctx.s.aim);
}

/** The foe a hit lands on among `standing`, the sight set on `aim` or on none. */
export function aimAmong(standing: readonly Pick<FoeView, "uid" | "hp" | "role" | "inWay">[], aim: number | null): number | null {
  const foes = reached(standing);
  if (foes.some((f) => f.uid === aim)) return aim;
  const wanted = foes.filter((f) => f.role !== "herd");
  return (wanted.length > 0 ? wanted : foes).reduce<(typeof foes)[number] | null>((best, f) => (best === null || f.hp < best.hp ? f : best), null)?.uid ?? null;
}

export const aimPayload = (foe: number): string => `aim:${foe}`;

/** The foe an act's payload sets the sight on, or null for one that sets none. */
export function aimedAt(payload: string): number | null {
  const m = /^aim:([1-9][0-9]{0,8})$/.exec(payload);
  return m === null ? null : Number(m[1]);
}

/** Why the sight cannot be set so now, or null. `name`: a foe as the screens name it. */
export function aimProblem(ctx: TrainCtx, payload: string, name: (foe: number) => string): string | null {
  const foe = aimedAt(payload);
  if (foe === null) return `"${payload}" sets the sight on no foe: write it aim:foe`;
  const foes = ctx.port.foes();
  if (!foes.some((f) => f.uid === foe)) return "that foe is not in this fight now";
  const reach = reached(foes);
  if (reach.some((f) => f.uid === foe)) return null;
  const [first, ...more] = reach.map((f) => name(f.uid));
  return `your train can't reach ${name(foe)} while ${more.length === 0 ? `${first} stands` : `${[first, ...more].slice(0, -1).join(", ")} and ${more.at(-1)} stand`} in the way`;
}

/** The moves of the sight a list offers: each other foe the train can reach, until it has moved this turn. */
export function aimMenu(ctx: TrainCtx): string[] {
  if (ctx.s.turn.aimed) return [];
  const now = aimOf(ctx);
  return reached(ctx.port.foes()).flatMap((f) => (f.uid === now ? [] : [aimPayload(f.uid)]));
}

/** The sight moves, and stays there until it is moved or that foe falls (foes.ts `settleFoes`). */
export function setAim(ctx: TrainCtx, foe: number): void {
  ctx.s.aim = foe;
  ctx.s.turn.aimed = true;
  ctx.port.emit("aim", 0, { foe });
}
