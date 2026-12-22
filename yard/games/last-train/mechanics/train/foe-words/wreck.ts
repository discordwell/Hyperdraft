// The words of a foe that takes a carriage off the train or calls another; and what a foe has of its own that its fall, or
// the fight's end, sets off (foes.ts `kinFell`, `roomEmpties`).

import type { TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { foeOwn } from "../foes.ts";
import { happens } from "../hear.ts";
import { reaches } from "../holds.ts";
import { leave, newChain } from "../run.ts";
import { loadedCars } from "../who.ts";
import { boardsAt, foesCar } from "./cars.ts";
import { FIRST_WORDS } from "./first.ts";
import type { FoeTrait, FoeTraitRow, FoeWord, FoeWordRow, Said } from "./rows.ts";

/** The carriages ahead of a flatcar, the nearest first: those laid this turn too, which stand there before any foe moves. */
const ahead = (ctx: TrainCtx, flatcar: number): number[] => Object.keys(loadedCars(ctx)).map(Number).filter((f) => f < flatcar).reverse();

function tip(ctx: TrainCtx, { by }: Said): void {
  const flatcar = foesCar(ctx, "mine", by);
  if (flatcar !== null) leave(ctx, flatcar, "discard", undefined, "tip");
}

/** The carriage a `cut` is for: the back one, and none once a Highball has been thrown this turn. */
const overTheCut = (ctx: TrainCtx): number | null => (ctx.s.turn.highballed > 0 ? null : foesCar(ctx, "rear", null));

/**
 * It kicks the carriage it stands on off the train and steps onto the nearest ahead it can board: one no other foe stands
 * on, and that can be boarded (`safe`). With none ahead of it, or no carriage left, it throws the brake; standing on none,
 * it climbs onto the back one. A carriage that can't be destroyed stays, and so does the foe on it.
 */
function kick(ctx: TrainCtx, { n, by }: Said): void {
  if (by === null) return;
  const { s, port } = ctx;
  const on = foesCar(ctx, "mine", by);
  if (on === null ? Object.keys(s.cars).length === 0 : ahead(ctx, on).length === 0) {
    port.foeHit(by, n, []);
    return;
  }
  if (on === null) return FIRST_WORDS.board.does(ctx, { n: 0, by, car: "rear" });
  if (leave(ctx, on, "discard", undefined, "kick") === null) return;
  // What its loss set off can fell the foe, and destroy the carriage ahead.
  const next = ahead(ctx, on).find((f) => s.boarders[at(f)] === undefined && !reaches(ctx, "safe", f));
  if (next === undefined || foeOwn(ctx, by) === null) return;
  s.boarders[at(next)] = by;
  port.emit("board", 0, { flatcar: next, foe: by });
  happens(ctx, "boarded", { card: s.cars[at(next)]!, flatcar: next, foe: by }, newChain("hand"));
}

function call(ctx: TrainCtx, { n, by }: Said): void {
  const calls = by === null ? undefined : foeOwn(ctx, by)?.calls;
  if (by === null || calls === undefined) throw new Error(`a call from foe ${by}, which has no foe to call`);
  if (ctx.port.foes().some((f) => f.key === calls.foe)) ctx.port.foeHit(by, n, []);
  else ctx.port.addFoe(calls.foe, calls.hp);
}

export const WRECK_WORDS: Readonly<Record<Extract<FoeWord, "tip" | "cut" | "kick" | "call">, FoeWordRow>> = {
  tip: { does: tip, says: () => "tips the carriage it stands on off the rails, destroyed", names: (ctx, { by }) => foesCar(ctx, "mine", by) },
  cut: {
    does: (ctx) => {
      const flatcar = overTheCut(ctx);
      if (flatcar !== null) leave(ctx, flatcar, "discard", undefined, "cut");
    },
    says: () => "drops your back carriage into the canyon, destroyed, unless you Highball this turn",
    names: overTheCut,
  },
  kick: {
    does: kick,
    hits: true,
    says: (n) => `kicks the carriage it stands on off your train and steps onto the one ahead; from your front carriage it throws the brake for ${n} damage, and standing on none it climbs onto your back one`,
    // The one it kicks off, or climbs onto; the front one is not kicked off.
    names: (ctx, { by }) => {
      const on = foesCar(ctx, "mine", by);
      if (on === null) return boardsAt(ctx, "rear", by);
      return ahead(ctx, on).length === 0 ? null : on;
    },
  },
  call: { does: call, hits: true, says: (n) => `calls in a helper, or hits for ${n} if one is already here` },
};

export const WRECK_TRAITS: Readonly<Record<Extract<FoeTrait, "mad" | "herd" | "calls" | "then">, FoeTraitRow>> = {
  mad: { says: ({ mad }) => `When another of its kind falls it goes mad, and gains ${mad} Strength.` },
  herd: {
    says: ({ herd }) =>
      `Don't hurt them: if the herd falls it stampedes, and you lose ${herd!.stampede} health. You win once every other foe has fallen, and then ${herd!.spared === 1 ? "1 cow rides" : `${herd!.spared} cows ride`} with you for the rest of the run. Your carriages leave it alone while another foe stands, unless you set your sight on it.`,
  },
  calls: { says: ({ calls }, nameOf) => `It can call in ${nameOf(calls!.foe)} with ${calls!.hp} health, one at a time.` },
  then: { says: ({ then }, nameOf) => `When it falls the fight goes on: ${nameOf(then!.foe)} comes in its place with ${then!.hp} health${then!.strength === undefined ? "" : ` and ${then!.strength} Strength`}.` },
};
