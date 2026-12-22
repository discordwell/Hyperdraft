// What a card's two sides do now: its Couple side at the tier its carriage works at, and, for one that does what the one
// ahead of it does, that one's side as well. Every reader of a carriage's acts, of what it hears and of what it holds
// comes here, so a tuned carriage and a Copycow are one thing to all of them.

import type { Act, CardData, TrainCtx } from "../types.ts";
import { at } from "../types.ts";
import { carAt, carriages, coupledFlatcars, flatcarOf } from "./who.ts";

/** A card's tier as its data indexes it. */
export const tierOf = (tier: number): 0 | 1 => (tier > 0 ? 1 : 0);

/** A card's train data and its printed tier, or null for a Cinder or a card that carries none. */
export function dataOfCard(ctx: TrainCtx, card: number): { readonly data: CardData; readonly tier: 0 | 1 } | null {
  const c = ctx.port.card(card);
  if (c.cinder) return null;
  const data = ctx.data(c.key);
  return data === null ? null : { data, tier: tierOf(c.tier) };
}

const NOTHING: readonly Act[] = [];

/**
 * The tier a card's carriage works at: its own, or upgraded where a card played has tuned it for the fight or something
 * that `tuned`s names it. Each Tune-Up reads its own reach at its own printed side, so two of them never argue about each
 * other.
 */
function worksAt(ctx: TrainCtx, card: number, printed: 0 | 1): 0 | 1 {
  if (printed === 1 || ctx.s.fight.tuned.includes(card)) return 1;
  if (!ctx.port.uses("tuned")) return 0;
  const mine = flatcarOf(ctx, card);
  if (mine === null) return 0;
  const reaches = (acts: readonly Act[], flatcar: number | null, by: number | null): boolean =>
    acts.some((a) => a.do === "while" && a.what === "tuned" && carriages(ctx, a.who, { flatcar, card: by }).includes(mine));
  for (const f of coupledFlatcars(ctx)) {
    const uid = ctx.s.cars[at(f)]!;
    const c = dataOfCard(ctx, uid);
    if (c !== null && reaches(c.data.coupled[c.tier], f, uid)) return 1;
  }
  return ctx.port.bolted().some((b) => reaches(b.rules, null, null)) ? 1 : 0;
}

/**
 * What a card's carriage does each time it activates, hears and holds, in order; null for a dead carriage. A card coupled
 * off the draw pile in a reading of the turn ahead does nothing (types.ts `blind`): nobody knows which it will be.
 */
export function sideOf(ctx: TrainCtx, card: number): readonly Act[] | null {
  const c = dataOfCard(ctx, card);
  if (c === null) return null;
  if (ctx.s.blind?.includes(card) === true) return NOTHING;
  const own = c.data.coupled[worksAt(ctx, card, c.tier)];
  if (!ctx.port.uses("mirror")) return own;
  const mirrors = own.reduce((n, a) => n + (a.do === "while" && a.what === "mirror" ? a.n : 0), 0);
  if (mirrors === 0) return own;
  const ahead = carAt(ctx, "ahead", flatcarOf(ctx, card));
  const theirs = ahead === null ? NOTHING : (sideOf(ctx, ctx.s.cars[at(ahead)]!) ?? NOTHING);
  return [...own.filter((a) => !(a.do === "while" && a.what === "mirror")), ...Array.from({ length: mirrors }, () => theirs).flat()];
}
