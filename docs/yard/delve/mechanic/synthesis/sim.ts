// The course as decided (delve T3): a throwaway simulation of docs/yard/delve/mechanic/synthesis.md.
// It started from draft-1's simulation (draft-1/sim.ts), was round 1's synthesis's, and is round 2's revise's.
//
// Round 2 plays the rules round 2 decided, each behind a switch of CFG; `--r1` sets every switch back, plays round
// 1's rules and prints round 1's example byte for byte (example-r1.txt), so the two rounds can be run side by side:
//   - the starter holds a Lampstone; a fight's first hand holds two built things; a wall at no health lies flat and
//     keeps its block; on the Fell an unlit foe's hits pass Guard and a night thing shies from a light set down;
//   - the course is four, five, six blocks (the Salt's and the Hall's foes resized for it) and holds eight at most;
//   - the ladder's top is 24; a dig takes a plain seam in two fires;
//   - a spike's ring goes on to the act's count; Struck Lode's ring is its ore; the forge is played between an
//     act's fights (a plain seam's ore for a tier).
// Two defects of round 1's simulation are mended (the leaf held damage back with a spike standing; the cap of eight
// was not held): `--selfcheck` holds both, and fails with either fix switched off.
//
// From yard/ (one slot of the machine's worker lock a job, one thread; dev seeds, and confirm seeds only with @confirm):
//   node ../docs/yard/delve/mechanic/synthesis/sim.ts --mode table:20
//   ... --mode spikes:40,spikes@confirm:40 | chain:20 | bill:20 | first:25,starter:25 | light:40 | lengths:10
//   ... --mode props:12,limits:20 | carry:20,kit:12,silent:20 | probe:10 --set "key=value;key=value"
//   ... --trace 7 --deck starter+temper --seed 7        (example.txt)
//   ... --r1 --trace 7 --deck starter+temper --seed 5   (example-r1.txt)
//   ... --selfcheck
//
// Nothing here is the game's engine or its numbers: the numbers are a draft's.

import { parseArgs } from "node:util";
import { withSlots } from "../../../../../yard/packages/lock/src/index.ts";
import { seedsOf } from "../../../../../yard/packages/sim/src/seeds.ts";

// ---------------------------------------------------------------- numbers

/**
 * A card's magnitude by tier: bare, slate, bluesilver, salt-iron, roots-metal; past the top, 10 more a tier. Each step
 * is about half again (draft-1's 3, 5, 7, 10, 18 made a tier worth 2 on the Fell, so no position card paid there);
 * the last step (12 to `CFG.top`, 24) is a jump, twice the tier before. Round 1's top of 20 (`--r1`) was no steeper
 * in ratio than the first step.
 */
export function M(t: number): number {
  const table = [3, 5, 8, 12, CFG.top];
  return t < 0 ? 1 : t <= 4 ? table[t]! : CFG.top + 10 * (t - 4);
}
/** Ore a dig takes by tier. */
export function D(t: number): number {
  const table = CFG.dig.split(",").map(Number);
  return t < 0 ? 0 : t <= 4 ? table[t]! : table[4]! + 2 * (t - 4);
}
const NOISE_STEP = 3; // a mark each time the fight's noise reaches the next multiple of this
/**
 * What a run of the simulation may switch. `ring`: how loud a spike is at each Work. `levelHp`, `levelHit`: what each
 * noise level adds to an arrival. `foldStep`: what each point of Fold adds to a wall's mend. `pulse`: what each point
 * of Shine adds to Light the Room's pulse. `foeHp`: every foe's health, times this (the foes are draft-1's; the
 * ladder here is steeper and the leaf better, so the searching player would sit at its ceiling without it).
 * `fellCourse`: the Fell's blocks (four as decided; draft-1 and LN10's sketch had three). `fellFoeHp`: the Fell's
 * foes' health, times this, on a course of four: draft-1 sized them for three blocks, and a third more room is
 * about a third more work a turn. `fellFoeHit`: their hits, times this, for the same reason (a fourth block is a
 * fourth more guard).
 */
const CFG = {
  vOre: 4, ring: "flat" as "count" | "flat" | "two" | "none", silentDig: false, oldStarter: false, levelHp: 0.3, levelHit: 2, foldStep: 4, pulse: 5, foeHp: 1, fellCourse: 4, fellFoeHp: 1.3, fellFoeHit: 1.25,
  // Round 2's switches. Each default is what round 2 decided; `--r1` sets every one back to round 1's.
  /** The ladder's top magnitude (roots-metal). Round 1: 20, a step no steeper in ratio than the first. */
  top: 24,
  /** The course's blocks in the Salt and in the Noon Hall (the Fell's is `fellCourse`). Round 1: 4 and 5. */
  saltCourse: 5, hallCourse: 6,
  /** The starter deck, as "card:copies" at slate. Round 1's is STARTER_R1. */
  starter: "pick:2,chisel,mattock,brace:2,swing,grain,wall,lamp",
  /** What the Fell's dark does to a foe behind the front: "unread" (round 1: its intent is hidden) or "strike" (and its hits pass Guard, not walls). */
  fellDark: "strike" as "unread" | "strike",
  /** A spike's ring goes on to the act's count (round 1: it was heard in its own fight only). */
  ringCarry: true,
  /** Struck Lode's noise at each Work: "count" (round 1: as loud as its number), "ore" (a ring like any spike's and its ore heard as well: two a Work), or "one" (its ring is its ore falling: one a Work, heard as ore is, so a Muffle quiets it). */
  lodeNoise: "one" as "count" | "ore" | "one",
  /** Struck Lode's ore at each Work: one (the limit kept) or as much as its number (the limit's alternative, each ore heard). */
  lodeOre: "one" as "one" | "count",
  /** The forge between the fights of an act in order: ore for a tier on one card. Off in round 1. */
  forge: true,
  /** The player's price of an ore falls with her health when true: full at full health, nothing at `holdAt` of it or less. */
  hold: false, holdAt: 0.4,
  /** The act's count carried into a fight: one noise level for each of these. Round 1: 6, with only what was dug carried. */
  actStep: 12,
  /** What a tier costs at the forge, in plain seams of the place (round 2's draft: one seam dug whole is one tier on one card). */
  forgeCost: 1,
  /** What a drystone wall mends at each later Work, in magnitudes. Round 1: 1. */
  wallMend: 1,
  /** A fight's first hand holds this many of the deck's built things first (0: the draw is the shuffle's alone, as in round 1). */
  setFirst: 2,
  /** What a light set down does on the Fell beyond showing intents: "read" (round 1: nothing more) or "shy" (a night thing in the dark that the light first falls on loses its next move). */
  fellLight: "shy" as "read" | "shy",
  /** A drystone wall at no health lies flat, keeps its block and mends at the next Work (round 1: it left the course and went to the discard pile). */
  wallKeeps: true,
  /** The leaf's two round-2 prices: each further block held by a built thing is dearer than the last (a wall no longer leaves, so a course can be built shut), and a thing built on the face covers the seam's ore. */
  leafR2: true,
  /** The Salt's and the Hall's foes on a course a block longer than draft-1 sized them for: their health and their hits, times these (as round 1 did for the Fell). */
  resize: true, wideFoeHp: 1.25, wideFoeHit: 1.2,
  /** A card no player may lay (an arm's control: the same deck and draws, the card dead in hand). */
  ban: "",
  /** Ore a dig takes by tier (bare to roots-metal). Round 1: 1,1,2,3,5. Round 2: two fires of the place's own edge take a plain seam, and the last step is the steepest. */
  dig: "1,2,3,4,7",
  /** An act's deck this many tiers behind (a player who forged nothing in the act before arrives so); 0 as decided. */
  behind: 0,
  /** A flat wall's block may be laid over, the wall going to the discard pile (tried in round 2 and not taken). */
  wallOpen: false,
  /** How many of an act's cards arrive at the tier the deck's list gives; the rest arrive a tier lower. -1: all, as listed. What the last act's forge is worth in this one. */
  arrive: -1,
  /** The course holds at most this many blocks. Round 1's document said eight and its simulation did not hold it (a course reached nine). */
  cap: 8,
  /** How much of the Fell's dark the leaf prices ahead of time (the hits it could have guarded had it seen them), from 0 to 1. */
  darkPrice: 1,
};
const DRAW_OVER = 2; // draw this many more cards than the course has blocks
const TURN_CAP = 30; // a fight not won by then counts as lost (a stall)

// ---------------------------------------------------------------- cards

type CardId =
  | "pick" | "mattock" | "sledge" | "chisel" | "brace" | "swing" | "grain" | "clear" | "wall" | "lamp" | "whet"
  | "topple" | "glare" | "pail" | "muffle" | "ring" | "temper" | "fold" | "lightroom" | "lode";
