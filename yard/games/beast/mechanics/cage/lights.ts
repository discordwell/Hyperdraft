// What a card lights on the page while it is held: each of its words says where it does what it does. The page guessed it
// from the numbers until 2026-12-24, and a card that changed none of them yet lit only him (Scaffolding, Tug of War).

import type { CardFace } from "../../../../packages/core/src/index.ts";
import type { CageCardEv } from "../types.ts";
import { cageOps } from "./data.ts";

/**
 * `cage`: his bars and the door. `caged`: who is in the cage, so an empty one is not lit. `loose`: loose things, those of
 * them it touches. `heard`: the cage where somebody in it hears the card; its noise lights the loose ones. `played`: the cards he has played this turn that would come back. `floor`: the places in the room where those who come in will stand. `him`: himself, his hand, his Hype and his powers.
 */
const LIT = {
  cage: [
    "bars", "barsByCalm", "scaffold", "double", "barsByPush", "barsByClasses", "shutNow",
    "lockOne", "stack", "barsByHeads", "barsOnRun", "barsByClean", "spareExact", "blockHolds", "hypeHolds",
    "barsByOut", "blockToBars", "brawl", "barsByDrew", "barsByCaught", "barsByCaughtAgain", "barsUp", "shutFit",
    "barsByUsed", "barsByDrawn", "barsNext", "barsAfter", "barsByPlays", "ajar", "barsNextByHeads", "jam", "jamLeast",
    "stampede", "wall", "stepBack", "stepBackHalf", "barsByTraded",
  ],
  caged: ["calm", "mosh", "calmAfter", "soothe", "sootheRoom", "releaseOne", "releaseNear", "runAgain"],
  loose: [
    "aimed", "scare", "spook", "star", "prize", "scareByHype", "scareByPush", "scareByStatuses", "doubleFright",
    "loud", "scareLoose", "scareByNoise", "rattle", "runNow", "jitter", "jitterLoose", "rile",
    "scareByStar", "unstar", "uncount", "onCamera", "onCameraLoose", "premiere",
    "loudAsTop", "creep", "creepLoose", "doubleCreep", "doubleCreepLoose", "tickNow", "scareByCreep",
    "creepByFright", "copyCreep", "creepGrowsNow", "creepLooseByNoise", "guest", "scareClass",
    "passOn", "passBoth", "scareRun", "scareRunUp", "scareByLoose", "scareByGuests", "scareByShut", "swap",
    "swapNear", "stopAtNerve", "passOver", "softNoise", "edge", "backIfCalm", "tug", "scareByUsed",
    "scareLooseByUsed", "scareByTurns", "scareFirst", "scareByDrawn", "creepByQuiet", "aimAgain", "scareByAims",
    "scareByLost", "prizeBack", "scareByStars", "unstarLoose", "payIn", "moveOut", "moveIn", "eitherSide", "runAgain", "scareByBlow", "louder",
  ],
  heard: ["saves"],
  played: ["takeBack", "takeBetter", "backByHeads", "betterByHeads"],
  floor: ["letIn", "letInByHeads"],
  him: [
    "hype", "draw", "drawByCalm", "echo", "wild", "amp", "megaphone", "cooldown", "doubleHype", "alone",
    "blockByBars", "drawByHeads", "dared", "hushNext", "drawMore", "stream",
    "hypeByNoise", "hypeBlock", "hypeLoud", "hypeByLoose", "hypeTurn", "hypeMore", "trend", "hypeByHits", "loudUp", "haunt", "hauntTwo",
    "blockByCreep", "contagion", "creepGrows", "doubleTick", "blockByHeads", "hypeByHeads", "usedUpOn", "blockByCalm",
    "drawByCells", "giveAll", "giveaway", "blockByUsed", "drawByGiven", "keepBlock", "blockByPlays",
    "quietTwice", "trade", "drawTraded", "leftAlone", "clearName", "hypeByLeft", "blockByLeft", "leftBack", "hypeByMarks",
    "pickDraw", "pickUsed", "pickNew", "pickNewBetter", "catcher", "drawFewer", "giveMoney",
  ],
} as const satisfies Readonly<Record<string, readonly CageCardEv[]>>;
type Lit = keyof typeof LIT;
/** Every word stands in one of the lists or more: one that stands in none is an error here. */
type Unsaid = Exclude<CageCardEv, (typeof LIT)[Lit][number]>;
const LIT_OF: Readonly<Record<string, readonly Lit[]>> & Readonly<Record<Unsaid, never>> = Object.fromEntries(Object.values(LIT).flat().map((ev) => [ev, (Object.keys(LIT) as Lit[]).filter((at) => (LIT[at] as readonly string[]).includes(ev))]));

/**
 * `cage`, `caged`, `loose`, `heard`, `played`, `floor`: whether a word of the card lights them. `whole`: which things have the whole ring before the card is over
 * one: those it would run in, or for Got Your Nose! only those it would come back for. `swaps`: it changes one thing for
 * another, so both have a ring (Switcheroo). `pays`: only the thing it lands on has a ring, with what that one asks over
 * its head (I'll Pay You to Get In). `moves`: it sends one on to his next fight, loose or in the cage (You Won a House!). `door`: what it lights by what the door then does: everything that waits in the
 * cage (Foot in the Door), the one whose push counts (Traffic Jam), each it shuts in, while the rest say that they get out
 * (Force It Shut), or, once the cage is short, everything the burst frightens (Stampede). As asked, 2026-12-24.
 */
export type Lights = { readonly cage: boolean; readonly caged: boolean; readonly loose: boolean; readonly heard: boolean; readonly played: boolean; readonly floor: boolean; readonly whole: "runs" | "back"; readonly swaps: boolean; readonly pays: boolean; readonly moves: "loose" | "caged" | null; readonly door: "waits" | "counts" | "fits" | "burst" | null };

export function lightsOf(face: Pick<CardFace, "effect">): Lights {
  const evs = cageOps(face.effect).map((o) => o.ev);
  const lights = (at: Lit): boolean => evs.some((ev) => LIT_OF[ev]?.includes(at) === true);
  const has = (...words: readonly CageCardEv[]): boolean => words.some((ev) => evs.includes(ev));
  return { cage: lights("cage"), caged: lights("caged"), loose: lights("loose"), heard: lights("heard"), played: lights("played"), floor: lights("floor"), whole: evs.includes("backIfCalm") ? "back" : "runs", swaps: has("swap", "swapNear"), pays: has("payIn"), moves: has("moveOut") ? "loose" : has("moveIn") ? "caged" : null, door: has("ajar") ? "waits" : has("jam", "jamLeast") ? "counts" : has("shutFit") ? "fits" : has("stampede") ? "burst" : null };
}
