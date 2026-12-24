// What the King's walking house does, by the names its beats give it, and how long each of them needs (ms at the replay's own
// pace). The stage moves it by these (skin/king-house.ts), and the replay waits by them (beats.tsx).

/** It comes in from beyond the stage, one long stride after another, as long as he comes in any way (foe-looks.ts `COMES`). */
export const HOUSE_COMES = "house-comes";
/** It comes nearer: its first turn, with no foot over her course yet. */
export const HOUSE_NEARS = "house-nears";
/** As its turn ends its near foot goes up, and stays up through hers. */
export const HOUSE_LIFTS = "house-lifts";
/** A foot comes down on the block `n`: the left one first in a turn, and then the right. It goes home again by itself once no further step comes. */
export const HOUSE_STEPS = "house-steps";
/** The same, but what stands on that block holds: the foot stays up on top of it, and the house does not go home. */
export const HOUSE_HELD = "house-held";
/** Held so, it is thrown back to its place and goes down there on its front corner. `n`: the foot that is free then, 0 the left one, 1 the right. */
export const HOUSE_TRIPS = "house-trips";
/** As her turn starts while it lies (2026-12-24, as asked: "the free leg draws back during her turn"): that leg goes up over it, and stays there through her turn. */
export const HOUSE_DRAWS = "house-draws";
/** Still lying, it kicks the block `n` with that leg; or what stands there holds the foot, and it stays up on top of that. */
export const HOUSE_KICKS = "house-kicks";
export const HOUSE_KICK_HELD = "house-kick-held";
/** It gets up, from wherever its kick has brought it. */
export const HOUSE_RISES = "house-rises";
/** The next piece of it falls off, and comes down on the block `n`. */
export const HOUSE_LOSES = "house-loses";

/** `steps`: the first step of a turn, from its place, and `then` the second, each to where the foot is down; `trips`: from there to where the house lies still. */
export const HOUSE_MS = { nears: 900, lifts: 420, steps: 900, then: 460, trips: 1300, draws: 520, kicks: 860, rises: 1150, loses: 640, falls: 2600 } as const;

/** The house as the page has it: how many of its pieces are gone, whether it lies, which foot it kicks with then, and whether a foot of it is up over her course. */
export type HouseSeen = { readonly lost: number; readonly lies: boolean; readonly kicks?: "left" | "right"; readonly up: boolean };
