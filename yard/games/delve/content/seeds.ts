// The first morning's three offers, as data (docs/yard/delve/mechanic/synthesis.md 4.3 and 16.0 item 9; promise 31; the
// story's 6.2): Keld offers three things and Wren takes one. Round 6 made each a road's scaler alone, at the starter's
// tier (it was round 5's a Cairn; the Fold and a wall; Temper and a bluesilver Chisel). Since LN109 (T5 r8) the starter
// holds no Cairn and no wall but its one, so the cairn and wall seeds are their roads' scalers with none of their
// partners: the Cairns and the walls come as the run goes. Since A4 r2 (LN456) Temper counts every edge, the starter's
// own Picks, Chisel and Mattock among them, and more edges come as the run goes. The run opens on the choice (content `firstChoice`,
// LN122); `players/` builds each road's deck from the starter and its seed. The T4 architect wrote it (round 4,
// 2026-12-10).

import type { KindKey } from "../mechanics/course/kinds.ts";
import type { Road } from "../mechanics/types.ts";

/** One offer of the first morning: the road it seeds and its cards, each at the starter's tier (core `Tuning.starterTier`). */
export type Seed = { readonly road: Road; readonly cards: readonly KindKey[] };

/** The three measured seeds, one a road: the players build each road's deck from the starter and its seed. */
export const SEEDS: readonly Seed[] = [
  { road: "cairn", cards: ["drive"] },
  { road: "mason", cards: ["fold"] },
  { road: "edge", cards: ["temper"] },
];

/**
 * The first morning's list (A3 r2, 2026-12-17; LN334, LN362, the critics B2 and R3, ask A3-seeds): every road's scaler,
 * the three measured seeds' first, then the lamplight's, the lode's and the quarry's. The run draws three of them by its
 * key (`OPENING_DRAW`), so no one of them is a card a player counts on seeing.
 */
export const OPENING: readonly KindKey[] = [...SEEDS.flatMap((s) => s.cards), "lightroom", "burst", "featherplug"];

/** A card that feeds a scaler, and what the two do together, which the page says under the pair. */
export type Partner = { readonly card: KindKey; readonly says: string };

/**
 * What each of `OPENING` comes with: one of its three, drawn by the run on a key of the scaler's own, and taken with it.
 * 2026-12-22: an offer should make a player think "Okay I might be able to try and draft this kind of deck" (the
 * maintainer, docs/yard/BRIEF.md 5.95). A scaler alone read as a big number with nothing under it, and four of the six
 * won no more than passing it did (Hard, 40 runs each).
 */
