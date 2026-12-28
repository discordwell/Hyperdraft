// The foes' hits and what stands against them: Block, what a foe is marked with, and what holds of either.

import type { Act, ActOf, Foes, HoldOf, Till, TrainCtx } from "../../types.ts";
import { SCALE_COUNTS, at, carsNamed, flatActs } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { amount, cowsOf, shareOf } from "../acts.ts";
import { counted, shareForEach, shareSaid, withCows } from "../face.ts";
import { doesAgain } from "../foes.ts";
import { hire } from "../hire.ts";
import type { Family, Part, Saying } from "../rows.ts";
import { giveBlock } from "../run.ts";
import { sideOf } from "../side.ts";
import { LASTS, SIDE, aCarriage, alone, carriagesOf, clause, isCarName, numberWord, reach, times } from "../say.ts";
import { foesOf, targetOf } from "../strike.ts";
import { tallyRow } from "../table.ts";
import { FLAGGED, MEANS, PRICE, RATTLED, STRENGTH, TURNS } from "../worth.ts";
import { coupledFlatcars } from "../who.ts";

/** What an act does to a foe, where it is said after one that has named it: "Deal 3 damage and Rattle the foe for 1 turn." */
const ONE_FOE: readonly Act["do"][] = ["hit", "flag", "rattle", "strength", "throwOff"];

/** The foes an act marks, as the object of its verb. */
function foesSaid(to: Foes | undefined, w: Saying, prev: Act | null): string {
  if (to === "all") return "every foe";
  if (to === "aboard") return "every foe standing on a carriage";
  if (to === "heard") return "that foe";
  return prev !== null && ONE_FOE.includes(prev.do) ? "the foe" : w.face === "coupled" ? "the foe your train aims at" : "a foe";
}

const forTurns = (verb: string, a: { readonly n: number; readonly to?: Foes }, w: Saying, prev: Act | null): Part => clause(`${verb} ${foesSaid(a.to, w, prev)} for ${a.n === 1 ? "1 turn" : `${a.n} turns`}`);

/** How many foes a word means in a typical fight. */
const howMany = (to: Foes | undefined): number => (to === "all" ? MEANS.foes : 1);

/**
 * Each foe meant that stands on a carriage is off it: it stands on none, and its next boarding climbs again. A played card
 * whose foe has fallen throws nobody.
 */
function throwOff(ctx: TrainCtx, a: ActOf<"throwOff">, d: Doing): void {
  const { boarders } = ctx.s;
  const fallen = a.to === undefined && d.at.face === "played" && d.at.target !== null && targetOf(ctx, d) !== d.at.target;
  const foes = fallen ? [] : foesOf(ctx, d, a.to);
  for (const k of Object.keys(boarders)) {
    const foe = boarders[k]!;
    if (!foes.includes(foe)) continue;
    delete boarders[k];
    ctx.port.emit("off", 0, { flatcar: Number(k), foe });
  }
}

function throwOffSays(a: ActOf<"throwOff">, w: Saying, prev: Act | null): Part {
  if (a.to === "all" || a.to === "aboard") return clause("throw every foe off your train");
  if (a.to === "heard") return clause("throw it off");
  return alone(`if ${foesSaid(a.to, w, prev)} stands on a carriage, throw it off`);
}

/** A yes or a no about the act's foe: 1 or 0, and 0 with no foe standing. */
function ofItsFoe(ctx: TrainCtx, d: Doing, is: (foe: number) => boolean): number {
  const foe = targetOf(ctx, d);
  return foe !== null && is(foe) ? 1 : 0;
}

/** The carriages kept safe, by number where the card stands on the train. */
function safeSays(a: HoldOf<"safe">, w: Saying): string {
  if (a.who === "all") return "no carriage can be destroyed or boarded";
  if (w.place === null || !isCarName(a.who)) return `${carriagesOf(a.who, w)} can't be destroyed or boarded`;
  const f = reach(a.who, w.place);
  return f === null ? `it stands with no carriage ${SIDE[a.who]} to keep safe` : `carriage ${f} can't be destroyed or boarded`;
}

/** The damage of a typical turn of the foes'. */
const HITS = 14;
/** How a rule left by a card opens, and nothing for one that rides the train. */
const until = (a: { readonly till?: Till }): string => (a.till === undefined ? "" : `${LASTS[a.till]}, `);
/** How often a rule counts, as its sentence opens: "once a fight, ". */
const oftenIn = (a: { readonly first?: number; readonly inFight?: true }): string => (a.first === undefined ? "" : `${times(a.first)} a ${a.inFight === true ? "fight" : "turn"}, `);
/** The turns of a fight still to come as a rule is left to its end; any other rule is priced for one turn. */
const turnsOf = (a: { readonly till?: Till }): number => (a.till === "fight" ? 3 : 1);

export const GUARD: Family<
  "block" | "flag" | "rattle" | "strength" | "throwOff" | "again" | "hire",
  "block" | "blockLeft" | "blow" | "named" | "blockCars" | "wallCars" | "flagged" | "goesForTrain" | "foeHits",
  "stopped" | "foeHits" | "struck" | "boarded" | "felled",
  "noSmoke" | "moreBlock" | "keepBlock" | "blockToHeat" | "noHits" | "softer" | "takesAll" | "holds" | "carHolds" | "decoy" | "saves" | "safe" | "seeTwo"
