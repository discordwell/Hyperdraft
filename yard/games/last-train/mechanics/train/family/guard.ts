// The foes' hits and what stands against them: Block, what a foe is marked with, and what holds of either.

import { SCALE_COUNTS, carsNamed } from "../../types.ts";
import { amount, cowsOf } from "../acts.ts";
import { counted, withCows } from "../face.ts";
import type { Family } from "../rows.ts";
import { actToBuild, hearsToBuild, holdToBuild, tallyToBuild } from "../rows.ts";
import { giveBlock } from "../run.ts";
import { alone, clause, numberWord } from "../say.ts";
import { foesOf } from "../strike.ts";
import { FLAGGED, MEANS, PRICE } from "../worth.ts";

export const GUARD: Family<
  "block" | "flag" | "rattle" | "strength" | "throwOff" | "drag",
  "block" | "named" | "blockCars" | "wallCars" | "flagged" | "goesForTrain" | "foeHits",
  "stopped" | "foeHits" | "struck" | "boarded" | "felled",
  "noSmoke" | "moreBlock" | "keepBlock" | "blockToHeat" | "noHits" | "softer" | "takesAll" | "holds" | "carHolds" | "decoy" | "saves" | "safe" | "dragSlips" | "seeTwo"
> = {
  acts: {
    block: {
      does: (ctx, a, d) => giveBlock(ctx, amount(ctx, d, a, cowsOf(ctx, d)), d.at.face === "coupled" ? d.at.card : null),
      says: (a, w) => counted(withCows(a, w), w, (n) => `gain ${n} Block`),
      worth: (a, v) => v.count(a) * PRICE.block,
    },
    flag: {
      does: (ctx, a, d) => {
        for (const foe of foesOf(ctx, d, a.to)) ctx.port.flag(foe, a.n);
      },
      says: (a, w, prev) => {
        const foe = a.to === "all" ? "every foe" : a.to === "aboard" ? "every foe standing on a carriage" : a.to === "heard" ? "that foe" : prev?.do === "hit" ? "the foe" : w.face === "coupled" ? "the foe your train aims at" : "a foe";
        return clause(`Flag ${foe} for ${a.n === 1 ? "1 turn" : `${a.n} turns`}`);
      },
      worth: (a) => a.n * FLAGGED * (a.to === "all" ? MEANS.foes : 1),
    },
    rattle: actToBuild("rattle"),
    strength: actToBuild("strength"),
    throwOff: actToBuild("throwOff"),
    drag: actToBuild("drag"),
  },
  tallies: {
    block: { reads: (ctx) => ctx.port.block(), each: "Block you have", many: "Block you have", whole: "your Block", asks: (least) => `if you have ${least} Block or more`, mean: MEANS.block, grows: SCALE_COUNTS.block },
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
    blockCars: tallyToBuild("blockCars"),
    wallCars: tallyToBuild("wallCars"),
    flagged: tallyToBuild("flagged"),
    goesForTrain: tallyToBuild("goesForTrain"),
    foeHits: tallyToBuild("foeHits"),
  },
  hears: {
    stopped: { says: () => "whenever your Block stops a hit completely", often: 0.5 },
    foeHits: hearsToBuild("foeHits"),
    struck: hearsToBuild("struck"),
    boarded: hearsToBuild("boarded"),
    felled: hearsToBuild("felled"),
  },
  holds: {
    noSmoke: { stack: "any", says: () => alone("you still see what a foe hidden in smoke will do"), worth: () => 0.5 },
    moreBlock: holdToBuild("moreBlock", "add"),
    keepBlock: holdToBuild("keepBlock", "most"),
    blockToHeat: holdToBuild("blockToHeat", "most"),
    noHits: holdToBuild("noHits", "any"),
    softer: holdToBuild("softer", "add"),
    takesAll: holdToBuild("takesAll", "any"),
    holds: holdToBuild("holds", "most"),
    carHolds: holdToBuild("carHolds", "most"),
    decoy: holdToBuild("decoy", "any"),
    saves: holdToBuild("saves", "any"),
    safe: holdToBuild("safe", "any"),
    dragSlips: holdToBuild("dragSlips", "add"),
    seeTwo: holdToBuild("seeTwo", "any"),
  },
};
