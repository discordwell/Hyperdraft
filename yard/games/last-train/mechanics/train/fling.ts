// A Cinder thrown at a foe out of the ash pan, where something lets her play Cinders (`playCinders`): an act of the turn,
// `cinder:<foe>`. It is that Cinder played, as one in the hand is: it costs nothing, is counted and heard as a card played,
// and is gone.
//
// It can be done whenever the pan has one. The list offers it, one for each foe, once no Cinder is in the hand: those go
// first, for they burn her as the turn ends, and a search has as many ways to throw one as there are foes.

import type { TrainCtx } from "../types.ts";
import { playCard } from "./acts.ts";
import { cinderHit } from "./family/play.ts";

export const flingPayload = (foe: number): string => `cinder:${foe}`;

/** The foe an act's payload throws a Cinder at, or null for one that throws none. */
export function flungAt(payload: string): number | null {
  const m = /^cinder:([1-9][0-9]{0,8})$/.exec(payload);
  return m === null ? null : Number(m[1]);
}

/** Why a Cinder of the pan can't be thrown at this foe now, or null. */
export function flingProblem(ctx: TrainCtx, foe: number): string | null {
  if (cinderHit(ctx) === null) return "nothing lets you play a Cinder now";
  if (ctx.port.pan() === 0) return "your ash pan is empty";
  return ctx.port.foes().some((f) => f.uid === foe) ? null : "that foe is not in this fight now";
}

export const flingMenu = (ctx: TrainCtx): string[] =>
  ctx.port.pan() === 0 || cinderHit(ctx) === null || ctx.port.hand().some((c) => c.cinder) ? [] : ctx.port.foes().map((f) => flingPayload(f.uid));

export function fling(ctx: TrainCtx, foe: number): void {
  const cinder = ctx.port.takeCinder();
  ctx.port.burn(cinder);
  ctx.port.emit("fling", 0, { card: cinder, foe });
  playCard(ctx, cinder, foe);
}

/** The act typed: "throw a Cinder from my ash pan at Bandit 2", "cinder at Bandit". */
export const FLING_TYPED = /^(?:throw |play )?(?:a )?cinder(?: from (?:my|your|the) ash pan)? at (.+)$/i;
