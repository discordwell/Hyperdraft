// The words of a foe that takes a carriage off the train or calls another; and what a foe has of its own that its fall, or
// the fight's end, sets off (foes.ts `kinFell`, `roomEmpties`).

import type { FoeData, TrainCtx } from "../../types.ts";
import { at } from "../../types.ts";
import { foeOwn } from "../foes.ts";
import { happens } from "../hear.ts";
import { reaches } from "../holds.ts";
import { newChain, wreck } from "../run.ts";
import { TRAIN_TUNING } from "../tuning.ts";
import { boardsAt, foesCar, metCars } from "./cars.ts";
import { FIRST_WORDS } from "./first.ts";
import type { FoeTrait, FoeTraitRow, FoeWord, FoeWordRow, Said } from "./rows.ts";

/** The carriages ahead of a flatcar, the nearest first: those laid this turn too, which stand there before any foe moves. */
const ahead = (ctx: TrainCtx, flatcar: number): number[] => Object.keys(metCars(ctx)).map(Number).filter((f) => f < flatcar).reverse();

function tip(ctx: TrainCtx, { by }: Said): void {
  const flatcar = foesCar(ctx, "mine", by);
  if (flatcar !== null) wreck(ctx, flatcar, "tip");
}

/** The carriage a `cut` is for: the back one of a train that has Highballed this turn, by Wide open or a card too, and none of one that has not. */
const overTheCut = (ctx: TrainCtx): number | null => (ctx.s.turn.highballed > 0 ? foesCar(ctx, "rear", null) : null);

/** Whether the kicker, on this flatcar (null: on none), has nowhere left to go but the cab. */
const throwsTheBrake = (ctx: TrainCtx, on: number | null): boolean => (on === null ? Object.keys(metCars(ctx)).length === 0 : ahead(ctx, on).length === 0);

/**
 * It kicks the carriage it stands on off the train and steps onto the nearest ahead it can board: one no other foe stands
 * on, and that can be boarded (`safe`). With none ahead of it, or no carriage left, it throws the brake; standing on none,
 * it climbs onto the back one. A carriage that can't be destroyed stays, and so does the foe on it.
 */
function kick(ctx: TrainCtx, { n, by }: Said): void {
  if (by === null) return;
  const { s, port } = ctx;
  const on = foesCar(ctx, "mine", by);
  if (throwsTheBrake(ctx, on)) {
    port.foeHit(by, n, []);
    return;
  }
  if (on === null) return FIRST_WORDS.board.does(ctx, { n: 0, by, car: "rear" });
  if (!wreck(ctx, on, "kick")) return;
  // What its loss set off can fell the foe, and destroy the carriage ahead.
  const next = ahead(ctx, on).find((f) => s.boarders[at(f)] === undefined && !reaches(ctx, "safe", f));
  if (next === undefined || foeOwn(ctx, by) === null) return;
  s.boarders[at(next)] = by;
  port.emit("board", 0, { flatcar: next, foe: by });
  happens(ctx, "boarded", { card: s.cars[at(next)]!, flatcar: next, foe: by }, newChain("hand"));
}

type Calls = NonNullable<FoeData["calls"]>;
/** The foe a caller calls. */
function callOf(ctx: TrainCtx, by: number | null): Calls {
  const calls = by === null ? undefined : foeOwn(ctx, by)?.calls;
  if (calls === undefined) throw new Error(`a call from foe ${by}, which has no foe to call`);
  return calls;
}
/** Whether it has come and stands. */
const helped = (ctx: TrainCtx, calls: Calls): boolean => ctx.port.foes().some((f) => f.key === calls.foe);

function call(ctx: TrainCtx, { n, by }: Said): void {
  const calls = callOf(ctx, by);
  if (helped(ctx, calls)) ctx.port.foeHit(by!, n, []);
  else ctx.port.addFoe(calls.foe, calls.hp);
}

export const WRECK_WORDS: Readonly<Record<Extract<FoeWord, "tip" | "cut" | "kick" | "call">, FoeWordRow>> = {
  tip: { does: tip, says: () => "destroys the carriage it stands on", names: (ctx, { by }) => foesCar(ctx, "mine", by) },
  cut: {
    does: (ctx) => {
      const flatcar = overTheCut(ctx);
      if (flatcar !== null) wreck(ctx, flatcar, "cut");
    },
    // Both are named: a Highball's own words say one more pass for 1 energy, and nothing of Wide open. Regression (a stranger's
    // look, 2026-12-24): "if you Highball this turn" read as though Wide open were safe from it.
    says: () => "destroys your back carriage, if you Highball or go Wide open this turn",
    names: overTheCut,
  },
  kick: {
    does: kick,
    hit: (ctx, { n, by }) => ({ n, now: by !== null && throwsTheBrake(ctx, foesCar(ctx, "mine", by)) }),
    says: (n, _car, lands = n) => `destroys the carriage it stands on and climbs aboard the one ahead; on your front carriage it hits you for ${lands} instead; on none, it climbs aboard your back carriage`,
    // The one it kicks off, or climbs onto; the front one is not kicked off.
    names: (ctx, { by }) => {
      const on = foesCar(ctx, "mine", by);
      if (on === null) return boardsAt(ctx, "rear", by);
      return ahead(ctx, on).length === 0 ? null : on;
    },
  },
  call: {
    does: call,
    hit: (ctx, { n, by }) => ({ n, now: helped(ctx, callOf(ctx, by)) }),
    says: (n, _car, lands = n) => `calls in a helper, or hits for ${lands} if one is already here`,
  },
};

export const WRECK_TRAITS: Readonly<Record<Extract<FoeTrait, "mad" | "herd" | "calls" | "then" | "throws" | "keeps" | "twice">, FoeTraitRow>> = {
  mad: { says: ({ mad }) => `When another of its kind falls it goes mad, and gains ${mad} Strength.` },
  herd: {
    says: ({ herd }) =>
      `If it falls it stampedes, and you lose ${herd!.stampede} health. Beat every other foe, and ${herd!.spared === 1 ? "1 cow rides" : `${herd!.spared} cows ride`} with you for the rest of the run.`,
    more: () => "Your carriages leave it alone while another foe stands, unless you set your sight on it.",
  },
  calls: { says: ({ calls }, nameOf) => `It can call in ${nameOf(calls!.foe)} with ${calls!.hp} health, one at a time.` },
  // Where the one it becomes will stand is said before it falls: that carriage sits out, and a train of one has no other.
  // Regression (a look at the Devil, 2026-12-23): a train that felled the horse in three turns with one carriage coupled
  // read only that the fight wasn't over, and was dead a turn later.
  then: { says: ({ then }) => `When it falls, the fight isn't over: it climbs aboard your back carriage with ${then!.hp} health.` },
  throws: {
    says: ({ throws }) => `At half its health it throws one of its houses in front of your train, with ${throws!.hp} of its own health in it. When your next turn ends you run into it, and it hits you for the health it has left.`,
    more: () => `It lands after the pass that opens your next turn. It comes even if the Town falls first, and the fight isn't won until it is gone. Damage and Block count the same against it.`,
  },
  // Every foe of that kind has it, the one that holds among them where it is of the kind itself.
  keeps: { says: ({ keeps }, nameOf) => `It holds each carriage it takes until it falls, and ${nameOf(keeps!).replace(/^an? /, "every ")} has ${TRAIN_TUNING.hangmanStep} more Strength for each one held.` },
  twice: { says: () => "It makes two moves each turn." },
};