export const PARTNERS: Readonly<Partial<Record<KindKey, readonly Partner[]>>> = {
  // 2026-12-22: with Heaped Cairn or Lamp Cairn, which kept a block of four and hit nothing, 4 of 14 runs held to the Cairns got past
  // the first act, where 15 of 21 did that took nothing here. Over the same 16 starts these three got 15, 12 and 13 past it.
  drive: [
    { card: "foot", says: "A Cairn that brings its own block: Drive Home hits twice with it." },
    { card: "wedgecairn", says: "It cracks the foe, and Drive Home hits twice with it." },
    { card: "cairn", says: "One Cairn standing makes it two blows, and two make it four." },
  ],
  fold: [
    { card: "turf", says: "Lay a Pick just right of this wall, and it hits twice." },
    { card: "hurdle", says: "Lay a card between the two: one hits, the other is healed." },
    { card: "gatepost", says: "Lay it left of Ring Wall, which gains more and takes every hit." },
  ],
  // 2026-12-23: the Hatchet stood here, and three Rocks fell to it in the first Work, before they had moved. Over 12 starts on Hard
  // it ended 6 of the runs' first fights in one Work, and each other pair none; with the Drill as many runs get past the act.
  temper: [
    { card: "drill", says: "Lay it right of Temper: it hits or digs for more each turn." },
    { card: "drawedge", says: "Lay Sharpen after a tool: the next card gets the tool's level." },
    { card: "adze", says: "It hits harder right of Temper, and so do the hits after it." },
  ],
  // 2026-12-23: with Lamp in the Eyes or Dazzle, 10 of 16 of the quick player's runs on Hard ended in Act 1 (9 of 16 where a won fight gave
  // back 12 and not 6), for neither lights a third light. Over the same 8 starts each, 1 ended with the jar, 1 with Moonstone, 2 with
  // the Niche and 4 with Lamp Cairn.
  lightroom: [
    { card: "glowworm", says: "With the jar and your Lampstone lit, every card gains." },
    { card: "moonstone", says: "Lay it first, then the Room: every card after them gains." },
    { card: "niche", says: "A wall beside it holds a light, and the Room counts it." },
  ],
  burst: [
    { card: "auger", says: "The more the Deep Drill digs, the harder the vein bursts." },
    { card: "follow", says: "Dig from any block, and all of that ore feeds the burst." },
    { card: "motherlode", says: "Each ore you dig counts as two, in every burst after it." },
  ],
  featherplug: [
    { card: "wedge", says: "Drive the Wedge in first, then double every Crack." },
    { card: "drill", says: "Drill on the ore to crack every foe, then double it all." },
    { card: "scoring", says: "Make the first Cracks with Starter Crack, then double them." },
  ],
  // Roads only a deal's first morning lays out (deals/; 2026-12-22).
  edgeonedge: [
    { card: "hammer", says: "Lay the Hammer beside it, and a tool in hand swings too." },
    { card: "crowbar", says: "The widest goes first, even a Crowbar you have no room for." },
    { card: "sledge", says: "A Sledgehammer is two tools, so two of your hand strike after it." },
  ],
  doubleshift: [
    { card: "hammer", says: "It hits twice, and then twice more." },
    { card: "hatchet", says: "Two swings, and another for each foe it fells." },
    { card: "adze", says: "The first time Undermines, and the second hits harder." },
  ],
  // Pass It Down's: what each says is true of the cards as that deal's run plays them.
  swing: [
    { card: "shim", says: "Lay both first: the row activates twice, 2 levels up." },
    { card: "wedge", says: "The row activates twice, and each hit cracks the foe." },
    { card: "barrow", says: "Lay the Wheelbarrow first, and the whole row comes back." },
  ],
  hone: [
    { card: "hatchet", says: "It activates again when it fells, and each time hones it." },
    { card: "turf", says: "Honed once, the wall gains more at every Work it stands." },
    { card: "barrow", says: "What you hone comes back to your hand, and climbs again." },
  ],
  cast: [
    { card: "shim", says: "The light, the Step Up, then a tool: every foe, 2 levels up." },
    { card: "wedge", says: "After the light, every hit of the row cracks every foe." },
    { card: "adze", says: "After the light, the Undercut Undermines every foe at once." },
  ],
  heaped: [
    { card: "drive", says: "Each card you lay on it makes Drive Home hit twice as hard." },
    { card: "readstones", says: "The next card gains a level for each card you laid on it." },
    { card: "capstone", says: "Once it is high, Capstone frees its block, and it still counts." },
  ],
  // Stop Hitting Yourself's: a blow goes back once for being stopped, and once more a wall.
  rampart: [
    { card: "turf", says: "With two walls standing, each blow goes back three times." },
    { card: "gatepost", says: "Lay it left of the Rampart, which gains more and takes every hit." },
    { card: "staggered", says: "Your second wall gains all the first one has, and 5 more." },
  ],
  spit: [
    { card: "turf", says: "Behind one wall each blow goes back twice, 5 harder each time." },
    { card: "gatepost", says: "The wall meets every hit, and what it stops goes back." },
    { card: "peg", says: "Its Rise is yours, and all you send back is harder for it." },
  ],
};

/** How many of `OPENING` the first morning lays out (core `FirstChoice.draw`). */
export const OPENING_DRAW = 3;
