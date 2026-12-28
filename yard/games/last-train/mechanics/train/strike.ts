// A hit on a foe: whose it is, where it lands, and what follows it. Every hit of the train goes through `strike`: a card's,
// a car's, a fitting's, and the last of a car that burns up. So what a foe has of its own against a hit is asked there: one
// in the air halves a card's from the hand, one that pricks costs Daisy health for each, one that moves before it falls
// is asked before the hit that would fell it, and one that sings keeps its last point of health.

import type { ActOf, Foes, TrainCtx } from "../types.ts";
import type { Doing } from "./acts.ts";
import { aboutOf, amount, byOf, capped, cowsOf, doAll, roundsOf, shareOf } from "./acts.ts";
import { aimOf, foesThere } from "./aim.ts";
import { copyDealt } from "./foe-words/copies.ts";
import { lightOn, putsOut, toHalf } from "./foe-words/moon.ts";
import { movesBeforeItFalls } from "./foe-words/round.ts";
import { allBut1, singsOn } from "./foe-words/sings.ts";
import { foeOwn, kinFell, makesRoom } from "./foes.ts";
import { happens } from "./hear.ts";
import { fallsAs } from "./hire.ts";
import { holding, holdsNow } from "./holds.ts";

/** Whether a foe stands on the board now. */
export function standing(ctx: TrainCtx, foe: number): boolean {
  return ctx.port.foes().some((f) => f.uid === foe);
}

/** The foe an act names: a Play side's target while it stands, else where the train aims. */
export const targetOf = (ctx: TrainCtx, d: Doing): number | null => (d.at.face === "played" && d.at.target !== null && standing(ctx, d.at.target) ? d.at.target : aimOf(ctx));

/** The foes an act means (language.ts `Foes`), in board order. */
export function foesOf(ctx: TrainCtx, d: Doing, to: Foes | undefined): number[] {
  const all = foesThere(ctx).map((f) => f.uid);
  switch (to) {
    case undefined: {
      const foe = targetOf(ctx, d);
      return foe === null ? [] : [foe];
    }
    case "all":
      return all;
    case "aboard":
      return all.filter((foe) => Object.values(ctx.s.boarders).includes(foe));
    case "heard":
      return all.filter((foe) => foe === d.about?.foe);
  }
}

/** What a `hit` comes to now: its damage, and how many times over it lands. */
export function hitNow(ctx: TrainCtx, act: ActOf<"hit">, d: Doing): { readonly n: number; readonly times: number } {
  const cows = cowsOf(ctx, d);
  let n = amount(ctx, d, act, cows) + shareOf(ctx, d, act.equal);
  if (act.doubles !== undefined) n *= 2 ** roundsOf(ctx, d, act.doubles);
  return { n: capped(n), times: (act.times ?? 1) + (act.timesPer === undefined ? 0 : roundsOf(ctx, d, act.timesPer)) };
}

/** The act `hit`. */
export function hit(ctx: TrainCtx, act: ActOf<"hit">, d: Doing): void {
  const { n, times } = hitNow(ctx, act, d);
  let felled = false;
  delete d.fell;
  for (let i = 0; i < times && !ctx.port.over(); i++) felled = (act.to === undefined ? hitOne(ctx, d, n) : hitEach(ctx, d, act.to, n)) || felled;
  makesRoom(ctx);
  if (felled && act.fells !== undefined) doAll(ctx, act.fells, d);
}

/** A hit of n on one foe; what it has left over as he falls goes on where something holds that it `spills` (a car's always does under `overflow: "carry"`). Returns whether it felled one. */
function hitOne(ctx: TrainCtx, d: Doing, n: number): boolean {
  let left = n;
  let felled = false;
  const past: number[] = [];
  while (left > 0 && !ctx.port.over()) {
    const foe = past.length === 0 ? targetOf(ctx, d) : aimOf(ctx, past);
    if (foe === null) break;
    const took = strike(ctx, d, foe, left, true);
    if (standing(ctx, foe)) break;
    felled = true;
    if ((d.at.face !== "coupled" || ctx.t.overflow !== "carry") && !holdsNow(ctx, "spills")) break;
    left -= took;
    past.push(foe);
  }
  return felled;
}