> = {
  acts: {
    block: {
      does: (ctx, a, d) => giveBlock(ctx, amount(ctx, d, a, cowsOf(ctx, d)) + shareOf(ctx, d, a.equal), d.at.face === "coupled" ? d.at.card : null),
      says: (a, w) => {
        const c = withCows(a, w);
        if (a.equal === undefined) return counted(c, w, (n) => `gain ${n} Block`);
        const each = shareForEach(a.equal);
        // A cow aboard adds once to a share, however many are counted, so what it adds is said after them.
        return clause(`${each === null ? `gain Block equal to ${shareSaid(a.equal)}` : `gain ${each.n} Block for each ${each.each}`}${c.n === 0 ? "" : `, plus ${c.n}`}`);
      },
      worth: (a, v) => (v.count(a) + (a.equal === undefined ? 0 : (tallyRow(a.equal.of).mean * a.equal.bps) / 10000)) * PRICE.block,
    },
    flag: {
      does: (ctx, a, d) => {
        for (const foe of foesOf(ctx, d, a.to)) ctx.port.flag(foe, a.n);
      },
      says: (a, w, prev) => forTurns("Flag", a, w, prev),
      worth: (a) => a.n * FLAGGED * howMany(a.to),
    },
    rattle: {
      does: (ctx, a, d) => {
        for (const foe of foesOf(ctx, d, a.to)) ctx.port.rattle(foe, a.n);
      },
      says: (a, w, prev) => forTurns("Rattle", a, w, prev),
      worth: (a) => a.n * RATTLED * howMany(a.to),
    },
    strength: {
      does: (ctx, a, d) => {
        for (const foe of foesOf(ctx, d, a.to)) ctx.port.strength(foe, a.n);
      },
      says: (a, w, prev) => alone(`${foesSaid(a.to, w, prev)} ${a.n < 0 ? "loses" : "gains"} ${Math.abs(a.n)} Strength`),
      worth: (a) => -a.n * STRENGTH * howMany(a.to),
    },
    throwOff: { does: throwOff, says: throwOffSays, worth: () => 1 },
    again: {
      does: (ctx, a, d) => {
        for (const foe of foesOf(ctx, d, undefined)) doesAgain(ctx, foe, a.n);
      },
      says: (a) => alone(`what a foe does this turn, it does again ${a.n === 1 ? "next turn" : `for the next ${numberWord(a.n)} turns`}`),
      // Its next turn is known, and it is the one she chose: most of what a Rattle takes off it.
      worth: (a) => a.n * RATTLED,
    },
    hire: { does: (ctx, _a, d) => hire(ctx, d), says: () => clause("it joins your train if it was about to hit, and deals that blow every pass"), worth: () => 0.5 * MEANS.blow * (TURNS / 2) },
  },
  tallies: {
    block: { reads: (ctx) => ctx.port.block(), each: "Block you have", many: "Block you have", whole: "your Block", asks: (least) => `if you have ${least} Block or more`, mean: MEANS.block, grows: SCALE_COUNTS.block },
    // Past the turn it is of nothing is left of it.
    blockLeft: {
      reads: (ctx) => (ctx.s.fight.blockLeft?.turn === ctx.port.turn() ? ctx.s.fight.blockLeft.n : 0),
      each: "Block you still had as your turn started",
      many: "Block you still had as your turn started",
      asks: (least) => (least === 1 ? "if you still have Block" : `if you still have ${least} Block or more`),
      mean: 2,
      found: 0.4,
      grows: SCALE_COUNTS.block,
    },
    blow: {
      reads: (ctx, d) => (d.at.face === "bolted" ? 0 : (ctx.s.hired?.[String(d.at.card)]?.blow ?? 0)),
      each: null,
      whole: "the blow this foe had for you",
      asks: () => "if it was a foe",
      mean: MEANS.blow,
    },
    named: {
      reads: (ctx) => carsNamed(ctx.port).length,
      // Regression (a player's run, 2026-12-22): "a carriage a foe's intent names this turn", which nobody would say.
      each: "carriage a foe is going for",
      many: "carriages a foe is going for",
      asks: (least) => `if ${least === 1 ? "a foe is going for a carriage" : `foes are going for ${numberWord(least)} carriages`}`,
      mean: 1,
      found: 0.5,
      grows: SCALE_COUNTS.named,
    },
    blockCars: {
      reads: (ctx) => Object.values(ctx.s.run.blockBy).filter((n) => n > 0).length,
      each: "carriage that just gained you Block",
      asks: (least) => `if ${least === 1 ? "a carriage" : `${numberWord(least)} carriages`} just gained you Block`,
      mean: 1.5,
      grows: SCALE_COUNTS.walls,
    },
    // By the side in force: a Copycow makes what the one ahead of it makes.
    wallCars: {
      reads: (ctx) => coupledFlatcars(ctx).filter((f) => flatActs(sideOf(ctx, ctx.s.cars[at(f)]!) ?? []).some((a) => a.do === "block")).length,
      each: "carriage that can gain you Block",
      many: "carriages that can gain you Block",
      asks: (least) => `if ${least === 1 ? "a carriage" : `${numberWord(least)} carriages`} can gain you Block`,
      mean: 2,
      grows: SCALE_COUNTS.cars,
    },
    flagged: { reads: (ctx, d) => ofItsFoe(ctx, d, (foe) => ctx.port.foes().some((f) => f.uid === foe && f.flagged)), each: null, asks: () => "if the foe is Flagged", mean: 0.3 },
    goesForTrain: { reads: (ctx, d) => ofItsFoe(ctx, d, (foe) => ctx.port.names(foe).length > 0), each: null, asks: () => "if the foe is going for a carriage", mean: 0.4 },
    foeHits: {
      reads: (ctx) => ctx.s.fight.count.foeHits ?? 0,
      each: "time a foe has hit this fight, blocked or not",
      many: "times a foe has hit this fight, blocked or not",
      asks: (least) => `if ${least === 1 ? "a foe has hit" : `foes have hit ${numberWord(least)} times`} this fight, blocked or not`,
      mean: 4,
      grows: SCALE_COUNTS.hurt,
    },
  },
  hears: {
    stopped: { says: () => "your Block stops a hit completely", often: 0.5 },
    foeHits: { says: () => "a foe hits", often: 1.5, grows: SCALE_COUNTS.hurt },
    struck: { says: (which) => `a foe hits ${aCarriage(which.who)}`, often: 0.5 },
    boarded: { says: (which) => `a foe climbs aboard ${aCarriage(which.who)}`, often: 0.1 },
    felled: { says: () => "a foe falls", often: 0.4 },
  },
  holds: {
    noSmoke: { stack: "any", says: () => alone("you still see what a foe hidden in smoke will do"), worth: () => 0.5 },
    moreBlock: { stack: "add", says: (a) => alone(`${until(a)}whenever you gain Block, gain ${a.n} more`), worth: (a) => a.n * 1.5 * PRICE.block * turnsOf(a) },
    keepBlock: {
      stack: "most",
      says: (a) => {
        const kept = a.n === undefined ? "your Block" : `up to ${a.n} Block`;
        return a.till === "nextTurn" ? clause(`keep ${kept} next turn`) : alone(`${until(a)}you keep ${kept} between turns`);
      },
      worth: (a) => (Math.min(a.n ?? Infinity, MEANS.block) / 2) * PRICE.block * turnsOf(a),
    },
    blockToHeat: { stack: "most", says: (a) => alone(`${until(a)}each Block you still have as your turn starts becomes ${a.n} Heat`), worth: (a) => a.n * 2 * PRICE.heat * turnsOf(a) },
    noHits: {
      stack: "any",
      says: (a) => alone(a.first === undefined ? `${until(a)}foes' hits deal nothing` : `${oftenIn(a)}foes' hits deal nothing${a.till === undefined ? "" : ` ${LASTS[a.till]}`}`),
      worth: (a) => HITS * PRICE.block * turnsOf(a),
    },
    softer: { stack: "add", says: (a) => alone(`${until(a)}the foes' first hit each turn deals ${a.n} less`), worth: (a) => a.n * PRICE.block * turnsOf(a) },
    takesAll: { stack: "any", says: (a) => alone(`the hit that destroys this carriage goes no further${a.to === "hand" ? ", and you get this card back" : ""}`), worth: (a) => (a.to === "hand" ? 3 : 2) },
    // Each is asked of its own carriage alone.
    holds: { stack: "most", says: (a) => alone(`it isn't destroyed until it has taken ${a.n} damage`), worth: (a) => (a.n / 10) * PRICE.block },
    carHolds: { stack: "most", says: (a, w) => alone(`${until(a)}a carriage takes up to ${a.n} of a hit, not ${w.t.hold}`), worth: (a) => (a.n / 10) * PRICE.block * turnsOf(a) },
    decoy: { stack: "any", says: () => alone("a foe that goes for a carriage goes for this one"), worth: () => 1 },
    saves: {
      stack: "any",
      says: (a) => {
        if (a.n !== undefined) return alone(`${oftenIn(a)}when a hit gets past your Block, this carriage is destroyed and you take ${a.n} less${a.rest === true ? ", and hits deal nothing until your next turn" : ""}`);
        return alone(`${oftenIn(a)}a hit that gets past your Block destroys this carriage ${a.rest === true ? "instead, and hits deal nothing until your next turn" : "and does nothing else"}`);
      },
      worth: (a) => (a.rest === true ? HITS / 2 : Math.min(a.n ?? HITS, HITS) / 3) * PRICE.block,
    },
    safe: { stack: "any", says: (a, w) => alone(`${safeSays(a, w)}${a.till === undefined ? "" : ` ${LASTS[a.till]}`}`), worth: (a) => 2 * turnsOf(a) },
    seeTwo: { stack: "any", says: () => alone("you see each foe's next two moves, not one"), worth: () => 0.5 },
  },
};
