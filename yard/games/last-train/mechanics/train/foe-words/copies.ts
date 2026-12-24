// A foe that copies your train (the Copy Works). It casts an iron copy of each carriage that has none (`cast`), and with its
// next move the copies hit you for half of what their carriages have just dealt (`copies`).
//
// - What a copy gives back is half the damage its carriage dealt since the turn began, rounded down: in the turn's own pass,
//   in the lever's, in a repeat, alight or not. So every card has one answer: a carriage that deals nothing gives nothing
//   back, and a card played from the hand is no carriage's. A carriage coupled since the last cast has no copy yet.
// - The copies strike as one hit with the foe's own number in it, so its Strength counts once and Block meets the whole.
// - A copy goes when its carriage does, whichever way that goes (run.ts `leave`): burned up, destroyed or laid over. It
//   goes with its card, so carriages that change places keep theirs. A boxcar holds no card, and is not cast.
// - Which cards have one stands in the fight's notes; what those have dealt this turn in the turn's `copied`.

import type { TrainCtx } from "../../types.ts";
import { isBoxcar } from "../side.ts";
import { metCars } from "./cars.ts";
import type { FoeWord, FoeWordRow } from "./rows.ts";

/** What part of the damage a carriage dealt its copy gives back: one in so many. */
const SHARE = 2;

/** What `fight.notes` calls a card's copy: the foe that cast it. */
const NOTE = (card: number): string => `copy:${card}`;

export const isCopied = (s: TrainCtx["s"], card: number): boolean => s.fight.notes[NOTE(card)] !== undefined;

/** A carriage with a copy has dealt this. */
export function copyDealt(s: TrainCtx["s"], card: number, n: number): void {
  if (n <= 0 || !isCopied(s, card)) return;
  const dealt = (s.turn.copied ??= {});
  dealt[String(card)] = (dealt[String(card)] ?? 0) + n;
}

/** A carriage leaves the train, and its copy with it. */
export function copyGoes(ctx: TrainCtx, card: number, flatcar: number): void {
  const { s, port } = ctx;
  if (!isCopied(s, card)) return;
  delete s.fight.notes[NOTE(card)];
  delete s.turn.copied?.[String(card)];
  port.emit("melts", 0, { card, flatcar });
}

type Copy = { readonly card: number; readonly flatcar: number; readonly gives: number };
/** The copies there are when the foe moves, front to back, and what each gives back as things stand. */
export const copiesOf = (ctx: TrainCtx): readonly Copy[] =>
  Object.entries(metCars(ctx)).flatMap(([f, card]) => (isCopied(ctx.s, card) ? [{ card, flatcar: Number(f), gives: Math.floor((ctx.s.turn.copied?.[String(card)] ?? 0) / SHARE) }] : []));
/** What they give back between them. */
const give = (ctx: TrainCtx): number => copiesOf(ctx).reduce((n, c) => n + c.gives, 0);

export const COPY_WORDS: Readonly<Record<Extract<FoeWord, "cast" | "copies">, FoeWordRow>> = {
  cast: {
    does: (ctx, { by }) => {
      const cast = Object.entries(metCars(ctx)).filter(([, card]) => !isCopied(ctx.s, card) && !isBoxcar(ctx, card));
      if (by === null || cast.length === 0) return;
      ctx.port.emit("casts", cast.length, { foe: by });
      for (const [f, card] of cast) {
        ctx.s.fight.notes[NOTE(card)] = by;
        ctx.port.emit("cast", 0, { card, flatcar: Number(f), foe: by });
      }
    },
    says: () => "casts a copy of each of your carriages. Next turn, each copy hits you for half the damage its carriage deals",
  },
  copies: {
    // Its own number alone: each copy wears its share on the page (client/copied.tsx). Regression (three readers of the page,
    // 2026-12-24): the sword said 18 with the copies' 2 and 1 in it, and two of them counted those on top of it.
    hit: (_ctx, { n }) => ({ n, now: true }),
    does: (ctx, { n, by }) => {
      if (by === null) return;
      for (const c of copiesOf(ctx)) if (c.gives > 0) ctx.port.emit("gives", c.gives, { card: c.card, flatcar: c.flatcar, foe: by });
      ctx.port.foeHit(by, n + give(ctx), []);
    },
    says: (n, _car, lands) => `hits you for ${lands ?? `${n} plus its Strength`}, and each copy for half the damage its carriage deals this turn`,
  },
};