type Def = { readonly id: CardId; readonly name: string; readonly width: number; readonly edge: boolean; readonly built: boolean; readonly usedUp: boolean; readonly digs: number };
const DEFS: Record<CardId, Def> = {
  pick: { id: "pick", name: "Pick", width: 1, edge: true, built: false, usedUp: false, digs: 1 },
  mattock: { id: "mattock", name: "Mattock", width: 2, edge: true, built: false, usedUp: false, digs: 2 },
  sledge: { id: "sledge", name: "Sledge", width: 3, edge: true, built: false, usedUp: false, digs: 0 },
  chisel: { id: "chisel", name: "Chisel", width: 1, edge: true, built: false, usedUp: false, digs: 0 },
  brace: { id: "brace", name: "Brace", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  swing: { id: "swing", name: "Swing Through", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  grain: { id: "grain", name: "Read the Grain", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  clear: { id: "clear", name: "Set a Prop", width: 1, edge: false, built: false, usedUp: true, digs: 0 },
  wall: { id: "wall", name: "Drystone Wall", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  lamp: { id: "lamp", name: "Lampstone", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  whet: { id: "whet", name: "Hone", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  topple: { id: "topple", name: "Topple", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  glare: { id: "glare", name: "Dazzle", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  pail: { id: "pail", name: "Pail of Daylight", width: 1, edge: false, built: false, usedUp: true, digs: 0 },
  muffle: { id: "muffle", name: "Muffle", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  ring: { id: "ring", name: "Burst the Vein", width: 1, edge: false, built: false, usedUp: false, digs: 0 },
  temper: { id: "temper", name: "Temper", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  fold: { id: "fold", name: "Raise the Fold", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  lightroom: { id: "lightroom", name: "Light the Room", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
  lode: { id: "lode", name: "Struck Lode", width: 1, edge: false, built: true, usedUp: false, digs: 0 },
};
type Card = { readonly uid: number; readonly id: CardId; readonly tier: number };
const cardKey = (c: Card): string => `${c.id}${c.tier}`;
const SPIKES: readonly CardId[] = ["temper", "fold", "lightroom", "lode"];
const isSpike = (id: CardId): boolean => SPIKES.includes(id);
const isWall = (id: CardId): boolean => id === "wall" || id === "fold";
const TIER_NAMES = ["bare", "slate", "bluesilver", "salt-iron", "roots-metal"];
const cardName = (c: Card): string => `${DEFS[c.id].name}${DEFS[c.id].edge || c.id === "wall" || c.id === "fold" || c.id === "brace" ? ` (${TIER_NAMES[c.tier] ?? `tier ${c.tier}`})` : ""}`;

// ---------------------------------------------------------------- foes

type Part =
  | { readonly k: "hit"; readonly n: number; readonly times: number }
  | { readonly k: "batter"; readonly n: number; readonly times: number } // hits that strike walls double
  | { readonly k: "reach"; readonly n: number; readonly times: number } // hits that pass walls
  | { readonly k: "guard"; readonly n: number }
  | { readonly k: "rise"; readonly n: number }
  | { readonly k: "rime"; readonly n: number } // the rightmost free blocks are frozen for the next turn
  | { readonly k: "call"; readonly foe: string };
type Action = readonly Part[];
type FoeDef = { readonly id: string; readonly name: string; readonly hp: number; readonly night: boolean; readonly cycle: boolean; readonly acts: readonly Action[]; readonly weights?: readonly number[]; readonly mends?: number };
const hit = (n: number, times = 1): Part => ({ k: "hit", n, times });
const batter = (n: number, times = 1): Part => ({ k: "batter", n, times });
const reach = (n: number, times = 1): Part => ({ k: "reach", n, times });
const guard = (n: number): Part => ({ k: "guard", n });
const rise = (n: number): Part => ({ k: "rise", n });
const rime = (n: number): Part => ({ k: "rime", n });
const call = (foe: string): Part => ({ k: "call", foe });

const FOES: Record<string, FoeDef> = {
  // The Fell
  wolf: { id: "wolf", name: "Starving Wolf", hp: 12, night: true, cycle: false, acts: [[hit(6)], [hit(3, 2)], [rise(2)]], weights: [0.5, 0.3, 0.2] },
  stone: { id: "stone", name: "Risen Stone", hp: 28, night: true, cycle: false, acts: [[hit(11)], [hit(6), rime(1)], [guard(8), rise(2)]], weights: [0.45, 0.3, 0.25] },
  noonman: { id: "noonman", name: "Noonman", hp: 18, night: false, cycle: true, acts: [[hit(7)], [hit(4, 2)], [guard(6), rise(1)]] },
  bear: { id: "bear", name: "Woken Bear", hp: 36, night: true, cycle: true, acts: [[hit(12)], [hit(6, 2)], [rise(3)]] },
  thaw: { id: "thaw", name: "Ice-Cave Thing", hp: 60, night: true, cycle: false, acts: [[rime(2), hit(5)], [hit(16)], [hit(5, 3)]], weights: [0.3, 0.4, 0.3] },
  tor: { id: "tor", name: "The Great Tor", hp: 100, night: true, cycle: true, acts: [[hit(14)], [guard(10), rise(2)], [batter(9)], [hit(7, 2)]] },
  // The Salt
  eel: { id: "eel", name: "Salt-Eel", hp: 40, night: true, cycle: false, acts: [[hit(10)], [guard(10), rise(2)], [hit(5, 2)]], weights: [0.5, 0.25, 0.25] },
  shell: { id: "shell", name: "Coiled Shell-Beast", hp: 80, night: true, cycle: true, acts: [[guard(16)], [hit(17)], [hit(6, 3)]] },
  crawler: { id: "crawler", name: "Road-Crawler", hp: 30, night: true, cycle: false, acts: [[hit(8)], [hit(4, 3)]], weights: [0.6, 0.4] },
  watch: { id: "watch", name: "Stair Watch", hp: 52, night: false, cycle: true, acts: [[hit(12)], [reach(7, 2)], [guard(12)]] },
  serpent: { id: "serpent", name: "Sea Serpent", hp: 180, night: true, cycle: true, acts: [[guard(12), rise(3)], [hit(24)], [batter(10, 2)], [reach(13)]] },
  maren: { id: "maren", name: "Maren", hp: 300, night: false, cycle: true, acts: [[reach(12, 2)], [call("watch")], [guard(24), rise(3)], [batter(26)]] },
  // The Noon Hall
  household: { id: "household", name: "Household", hp: 75, night: false, cycle: true, acts: [[hit(12)], [hit(7, 2)], [guard(12)]] },
  tender: { id: "tender", name: "Cage-Tender", hp: 200, night: false, cycle: true, acts: [[batter(16)], [guard(20), rise(3)], [hit(9, 3)]] },
  tender2: { id: "tender2", name: "Cage-Tender", hp: 230, night: false, cycle: true, acts: [[batter(16)], [guard(20), rise(3)], [hit(9, 3)]] },
  hungry: { id: "hungry", name: "Heat-Hungry", hp: 110, night: false, cycle: false, acts: [[reach(17)], [reach(8, 2)], [rise(4)]], weights: [0.5, 0.3, 0.2] },
  stowe: { id: "stowe", name: "Aldous Stowe", hp: 600, night: false, cycle: true, acts: [[hit(16, 2)], [call("household")], [guard(35), rise(4)], [reach(40)]], mends: 12 },
};

// ---------------------------------------------------------------- places, fights, decks

type Place = "fell" | "salt" | "hall";
type PlaceDef = { readonly name: string; readonly course: number; readonly hp: number; readonly seamOre: number; readonly seamTier: number; readonly arrival: string; readonly arrivalCost: number };
const PLACES: Record<Place, PlaceDef> = {
  fell: { name: "the Fell", course: 3, hp: 70, seamOre: 4, seamTier: 2, arrival: "wolf", arrivalCost: 12 },
  salt: { name: "the Salt", course: 4, hp: 80, seamOre: 6, seamTier: 3, arrival: "eel", arrivalCost: 16 },
  hall: { name: "the Noon Hall", course: 5, hp: 90, seamOre: 8, seamTier: 4, arrival: "household", arrivalCost: 20 },
};
/** The pieces of the morning carried to the last fight (story 7.4): each takes one thing off Stowe's side. */
type Piece = "dew" | "song" | "colour" | "warmth";
type Fight = { readonly n: number; readonly place: Place; readonly kind: "ordinary" | "elite" | "boss"; readonly foes: readonly string[]; readonly kit?: readonly Piece[] };
export const FIGHTS: readonly Fight[] = [
  { n: 1, place: "fell", kind: "ordinary", foes: ["wolf", "wolf"] },
  { n: 2, place: "fell", kind: "ordinary", foes: ["stone"] },
  { n: 3, place: "fell", kind: "ordinary", foes: ["noonman", "noonman"] },
  { n: 4, place: "fell", kind: "ordinary", foes: ["bear"] },
  { n: 5, place: "fell", kind: "ordinary", foes: ["wolf", "wolf", "wolf"] },
  { n: 6, place: "fell", kind: "elite", foes: ["thaw"] },
  { n: 7, place: "fell", kind: "boss", foes: ["tor"] },
  { n: 8, place: "salt", kind: "ordinary", foes: ["eel", "eel"] },
  { n: 9, place: "salt", kind: "ordinary", foes: ["shell"] },
  { n: 10, place: "salt", kind: "ordinary", foes: ["crawler", "crawler", "crawler"] },
  { n: 11, place: "salt", kind: "ordinary", foes: ["watch", "watch"] },
  { n: 12, place: "salt", kind: "ordinary", foes: ["shell", "eel"] },
  { n: 13, place: "salt", kind: "elite", foes: ["serpent"] },
  { n: 14, place: "salt", kind: "boss", foes: ["maren"] },
  { n: 15, place: "hall", kind: "ordinary", foes: ["household", "household", "household"] },
  { n: 16, place: "hall", kind: "ordinary", foes: ["tender"] },
  { n: 17, place: "hall", kind: "ordinary", foes: ["hungry", "hungry"] },
  { n: 18, place: "hall", kind: "ordinary", foes: ["tender", "household", "household"] },
  { n: 19, place: "hall", kind: "elite", foes: ["tender2", "tender2"] },
  { n: 20, place: "hall", kind: "boss", foes: ["stowe"], kit: ["dew", "song", "colour"] },
];

export type Archetype = "edge" | "mason" | "lamplight" | "lode";
export const ARCHETYPES: readonly Archetype[] = ["edge", "mason", "lamplight", "lode"];
const SPIKE_OF: Record<Archetype, CardId> = { edge: "temper", mason: "fold", lamplight: "lightroom", lode: "lode" };
type Spec = readonly (readonly [CardId, number, number?])[]; // [card, tier, copies]
/** Round 1's starter: four edges (one two blocks wide, one that raises the next card), three guards, a doubler, a raiser, a wall that stands. */
const STARTER_R1 = "pick:2,chisel,mattock,brace:3,swing,grain,wall";
/** The starter as decided, from CFG.starter: every card at slate. */
function starterSpec(): Spec {
  return CFG.starter.split(",").map((x) => {
    const [id, n] = x.split(":");
    if (!(id! in DEFS)) throw new Error(`no card ${id}`);
    return [id as CardId, 1, Number(n ?? 1)] as const;
  });
}
/** draft-1's starter, kept to compare the Fell's probes. */
const OLD_STARTER: Spec = [["pick", 1, 4], ["brace", 1, 4], ["swing", 1, 1], ["wall", 1, 1]];
const BASE: Record<Exclude<Place, "fell">, Spec> = {
  salt: [["pick", 2, 2], ["chisel", 2, 1], ["mattock", 2, 1], ["brace", 2, 3], ["swing", 1, 1], ["whet", 1, 1], ["wall", 2, 1], ["clear", 1, 1]],
  hall: [["pick", 3, 2], ["chisel", 3, 1], ["mattock", 3, 1], ["brace", 3, 2], ["swing", 1, 2], ["whet", 1, 1], ["wall", 3, 1], ["clear", 1, 1]],
};
const ADDS: Record<Archetype, Record<Place, Spec>> = {
  edge: {
    fell: [["whet", 1], ["pick", 2, 2], ["swing", 1]],
    salt: [["grain", 1], ["mattock", 2], ["pick", 2], ["temper", 1], ["chisel", 2]],
    hall: [["grain", 1, 2], ["mattock", 4], ["pick", 4], ["temper", 1], ["chisel", 3], ["sledge", 3]],
  },
  mason: {
    // Round 2: walls hold their block, so the Fell's mason takes one wall fewer and a second Topple (round 1: two walls, one Topple).
    fell: [["wall", 1, 1], ["topple", 1, 2], ["brace", 1]],
    salt: [["wall", 2, 2], ["topple", 1], ["fold", 2], ["grain", 1], ["brace", 2]],
    hall: [["wall", 3, 2], ["topple", 1, 2], ["fold", 3], ["grain", 1], ["brace", 3]],
  },
  lamplight: {
    fell: [["lamp", 1], ["glare", 2], ["pail", 1], ["glare", 1]],
    salt: [["lamp", 1], ["glare", 2, 2], ["pail", 1], ["lightroom", 1], ["grain", 1]],
    hall: [["lamp", 1], ["glare", 3, 2], ["pail", 1], ["lightroom", 1], ["grain", 1], ["sledge", 3]],
  },
  lode: {
    fell: [["mattock", 1], ["muffle", 1], ["ring", 1], ["pick", 2]],
    salt: [["mattock", 2], ["muffle", 1], ["ring", 1], ["lode", 1], ["grain", 1]],
    hall: [["mattock", 3], ["muffle", 1], ["ring", 1, 2], ["lode", 1], ["grain", 1], ["pick", 4]],
  },
};
/** The place's base as the run has it: when the starter holds a lampstone, one Brace of the base is that lampstone, carried. */
function baseOf(p: Exclude<Place, "fell">): Spec {
  if (!CFG.starter.split(",").includes("lamp")) return BASE[p];
  let swapped = false;
  const out: [CardId, number, number][] = [];
  for (const [id, tier, copies] of BASE[p]) {
    if (id === "brace" && !swapped) {
      swapped = true;
      if ((copies ?? 1) > 1) out.push([id, tier, (copies ?? 1) - 1]);
      out.push(["lamp", 1, 1]);
    } else out.push([id, tier, copies ?? 1]);
  }
  return out;
}
/** What the forge raises first: the card that does the most with a tier. */
const FORGE_ORDER: readonly CardId[] = ["mattock", "sledge", "pick", "chisel", "glare", "wall", "fold", "brace"];
const MASON_FELL_R1: Spec = [["wall", 1, 2], ["topple", 1], ["brace", 1]];
function build(spec: Spec): Card[] {
  const out: Card[] = [];
  let uid = 0;
  for (const [id, tier, copies] of spec) for (let i = 0; i < (copies ?? 1); i++) out.push({ uid: uid++, id, tier });
  return out;
}
/** A deck by name: an archetype's deck for the place; "starter"; "starter+<card>"; "<archetype>-nospike" (its spike swapped for a Pick of the place's tier). */
export function deckFor(name: string, p: Place): Card[] {
  const starter = CFG.oldStarter ? OLD_STARTER : starterSpec();
  if (name === "starter") return build(starter);
  if (name.startsWith("starter+")) return build([...starter, ...name.slice(8).split("+").map((id) => [id as CardId, 1] as const)]);
  // "-nospike": its spike swapped for a Pick of the place's tier; "-noprop", "-nolamp": the same for a prop or a lampstone
  const swap = name.endsWith("-nospike") ? "spike" : name.endsWith("-noprop") ? "prop" : name.endsWith("-nolamp") ? "lamp" : null;
  const a = (swap ? name.slice(0, name.lastIndexOf("-")) : name) as Archetype;
  const base = p === "fell" ? starter : baseOf(p);
  const out = (id: CardId): boolean => (swap === "spike" ? isSpike(id) : swap === "prop" ? id === "clear" : swap === "lamp" ? id === "lamp" : false);
  const adds = a === "mason" && p === "fell" && !CFG.wallKeeps ? MASON_FELL_R1 : ADDS[a][p];
  const spec = [...base, ...adds].map(([id, tier, copies]) => (out(id) ? (["pick", p === "fell" ? 1 : p === "salt" ? 2 : 3, copies] as const) : ([id, tier, copies] as const)));
  const cards = build(spec.map(([id, tier, copies]) => [id, Math.max(1, tier - CFG.behind), copies] as const));
  if (CFG.arrive < 0 || p === "fell") return cards;
  // the cards the forge would have raised first keep their tier; the rest arrive a tier lower
  const order = cards.map((c, i) => ({ i, rank: FORGE_ORDER.indexOf(c.id) })).filter((x) => x.rank >= 0 && cards[x.i]!.tier > 1).sort((a, b) => a.rank - b.rank || a.i - b.i);
  order.slice(CFG.arrive).forEach((x) => (cards[x.i] = { ...cards[x.i]!, tier: cards[x.i]!.tier - 1 }));
  return cards;
}

// ---------------------------------------------------------------- random numbers

export class Rng {
  s: number;
  constructor(seed: number) {
    this.s = seed >>> 0 || 1;
  }
  next(): number {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(n: number): number {
    return Math.floor(this.next() * n);
  }
  shuffle<T>(a: T[]): T[] {
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      const x = a[i]!;
      a[i] = a[j]!;
      a[j] = x;
    }
    return a;
  }
}
const mix = (...xs: number[]): number => xs.reduce((h, x) => Math.imul(h ^ (x >>> 0), 2654435761) >>> 0, 0x9e3779b9);

// ---------------------------------------------------------------- state

type Foe = {
  def: FoeDef; hp: number; maxHp: number; guard: number; str: number; idx: number;
  intent: Action | null; stunned: boolean; justIn: boolean; fromNoise: boolean;
  /** a set-down light has fallen on it once (the Fell: it shied then, and does not again) */
  shied: boolean;
};
type Built = { card: Card; health: number }; // health is read for walls only
type Channel = "tools" | "walls" | "light" | "ore";
type Totals = { ore: number; arrivals: number; built: number; builtTurns: number; digTurns: number; lastTurnDigs: number; fizzles: number; laid: number; blocksFull: number; handShort: number; turns: number; spikes: number; dmg: number[]; chan: Record<Channel, number>; lostToNoise: number; cancelled: number; noise: number; dugNoise: number;
  /** Round 2: health lost to hits out of the Fell's dark; noise a spike rang (it goes on to the act's count when CFG.ringCarry); turns a sequenced budget turn could stand in for (the referee's count); whether a light, a prop, a wall, a hone was laid; the course's length at the end; fights opened with several foes. */
  lostUnseen: number; rungNoise: number; lodeOre: number; shied: number; capCut: number; plain: number; plainStrict: number; lightLaid: number; lightTurn: number; propLaid: number; standTurn1: number; lenEnd: number; posLaid: number };
type S = {
  place: Place; turn: number;
  hp: number; maxHp: number; guard: number;
  len: number; built: (Built | null)[]; frozen: boolean[]; nextFrozen: number;
  foes: Foe[]; due: { turn: number; foe: string; level: number; noise: boolean }[]; owed: number; marks: number;
  draw: Card[]; discard: Card[]; hand: Card[]; gone: Card[];
  temper: number; fold: number; lightroom: number; lode: number; // each spike's stat: it grows by one at every Work the spike fires
  dmgNow: number;
  seamOre: number; seamTier: number; oreDug: number; noise: number;
  rng: Rng; // the world's own draws: shuffles, intents, coins
  t: Totals; foeHpStart: number;
  kit: readonly Piece[]; warmthSpent: boolean;
};
function cloneS(s: S, rng?: Rng): S {
  return {
    ...s,
    built: s.built.map((b) => (b === null ? null : { card: b.card, health: b.health })),
    frozen: s.frozen.slice(),
    foes: s.foes.map((f) => ({ ...f })),
    due: s.due.map((d) => ({ ...d })),
    draw: s.draw.slice(), discard: s.discard.slice(), hand: s.hand.slice(), gone: s.gone.slice(),
    rng: rng ?? new Rng(s.rng.s),
    t: { ...s.t, dmg: s.t.dmg.slice(), chan: { ...s.t.chan } },
  };
}
const alive = (s: S): Foe[] => s.foes.filter((f) => f.hp > 0);
/** A drystone wall knocked flat (round 2): it lies in its block, which may be laid over; left alone it stands again at the next Work. */
const isFlat = (b: Built | null | undefined): boolean => CFG.wallKeeps && b !== null && b !== undefined && b.card.id === "wall" && b.health <= 0;
/** A flat wall's block may be laid over only under CFG.wallOpen (the alternative tried and not taken: see the document's 13.8). */
const layOver = (b: Built | null | undefined): boolean => CFG.wallOpen && isFlat(b);
/** Nothing stands in the block, or only a flat wall lies there. */
const open = (s: S, b: number): boolean => s.built[b] === null || layOver(s.built[b]);
const lampStanding = (s: S): boolean => s.built.some((b) => b !== null && b.card.id === "lamp");
function lit(s: S, f: Foe): boolean {
  if (s.lightroom > 0 || lampStanding(s) || s.kit.includes("colour")) return true;
  if (s.place === "fell") return alive(s)[0] === f; // the front foe stands in the splinter's light
  return false;
}
/** A light set down stands (a lampstone or Light the Room), as against the splinter's own light or the kit's colour. */
const lightSetDown = (s: S): boolean => s.lightroom > 0 || lampStanding(s);
/**
 * The Fell's light (round 2): a night thing standing in the dark (behind the front foe) when a set-down light first
 * falls on it shies from it and loses its next move. It shies once. Returns how many shied.
 */
function shy(s: S): number {
  if (CFG.fellLight !== "shy" || s.place !== "fell" || !lightSetDown(s)) return 0;
  let n = 0;
  const frontFoe = alive(s)[0];
  for (const f of s.foes) {
    if (f.hp <= 0 || f.shied) continue;
    f.shied = true;
    if (f.def.night && f !== frontFoe) {
      f.stunned = true;
      n++;
    }
  }
  s.t.shied += n;
  return n;
}
/** The intent a player can read: the Fell's and the Noon Hall's unlit foes show none (the dark, the glare). */
function readable(s: S, f: Foe): boolean {
  return s.place === "salt" || lit(s, f);
}
/** `level` is the fight's noise level when the noise told this arrival: each level above the first adds `levelHp` of its health and `levelHit` to every hit. */
const FELL_FOES: ReadonlySet<string> = new Set(["wolf", "stone", "noonman", "bear", "thaw", "tor"]);
const SALT_FOES: ReadonlySet<string> = new Set(["eel", "shell", "crawler", "watch", "serpent", "maren"]);
/**
 * A foe's size against draft-1's, by the course it is fought on. draft-1 sized the Fell's for three blocks, the Salt's
 * for four and the Hall's for five. Round 1 resized the Fell's for four (CFG.fellFoeHp, fellFoeHit). Round 2 resizes
 * the Salt's and the Hall's the same way when their course is a block longer (CFG.wideFoeHp, wideFoeHit), unless
 * CFG.resize is off.
 */
function foeScale(id: string): { hp: number; hit: number } {
  if (FELL_FOES.has(id)) return CFG.fellCourse > 3 ? { hp: CFG.fellFoeHp, hit: CFG.fellFoeHit } : { hp: 1, hit: 1 };
  const wide = SALT_FOES.has(id) ? CFG.saltCourse > 4 : CFG.hallCourse > 5;
  return wide && CFG.resize ? { hp: CFG.wideFoeHp, hit: CFG.wideFoeHit } : { hp: 1, hit: 1 };
}
const baseHp = (def: FoeDef): number => Math.round(def.hp * CFG.foeHp * foeScale(def.id).hp);
function newFoe(def: FoeDef, rng: Rng, justIn: boolean, level = 1, fromNoise = false): Foe {
  const hp = Math.round(baseHp(def) * (1 + CFG.levelHp * (level - 1)));
  const f: Foe = { def, hp, maxHp: hp, guard: 0, str: CFG.levelHit * (level - 1), idx: 0, intent: null, stunned: false, justIn, fromNoise, shied: false };
  pickIntent(f, rng);
  return f;
}
function pickIntent(f: Foe, rng: Rng): void {
  const d = f.def;
  if (d.cycle) {
    f.intent = d.acts[f.idx % d.acts.length]!;
    f.idx++;
  } else {
    const r = rng.next();
    let acc = 0;
    for (let i = 0; i < d.acts.length; i++) {
      acc += d.weights![i]!;
      if (r < acc || i === d.acts.length - 1) {
        f.intent = d.acts[i]!;
        break;
      }
    }
  }
}

/** The first hand holds up to CFG.setFirst of the deck's built things: they are moved to the top of the shuffled pile, in the order the shuffle gave them. */
function setFirst(draw: Card[]): Card[] {
  if (CFG.setFirst <= 0) return draw;
  const first: Card[] = [];
  const rest: Card[] = [];
  for (let i = draw.length - 1; i >= 0; i--) (DEFS[draw[i]!.id].built && first.length < CFG.setFirst ? first : rest).push(draw[i]!);
  // the pile is drawn from its end: the rest in their order, then the built things on top
  return [...rest.reverse(), ...first.reverse()];
}
export type Carry = { readonly hp?: number; readonly actNoise?: number };
/** The course's length by place; the Fell's can be switched for fork F5. */
const courseOf = (place: Place): number => (place === "fell" ? CFG.fellCourse : place === "salt" ? CFG.saltCourse : CFG.hallCourse);
export function startFight(fight: Fight, deck: Card[], seed: number, carry: Carry = {}): S {
  const p = PLACES[fight.place];
  const rng = new Rng(seed);
  const s: S = {
    place: fight.place, turn: 0, hp: carry.hp ?? p.hp, maxHp: p.hp, guard: 0,
    len: courseOf(fight.place), built: Array(courseOf(fight.place)).fill(null), frozen: Array(courseOf(fight.place)).fill(false), nextFrozen: 0,
    foes: [], due: [], owed: 0, marks: 0,
    draw: setFirst(rng.shuffle(deck.slice())), discard: [], hand: [], gone: [],
    temper: 0, fold: 0, lightroom: 0, lode: 0, dmgNow: 0,
    seamOre: p.seamOre, seamTier: p.seamTier, oreDug: 0, noise: 0,
    rng, t: { ore: 0, arrivals: 0, built: 0, builtTurns: 0, digTurns: 0, lastTurnDigs: 0, fizzles: 0, laid: 0, blocksFull: 0, handShort: 0, turns: 0, spikes: 0, dmg: [], chan: { tools: 0, walls: 0, light: 0, ore: 0 }, lostToNoise: 0, cancelled: 0, noise: 0, dugNoise: 0, lostUnseen: 0, rungNoise: 0, lodeOre: 0, shied: 0, capCut: 0, plain: 0, plainStrict: 0, lightLaid: 0, lightTurn: 0, propLaid: 0, standTurn1: 0, lenEnd: 0, posLaid: 0 },
    foeHpStart: 0,
    kit: fight.kit ?? [], warmthSpent: false,
  };
  s.foes = fight.foes.map((id) => newFoe(FOES[id]!, rng, false));
  s.foeHpStart = s.foes.reduce((a, f) => a + f.hp, 0);
  // The act's noise carried in (the risk module): the fight opens at that noise level, with a tell on its first turn.
  s.marks = Math.floor((carry.actNoise ?? 0) / CFG.actStep);
  if (s.marks > 0) s.owed = 1;
  startTurn(s);
  return s;
}

function drawCards(s: S, n: number): void {
  for (let i = 0; i < n; i++) {
    if (s.draw.length === 0) {
      if (s.discard.length === 0) return;
      // shuffled from a fixed order, so the same set shuffles alike whatever order it was discarded in
      s.draw = s.rng.shuffle(s.discard.sort((a, b) => a.uid - b.uid));
      s.discard = [];
    }
    s.hand.push(s.draw.pop()!);
  }
}

/** The start of the player's turn: Guard goes, the dark's bill comes in (the risk module), then the draw. */
function startTurn(s: S): void {
  s.turn++;
  s.guard = 0;
  // The risk module: arrivals told earlier come in now, show their intent and act a turn later (L117). A tell
  // shown now brings its arrival around one or two turns on (L75: around a turn, with a tell).
  for (const d of s.due.filter((x) => x.turn === s.turn)) {
    s.foes.push(newFoe(FOES[d.foe]!, s.rng, true, d.level, d.noise));
    if (d.noise) s.t.arrivals++;
  }
  s.due = s.due.filter((x) => x.turn !== s.turn);
  shy(s); // what comes in to a standing light shies from it
  // One arrival for every mark the last Work passed, at the fight's noise level: more noise brings a heavier thing, not a crowd.
  if (s.owed > 0) {
    s.owed = 0;
    s.due.push({ turn: s.turn + 1 + s.rng.int(2), foe: PLACES[s.place].arrival, level: s.marks, noise: true });
  }
  drawCards(s, s.len + DRAW_OVER);
}

// ---------------------------------------------------------------- the course: laying and working

/** A placement: the hand card at `h` laid with its first block at `b`. */
export type Lay = { readonly h: number; readonly b: number };
function freeBlocks(s: S): boolean[] {
  const out: boolean[] = [];
  for (let b = 0; b < s.len; b++) out.push(open(s, b) && !s.frozen[b]);
  return out;
}
export function fits(s: S, used: boolean[], card: Card, b: number): boolean {
  const w = DEFS[card.id].width;
  if (card.id === CFG.ban) return false;
  if (b + w > s.len) return false;
  for (let i = b; i < b + w; i++) if (used[i] || !open(s, i) || s.frozen[i]) return false;
  return true;
}

function hitFoe(s: S, f: Foe, n: number, ch: Channel = "tools"): number {
  if (f.hp <= 0 || n <= 0) return 0;
  let d = n;
  const g = Math.min(f.guard, d);
  f.guard -= g;
  d -= g;
  const dealt = Math.min(f.hp, d);
  f.hp -= d;
  s.dmgNow += dealt;
  s.t.chan[ch] += dealt;
  return dealt;
}
/** The course tells the risk module how loud a Work was; the module counts marks and owes a tell at the next turn's start. */
function addNoise(s: S, n: number, dug = false): void {
  if (n <= 0) return;
  // what was dug always goes on to the act's count; a spike's ring goes on when CFG.ringCarry (round 1: its own fight only)
  if (dug) s.t.dugNoise += n;
  else s.t.rungNoise += n;
  const before = s.noise;
  s.noise += n;
  const passed = Math.floor(s.noise / NOISE_STEP) - Math.floor(before / NOISE_STEP);
  s.marks += passed;
  s.owed += passed;
}
/** A spike rings at every Work it fires: by its count (the rule as decided), by one, or not at all. */
function ring(s: S, count: number): void {
  addNoise(s, CFG.ring === "count" ? count : CFG.ring === "flat" ? 1 : CFG.ring === "two" ? 2 : 0);
}
const front = (s: S): Foe | undefined => s.foes.find((f) => f.hp > 0);
const farthest = (s: S): Foe | undefined => [...s.foes].reverse().find((f) => f.hp > 0);

type WorkLog = { lines: string[] } | null;

/**
 * Work: the course fires from left to right, laid cards and standing things alike. Mutates `s`. The hand's
 * unlaid cards and the laid one-shot cards go to the discard pile; used-up cards leave the fight; built things stay.
 */
export function work(s: S, lays: readonly Lay[], log: WorkLog = null): void {
  const L = s.len;
  const startAt: ({ card: Card; laid: boolean } | null)[] = Array(L).fill(null);
  for (let b = 0; b < L; b++) if (s.built[b] !== null && !s.frozen[b]) startAt[b] = { card: s.built[b]!.card, laid: false };
  for (const l of lays) {
    // a card laid over a flat wall: the wall goes to the discard pile
    for (let i = l.b; i < l.b + DEFS[s.hand[l.h]!.id].width; i++)
      if (layOver(s.built[i])) {
        s.discard.push(s.built[i]!.card);
        s.built[i] = null;
        startAt[i] = null;
      }
    startAt[l.b] = { card: s.hand[l.h]!, laid: true };
  }
  const tierBonus = new Array<number>(L + 1).fill(0);
  const echo = new Array<number>(L + 1).fill(0);
  let quietFrom = Infinity;
  let grow = 0;
  let dugThisWork = 0;
  for (let b = 0; b < L; b++) {
    const occ = startAt[b];
    if (occ === null) continue;
    const card = occ.card;
    const def = DEFS[card.id];
    const end = b + def.width - 1;
    const times = 1 + echo[b]!;
    for (let k = 0; k < times; k++) {
      const t = card.tier + tierBonus[b]! + (def.edge ? s.temper : 0);
      const onFace = end === L - 1 && def.digs > 0 && s.seamOre > 0 && t >= s.seamTier - 1;
      if (onFace) {
        const want = D(t) * def.digs;
        const got = Math.min(want, s.seamOre);
        s.seamOre -= got;
        s.oreDug += got;
        dugThisWork += got;
        if (s.lode > 0) for (const f of s.foes) hitFoe(s, f, 3 * got, "ore");
        if (b < quietFrom && !CFG.silentDig) addNoise(s, got, true);
        log?.lines.push(`  block ${b + 1}: ${cardName(card)} digs the seam: ${got} ore${b >= quietFrom ? " (muffled)" : ""}`);
        continue;
      }
      fire(s, card, t, b, end, tierBonus, echo, log, (n) => (grow += n), (q) => (quietFrom = Math.min(quietFrom, q)), b >= quietFrom, (n) => (dugThisWork += n));
    }
    if (occ.laid) {
      // a modifier whose next block is empty did nothing
      if ((card.id === "swing" || card.id === "whet" || card.id === "chisel") && (end + 1 >= L || startAt[end + 1] === null)) s.t.fizzles++;
      if (card.id === "grain" && !startAt.some((o, i) => i > end && o !== null)) s.t.fizzles++;
    } else if (card.id === "whet" && (end + 1 >= L || startAt[end + 1] === null)) {
      // a standing hone with nothing next to it is not a fizzle of a laid card; not counted
    }
  }
  if (dugThisWork > 0) s.t.digTurns++;
  s.t.ore = s.oreDug;
  // after the Work: laid cards leave the hand
  const laidIdx = new Set(lays.map((l) => l.h));
  s.t.laid += lays.length;
  for (const l of lays) if (isSpike(s.hand[l.h]!.id)) s.t.spikes++;
  for (const l of lays) {
    const c = s.hand[l.h]!;
    const def = DEFS[c.id];
    if (def.built) {
      // already standing (fire() raised it)
    } else if (def.usedUp) s.gone.push(c);
    else s.discard.push(c);
  }
  s.hand.forEach((c, i) => {
    if (!laidIdx.has(i)) s.discard.push(c);
  });
  s.hand = [];
  for (let b = 0; b < L; b++) s.frozen[b] = false;
  if (grow > 0) {
    // the cap of eight: a block a prop would add past it is not added
    const room = Math.max(0, CFG.cap - s.len);
    if (grow > room) {
      s.t.capCut += grow - room;
      grow = room;
    }
    s.len += grow;
    for (let i = 0; i < grow; i++) {
      s.built.push(null);
      s.frozen.push(false);
    }
  }
  s.t.builtTurns += s.built.filter((x) => x !== null).length;
}

function fire(
  s: S, card: Card, t: number, b: number, end: number, tierBonus: number[], echo: number[], log: WorkLog,
  grow: (n: number) => void, quiet: (from: number) => void, muffled: boolean, dug: (n: number) => void,
): void {
  const stand = (health = 0): boolean => {
    if (s.built[b] !== null) return false;
    s.built[b] = { card, health };
    s.t.built++;
    return true;
  };
  const say = (x: string): void => void log?.lines.push(`  block ${b + 1}: ${cardName(card)}${t !== card.tier ? ` at ${TIER_NAMES[t] ?? `tier ${t}`}` : ""}: ${x}`);
  switch (card.id) {
    case "pick": {
      const f = front(s);
      say(`hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, M(t)) : 0} (${M(t)})`);
      return;
    }
    case "mattock": {
      const f = front(s);
      say(`hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, 2 * M(t) + 2) : 0} (${2 * M(t) + 2})`);
      return;
    }
    case "sledge": {
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, 2 * M(t) + 2);
      say(`hits every foe for ${2 * M(t) + 2} (${d} in all)`);
      return;
    }
    case "chisel": {
      const f = farthest(s);
      tierBonus[end + 1] = (tierBonus[end + 1] ?? 0) + 1;
      say(`hits ${f?.def.name ?? "nothing"} (the farthest) for ${f ? hitFoe(s, f, M(t)) : 0}; the next card gains a tier`);
      return;
    }
    case "brace":
      s.guard += M(t) + 1;
      say(`Guard ${M(t) + 1} (now ${s.guard})`);
      return;
    case "swing":
      echo[end + 1] = (echo[end + 1] ?? 0) + 1;
      say("the next card fires twice");
      return;
    case "grain":
      for (let x = end + 1; x < s.len; x++) tierBonus[x] = (tierBonus[x] ?? 0) + 1;
      say("every card to the right gains a tier");
      return;
    case "whet":
      if (s.built[b] === null) {
        s.built[b] = { card, health: 0 };
        s.t.built++;
      }
      tierBonus[end + 1] = (tierBonus[end + 1] ?? 0) + 1;
      say("the next card gains a tier");
      return;
    case "lamp":
      if (s.built[b] === null) {
        s.built[b] = { card, health: 0 };
        s.t.built++;
      }
      {
        const n = shy(s);
        say(`stands: every foe is lit${n > 0 ? `; ${n} night thing(s) in the dark shy from it and lose their next move` : ""}`);
      }
      return;
    case "wall": {
      const w = s.built[b];
      if (w === null || w === undefined) {
        // laid: it stands with health twice its magnitude, and mends from the next fire on
        s.built[b] = { card, health: 2 * M(t) };
        s.t.built++;
        say(`stands with health ${2 * M(t)}`);
        return;
      }
      const mend = CFG.wallMend * M(t) + CFG.foldStep * s.fold;
      w.health += mend;
      let extra = "";
      if (s.fold > 0) {
        const f = front(s);
        if (f) extra = `; the fold hits ${f.def.name} for ${hitFoe(s, f, mend, "walls")}`;
      }
      say(`mends ${mend} (health ${w.health})${extra}`);
      return;
    }
    case "topple": {
      let sum = 0;
      for (let x = 0; x < b; x++) {
        const w = s.built[x];
        if (w && w.card.id === "wall") {
          sum += w.health;
          s.built[x] = null;
          s.discard.push(w.card);
        }
      }
      const f = front(s);
      say(`throws down the walls to its left: hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, sum, "walls") : 0} (${sum})`);
      return;
    }
    case "glare": {
      let d = 0;
      for (const f of s.foes) if (f.hp > 0 && lit(s, f)) d += hitFoe(s, f, M(t) + 1, "light");
      say(`hits every lit foe for ${M(t) + 1} (${d} in all)`);
      return;
    }
    case "pail": {
      let n = 0;
      for (const f of s.foes)
        if (f.hp > 0 && f.def.night) {
          f.stunned = true;
          hitFoe(s, f, 10, "light");
          n++;
        }
      say(`daylight: ${n} night thing(s) turn to stone for a turn and take 10`);
      return;
    }
    case "muffle":
      quiet(end + 1);
      say("digs to the right make no noise");
      return;
    case "ring": {
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, s.oreDug, "ore");
      say(`hits every foe for the ore dug this fight, ${s.oreDug} (${d} in all)`);
      return;
    }
    case "clear":
      grow(1);
      say("the course gains a block for this fight");
      return;
    // The four spikes. Each stands in its block, fires at every Work with no further act, adds one to its own stat
    // (no top), and rings by that stat.
    case "temper":
      stand();
      s.temper++;
      ring(s, s.temper);
      say(`Temper ${s.temper}: every edge fires ${s.temper} tier(s) higher for the rest of the fight`);
      return;
    case "fold": {
      const fresh = stand(2 * M(t));
      s.fold++;
      ring(s, s.fold);
      const w = s.built[b]!;
      if (fresh) {
        say(`stands as a wall with health ${w.health}; Fold ${s.fold}: every wall mends ${CFG.foldStep * s.fold} more and hits for what it mends`);
        return;
      }
      const mend = M(t) + CFG.foldStep * s.fold;
      w.health += mend;
      const f = front(s);
      say(`Fold ${s.fold}: mends ${mend} (health ${w.health}) and hits ${f?.def.name ?? "nothing"} for ${f ? hitFoe(s, f, mend, "walls") : 0}`);
      return;
    }
    case "lightroom": {
      stand();
      s.lightroom++;
      ring(s, s.lightroom);
      shy(s);
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, CFG.pulse * s.lightroom, "light");
      say(`Shine ${s.lightroom}: every foe is lit and takes ${CFG.pulse * s.lightroom} (${d} in all)`);
      return;
    }
    case "lode": {
      stand();
      s.lode++;
      // The lode cracks wider at every Work: every foe takes 3 for each point of Lode, and one ore falls to the pack.
      // As decided (`lodeNoise` "one"), its ring is that ore falling: one noise a Work, heard as ore dug is, so a
      // Muffle to its left quiets it and it goes on to the act's count. Round 1 (`lodeNoise` "count") rang as loud as
      // its number.
      const ore = CFG.lodeOre === "count" ? s.lode : 1;
      s.oreDug += ore;
      s.t.lodeOre += ore;
      dug(ore);
      let d = 0;
      for (const f of s.foes) d += hitFoe(s, f, 3 * s.lode, "ore");
      if (CFG.lodeNoise === "count") {
        if (!muffled && !CFG.silentDig) addNoise(s, s.lode);
      } else {
        // "ore": a ring like any spike's, and its ore heard as well. "one": its ring is its ore falling. Either way the
        // ore is heard as ore dug is: it goes on to the act's count, and a Muffle to its left quiets it.
        if (CFG.lodeNoise === "ore") ring(s, s.lode);
        if (!muffled && !CFG.silentDig) addNoise(s, ore, true);
      }
      say(`Lode ${s.lode}: every foe takes ${3 * s.lode} (${d} in all); ${ore} ore to the pack${muffled ? " (muffled)" : ""}`);
      return;
    }
  }
}

// ---------------------------------------------------------------- the foes' turn

/** Hits on Wren strike the walls first (the one nearest the foes first), then her Guard, then her. */
function hitWren(s: S, n: number, mode: "hit" | "batter" | "reach", log: WorkLog, who: string, unseen = false): void {
  let d = n;
  if (mode !== "reach") {
    for (let b = s.len - 1; b >= 0 && d > 0; b--) {
      const w = s.built[b];
      if (!w || !isWall(w.card.id) || w.health <= 0) continue;
      const mult = mode === "batter" ? 2 : 1;
      const take = Math.min(w.health, d * mult);
      w.health -= take;
      d -= Math.ceil(take / mult);
      // the Fold is knocked flat and is laid again at the next Work: it keeps its block
      if (w.health <= 0 && w.card.id === "wall") {
        if (CFG.wallKeeps) log?.lines.push(`  ${who} knocks the wall in block ${b + 1} flat`);
        else {
          s.built[b] = null;
          s.discard.push(w.card);
          log?.lines.push(`  ${who} breaks the wall in block ${b + 1}`);
        }
      }
    }
  }
  // a hit out of the Fell's dark passes her Guard: she cannot guard against what she cannot see
  const g = unseen ? 0 : Math.min(s.guard, d);
  s.guard -= g;
  d -= g;
  s.hp -= d;
  if (unseen) s.t.lostUnseen += d;
}

/** What one hit of a foe's intent lands for: its size (the Fell's foes' scaled on a course of four) and the foe's rise. */
function hitSize(f: Foe, n: number): number {
  return Math.round(n * foeScale(f.def.id).hit) + f.str;
}
export function foesTurn(s: S, log: WorkLog = null): void {
  for (const f of s.foes) if (f.hp > 0) f.guard = 0;
  const live = s.foes.filter((f) => f.hp > 0);
  for (const f of live) {
    if (f.justIn) continue;
    if (f.stunned) {
      f.stunned = false;
      log?.lines.push(`  ${f.def.name} is stone this turn`);
      continue;
    }
    if (f.def.mends && !s.kit.includes("dew")) {
      f.hp = Math.min(f.maxHp, f.hp + f.def.mends);
      log?.lines.push(`  the tenders mend ${f.def.name} ${f.def.mends}`);
    }
    const hungry = s.place === "salt" && !lit(s, f) && f.def.night ? 3 : 0;
    const unseen = CFG.fellDark === "strike" && s.place === "fell" && !lit(s, f);
    for (const p of f.intent ?? []) {
      if ((p.k === "hit" || p.k === "batter" || p.k === "reach") && f.def.mends && s.kit.includes("warmth") && !s.warmthSpent) {
        s.warmthSpent = true;
        log?.lines.push(`  a warm stone in wool: ${f.def.name}'s hand stops`);
        continue;
      }
      switch (p.k) {
        case "hit":
        case "batter":
        case "reach": {
          const before = s.hp;
          for (let i = 0; i < p.times; i++) hitWren(s, hitSize(f, p.n) + hungry, p.k, log, f.def.name, unseen);
          if (f.fromNoise) s.t.lostToNoise += before - s.hp;
          log?.lines.push(`  ${f.def.name}: ${p.k} ${hitSize(f, p.n) + hungry}${p.times > 1 ? `x${p.times}` : ""}${unseen ? " out of the dark (it passes Guard)" : ""}; Wren loses ${before - s.hp}`);
          break;
        }
        case "guard":
          f.guard += p.n;
          log?.lines.push(`  ${f.def.name}: guard ${p.n}`);
          break;
        case "rise":
          f.str += p.n;
          log?.lines.push(`  ${f.def.name}: rises ${p.n} (hits +${f.str})`);
          break;
        case "rime":
          s.nextFrozen += p.n;
          log?.lines.push(`  ${f.def.name}: rime on ${p.n} block(s) of the course`);
          break;
        case "call":
          if (p.foe === "household" && s.kit.includes("song")) {
            log?.lines.push(`  a lark sings: the household lies down`);
            break;
          }
          s.due.push({ turn: s.turn + 1, foe: p.foe, level: 1, noise: false });
          log?.lines.push(`  ${f.def.name}: calls a ${FOES[p.foe]!.name}`);
          break;
      }
    }
  }
  for (const f of s.foes) f.justIn = false;
  // rime: the rightmost free blocks are frozen through the next turn
  let n = s.nextFrozen;
  for (let b = s.len - 1; b >= 0 && n > 0; b--)
    if (open(s, b)) {
      s.frozen[b] = true;
      n--;
    }
  s.nextFrozen = 0;
  for (const f of s.foes) if (f.hp > 0) pickIntent(f, s.rng);
}

/** The fight is won when every foe is down; whatever the dark was bringing never comes. */
export const won = (s: S): boolean => s.foes.every((f) => f.hp <= 0);
export const lost = (s: S): boolean => s.hp <= 0 || s.turn > TURN_CAP;

/** One whole turn: work the course, and if the fight goes on, the foes' turn and the next turn's start. */
export function playTurn(s: S, lays: readonly Lay[], log: WorkLog = null): void {
  const free = freeBlocks(s).filter(Boolean).length;
  const widths = lays.reduce((a, l) => a + DEFS[s.hand[l.h]!.id].width, 0);
  if (widths >= free && s.hand.length > lays.length) s.t.blocksFull++;
  if (widths < free && s.hand.length === lays.length) s.t.handShort++;
  const lastSeam = s.t.digTurns;
  // The referee's count (round 1): a turn a sequenced budget turn could stand in for has nothing standing, nothing
  // built this turn, no rime, and no dig on the face.
  const laidCards = lays.map((l) => ({ c: s.hand[l.h]!, end: l.b + DEFS[s.hand[l.h]!.id].width - 1 }));
  const builds = laidCards.some((x) => DEFS[x.c.id].built);
  const faceDig = s.seamOre > 0 && laidCards.some((x) => DEFS[x.c.id].digs > 0 && x.end === s.len - 1);
  if (!s.built.some((b) => b !== null) && !s.frozen.some(Boolean) && !builds && !faceDig) s.t.plain++;
  // the stricter count: a flat wall lying in its block is not counted as standing
  if (!s.built.some((b) => b !== null && !isFlat(b)) && !s.frozen.some(Boolean) && !builds && !faceDig) s.t.plainStrict++;
  if (s.turn === 1 && builds) s.t.standTurn1 = 1;
  if (s.turn === 1 && laidCards.some((x) => x.c.id === "swing" || x.c.id === "grain" || x.c.id === "chisel" || x.c.id === "whet" || DEFS[x.c.id].width > 1)) s.t.posLaid = 1;
  if (s.t.lightLaid === 0 && laidCards.some((x) => x.c.id === "lamp" || x.c.id === "lightroom")) {
    s.t.lightLaid = 1;
    s.t.lightTurn = s.turn;
  }
  s.t.propLaid += laidCards.filter((x) => x.c.id === "clear").length;
  s.dmgNow = 0;
  work(s, lays, log);
  s.t.lenEnd = s.len;
  s.t.dmg.push(s.dmgNow);
  s.t.noise = s.noise;
  if (won(s)) {
    if (s.t.digTurns > lastSeam) s.t.lastTurnDigs++;
    // What the noise had told and owed never comes in a won fight; what was dug goes on to the act's count.
    s.t.cancelled += s.due.filter((d) => d.noise).length + (s.owed > 0 ? 1 : 0);
    s.due = [];
    s.owed = 0;
    s.t.turns = s.turn;
    return;
  }
  foesTurn(s, log);
  s.t.turns = s.turn;
  if (s.hp > 0) startTurn(s);
}

// ---------------------------------------------------------------- what a player can see

/** A copy of the state as the player can know it: the draw pile re-drawn, and each unread intent re-picked from its pattern. */
function publicSample(s: S, rng: Rng): S {
  const c = cloneS(s, rng);
  rng.shuffle(c.draw);
  for (const f of c.foes) if (f.hp > 0 && !readable(s, f)) {
    f.intent = f.def.acts[rng.int(f.def.acts.length)]!;
  }
  return c;
}
/** The expected hits of a foe's whole pattern, for a leaf that cannot read the intent. */
function meanThreat(d: FoeDef): number {
  let sum = 0;
  d.acts.forEach((a, i) => {
    const w = d.cycle ? 1 / d.acts.length : d.weights![i]!;
    for (const p of a) if (p.k === "hit" || p.k === "batter" || p.k === "reach") sum += w * Math.round(p.n * foeScale(d.id).hit) * p.times;
  });
  return sum;
}
/** The rise a foe's pattern adds to its hits in a turn, on average. */
function meanRise(d: FoeDef): number {
  let sum = 0;
  d.acts.forEach((a, i) => {
    const w = d.cycle ? 1 / d.acts.length : d.weights![i]!;
    for (const p of a) if (p.k === "rise") sum += w * p.n;
  });
  return sum;
}
function intentThreat(f: Foe): number {
  let sum = 0;
  for (const p of f.intent ?? []) if (p.k === "hit" || p.k === "batter" || p.k === "reach") sum += (p.n + f.str) * p.times;
  return sum;
}

// ---------------------------------------------------------------- the leaf

const W_HP = 2; // one point of Wren's HP against one point of a foe's
const SPIKE_VALUE = 4;
const RACE = 0.5; // the share of the foes' coming hits the leaf counts against her (the rest she guards) // a standing spike, a turn it has left to grow in (the leaf's price for a thing that pays later)

/** The player's price of an ore, in health: CFG.vOre, falling to nothing as her health falls to `holdAt` of full when CFG.hold (a player that can hold back). */
function orePrice(c: S): number {
  if (!CFG.hold) return CFG.vOre;
  return CFG.vOre * Math.max(0, Math.min(1, (Math.max(0, c.hp) / c.maxHp - CFG.holdAt) / (1 - CFG.holdAt)));
}
/** A turn's value: work the course on a copy, play the foes' turn as the player can read it, and score. */
export function leaf(s: S, lays: readonly Lay[]): number {
  const c = cloneS(s);
  // unread intents: the player plans against the pattern's mean
  const unread = c.foes.map((f) => f.hp > 0 && !readable(s, f));
  work(c, lays);
  if (c.foes.every((f) => f.hp <= 0)) return 1000 + W_HP * c.hp + W_HP * orePrice(c) * c.oreDug;
  c.foes.forEach((f, i) => {
    if (unread[i] && f.hp > 0) f.intent = [hit(Math.round(meanThreat(f.def) / foeScale(f.def.id).hit))];
  });
  foesTurn(c);
  if (c.hp <= 0) return -1000 + c.hp;
  let v = W_HP * c.hp; // Wren's HP after the foes' turn
  // The race: what the rest of the fight will cost her. Its length is the foes' health over a turn's rough damage;
  // every turn of it costs the foes' hits, which rise; she guards a share. So a hit is worth the turns it saves.
  const dpt = 0.7 * c.len * M(c.place === "fell" ? 1 : c.place === "salt" ? 2 : 3);
  let foeHp = 0, threat = 0, rises = 0;
  for (const f of c.foes)
    if (f.hp > 0) {
      foeHp += f.hp + 0.5 * f.guard;
      threat += meanThreat(f.def) + f.str;
      rises += meanRise(f.def);
    }
  const left = foeHp / dpt;
  v -= 0.3 * foeHp + W_HP * RACE * (left * threat + (rises * left * left) / 2);
  // The Fell's dark (round 2): a foe behind the front strikes past her Guard for as long as the foes before it
  // stand, unless a light stands. The race counted a share of its hits as guarded; in the dark none of them is.
  if (CFG.darkPrice > 0 && CFG.fellDark === "strike" && c.place === "fell" && !(c.lightroom > 0 || lampStanding(c) || c.kit.includes("colour"))) {
    let before = 0;
    for (const f of c.foes) {
      if (f.hp <= 0) continue;
      if (before > 0) v -= CFG.darkPrice * W_HP * (1 - RACE) * (meanThreat(f.def) + f.str) * Math.min(left, before / dpt);
      before += f.hp + 0.5 * f.guard;
    }
  }
  v += W_HP * orePrice(c) * c.oreDug;
  const weight = (level: number): number => 1 + CFG.levelHp * (level - 1);
  let pending = c.owed > 0 ? weight(c.marks) : 0;
  for (const d of c.due) pending += weight(d.level);
  v -= W_HP * PLACES[c.place].arrivalCost * pending * 0.6;
  // What stands is priced over the turns it has left (at most six): what it yields a turn, less what its block
  // would have done (about one card's work). A spike's yield grows each turn, so it is priced by the turns squared.
  const placeTier = c.place === "fell" ? 1 : c.place === "salt" ? 2 : 3;
  // Round 1 priced what stands over the turns left AFTER this Work, so a row that hit harder shortened the horizon and
  // lowered the worth of everything standing: with a spike up, the leaf held damage back. Round 2 prices it over the
  // turns left before this Work, the same for every row of the turn.
  let hpBefore = 0;
  for (const f of s.foes) if (f.hp > 0) hpBefore += f.hp + 0.5 * f.guard;
  const horizon = CFG.leafR2 ? Math.min(6, hpBefore / (0.7 * s.len * M(placeTier))) : Math.min(6, left);
  const blockWorth = 1.2 * M(placeTier);
  let held = 0;
  for (const b of c.built) {
    if (b === null) continue;
    // a flat wall holds nothing: its block is open, and if left alone it stands again with one mend
    if (layOver(b)) {
      v += 0.3 * CFG.wallMend * M(b.card.tier);
      continue;
    }
    held++;
    const id = b.card.id;
    let yields = 0;
    if (id === "wall") yields = (0.6 + CFG.wallMend) * M(b.card.tier);
    else if (id === "whet") yields = 1.5 * (M(placeTier + 1) - M(placeTier));
    else if (id === "lamp") yields = c.place === "salt" ? W_HP * 3 * alive(c).filter((f) => f.def.night).length : 0.15 * W_HP * threat;
    if (isWall(id)) v += 0.6 * b.health;
    // the k-th block held costs the work of a block of a course that much shorter: len / (len - k + 1) of the first
    const price = CFG.leafR2 ? blockWorth * (c.len / Math.max(1, c.len - held + 1)) : blockWorth;
    v += (yields - price) * horizon + (isSpike(id) ? SPIKE_VALUE * horizon * horizon : 0);
  }
  // a thing built on the last block covers the face: the seam's ore is out of reach while it stands
  if (CFG.leafR2 && c.built[c.len - 1] !== null && c.seamOre > 0) v -= W_HP * orePrice(c) * c.seamOre * 0.5;
  v += blockWorth * horizon * (c.len - s.len);
  return v;
}

// ---------------------------------------------------------------- the players

type Player = (s: S, rng: Rng) => Lay[];

/** Lays each hand card, in a shuffled order, in a random place it fits, four times in five. */
export const randomPlayer: Player = (s, rng) => {
  const used = Array<boolean>(s.len).fill(false);
  const lays: Lay[] = [];
  for (const h of rng.shuffle(s.hand.map((_, i) => i))) {
    if (rng.next() < 0.2) continue;
    const card = s.hand[h]!;
    const spots: number[] = [];
    for (let b = 0; b < s.len; b++) if (fits(s, used, card, b)) spots.push(b);
    if (spots.length === 0) continue;
    const b = spots[rng.int(spots.length)]!;
    for (let i = b; i < b + DEFS[card.id].width; i++) used[i] = true;
    lays.push({ h, b });
  }
  return lays;
};

/** Lays one card at a time where the turn's leaf rises most, and stops when nothing raises it. */
export const greedyPlayer: Player = (s) => {
  const used = Array<boolean>(s.len).fill(false);
  const lays: Lay[] = [];
  const inHand = new Set(s.hand.map((_, i) => i));
  let best = leaf(s, lays);
  for (;;) {
    let pick: Lay | null = null;
    let pickV = best;
    const seen = new Set<string>();
    for (const h of inHand) {
      const card = s.hand[h]!;
      for (let b = 0; b < s.len; b++) {
        if (!fits(s, used, card, b)) continue;
        const key = `${cardKey(card)}@${b}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const v = leaf(s, [...lays, { h, b }]);
        if (v > pickV + 1e-9) {
          pickV = v;
          pick = { h, b };
        }
      }
    }
    if (pick === null) return lays;
    lays.push(pick);
    inHand.delete(pick.h);
    for (let i = pick.b; i < pick.b + DEFS[s.hand[pick.h]!.id].width; i++) used[i] = true;
    best = pickV;
  }
};

/** Every distinct arrangement of the hand on the free blocks (identical cards counted once), up to `cap`. */
export function arrangements(s: S, cap: number): { lays: Lay[][]; capped: boolean } {
  const out: Lay[][] = [];
  const used = Array<boolean>(s.len).fill(false);
  const taken = Array<boolean>(s.hand.length).fill(false);
  let capped = false;
  const cur: Lay[] = [];
  const rec = (b: number): void => {
    if (out.length >= cap) {
      capped = true;
      return;
    }
    if (b >= s.len) {
      out.push(cur.slice());
      return;
    }
    rec(b + 1); // leave block b empty
    if (used[b] || !open(s, b) || s.frozen[b]) return;
    const seen = new Set<string>();
    for (let h = 0; h < s.hand.length; h++) {
      if (taken[h]) continue;
      const card = s.hand[h]!;
      const k = cardKey(card);
      if (seen.has(k)) continue;
      seen.add(k);
      if (!fits(s, used, card, b)) continue;
      const w = DEFS[card.id].width;
      taken[h] = true;
      for (let i = b; i < b + w; i++) used[i] = true;
      cur.push({ h, b });
      rec(b + w);
      cur.pop();
      for (let i = b; i < b + w; i++) used[i] = false;
      taken[h] = false;
    }
  };
  rec(0);
  return { lays: out, capped };
}

/** Plays the candidate turn and then the fight to its end with the greedy player, on hidden parts re-drawn; scores the end. */
function rollout(s: S, lays: readonly Lay[], rng: Rng): number {
  const c = publicSample(s, rng);
  playTurn(c, lays);
  while (!won(c) && !lost(c)) playTurn(c, greedyPlayer(c, rng));
  if (won(c) && c.hp > 0) return 1000 + W_HP * c.hp + W_HP * orePrice(c) * c.oreDug;
  const done = 1 - alive(c).reduce((a, f) => a + f.hp, 0) / Math.max(1, c.foeHpStart);
  return -1000 + 400 * done;
}

type PlaceProbe = { decisions: number; orderMatters: number; orderMeanMatters: number; knapsackDiffers: number; knapsackWorse: number };
export type SearchStats = {
  decisions: number; arrangements: number[]; capped: number; orderGap: number[]; orderMatters: number; knapsackDiffers: number; knapsackLoss: number[];
  byPlace: Record<Place, PlaceProbe>;
  beamDecisions: number; beamWorse: number; beamGap: number[]; beamLeaves: number[];
};
const newStats = (): SearchStats => ({
  decisions: 0, arrangements: [], capped: 0, orderGap: [], orderMatters: 0, knapsackDiffers: 0, knapsackLoss: [],
  byPlace: { fell: { decisions: 0, orderMatters: 0, orderMeanMatters: 0, knapsackDiffers: 0, knapsackWorse: 0 }, salt: { decisions: 0, orderMatters: 0, orderMeanMatters: 0, knapsackDiffers: 0, knapsackWorse: 0 }, hall: { decisions: 0, orderMatters: 0, orderMeanMatters: 0, knapsackDiffers: 0, knapsackWorse: 0 } },
  beamDecisions: 0, beamWorse: 0, beamGap: [], beamLeaves: [],
});
export let searchStats: SearchStats = newStats();
const SEARCH = { cap: 6000, top: 5, rollouts: 6, leafWeight: 0.3, beam: 10 };

/**
 * The engine's shape of search: the row is built from left to right, a beam of `width` partial rows kept at each
 * block, each valued by the leaf of what is laid so far. Position words only point right, so what a prefix fired is
 * final. Returns the best row found and the leaves it valued.
 */
export function beamSearch(s: S, width: number, keep = 0): { lays: Lay[]; v: number; leaves: number; top: { l: Lay[]; v: number }[] } {
  type Node = { lays: Lay[]; used: boolean[]; taken: boolean[]; v: number };
  let leaves = 1;
  const seenRows: { l: Lay[]; v: number }[] = [];
  const root: Node = { lays: [], used: Array<boolean>(s.len).fill(false), taken: Array<boolean>(s.hand.length).fill(false), v: leaf(s, []) };
  let best: Node = root;
  const at: Node[][] = Array.from({ length: s.len + 1 }, () => []);
  at[0]!.push(root);
  for (let b = 0; b < s.len; b++) {
    const here = at[b]!.sort((x, y) => y.v - x.v).slice(0, width);
    for (const n of here) {
      at[b + 1]!.push(n); // leave block b empty
      if (!open(s, b) || s.frozen[b]) continue;
      const seen = new Set<string>();
      for (let h = 0; h < s.hand.length; h++) {
        if (n.taken[h]) continue;
        const card = s.hand[h]!;
        const k = cardKey(card);
        if (seen.has(k)) continue;
        seen.add(k);
        if (!fits(s, n.used, card, b)) continue;
        const w = DEFS[card.id].width;
        const used = n.used.slice();
        for (let i = b; i < b + w; i++) used[i] = true;
        const taken = n.taken.slice();
        taken[h] = true;
        const lays = [...n.lays, { h, b }];
        const child: Node = { lays, used, taken, v: leaf(s, lays) };
        leaves++;
        if (keep > 0) seenRows.push({ l: lays, v: child.v });
        if (child.v > best.v) best = child;
        at[b + w]!.push(child);
      }
    }
  }
  return { lays: best.lays, v: best.v, leaves, top: keep > 0 ? seenRows.sort((a, b) => b.v - a.v).slice(0, keep) : [] };
}
export const beamPlayer: Player = (s) => beamSearch(s, SEARCH.beam).lays;

/** Every arrangement valued by the leaf alone: the searching player with no rollouts. With `probe`, also reads the beam against it. */
export function makeLeafPlayer(probe: boolean): Player {
  return (s) => {
    const { lays: all, capped } = arrangements(s, SEARCH.cap);
    let best = all[0]!;
    let bestV = -Infinity;
    for (const l of all) {
      const v = leaf(s, l);
      if (v > bestV) {
        bestV = v;
        best = l;
      }
    }
    if (capped) {
      const bm = beamSearch(s, 3 * SEARCH.beam);
      if (bm.v > bestV) {
        bestV = bm.v;
        best = bm.lays;
      }
    }
    if (probe) {
      const bm = beamSearch(s, SEARCH.beam);
      searchStats.beamDecisions++;
      searchStats.beamLeaves.push(bm.leaves);
      const gap = Math.max(0, bestV - bm.v);
      searchStats.beamGap.push(gap);
      if (gap >= 10) searchStats.beamWorse++;
    }
    return best;
  };
}

export function makeSearchPlayer(probe: boolean): Player {
  return (s, rng) => {
    const { lays: all, capped } = arrangements(s, SEARCH.cap);
    let scored = all.map((l) => ({ l, v: leaf(s, l) }));
    // When the full list is cut at its cap (a long course and a large hand), the rows it never reached are the fuller
    // ones; the beam's best rows are added, so the searching player is never worse than the engine's shape of search.
    if (capped) scored = scored.concat(beamSearch(s, 3 * SEARCH.beam, 4 * SEARCH.top).top);
    scored.sort((a, b) => b.v - a.v);
    const top: typeof scored = [];
    const seenTop = new Set<string>();
    for (const x of scored) {
      const key = [...x.l].sort((a, b) => a.b - b.b).map((l) => `${cardKey(s.hand[l.h]!)}@${l.b}`).join(",");
      if (seenTop.has(key)) continue;
      seenTop.add(key);
      top.push(x);
      if (top.length >= SEARCH.top) break;
    }
    let best = top[0]!;
    let bestV = -Infinity;
    if (top.length > 1) {
      const base = rng.int(1 << 30);
      for (const cand of top) {
        let sum = 0;
        // common random numbers: every candidate is rolled out on the same re-drawn samples
        for (let r = 0; r < SEARCH.rollouts; r++) sum += rollout(s, cand.l, new Rng(mix(base, r)));
        const v = sum / SEARCH.rollouts + SEARCH.leafWeight * cand.v;
        if (v > bestV) {
          bestV = v;
          best = cand;
        }
      }
    }
    if (probe) {
      searchStats.decisions++;
      searchStats.byPlace[s.place].decisions++;
      searchStats.arrangements.push(all.length);
      if (capped) searchStats.capped++;
      probeOrder(s, best.l, best.v);
      probeKnapsack(s, best.l, best.v);
    }
    return best.l;
  };
}
/** The same cards in the same blocks in every order: how much the order is worth this turn (leaf units; 2 = 1 HP). */
function probeOrder(s: S, lays: readonly Lay[], chosenV: number): void {
  if (lays.length < 2) {
    searchStats.orderGap.push(0);
    return;
  }
  const blocks = lays.map((l) => l.b).sort((a, b) => a - b);
  const cards = lays.map((l) => l.h);
  let worst = Infinity;
  let total = 0;
  let count = 0;
  const seen = new Set<string>();
  const perm = (rest: number[], acc: number[]): void => {
    if (rest.length === 0) {
      const key = acc.map((h) => cardKey(s.hand[h]!)).join(",");
      if (seen.has(key)) return;
      seen.add(key);
      // place left to right into the same starting blocks; skip orders whose widths do not fit
      const used = Array<boolean>(s.len).fill(false);
      const out: Lay[] = [];
      let at = 0;
      for (const h of acc) {
        const card = s.hand[h]!;
        let b = at < blocks.length ? blocks[at]! : -1;
        while (b >= 0 && !fits(s, used, card, b)) b = ++at < blocks.length ? blocks[at]! : -1;
        if (b < 0) return;
        for (let i = b; i < b + DEFS[card.id].width; i++) used[i] = true;
        out.push({ h, b });
        at++;
      }
      const v = leaf(s, out);
      worst = Math.min(worst, v);
      total += v;
      count++;
      return;
    }
    for (let i = 0; i < rest.length; i++) perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, rest[i]!]);
  };
  if (cards.length <= 7) perm(cards, []);
  const gap = worst === Infinity ? 0 : chosenV - worst;
  searchStats.orderGap.push(gap);
  if (gap >= 10) {
    searchStats.orderMatters++;
    searchStats.byPlace[s.place].orderMatters++;
  }
  // the fairer comparator (round 2): the same cards in an order taken at random, the mean over every order that fits
  if (count > 0 && chosenV - total / count >= 10) searchStats.byPlace[s.place].orderMeanMatters++;
}

/** The set a "slots as energy" player lays: each card valued alone, the best set whose widths fit, order ignored. */
function probeKnapsack(s: S, lays: readonly Lay[], chosenV: number): void {
  const free = freeBlocks(s);
  const nFree = free.filter(Boolean).length;
  const base = leaf(s, []);
  const alone = s.hand.map((card, h) => {
    let best = -Infinity;
    for (let b = 0; b < s.len; b++) if (fits(s, Array(s.len).fill(false), card, b)) best = Math.max(best, leaf(s, [{ h, b }]) - base);
    return best;
  });
  const n = s.hand.length;
  let bestSet: number[] = [];
  let bestSum = 0;
  for (let mask = 1; mask < 1 << n; mask++) {
    let w = 0;
    let v = 0;
    const set: number[] = [];
    for (let h = 0; h < n; h++)
      if (mask & (1 << h)) {
        w += DEFS[s.hand[h]!.id].width;
        v += alone[h]!;
        set.push(h);
      }
    if (w <= nFree && v > bestSum) {
      bestSum = v;
      bestSet = set;
    }
  }
  const keyOf = (hs: number[]): string => hs.map((h) => cardKey(s.hand[h]!)).sort().join(",");
  const chosen = lays.map((l) => l.h);
  if (keyOf(bestSet) !== keyOf(chosen)) {
    searchStats.knapsackDiffers++;
    searchStats.byPlace[s.place].knapsackDiffers++;
    // the knapsack set's best arrangement
    const sub = { ...s, hand: bestSet.map((h) => s.hand[h]!) } as S;
    const { lays: arr } = arrangements(sub, SEARCH.cap);
    let bv = -Infinity;
    for (const l of arr) if (l.length === bestSet.length) bv = Math.max(bv, leaf(sub, l));
    const loss = bv === -Infinity ? 0 : Math.max(0, chosenV - bv);
    searchStats.knapsackLoss.push(loss);
    if (loss >= 10) searchStats.byPlace[s.place].knapsackWorse++;
  } else searchStats.knapsackLoss.push(0);
}

// ---------------------------------------------------------------- running

export type FightResult = { fight: number; deck: string; seed: number; won: boolean; hpLost: number; hpEnd: number; turns: number; t: Totals };
const deckIndex = (deck: string): number => [...deck].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 1000;
export function playFight(fight: Fight, deck: string, seed: number, player: Player, playerRng: Rng, log: WorkLog = null, carry: Carry = {}, cards?: Card[]): FightResult {
  const s = startFight(fight, cards ?? deckFor(deck, fight.place), mix(seed, fight.n, deckIndex(deck)), carry);
  const hp0 = s.hp;
  while (!won(s) && !lost(s)) {
    if (log) describeTurn(s, log);
    const lays = player(s, playerRng);
    if (log) log.lines.push(`  lays: ${lays.length === 0 ? "nothing" : [...lays].sort((a, b) => a.b - b.b).map((l) => `block ${l.b + 1} ${cardName(s.hand[l.h]!)}`).join(", ")}`);
    playTurn(s, lays, log);
  }
  return { fight: fight.n, deck, seed, won: won(s) && s.hp > 0, hpLost: hp0 - Math.max(0, s.hp), hpEnd: Math.max(0, s.hp), turns: s.t.turns, t: s.t };
}
function describeTurn(s: S, log: { lines: string[] }): void {
  const stat = (b: Built): string => (b.card.id === "temper" ? ` ${s.temper}` : b.card.id === "fold" ? ` ${b.health}, Fold ${s.fold}` : b.card.id === "lightroom" ? `, Shine ${s.lightroom}` : b.card.id === "lode" ? ` Lode ${s.lode}` : b.card.id === "wall" ? ` ${b.health}` : "");
  log.lines.push(`Turn ${s.turn}. Wren ${s.hp}/${s.maxHp}. Course ${s.len} blocks: ${s.built.map((b, i) => (b ? `[${i + 1}: ${cardName(b.card)}${stat(b)}]` : s.frozen[i] ? `[${i + 1}: rime]` : `[${i + 1}]`)).join(" ")}. Seam: ${s.seamOre} ore. Noise ${s.noise} (level ${s.marks}).`);
  for (const f of s.foes)
    if (f.hp > 0)
      log.lines.push(`  ${f.def.name} ${f.hp}/${f.maxHp}${f.guard ? ` guard ${f.guard}` : ""}${f.str ? ` +${f.str}` : ""}${f.justIn ? " (just in)" : ""}: ${readable(s, f) ? (f.intent ?? []).map((p) => (p.k === "call" ? `call ${p.foe}` : "times" in p ? `${p.k} ${hitSize(f, p.n)}${p.times > 1 ? `x${p.times}` : ""}` : `${p.k} ${p.n}`)).join(" + ") : "? (unread)"}`);
  if (s.due.length) log.lines.push(`  told: ${s.due.map((d) => `${FOES[d.foe]!.name}${d.level > 1 ? ` at noise level ${d.level}` : ""} around turn ${d.turn}`).join(", ")}`);
  log.lines.push(`  hand: ${s.hand.map(cardName).join(", ")}`);
}

const round = (x: number, d: number): number => Math.round(x * 10 ** d) / 10 ** d;
const pct = (xs: number[], q: number): number => {
  if (xs.length === 0) return 0;
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.floor(q * a.length))]!;
};
const mean = (xs: number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, x) => a + x, 0) / xs.length);

/** DESIGN 5.5's growth: damage a turn over the last third of a fight against the first third. Null under three turns or with a first third of nothing. */
function growthOf(dmg: readonly number[]): number | null {
  const k = Math.floor(dmg.length / 3);
  if (k === 0) return null;
  const first = mean(dmg.slice(0, k));
  const last = mean(dmg.slice(dmg.length - k));
  return first <= 0 ? null : last / first;
}
/** The median health of a place's foes, over its fights: what the best turn is read against. */
function medianFoeHp(place: Place): number {
  return pct(FIGHTS.filter((f) => f.place === place).flatMap((f) => f.foes.map((id) => baseHp(FOES[id]!))), 0.5);
}

type Summary = Record<string, number>;
function summarize(rs: readonly FightResult[]): Summary {
  const n = rs.length;
  const w = rs.filter((r) => r.won);
  const turns = rs.reduce((a, r) => a + r.turns, 0);
  const sum = (f: (r: FightResult) => number): number => rs.reduce((a, r) => a + f(r), 0);
  const growth = rs.map((r) => growthOf(r.t.dmg)).filter((g): g is number => g !== null);
  const big = rs.map((r) => Math.max(0, ...r.t.dmg) / medianFoeHp(FIGHTS[r.fight - 1]!.place));
  const chan = { tools: sum((r) => r.t.chan.tools), walls: sum((r) => r.t.chan.walls), light: sum((r) => r.t.chan.light), ore: sum((r) => r.t.chan.ore) };
  const all = chan.tools + chan.walls + chan.light + chan.ore;
  return {
    fights: n, won: w.length, winRate: round(w.length / Math.max(1, n), 3),
    hpLost: round(sum((r) => r.hpLost) / Math.max(1, n), 1),
    hpLostWon: round(w.reduce((a, r) => a + r.hpLost, 0) / Math.max(1, w.length), 1),
    turns: round(turns / Math.max(1, n), 2), ore: round(sum((r) => r.t.ore) / Math.max(1, n), 2),
    arrivals: round(sum((r) => r.t.arrivals) / Math.max(1, n), 2), cancelled: round(sum((r) => r.t.cancelled) / Math.max(1, n), 2),
    hpLostToArrivals: round(sum((r) => r.t.lostToNoise) / Math.max(1, n), 1), noise: round(sum((r) => r.t.noise) / Math.max(1, n), 1),
    built: round(sum((r) => r.t.built) / Math.max(1, n), 2), digShare: round(rs.filter((r) => r.t.ore > 0).length / Math.max(1, n), 3),
    lastTurnDigShare: round(sum((r) => r.t.lastTurnDigs) / Math.max(1, sum((r) => r.t.digTurns)), 3),
    spikeShare: round(rs.filter((r) => r.t.spikes > 0).length / Math.max(1, n), 3),
    fizzlesPerFight: round(sum((r) => r.t.fizzles) / Math.max(1, n), 2),
    blocksFullShare: round(sum((r) => r.t.blocksFull) / Math.max(1, turns), 3),
    handShortShare: round(sum((r) => r.t.handShort) / Math.max(1, turns), 3),
    growthMedian: round(pct(growth, 0.5), 2), growthFights: growth.length, growth2xShare: round(growth.filter((g) => g >= 2).length / Math.max(1, growth.length), 3),
    bigTurnMedian: round(pct(big, 0.5), 2),
    plainShare: round(sum((r) => r.t.plain) / Math.max(1, turns), 3), plainStrictShare: round(sum((r) => r.t.plainStrict) / Math.max(1, turns), 3), plainTurns: sum((r) => r.t.plain), turnsAll: turns,
    standTurn1Share: round(sum((r) => r.t.standTurn1) / Math.max(1, n), 3), positionTurn1Share: round(sum((r) => r.t.posLaid) / Math.max(1, n), 3),
    lightLaidShare: round(sum((r) => r.t.lightLaid) / Math.max(1, n), 3), lightTurnMean: round(sum((r) => r.t.lightTurn) / Math.max(1, sum((r) => r.t.lightLaid)), 2),
    hpLostUnseen: round(sum((r) => r.t.lostUnseen) / Math.max(1, n), 1), shied: round(sum((r) => r.t.shied) / Math.max(1, n), 2),
    capBoundShare: round(rs.filter((r) => r.t.capCut > 0).length / Math.max(1, n), 3), atCapShare: round(rs.filter((r) => r.t.lenEnd >= CFG.cap).length / Math.max(1, n), 3),
    propShare: round(rs.filter((r) => r.t.propLaid > 0).length / Math.max(1, n), 3), lenEnd: round(sum((r) => r.t.lenEnd) / Math.max(1, n), 2), lenEndMax: Math.max(0, ...rs.map((r) => r.t.lenEnd)),
    rung: round(sum((r) => r.t.rungNoise) / Math.max(1, n), 1), dug: round(sum((r) => r.t.dugNoise) / Math.max(1, n), 1),
    toolsShare: round(chan.tools / Math.max(1, all), 3), wallsShare: round(chan.walls / Math.max(1, all), 3), lightShare: round(chan.light / Math.max(1, all), 3), oreShare: round(chan.ore / Math.max(1, all), 3),
  };
}

const PLAYERS: Record<string, () => Player> = {
  random: () => randomPlayer,
  greedy: () => greedyPlayer,
  beam: () => beamPlayer,
  leaf: () => makeLeafPlayer(true),
  leafplain: () => makeLeafPlayer(false),
  search: () => makeSearchPlayer(true),
};
function run(player: string, fights: readonly Fight[], decks: readonly string[], seeds: readonly number[]): FightResult[] {
  const p = PLAYERS[player]!();
  const out: FightResult[] = [];
  for (const seed of seeds)
    for (const fight of fights)
      for (const deck of decks) out.push(playFight(fight, deck, seed, p, new Rng(mix(seed, fight.n, deckIndex(deck), player.length))));
  return out;
}
const probesOut = (st: SearchStats): Record<string, unknown> => ({
  decisions: st.decisions,
  arrangementsPerTurn: { median: pct(st.arrangements, 0.5), p90: pct(st.arrangements, 0.9), max: pct(st.arrangements, 1), capped: st.capped },
  orderMattersShare: round(st.orderMatters / Math.max(1, st.decisions), 3),
  orderGapLeaf: { median: round(pct(st.orderGap, 0.5), 1), p90: round(pct(st.orderGap, 0.9), 1) },
  knapsackDiffersShare: round(st.knapsackDiffers / Math.max(1, st.decisions), 3),
  knapsackWorseShare: round(st.knapsackLoss.filter((x) => x >= 10).length / Math.max(1, st.decisions), 3),
  byPlace: Object.fromEntries(Object.entries(st.byPlace).map(([p, x]) => [p, { decisions: x.decisions, orderMattersShare: round(x.orderMatters / Math.max(1, x.decisions), 3), orderAgainstARandomOrderShare: round(x.orderMeanMatters / Math.max(1, x.decisions), 3), knapsackDiffersShare: round(x.knapsackDiffers / Math.max(1, x.decisions), 3), knapsackWorseShare: round(x.knapsackWorse / Math.max(1, x.decisions), 3) }])),
  beam: { decisions: st.beamDecisions, width: SEARCH.beam, worseShare: round(st.beamWorse / Math.max(1, st.beamDecisions), 3), gapLeafP90: round(pct(st.beamGap, 0.9), 1), leavesMedian: pct(st.beamLeaves, 0.5), leavesP90: pct(st.beamLeaves, 0.9), leavesMax: pct(st.beamLeaves, 1) },
  units: "leaf units: 2 is one point of Wren's health, 1 one point of a foe's; a gap of 10 or more counts (5 of Wren's health, or 10 of a foe's: two slate Picks). orderMatters compares the chosen order with the worst order of the same cards; orderAgainstARandomOrder with the mean over every order. The blocks-as-energy player values each card alone, so it lays no position card for its effect.",
});

const ELITES_AND_BOSSES = FIGHTS.filter((f) => f.kind !== "ordinary");

type Out = Record<string, unknown>;
const tick = (t0: number, what: string): void => void process.stderr.write(`${what}: ${Math.round((Date.now() - t0) / 1000)} s\n`);

/** The twenty fights, an archetype's deck for each place, every player on the same fights and seeds. */
function modeTable(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  searchStats = newStats();
  const table = (rs: FightResult[]): Out => ({
    all: summarize(rs),
    byPlace: Object.fromEntries((["fell", "salt", "hall"] as Place[]).map((p) => [p, summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.place === p))])),
    byKind: Object.fromEntries(["ordinary", "elite", "boss"].map((k) => [k, summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.kind === k))])),
    byDeck: Object.fromEntries(ARCHETYPES.map((a) => [a, summarize(rs.filter((r) => r.deck === a))])),
    bosses: Object.fromEntries(FIGHTS.filter((f) => f.kind === "boss").map((f) => [f.n, summarize(rs.filter((r) => r.fight === f.n)).winRate])),
  });
  const res: Out = {};
  for (const name of players) {
    res[name] = table(run(name, FIGHTS, ARCHETYPES, seeds));
    tick(t0, `table ${name}`);
  }
  return {
    population: `${FIGHTS.length} fights x ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds = ${FIGHTS.length * ARCHETYPES.length * seeds.length} fights a player; each fight alone at the place's full health`,
    players: res, probes: probesOut(searchStats),
  };
}

/**
 * DESIGN 5.5's reading: the starter plus one spike against the starter alone, on the Fell's elite and boss; then each
 * archetype's own deck with its spike and with a Pick in its place, on the Salt's and the Hall's elites and bosses.
 */
function modeSpikes(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  const fell = ELITES_AND_BOSSES.filter((f) => f.place === "fell");
  const later = ELITES_AND_BOSSES.filter((f) => f.place !== "fell");
  const res: Out = {};
  for (const name of players) {
    const arms: Record<string, Summary> = {};
    for (const deck of ["starter", ...SPIKES.map((c) => `starter+${c}`)]) arms[deck] = summarize(run(name, fell, [deck], seeds));
    for (const a of ARCHETYPES) {
      arms[`${a} deck, a Pick for its spike`] = summarize(run(name, later, [`${a}-nospike`], seeds));
      arms[`${a} deck`] = summarize(run(name, later, [a], seeds));
    }
    res[name] = arms;
    tick(t0, `spikes ${name}`);
  }
  return {
    population: `starter arms: the Fell's elite and boss x ${seeds.length} ${pool} seeds = ${fell.length * seeds.length} fights an arm; deck arms: the Salt's and the Hall's elites and bosses x ${seeds.length} = ${later.length * seeds.length} fights an arm`,
    arms: res,
  };
}

/** The spike arms under each ring rule, arrival weight and payoff size: draft numbers are picked from this, not argued. */
function modeGrid(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  const keep = { ...CFG };
  const res: Out = {};
  for (const ringRule of ["count", "flat"] as const)
    for (const [levelHp, levelHit] of [[0.3, 2], [0.15, 1]] as const)
      for (const [foldStep, pulse] of [[2, 3], [4, 5]] as const) {
        Object.assign(CFG, { ring: ringRule, levelHp, levelHit, foldStep, pulse });
        res[`ring ${ringRule}; level +${levelHp * 100}% health, +${levelHit} a hit; fold step ${foldStep}, pulse ${pulse}`] = modeSpikes(seeds, pool, players, t0)["arms"];
      }
  Object.assign(CFG, keep);
  return { population: `as the spike arms, ${seeds.length} ${pool} seeds`, grid: res };
}

/** The Fell's copy probes under the decided starter and under draft-1's. */
function modeStarter(seeds: readonly number[], pool: string, t0: number): Out {
  const fell = FIGHTS.filter((f) => f.place === "fell");
  const res: Out = {};
  for (const old of [false, true]) {
    CFG.oldStarter = old;
    searchStats = newStats();
    const rs = run("search", fell, ["starter"], seeds);
    res[old ? "draft-1's starter" : "the starter as decided"] = { result: summarize(rs), probes: (probesOut(searchStats)["byPlace"] as Out)["fell"] };
    tick(t0, old ? "starter old" : "starter new");
  }
  CFG.oldStarter = false;
  return { population: `the Fell's ${fell.length} fights x ${seeds.length} ${pool} seeds, the starter alone, the searching player`, starters: res };
}

/** Fork F5's first reading: the Fell's fights on three blocks and on four, the starter and the Fell's four decks, the searching player's probes. */
function modeFell(seeds: readonly number[], pool: string, t0: number): Out {
  const fell = FIGHTS.filter((f) => f.place === "fell");
  const res: Out = {};
  const keep = { ...CFG };
  for (const [blocks, resized] of [[3, false], [4, false], [4, true]] as const) {
    CFG.fellCourse = blocks;
    CFG.fellFoeHp = resized ? keep.fellFoeHp : 1;
    CFG.fellFoeHit = resized ? keep.fellFoeHit : 1;
    searchStats = newStats();
    const rs = run("search", fell, ["starter", ...ARCHETYPES], seeds);
    const s = summarize(rs);
    res[`${blocks} blocks${resized ? `, the Fell's foes at ${keep.fellFoeHp} of their health and ${keep.fellFoeHit} of their hits` : ", draft-1's foes"}`] = { winRate: s["winRate"], hpLost: s["hpLost"], turns: s["turns"], digShare: s["digShare"], blocksFullShare: s["blocksFullShare"], probes: (probesOut(searchStats)["byPlace"] as Out)["fell"], arrangementsPerTurn: probesOut(searchStats)["arrangementsPerTurn"] };
    tick(t0, `fell ${blocks}${resized ? " resized" : ""}`);
  }
  Object.assign(CFG, keep);
  return { population: `the Fell's ${fell.length} fights x 5 decks (the starter and the Fell's four) x ${seeds.length} ${pool} seeds = ${fell.length * 5 * seeds.length} fights a setting, the searching player`, fell: res };
}

/** The last fight with each kit (story 7.4), each archetype's Hall deck. */
function modeKit(seeds: readonly number[], pool: string, t0: number): Out {
  const kits: readonly (readonly Piece[])[] = [[], ["dew", "song"], ["colour", "warmth"], ["dew", "colour"], ["dew", "song", "colour"], ["song", "colour", "warmth"], ["dew", "song", "colour", "warmth"]];
  const stowe = FIGHTS[19]!;
  const res: Record<string, Record<string, number>> = {};
  for (const kit of kits) {
    const row: Record<string, number> = {};
    for (const a of ARCHETYPES) row[a] = summarize(run("search", [{ ...stowe, kit }], [a], seeds)).winRate!;
    res[kit.length === 0 ? "the pin alone" : kit.join(", ")] = row;
    tick(t0, `kit ${kit.join("+") || "none"}`);
  }
  return { population: `Aldous Stowe x ${seeds.length} ${pool} seeds a cell, each archetype's Hall deck, the searching player`, kit: res };
}

/** The dig with and without its noise, and with ore valued and not: what the bill holds back. */
function modeSilent(seeds: readonly number[], pool: string, t0: number): Out {
  const res: Out = {};
  const row = (s: Summary): Out => ({ winRate: s["winRate"], hpLost: s["hpLost"], digShare: s["digShare"], ore: s["ore"], arrivals: s["arrivals"], hpLostToArrivals: s["hpLostToArrivals"], lastTurnDigShare: s["lastTurnDigShare"] });
  for (const silent of [false, true]) {
    CFG.silentDig = silent;
    res[silent ? "digging makes no noise" : "as decided"] = row(summarize(run("leafplain", FIGHTS, ARCHETYPES, seeds)));
    tick(t0, silent ? "dig silent" : "dig loud");
  }
  CFG.silentDig = false;
  CFG.vOre = 0;
  res["as decided, a player who gives ore no value"] = row(summarize(run("leafplain", FIGHTS, ARCHETYPES, seeds)));
  CFG.vOre = 4;
  return { population: `${FIGHTS.length} fights x ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds, the leaf player (every arrangement, no rollouts)`, dig: res };
}

// ---------------------------------------------------------------- round 2: an act in order, with the forge

/** Round 2's config, round 1's, and a helper that runs `f` under a changed config and puts it back. */
const R1 = { cap: 99, wallOpen: false, arrive: -1, dig: "1,1,2,3,5", behind: 0, leafR2: false, wallKeeps: false, fellLight: "read" as const, wallMend: 1, setFirst: 0, top: 20, saltCourse: 4, hallCourse: 5, starter: STARTER_R1, fellDark: "unread" as const, ringCarry: false, lodeNoise: "count" as const, lodeOre: "one" as const, forge: false, hold: false, actStep: 6 };
function under<T>(change: Partial<typeof CFG>, f: () => T): T {
  const keep = { ...CFG };
  Object.assign(CFG, change);
  try {
    return f();
  } finally {
    Object.assign(CFG, keep);
  }
}

/**
 * Keld's forge between the fights of an act: the ore of one plain seam of the place (times CFG.forgeCost) raises one
 * card one tier, up to the place's metal. The work is spent as it comes, on the card that does the most with a tier.
 */
const forgeCost = (place: Place): number => Math.max(1, Math.round(PLACES[place].seamOre * CFG.forgeCost));
function forgeUp(deck: Card[], place: Place, ore: number): { ore: number; tiers: number } {
  const top = PLACES[place].seamTier;
  let tiers = 0;
  while (ore >= forgeCost(place)) {
    let best = -1;
    let bestRank = Infinity;
    deck.forEach((c, i) => {
      const r = FORGE_ORDER.indexOf(c.id);
      if (r < 0 || c.tier >= top) return;
      const rank = r * 10 + c.tier;
      if (rank < bestRank) {
        bestRank = rank;
        best = i;
      }
    });
    if (best < 0) break;
    deck[best] = { ...deck[best]!, tier: deck[best]!.tier + 1 };
    ore -= forgeCost(place);
    tiers++;
  }
  return { ore, tiers };
}

type ActOut = { cleared: boolean; reachedBoss: boolean; hpAtBoss: number; levelAtBoss: number; ore: number; seamOre: number; seamOffered: number; tiers: number; arrivals: number; lostToNoise: number; hpLost: number; fights: number; digFights: number; rung: number; dug: number; turns: number };
/** One act in order with one deck: health carried (a quarter healed between fights), the act's count carried, the forge between fights when CFG.forge. */
function playAct(place: Place, deckName: string, seed: number, player: Player, tag: number): ActOut {
  const act = FIGHTS.filter((f) => f.place === place);
  const deck = deckFor(deckName, place);
  const o: ActOut = { cleared: true, reachedBoss: false, hpAtBoss: 0, levelAtBoss: 0, ore: 0, seamOre: 0, seamOffered: 0, tiers: 0, arrivals: 0, lostToNoise: 0, hpLost: 0, fights: 0, digFights: 0, rung: 0, dug: 0, turns: 0 };
  let hp = PLACES[place].hp;
  let actNoise = 0;
  let pack = 0;
  for (const fight of act) {
    if (fight.kind === "boss") {
      o.reachedBoss = true;
      o.hpAtBoss = hp;
      o.levelAtBoss = Math.floor(actNoise / CFG.actStep);
    }
    const r = playFight(fight, deckName, seed, player, new Rng(mix(seed, fight.n, tag)), null, { hp, actNoise }, deck.slice());
    o.fights++;
    o.turns += r.turns;
    o.ore += r.t.ore;
    o.seamOre += r.t.ore - r.t.lodeOre;
    o.seamOffered += PLACES[place].seamOre;
    if (r.t.ore - r.t.lodeOre > 0) o.digFights++;
    o.arrivals += r.t.arrivals;
    o.lostToNoise += r.t.lostToNoise;
    o.hpLost += r.hpLost;
    o.rung += r.t.rungNoise;
    o.dug += r.t.dugNoise;
    actNoise += r.t.dugNoise + (CFG.ringCarry ? r.t.rungNoise : 0);
    if (!r.won) {
      o.cleared = false;
      break;
    }
    pack += r.t.ore;
    if (CFG.forge) {
      const f = forgeUp(deck, place, pack);
      pack = f.ore;
      o.tiers += f.tiers;
    }
    hp = Math.min(PLACES[place].hp, r.hpEnd + Math.round(PLACES[place].hp / 4));
  }
  return o;
}
function actRow(xs: readonly ActOut[]): Out {
  const n = Math.max(1, xs.length);
  const sum = (f: (x: ActOut) => number): number => xs.reduce((a, x) => a + f(x), 0);
  const boss = xs.filter((x) => x.reachedBoss);
  return {
    acts: xs.length, actCleared: round(xs.filter((x) => x.cleared).length / n, 3), reachedBoss: round(boss.length / n, 3),
    healthAtBoss: round(boss.reduce((a, x) => a + x.hpAtBoss, 0) / Math.max(1, boss.length), 1), noiseLevelAtBoss: round(boss.reduce((a, x) => a + x.levelAtBoss, 0) / Math.max(1, boss.length), 2),
    oreAnAct: round(sum((x) => x.ore) / n, 1), seamShareDug: round(sum((x) => x.seamOre) / Math.max(1, sum((x) => x.seamOffered)), 3), digFightShare: round(sum((x) => x.digFights) / Math.max(1, sum((x) => x.fights)), 3),
    tiersForged: round(sum((x) => x.tiers) / n, 2), arrivalsAFight: round(sum((x) => x.arrivals) / Math.max(1, sum((x) => x.fights)), 2),
    healthLostToArrivalsAnAct: round(sum((x) => x.lostToNoise) / n, 1), healthLostAnAct: round(sum((x) => x.hpLost) / n, 1),
    rungAnAct: round(sum((x) => x.rung) / n, 1), dugNoiseAnAct: round(sum((x) => x.dug) / n, 1), turnsAFight: round(sum((x) => x.turns) / Math.max(1, sum((x) => x.fights)), 2),
  };
}

/** The dig's policies: what the player holds an ore to be worth, and whether that falls with her health. */
const POLICIES: readonly { name: string; vOre: number; hold: boolean }[] = [
  { name: "never digs for ore (ore worth nothing)", vOre: 0, hold: false },
  { name: "ore at 1 health", vOre: 1, hold: false },
  { name: "ore at 2 health", vOre: 2, hold: false },
  { name: "ore at 4 health (round 1's digger)", vOre: 4, hold: false },
  { name: "ore at 8 health", vOre: 8, hold: false },
  { name: "ore at 4 health, less as her health falls", vOre: 4, hold: true },
  { name: "ore at 8 health, less as her health falls", vOre: 8, hold: true },
];
/**
 * LN20 (4): each act in order under each dig policy, with the forge and without. The same leaf player; only its
 * price of an ore changes. Read by deck too, so the Lode deck is seen apart.
 */
function modeChain(seeds: readonly number[], pool: string, t0: number, which: readonly string[], places: readonly Place[] = ["fell", "salt", "hall"]): Out {
  const res: Out = {};
  for (const place of places) {
    const row: Out = {};
    for (const forge of [true, false])
      for (const pol of POLICIES) {
        if (!forge && pol.vOre !== 0 && !(pol.vOre === 4 && !pol.hold)) continue;
        if (which.length > 0 && !which.includes(String(pol.vOre) + (pol.hold ? "h" : ""))) continue;
        const cell = under({ forge, vOre: pol.vOre, hold: pol.hold }, () => {
          const p = makeLeafPlayer(false);
          const by: Record<string, ActOut[]> = {};
          for (const deck of ARCHETYPES) for (const seed of seeds) (by[deck] ??= []).push(playAct(place, deck, seed, p, pol.vOre));
          return { all: actRow(Object.values(by).flat()), byDeck: Object.fromEntries(Object.entries(by).map(([d, xs]) => [d, actRow(xs)])) };
        });
        row[`${forge ? "forge" : "no forge"}; ${pol.name}`] = cell;
        tick(t0, `chain ${place} ${forge ? "forge" : "no forge"} ${pol.name}`);
      }
    res[place] = row;
  }
  return { population: `each act's 7 fights in order, ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds = ${ARCHETYPES.length * seeds.length} acts a cell; the leaf player; a quarter of full health healed between fights; the forge raises one card a tier for ${CFG.forgeCost} of a plain seam's ore; the act's count steps a level every ${CFG.actStep} noise; rings carried: ${CFG.ringCarry}`, chain: res };
}

/**
 * LN20 (3): a spike's bill in the act in order. Each archetype's deck with its spike and with a Pick in its place,
 * through the Salt's and the Hall's acts; the starter plus one spike and plus a Pick through the Fell's. Under each
 * ring setting. "Woke" is the health lost to arrivals with the spike less the same without it.
 */
function modeBill(seeds: readonly number[], pool: string, t0: number): Out {
  const settings: readonly { name: string; change: Partial<typeof CFG> }[] = [
    { name: "round 1: one noise a Work, heard in its own fight; Struck Lode by its number", change: { ring: "flat", ringCarry: false, lodeNoise: "count" } },
    { name: "one noise a Work, carried to the act's count; Struck Lode's ring is its ore", change: { ring: "flat", ringCarry: true, lodeNoise: "one" } },
    { name: "two noise a Work, carried to the act's count", change: { ring: "two", ringCarry: true, lodeNoise: "ore" } },
    { name: "as loud as its number, heard in its own fight", change: { ring: "count", ringCarry: false, lodeNoise: "count" } },
    { name: "as loud as its number, carried to the act's count", change: { ring: "count", ringCarry: true, lodeNoise: "count" } },
  ];
  const res: Out = {};
  for (const set of settings) {
    const out: Out = {};
    under(set.change, () => {
      const p = makeLeafPlayer(false);
      for (const place of ["fell", "salt", "hall"] as Place[]) {
        const arms: [string, string, string][] = place === "fell" ? SPIKES.map((c) => [DEFS[c].name, `starter+${c}`, "starter+pick"]) : ARCHETYPES.map((a) => [a, a, `${a}-nospike`]);
        for (const [label, withSpike, without] of arms) {
          const w = actRow(seeds.map((seed) => playAct(place, withSpike, seed, p, 3)));
          const wo = actRow(seeds.map((seed) => playAct(place, without, seed, p, 3)));
          // the ring's own control: the same deck with a spike that makes no ring (Struck Lode's ore is still heard as ore, which is its whole noise as decided)
          const quiet = under({ ring: "none", ringCarry: false, lodeNoise: "one" }, () => actRow(seeds.map((seed) => playAct(place, withSpike, seed, makeLeafPlayer(false), 3))));
          out[`${place}: ${label}`] = {
            clearedWithASilentSpike: quiet["actCleared"], toArrivalsWithASilentSpike: quiet["healthLostToArrivalsAnAct"],
            ringWoke: round((w["healthLostToArrivalsAnAct"] as number) - (quiet["healthLostToArrivalsAnAct"] as number), 1), ringCost: round((quiet["actCleared"] as number) - (w["actCleared"] as number), 3),
            clearedWith: w["actCleared"], clearedWithout: wo["actCleared"], lift: round((w["actCleared"] as number) - (wo["actCleared"] as number), 3),
            healthLostWith: w["healthLostAnAct"], healthLostWithout: wo["healthLostAnAct"],
            toArrivalsWith: w["healthLostToArrivalsAnAct"], toArrivalsWithout: wo["healthLostToArrivalsAnAct"], woke: round((w["healthLostToArrivalsAnAct"] as number) - (wo["healthLostToArrivalsAnAct"] as number), 1),
            arrivalsAFightWith: w["arrivalsAFight"], arrivalsAFightWithout: wo["arrivalsAFight"], rungAnAct: w["rungAnAct"], levelAtBossWith: w["noiseLevelAtBoss"], levelAtBossWithout: wo["noiseLevelAtBoss"],
            healthAtBossWith: w["healthAtBoss"], healthAtBossWithout: wo["healthAtBoss"], reachedBossWith: w["reachedBoss"], reachedBossWithout: wo["reachedBoss"],
          };
        }
        tick(t0, `bill ${set.name} ${place}`);
      }
    });
    res[set.name] = out;
  }
  return { population: `each act's 7 fights in order, ${seeds.length} ${pool} seeds an arm; the leaf player, ore at ${CFG.vOre} health${CFG.hold ? ", less as her health falls" : ""}; the forge ${CFG.forge ? "on" : "off"}; the act's count steps every ${CFG.actStep} noise`, bill: res };
}

/**
 * LN20 (1): the first minute. The referee's count of round 1 (the share of turns with nothing standing, nothing built,
 * no rime and no dig on the face), on the referee's own populations, under round 1's rules and then one change at a
 * time, so what moved it can be said.
 */
function modeFirst(seeds: readonly number[], pool: string, t0: number): Out {
  const fell = FIGHTS.filter((f) => f.place === "fell");
  const st1 = { ...R1, starter: CFG.starter };
  const steps: readonly { name: string; change: Partial<typeof CFG> }[] = [
    { name: "round 1 (its starter, its dark)", change: { ...R1 } },
    { name: "+ the starter's third Brace is a Lampstone", change: st1 },
    { name: "+ a hit out of the Fell's dark passes Guard", change: { ...st1, fellDark: "strike" } },
    { name: "+ a night thing in the dark shies from a light set down", change: { ...st1, fellDark: "strike", fellLight: "shy" } },
    { name: "+ a wall keeps its block", change: { ...st1, fellDark: "strike", fellLight: "shy", wallKeeps: true, leafR2: true } },
    { name: "+ the first hand holds two built things: round 2 as decided", change: {} },
    { name: "round 2, a player who never digs for ore", change: { vOre: 0 } },
    { name: "round 2, a player whose price of ore falls with her health", change: { hold: true } },
    { name: "round 2 without the first-hand rule, a player who never digs for ore", change: { vOre: 0, setFirst: 0 } },
  ];
  const res: Out = {};
  for (const st of steps) {
    res[st.name] = under(st.change, () => {
      const row: Out = {};
      for (const who of ["leafplain", "search"]) {
        const starter = summarize(run(who, fell, ["starter"], seeds));
        const decks = summarize(run(who, fell, ARCHETYPES, seeds.slice(0, Math.max(1, Math.round(seeds.length / 2)))));
        const pickRow = (x: Summary): Out => ({ turns: x["turnsAll"], plainShare: x["plainShare"], plainShareFlatWallsNotCounted: x["plainStrictShare"], builtOnTurn1: x["standTurn1Share"], positionOnTurn1: x["positionTurn1Share"], lightLaid: x["lightLaidShare"], digShare: x["digShare"], winRate: x["winRate"], hpLost: x["hpLost"], turnsAFight: x["turns"] });
        row[who] = { "the bare starter": pickRow(starter), "the Fell's four decks": pickRow(decks), "fight 1, the bare starter": pickRow(summarize(run(who, [fell[0]!], ["starter"], seeds))) };
      }
      return row;
    });
    tick(t0, `first ${st.name}`);
  }
  return { population: `the Fell's ${fell.length} fights; the bare starter x ${seeds.length} ${pool} seeds; the Fell's four decks x ${Math.max(1, Math.round(seeds.length / 2))} seeds; fight 1 is two wolves`, first: res };
}

/** A quick reading of the Fell under the config as it stands (for trying a switch): the bare starter and the Fell's four decks. */
function modeProbe(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  const fell = FIGHTS.filter((f) => f.place === "fell");
  const several = fell.filter((f) => f.foes.length > 1);
  const row: Out = {};
  const pickRow = (x: Summary): Out => ({ turns: x["turnsAll"], plainShare: x["plainShare"], strict: x["plainStrictShare"], builtOnTurn1: x["standTurn1Share"], lightLaid: x["lightLaidShare"], digShare: x["digShare"], winRate: x["winRate"], hpLost: x["hpLost"], unseen: x["hpLostUnseen"], turnsAFight: x["turns"], built: x["built"] });
  for (const who of players) {
    row[who] = {
      "the bare starter": pickRow(summarize(run(who, fell, ["starter"], seeds))),
      "the Fell's four decks": pickRow(summarize(run(who, fell, ARCHETYPES, seeds.slice(0, Math.max(1, Math.round(seeds.length / 2)))))),
      "the bare starter, several foes": pickRow(summarize(run(who, several, ["starter"], seeds))),
      "the bare starter, fight 1": pickRow(summarize(run(who, [fell[0]!], ["starter"], seeds))),
    };
    tick(t0, `probe ${who}`);
  }
  return { population: `${seeds.length} ${pool} seeds`, probe: row };
}

/** LN20 (5): light on the Fell. The Fell's several-foe fights: how often a light is laid, and what the dark costs (as decided, every foe lit for nothing, and with no light in the deck). */
function modeLight(seeds: readonly number[], pool: string, t0: number): Out {
  const several = FIGHTS.filter((f) => f.place === "fell" && f.foes.length > 1);
  const single = FIGHTS.filter((f) => f.place === "fell" && f.foes.length === 1);
  const noLamp = CFG.starter.replace("lamp", "brace");
  const res: Out = {};
  const row = (x: Summary): Out => ({ fights: x["fights"], lightLaid: x["lightLaidShare"], onTurn: x["lightTurnMean"], winRate: x["winRate"], hpLost: x["hpLost"], hpLostOutOfTheDark: x["hpLostUnseen"], turns: x["turns"] });
  for (const dark of ["unread", "strike"] as const)
    for (const who of ["leafplain", "search"]) {
      const out: Out = {};
      under({ fellDark: dark }, () => {
        for (const deck of ["starter", ...ARCHETYPES]) {
          out[`${deck}: several foes`] = row(summarize(run(who, several, [deck], seeds)));
          out[`${deck}: several foes, every foe lit for nothing`] = row(summarize(run(who, several.map((f) => ({ ...f, kit: ["colour"] as const })), [deck], seeds)));
          if (deck === "starter") {
            out[`${deck}: one foe`] = row(summarize(run(who, single, [deck], seeds)));
            out[`${deck}: by fight`] = Object.fromEntries(several.map((f) => [`fight ${f.n} (${f.foes.length} foes)`, row(summarize(run(who, [f], [deck], seeds)))]));
          }
        }
        under({ starter: noLamp }, () => {
          out["starter with a Brace for its Lampstone: several foes"] = row(summarize(run(who, several, ["starter"], seeds)));
        });
        under({ ban: "lamp" }, () => {
          out["starter, the Lampstone never laid: several foes"] = row(summarize(run(who, several, ["starter"], seeds)));
          out["starter, the Lampstone never laid: by fight"] = Object.fromEntries(several.map((f) => [`fight ${f.n} (${f.foes.length} foes)`, row(summarize(run(who, [f], ["starter"], seeds)))]));
        });
      });
      res[`the dark: ${dark}; ${who}`] = out;
      tick(t0, `light ${dark} ${who}`);
    }
  return { population: `the Fell's ${several.length} several-foe fights (two wolves, two Noonmen, three wolves) x ${seeds.length} ${pool} seeds a deck`, light: res };
}

/** LN20 (2): the course's lengths. Four, four, five against four, five, six, everything else as decided; then a prop in a fight. */
function modeLengths(seeds: readonly number[], pool: string, players: readonly string[], t0: number): Out {
  const res: Out = {};
  for (const [name, change] of [["four, four, five", { saltCourse: 4, hallCourse: 5 }], ["four, five, six", { saltCourse: 5, hallCourse: 6 }]] as const) {
    res[name] = under(change, () => {
      const out: Out = {};
      for (const who of players) {
        searchStats = newStats();
        const rs = run(who, FIGHTS, ARCHETYPES, seeds);
        const by: Out = {};
        for (const p of ["fell", "salt", "hall"] as Place[]) {
          const x = summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.place === p));
          by[p] = { winRate: x["winRate"], hpLost: x["hpLost"], turns: x["turns"], plainShare: x["plainShare"], blocksFullShare: x["blocksFullShare"], handShortShare: x["handShortShare"], cardsDrawnATurn: courseOf(p) + DRAW_OVER, propShare: x["propShare"], lenEnd: x["lenEnd"], lenEndMax: x["lenEndMax"], atCapShare: x["atCapShare"], capBoundShare: x["capBoundShare"], built: x["built"], bossWinRate: summarize(rs.filter((r) => FIGHTS[r.fight - 1]!.place === p && FIGHTS[r.fight - 1]!.kind === "boss"))["winRate"] };
        }
        out[who] = { all: { winRate: summarize(rs)["winRate"], hpLost: summarize(rs)["hpLost"] }, byPlace: by, ...(who === "search" || who === "leaf" ? { probes: probesOut(searchStats) } : {}) };
        tick(t0, `lengths ${name} ${who}`);
      }
      return out;
    });
  }
  return { population: `${FIGHTS.length} fights x ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds a player and setting`, lengths: res };
}

/** LN20 (2): a prop inside a fight. Each deck with its prop and with a Pick in the prop's place; and the starter plus a prop on the Fell. */
function modeProps(seeds: readonly number[], pool: string, t0: number): Out {
  const res: Out = {};
  const row = (x: Summary): Out => ({ fights: x["fights"], winRate: x["winRate"], hpLost: x["hpLost"], turns: x["turns"], propLaidShare: x["propShare"], lenEnd: x["lenEnd"], lenEndMax: x["lenEndMax"], atCapShare: x["atCapShare"], capBoundShare: x["capBoundShare"], plainShare: x["plainShare"], blocksFullShare: x["blocksFullShare"] });
  for (const who of ["leafplain", "search"]) {
    const out: Out = {};
    const fell = FIGHTS.filter((f) => f.place === "fell");
    out["the Fell: the starter plus a Pick"] = row(summarize(run(who, fell, ["starter+pick"], seeds)));
    out["the Fell: the starter plus a prop"] = row(summarize(run(who, fell, ["starter+clear"], seeds)));
    out["the Fell: the starter plus two props"] = row(summarize(run(who, fell, ["starter+clear+clear"], seeds)));
    for (const p of ["salt", "hall"] as Place[]) {
      const fs = FIGHTS.filter((f) => f.place === p);
      out[`${p}: the four decks, a Pick for the prop`] = row(summarize(run(who, fs, ARCHETYPES.map((a) => `${a}-noprop`), seeds)));
      out[`${p}: the four decks, with the prop`] = row(summarize(run(who, fs, ARCHETYPES, seeds)));
    }
    res[who] = out;
    tick(t0, `props ${who}`);
  }
  return { population: `each place's fights x ${seeds.length} ${pool} seeds a deck`, props: res };
}

/** LN20 (4): what the last act's ore is worth in this one. The Salt's and the Hall's acts in order, with so many of the deck's cards arriving at the tier its list gives and the rest a tier lower. */
function modeCarry(seeds: readonly number[], pool: string, t0: number): Out {
  const res: Out = {};
  for (const place of ["salt", "hall"] as Place[]) {
    const row: Out = {};
    for (const n of [0, 2, 4, 6, -1]) {
      row[n < 0 ? "every card at its listed tier" : `${n} cards at their listed tier, the rest a tier lower`] = under({ arrive: n }, () => {
        const p = makeLeafPlayer(false);
        const by: Record<string, ActOut[]> = {};
        for (const deck of ARCHETYPES) for (const seed of seeds) (by[deck] ??= []).push(playAct(place, deck, seed, p, 5));
        const all = actRow(Object.values(by).flat());
        return { actCleared: all["actCleared"], reachedBoss: all["reachedBoss"], healthLostAnAct: all["healthLostAnAct"], byDeck: Object.fromEntries(Object.entries(by).map(([d, xs]) => [d, actRow(xs)["actCleared"]])) };
      });
      tick(t0, `carry ${place} ${n}`);
    }
    res[place] = row;
  }
  return { population: `each act's 7 fights in order, ${ARCHETYPES.length} decks x ${seeds.length} ${pool} seeds = ${ARCHETYPES.length * seeds.length} acts a cell; the leaf player, ore at ${CFG.vOre} health${CFG.hold ? ", less as her health falls" : ""}; the forge on`, carry: res };
}

/** LN20 (8): the limit on Struck Lode's ore, against its alternative (as much ore as its number, each ore heard). The Lode deck with a Pick for the spike, with the spike as decided, and with the limit off. */
function modeLimits(seeds: readonly number[], pool: string, t0: number): Out {
  const later = ELITES_AND_BOSSES.filter((f) => f.place !== "fell");
  const res: Out = {};
  const row = (x: Summary): Out => ({ fights: x["fights"], winRate: x["winRate"], hpLost: x["hpLost"], ore: x["ore"], arrivals: x["arrivals"], hpLostToArrivals: x["hpLostToArrivals"], turns: x["turns"], growth: x["growthMedian"], lenEndMax: x["lenEndMax"] });
  for (const who of ["leafplain", "search"]) {
    const out: Out = {};
    out["a Pick for the spike"] = row(summarize(run(who, later, ["lode-nospike"], seeds)));
    out["Struck Lode, one ore a Work (the limit kept)"] = row(summarize(run(who, later, ["lode"], seeds)));
    out["Struck Lode, as much ore as its number, each ore heard"] = under({ lodeOre: "count" }, () => row(summarize(run(who, later, ["lode"], seeds))));
    out["round 1's Struck Lode (one ore; it rings by its number)"] = under({ lodeNoise: "count" }, () => row(summarize(run(who, later, ["lode"], seeds))));
    out["Struck Lode, a ring and its ore heard as well (two noise a Work)"] = under({ lodeNoise: "ore" }, () => row(summarize(run(who, later, ["lode"], seeds))));
    res[who] = out;
    tick(t0, `limits ${who}`);
  }
  // the cap of eight: how long a course gets, over every fight of the table's decks
  return { population: `the Lode deck on the Salt's and the Hall's elites and bosses x ${seeds.length} ${pool} seeds = ${later.length * seeds.length} fights an arm`, limits: res };
}

/**
 * Two checks on the simulation itself, one for each defect round 2 found in round 1's (run: `--selfcheck`). Each
 * fails with its fix switched off: `--selfcheck --set "leafR2=false"` and `--selfcheck --set "cap=99"`.
 */
function selfCheck(): string[] {
  const faults: string[] = [];
  const seed = seedsOf("dev", 1)[0]!;
  // 1. With a spike standing, the leaf must not value a row that hits less and leaves a block free above a row that
  //    hits more. (Round 1's leaf priced what stands over the turns left after the Work, so hitting harder cost it.)
  {
    const s = startFight(FIGHTS[6]!, deckFor("starter+temper", "fell"), seed);
    const temper = s.draw.concat(s.hand).find((c) => c.id === "temper")!;
    const picks = s.draw.concat(s.hand).filter((c) => c.id === "pick");
    const chisel = s.draw.concat(s.hand).find((c) => c.id === "chisel")!;
    s.built[0] = { card: temper, health: 0 };
    s.temper = 3;
    s.foes[0]!.hp = 100;
    s.seamOre = 0;
    s.hand = [picks[0]!, chisel];
    const one = leaf(s, [{ h: 0, b: 3 }]);
    const two = leaf(s, [{ h: 1, b: 2 }, { h: 0, b: 3 }]);
    if (!(two > one)) faults.push(`the leaf holds damage back with a spike standing: one Pick ${round(one, 1)}, a Chisel and a Pick ${round(two, 1)}`);
  }
  // 2. The course never holds more than the cap, whatever fires a prop.
  {
    const s = startFight(FIGHTS[15]!, deckFor("edge", "hall"), seed);
    const all = s.draw.concat(s.hand);
    const swings = all.filter((c) => c.id === "swing");
    const prop = all.find((c) => c.id === "clear")!;
    s.hand = [swings[0]!, swings[1]!, prop];
    work(s, [{ h: 0, b: 0 }, { h: 1, b: 1 }, { h: 2, b: 2 }]);
    if (s.len > 8) faults.push(`a course of ${s.len} blocks: two Swing Throughs before a prop passed the cap of eight`);
  }
  return faults;
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      mode: { type: "string", default: "table" }, seeds: { type: "string", default: "25" }, pool: { type: "string", default: "dev" },
      trace: { type: "string" }, deck: { type: "string", default: "edge" }, players: { type: "string" }, seed: { type: "string", default: "0" },
      ring: { type: "string" }, "level-hp": { type: "string" }, "level-hit": { type: "string" }, "fold-step": { type: "string" }, pulse: { type: "string" }, "foe-hp": { type: "string" },
      r1: { type: "boolean", default: false }, set: { type: "string" }, policies: { type: "string" }, places: { type: "string" }, selfcheck: { type: "boolean", default: false },
    },
  });
  // --r1: round 1's rules. --set key=value,key=value: any switch of CFG (numbers, true/false, or a word).
  if (values.r1) Object.assign(CFG, R1);
  for (const kv of (values.set ?? "").split(";").filter(Boolean)) {
    const [k, v] = kv.split("=");
    if (!(k! in CFG)) throw new Error(`no switch ${k}`);
    (CFG as Record<string, unknown>)[k!] = v === "true" ? true : v === "false" ? false : Number.isNaN(Number(v)) ? v : Number(v);
  }
  if (values.ring !== undefined) CFG.ring = values.ring as typeof CFG.ring;
  if (values["level-hp"] !== undefined) CFG.levelHp = Number(values["level-hp"]);
  if (values["level-hit"] !== undefined) CFG.levelHit = Number(values["level-hit"]);
  if (values["fold-step"] !== undefined) CFG.foldStep = Number(values["fold-step"]);
  if (values.pulse !== undefined) CFG.pulse = Number(values.pulse);
  if (values["foe-hp"] !== undefined) CFG.foeHp = Number(values["foe-hp"]);
  const pool = values.pool === "confirm" ? "confirm" : "dev";
  if (values.selfcheck) {
    const faults = selfCheck();
    console.log(faults.length === 0 ? "selfcheck: both checks hold" : `selfcheck: ${faults.length} fault(s)\n  ${faults.join("\n  ")}`);
    if (faults.length > 0) process.exitCode = 1;
    return;
  }
  if (values.trace !== undefined) {
    const fight = FIGHTS[Number(values.trace) - 1]!;
    const log = { lines: [] as string[] };
    const seed = seedsOf("dev", Number(values.seed) + 1)[Number(values.seed)]!;
    const who = values.players ?? "search";
    const r = playFight(fight, values.deck!, seed, who === "search" ? makeSearchPlayer(false) : who === "leaf" ? makeLeafPlayer(false) : PLAYERS[who]!(), new Rng(mix(seed, 7)), log);
    console.log(log.lines.join("\n"));
    console.log(`Result: ${r.won ? "won" : "lost"} in ${r.turns} turns, Wren lost ${r.hpLost}, ore ${r.t.ore}, noise ${r.t.noise}, arrivals ${r.t.arrivals}, told and never came ${r.t.cancelled}; damage by turn ${r.t.dmg.join(", ")}`);
    return;
  }
  // "mode[@pool][:seeds]" jobs, all under one hold of the lock: --mode table:25,spikes:50,spikes@confirm:50
  const jobs = values.mode!.split(",").map((m) => {
    const [head, n] = m.split(":");
    const [name, at] = head!.split("@");
    const p = at === "confirm" ? "confirm" : at === "dev" ? "dev" : pool;
    return { name: name!, key: head!, pool: p, seeds: seedsOf(p, Number(n ?? values.seeds)) };
  });
  await withSlots(1, async () => {
    const t0 = Date.now();
    const out: Out = { config: { ...CFG }, search: SEARCH };
    for (const job of jobs) {
      const players = values.players?.split(",");
      out[job.key] =
        job.name === "table" ? modeTable(job.seeds, job.pool, players ?? ["random", "greedy", "beam", "leaf", "search"], t0)
        : job.name === "spikes" ? modeSpikes(job.seeds, job.pool, players ?? ["leaf", "search"], t0)
        : job.name === "grid" ? modeGrid(job.seeds, job.pool, players ?? ["leaf"], t0)
        : job.name === "starter" ? modeStarter(job.seeds, job.pool, t0)
        : job.name === "fell" ? modeFell(job.seeds, job.pool, t0)
        : job.name === "kit" ? modeKit(job.seeds, job.pool, t0)
        : job.name === "silent" ? modeSilent(job.seeds, job.pool, t0)
        : job.name === "chain" ? modeChain(job.seeds, job.pool, t0, values.policies?.split(",") ?? [], (values.places?.split(",") as Place[] | undefined) ?? ["fell", "salt", "hall"])
        : job.name === "bill" ? modeBill(job.seeds, job.pool, t0)
        : job.name === "first" ? modeFirst(job.seeds, job.pool, t0)
        : job.name === "probe" ? modeProbe(job.seeds, job.pool, players ?? ["leafplain", "search"], t0)
        : job.name === "light" ? modeLight(job.seeds, job.pool, t0)
        : job.name === "lengths" ? modeLengths(job.seeds, job.pool, players ?? ["beam", "search"], t0)
        : job.name === "props" ? modeProps(job.seeds, job.pool, t0)
        : job.name === "limits" ? modeLimits(job.seeds, job.pool, t0)
        : job.name === "carry" ? modeCarry(job.seeds, job.pool, t0)
        : `unknown mode ${job.name}`;
    }
    out["seconds"] = Math.round((Date.now() - t0) / 1000);
    console.log(JSON.stringify(out, null, 1));
  }, { what: "delve T3 synthesis course sim" });
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