/** A hit of n on every foe a word means. Returns whether it felled one. */
function hitEach(ctx: TrainCtx, d: Doing, to: Foes, n: number): boolean {
  let felled = false;
  if (n <= 0) return felled;
  for (const foe of foesOf(ctx, d, to)) {
    if (ctx.port.over()) break;
    if (!standing(ctx, foe)) continue;
    strike(ctx, d, foe, n);
    felled = !standing(ctx, foe) || felled;
  }
  // Once it has landed on them all: a herd it reaches is hit by it, whoever fell first.
  if (felled) kinFell(ctx);
  return felled;
}

/** Whether a hit is a card's from the hand, as it is played: not what a card left behind to answer with, nor a carriage's burn-up as the turn ends. */
const fromTheHand = (ctx: TrainCtx, d: Doing): boolean => d.at.face === "played" && d.about === null && ctx.s.turn.ending === null;

/**
 * One hit, through the port: the foe is marked hit this turn (the smoke lifts), and a car's adds what it took to its damage
 * this run. A card's from the hand deals a foe in the air half, before a Flag makes it more; one on a foe in the moon counts
 * as many times as its light says, and in the dark it is told as a hit for nothing, and nothing follows it. One that takes
 * such a foe to half its health takes no more, and the light is out before anything hears it. One that sings is left 1
 * health at the least, and what lands for nothing on it is a hit all the same. A car's hit is heard, and so
 * is a foe that falls; then the hit costs Daisy what a foe that pricks says, unless it won the fight. `only`: it is a hit
 * on one foe, so what its fall sets off (foes.ts `kinFell`) comes before anything that hears it: an answer never hits a
 * herd the fall has spared.
 */
export function strike(ctx: TrainCtx, d: Doing, foe: number, n: number, only = false): number {
  const { s } = ctx;
  const car = d.at.face === "coupled" ? d.at : null;
  const own = foeOwn(ctx, foe);
  const byHand = fromTheHand(ctx, d);
  const fell = fallsAs(ctx, foe);
  const lands = car !== null ? n + holding(ctx, "hitsMore", 0) : own?.air === true && byHand ? Math.floor(n / 2) : n;
  const light = lightOn(ctx, foe, own);
  const half = toHalf(ctx, foe, own);
  const by = byOf(d), most = half ?? allBut1(ctx, foe, own);
  movesBeforeItFalls(ctx, foe, lands * light, by, most);
  if (ctx.port.over() || !standing(ctx, foe)) return 0;
  if (own?.sings !== undefined && most !== undefined) singsOn(ctx, foe, lands * light, by);
  const took = ctx.port.hit(foe, lands * light, by, true, most);
  ctx.sees?.hit?.(foe);
  if (light === 0) return 0;
  if (took === half) putsOut(ctx, foe);
  if (!s.turn.hitFoes.includes(foe)) s.turn.hitFoes.push(foe);
  if (car !== null) {
    const k = String(car.card);
    s.run.damage[k] = (s.run.damage[k] ?? 0) + took;
    copyDealt(s, car.card, took);
    happens(ctx, "hits", { ...aboutOf(d), foe, n: took }, d.chain);
  }
  d.dealt += took;
  if (!standing(ctx, foe)) {
    if (only) kinFell(ctx);
    (d.fell ??= []).push(fell);
    happens(ctx, "felled", { ...aboutOf(d), foe, fell }, d.chain);
  }
  if (own?.pricks !== undefined && !ctx.port.over()) {
    ctx.port.emit("prick", own.pricks, { foe });
    ctx.port.loseHp(own.pricks, { foe });
  }
  return took;
}
