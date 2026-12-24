// What a fight's beats are heard as (2026-12-23, as asked: "A blow has a WIND-UP, a CONTACT and a CONSEQUENCE, in picture
// and in sound"). The cue table (beats.tsx) says what is seen of an event; this adds the sounds of it, each on the
// millisecond the stage does it: a pick's air before it lands, what it lands with and what it lands on, how hard. Every
// foe drew back in silence before, and each blow, of 3 or of 80, on wolf or on stone, was one sound.
//
// Where a sound stands in its cue is `after`, ms at Normal, so Fast brings it as much sooner as what is seen. A sound of
// an event that takes no time of its own (a wall built, a thing that breaks) starts with the last cue that took some
// (packages/shell/src/stage/timeline.ts `anchor`), so it is told how long that one's work takes: a wall was heard 270 ms
// before it was set down.

import type { Beat, FigureId } from "../../../packages/shell/src/game.ts";
import { FALL_MS } from "../../../packages/shell/src/stage/director.ts";
import { STAMP } from "../../../packages/shell/src/stage/timing.ts";
import { heavyBlow } from "../../../packages/shell/src/stage/weight.ts";
import type { DelveSound } from "../audio/cues.ts";
import { soundOf } from "../audio/cues.ts";
import { thrownFor, BOSS_FALLS, JOB_DONE, COMES_UP, CRACKS_ON, DIGS_IN, DIGS_SEAM, TUNNELS, FELLED, FIGHT_WON, FREEZES, GEODE_FILLS, GEODE_OPENS, GEODE_SNAPS, GEODE_THROWS, GNAWS, GOES_UNDER, HURLS, KING_CALLS, KING_DARKENS, KING_HEAVES, KING_HELD, KING_SETS, MASON_HAULS, MASON_RINGS, ROLLS_INTO, ROUNDS, STONE_FROM, STONE_HITS, TOPPLES, TOR_GATHERS, WOKEN_UP, WREN_FALLS, HEAVES, TOR_RISES, TOR_HAILS, TOR_RAMS, CRACKS_OPEN, COMES, KING_COMES, ADDER_COMES, SLIDES, CLOSES_UP, DROPS, DROPS_IN, GOES_DOWN, HANGS_OVER, FALLS_AGAIN, FALLS_FOR, FALLS_IN, RUNS_OUT } from "./foe-looks.ts";
import { GAITS, HAULS, goesOf, landings, type Goes, type Haul } from "./gaits.ts";
import { signIn } from "../mechanics/course/forecast.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { IN_HOLE, planOf } from "./plan.ts";
import type { DelveEvent } from "./shape.tsx";
import { moveOf } from "./skin/acts.ts";
import { GOLD_CHIPS, GOLD_GILDS, GOLD_MS, GOLD_PATCHED } from "./gold-moves.ts";
import { DIGS_UP, HOPS, ROLLS } from "./skin/boss-comes.ts";
import { HOUSE_COMES, HOUSE_DRAWS, HOUSE_HELD, HOUSE_KICKS, HOUSE_KICK_HELD, HOUSE_LIFTS, HOUSE_LOSES, HOUSE_MS, HOUSE_NEARS, HOUSE_RISES, HOUSE_STEPS, HOUSE_TRIPS } from "./house-moves.ts";
import { FALLS, STAFF } from "./skin/foes.ts";
import { COMES_BY, DOWN } from "./skin/king-house.ts";
import { FALL as ADDER_FALL } from "./skin/adder-falls.ts";
import { DIGS as BADGER_DIGS, FALL as BADGER_FALL } from "./skin/badger-falls.ts";
import { FALL as GEODE_FALL } from "./skin/geode-room.ts";
import { FALL as KING_GOLD_FALL } from "./skin/king-gold.ts";
import { CROWN_LANDS, FALL as KING_FALL, STAFF_SPRINGS } from "./skin/king.ts";
import { BUMPS as MASON_BUMPS, FALL as MASON_FALL } from "./skin/mason.ts";
import { FALL as TOAD_FALL } from "./skin/toad-falls.ts";
import { FALL as TOR_FALL, HURLED } from "./skin/tor.ts";
import { ARM_OUT } from "./skin/hole.ts";
import { KICKED, PATS, TOSSED } from "./skin/motions.ts";
import { LEANS } from "./skin/pieces.ts";
import { LIES, THROUGH } from "./skin/struck.ts";
import { RUIN } from "./skin/walker.ts";

type Ask = Extract<Beat, { readonly beat: "sound" }>;
const ask = (sound: DelveSound, how: Omit<Ask, "beat" | "sound"> = {}): Ask => ({ beat: "sound", sound, ...how });

/** What a body is made of, which a blow on it is heard by, and its own blow before it comes. */
export type Body = "stone" | "hide" | "shell" | "man" | "boss";
/** Every foe's, by its content id. One the pack has and this has not fails its test (test/beats.test.tsx). */
const BODY: Readonly<Record<string, Body>> = {
  delve_wolf: "hide", delve_bear: "hide", delve_dam: "hide", delve_gnawer: "hide", delve_eel: "hide", delve_serpent: "hide", delve_hungry: "hide", delve_thief: "hide",
  delve_stone: "stone", delve_pebble: "stone", delve_ringstone: "stone", delve_hound: "stone", delve_thaw: "stone",
  delve_shell: "shell", delve_crawler: "shell", delve_climber: "shell",
  delve_noonman: "man", delve_delver: "man", delve_delver2: "man", delve_watch: "man", delve_hod: "man", delve_foreman: "man", delve_household: "man", delve_tender: "man", delve_tender2: "man",
  delve_toll: "man", delve_hornblower: "man", delve_bearer: "man", delve_hallminer: "man",
  delve_tor: "boss", delve_maren: "boss", delve_stowe: "boss", delve_kinghouse: "boss", delve_kinggold: "boss", delve_adder: "boss", delve_badger: "boss", delve_toad: "boss", delve_geode: "boss",
};
/** What each boss is struck on, who is no man. */
const UNDER: Readonly<Record<string, Exclude<Body, "boss">>> = { delve_tor: "stone", delve_geode: "stone", delve_adder: "hide", delve_badger: "hide", delve_toad: "hide" };
export const bodyOf = (foe: string | undefined): Body | null => (foe === undefined ? null : (BODY[foe] ?? null));
const madeOf = (foe: string | undefined): Exclude<Body, "boss"> | null => {
  const b = bodyOf(foe);
  return b === "boss" ? (UNDER[foe ?? ""] ?? "man") : b;
};

/** How long each wind-up runs until it is at its loudest, ms as drawn (audio/patches.ts): the blow lands there. */
const PEAK = { "swing.pick": 165, "swing.light": 185, "wind.boss": 390, "wind.breath": 320 } as const;
/** The Gas Toad's breath is lower than the cold of the Thaw's. */
const BREATH_RATE = 0.8;

/** From the front part of a blow to the part from behind her, ms: how long the shell gives the arm's `attack`. */
const HOLE_LANDS = 470;

/** How a blow of `n` is heard, dB and pitch against a full one (20 and over): a small one lighter and higher. */
const loud = (n: number): number => Math.round(Math.max(-8, Math.min(0, 8 * Math.log10(Math.max(1, n) / 20))) * 10) / 10;
const pitch = (n: number): number => Math.round((1.12 - 0.2 * Math.min(1, n / 30)) * 100) / 100;

/** What one of her cards lands with: a thing of light, a thing that comes down or is thrown, her pick's iron, or a pick in each hand. */
export type Lands = "edge" | "light" | "flung" | "pair";
export function landsWith(card: string | null): Lands {
  const { motion, pieces: all } = card === null ? { motion: "", pieces: [] } : moveOf(card), pieces = all.map((p) => p.of);
  if (motion === "both") return "pair";
  // A thing of iron that sets off a gleam is iron still.
  return pieces.includes("beam") || (pieces.includes("glow") && (motion === "light" || motion === "flash")) ? "light" : pieces.some((p) => p === "throw" || p === "fall" || p === "roof" || p === "roll" || p === "ore") ? "flung" : "edge";
}
const CONTACT: Readonly<Record<Lands, DelveSound>> = { edge: "hit.foe", light: "hit.light", flung: "hit.flung", pair: "hit.foe" };
/**
 * Both Hands (2026-12-24, as asked: "two picks one right after the other"): the lower one, and the other a third higher so
 * soon after it that the eye has them land as one, which is how they are drawn.
 */
const PAIR = { after: 30, low: 0.92, high: 1.16 } as const;

/** Whether the cue table places an event's sound, where every other event's is the sound table's (audio.ts `eventSound`). */
export const placed = (e: DelveEvent): boolean => e.e === "hit" || e.e === "defeated" || e.e === "arrived" || e.e === "status" || e.e === "encounterEnded" || (e.e === "mech" && e.by === COURSE);

/** What the sounds of a cue are read from, beside its beats. */
export type Heard = {
  /** Its event, where its sound is placed here (`placed`). */
  readonly event: DelveEvent | null;
  /** The content id of a figure who has been in this fight. */
  readonly foe: (who: FigureId) => string | undefined;
  /** What the blow the cue lands is struck with, where it is hers. */
  readonly lands: Lands;
  /** What lands is no blow: it is what a foe's Cracks take. */
  readonly cracks?: boolean;
  /** How long the work of the cue before runs, for an event that takes no time of its own. */
  readonly after: number;
  /** Where its event is a block that fires: how many other blocks fired before it in this Work, and whether it is the last fire of two blocks or more. */
  readonly run: { readonly step: number; readonly last: boolean } | null;
  /** The wall's part of a blow was heard as the blow landed. */
  readonly walled: boolean;
  /** What the hardest blow takes that a wind-up of this cue is for, her walls' part with it; none where it is not known. */
  readonly comes?: number | undefined;
  /** Its blow is the Gas Toad's breath. */
  readonly breathes?: boolean;
  /** With motion off nobody winds up. */
  readonly off: boolean;
};

/** A blow lands: what it lands with, what it lands on, and the floor under a heavy one. */
function contact(b: Extract<Beat, { readonly beat: "hit" }>, h: Heard): readonly Ask[] {
  const hero = b.who.startsWith("hero"), gain = loud(b.amount), rate = pitch(b.amount), deep = heavyBlow(b.amount, b.by) ? [ask("blow.deep", { gain: Math.min(0, -9 + b.amount / 5) })] : [];
  // Her walls' stone takes its part as it lands.
  const wall = h.event?.e === "hit" && (h.event.taken ?? 0) > 0 ? [ask("course.walled", { gain: loud(h.event.taken ?? 0) })] : [];
  const held = b.held ?? 0, guarded = ask("hit.guarded", { gain: Math.min(0, loud(held > 0 ? held : b.amount) + 2) });
  if (b.blocked || b.amount <= 0) return [...(wall.length > 0 && held <= 0 ? [] : [guarded]), ...wall, ...deep];
  // Guard's part is heard first, with her walls', and then what goes through (struck.ts `THROUGH`).
  if (held > 0) return [guarded, ...contact({ ...b, held: 0 }, h).map((a) => (h.off || a.sound === "course.walled" ? a : { ...a, after: (a.after ?? 0) + THROUGH }))];
  const made = hero ? null : madeOf(h.foe(b.who));
  // Nobody struck it: the stone in it gives, low, and as loud as what it takes.
  if (h.cracks === true) return [ask("course.broke", { gain, rate: 0.7 * rate }), ...(made === null ? [] : [ask(`body.${made}`, { gain: gain - 3, rate })]), ...deep];
  const own = !hero && h.lands === "pair" ? [ask("hit.foe", { gain, rate: rate * PAIR.low }), ask("hit.foe", { after: PAIR.after, gain: gain - 0.5, rate: rate * PAIR.high })] : [ask(hero ? "hit.wren" : CONTACT[h.lands], { gain, rate })];
  return [...own, ...(made === null ? [] : [ask(`body.${made}`, { gain, rate })]), ...wall, ...deep];
}

/** Somebody winds up to strike. A blow struck from where one stands comes sooner than one he goes to her for. */
function windUp(b: Extract<Beat, { readonly beat: "attack" }>, h: Heard, stays: number | null): readonly Ask[] {
  const foe = h.foe(b.who);
  // A boss's follows the size of its blow (2026-12-24, as asked): it was one sound for a blow of 3 and of 30, as low as the
  // blow itself, and covered every small one.
  const gain = loud(h.comes ?? 20);
  // The Adder hisses, as it rears up and before it bites.
  if (foe === "delve_adder") return [ask("wind.breath", { after: Math.max(0, (stays ?? 460) - 330), rate: 1.8, gain })];
  if (b.hits <= 0) return [];
  // What is in the hole behind her reaches out once the foe before her has struck, and is heard as its arm comes out (it was heard under that foe's blow).
  if (b.who === IN_HOLE) return [ask("wind.arm", { after: HOLE_LANDS - ARM_OUT })];
  const body = bodyOf(foe), goes = b.swing === "sweep" || b.swing === "throw" || b.swing === "shot" ? 0 : 1;
  // A snap back at the blow that woke it comes in a tenth of a second.
  const snaps = h.event?.e === "mech" && h.event.ev === "snapped";
  if (snaps) return [ask(body === "stone" || body === "boss" ? "wind.stone" : body === "shell" ? "wind.shell" : b.swing === "bite" ? "wind.snarl" : "wind.arm", { rate: 1.7 })];
  // The Gas Toad draws its breath, and it is out as it reaches her (2026-12-24).
  if (h.breathes === true) return [ask("wind.breath", { after: Math.max(0, Math.round((stays ?? 460) - PEAK["wind.breath"] / BREATH_RATE)), rate: BREATH_RATE, gain: 2 })];
  if (body === "boss") return [ask("wind.boss", { after: Math.max(0, (stays ?? 460) - PEAK["wind.boss"]), gain })];
  const heavy = b.weight === "heavy" ? { rate: 0.82 } : {};
  if (b.swing === "bite") return [ask(body === "shell" ? "wind.shell" : body === "stone" ? "wind.stone" : "wind.snarl", { after: goes * 60, ...heavy })];
  return [ask(body === "stone" ? "wind.stone" : body === "shell" ? "wind.shell" : "wind.arm", { after: goes * (b.weight === "heavy" ? 180 : 90), ...heavy })];
}

/** What one does as it falls begins with the blow that fells it, whose beat for it takes no time (beats.tsx `goesDown`): it is heard there, and not again at its fall. */
const begun = (ms: number, sound: DelveSound, rate: number): readonly Ask[] => (ms > 0 ? [] : [ask(sound, { rate })]);

/**
 * How far a boss's weight coming down is over a hall wall's fall, dB. 2026-12-24, as asked: a boss's fall "stands level with
 * that boss's loudest blow or a little over it, never more than 2 dB over: it ends a fight, it does not frighten".
 */
const FALLS_OVER = 2.5;
/** From one armful of the Great Tor's rocks to the next (ms), as its second blow lands after its first. */
const HAILS_AGAIN = 360;
/**
 * The Great Tor's fall, as skin/tor.ts draws it (`FALL`): the blow that ends it, the crack that runs down it and through,
 * its halves grinding apart, all of it coming down, the last blocks, and then, quiet, the small one that rolls to her
 * feet and goes out.
 */
const TOR_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }), ask("course.broke", { after: 60, rate: 1.4, gain: -7 }), ask("course.broke", { after: TOR_FALL.cracked - 40, rate: 1.1, gain: -3 }),
  ask("move.drag", { after: TOR_FALL.cracked + 40, rate: 0.6 }), ask("course.toppled", { after: TOR_FALL.parts - 40, rate: 0.7, gain: FALLS_OVER }), ask("blow.deep", { after: TOR_FALL.parts + 240, rate: 0.7, gain: 2 }),
  ask("move.roll", { after: TOR_FALL.small - 520, rate: 0.85, gain: -5 }), ask("night.lamp", { after: TOR_FALL.out - 40 }),
];
/**
 * The Badger's, as skin/badger-falls.ts draws it: the blow that ends him and his snarl as he goes up on his hind legs, the
 * ground that gives under them, his weight in the bottom of the hole, the earth that comes down on him lump by lump, his
 * claws in it three times as when he digs in, each lower and fainter, and one lump more when he is still.
 */
const BADGER_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }), ask("wind.snarl", { after: 60, rate: 0.7, gain: 4 }), ask("course.broke", { after: BADGER_FALL.opens, rate: 0.7, gain: -4 }),
  ask("course.toppled", { after: BADGER_FALL.lands - 40, rate: 0.7 }), ask("blow.deep", { after: BADGER_FALL.lands, rate: 0.7 }),
  ...[0, 1, 2, 3].map((n) => ask("course.stood", { after: Math.round(BADGER_FALL.first + (n * (BADGER_FALL.last - BADGER_FALL.first)) / 3), rate: 0.9 - 0.08 * n, gain: -5 - n })),
  ...BADGER_DIGS.map((after, n) => ask("move.dig", { after, rate: 1.05 - 0.16 * n, gain: -5 - 3 * n })),
  ask("move.pebble", { after: BADGER_FALL.last + 90, rate: 0.8, gain: -2 }),
];
/**
 * The Adder's, as skin/adder-falls.ts draws it: the blow that ends it and its hiss as its head goes back, the head on the
 * ground twice, its neck as it slides round before it, and one long breath out as it lies still.
 */
const ADDER_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }), ask("wind.breath", { rate: 2, gain: 2 }),
  ask("foe.fall", { after: ADDER_FALL.lands, rate: 0.8 }), ask("blow.deep", { after: ADDER_FALL.lands, rate: 0.75, gain: 1 }), ask("foe.fall", { after: ADDER_FALL.again, rate: 1, gain: -8 }),
  ask("move.drag", { after: ADDER_FALL.again + 40, rate: 1.4, gain: -7 }), ask("wind.breath", { after: ADDER_FALL.slack + 60, rate: 1.2, gain: -8 }),
];
/** The Gas Toad's, as skin/toad-falls.ts draws it: the blow that ends it, all of its gas out of it in one long breath, its skin on the ground, and the last of its breath. */
const TOAD_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.7, gain: 5, dip: 10 }), ask("wind.breath", { after: TOAD_FALL.full, rate: 0.5, gain: 7 }), ask("wind.breath", { after: TOAD_FALL.full + 420, rate: 0.7, gain: 3 }),
  ask("foe.fall", { after: TOAD_FALL.flat - 60, rate: 1.2, gain: -1 }), ask("wind.breath", { after: TOAD_FALL.last[0], rate: 1.5, gain: -7 }),
];
/**
 * The King's in gold, as skin/king-gold.ts draws it (2026-12-24, as asked: he "falls with his gold"): the blow that ends him,
 * what he still has on coming down round him piece by piece, each a little higher, as a won fight's gold is heard to land
 * (won.tsx), his weight as he sits down in it, and his crown last.
 */
const GOLD_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }),
  ...[0, 1, 2, 3, 4, 5].map((i) => ask("gold.lands", { after: Math.round(KING_GOLD_FALL.gold[0] + (i * (KING_GOLD_FALL.gold[1] - KING_GOLD_FALL.gold[0])) / 6 + GOLD_MS.falls), rate: 1 + 0.045 * i, gain: 3 })),
  ask("course.toppled", { after: KING_GOLD_FALL.sits, rate: 0.75, gain: FALLS_OVER }), ask("blow.deep", { after: KING_GOLD_FALL.sits, rate: 0.7 }),
  ask("gold.lands", { after: KING_GOLD_FALL.crown[1], rate: 0.8 }),
];
/**
 * The Mason's, as skin/mason.ts draws it (2026-12-24, as asked: "the crash with the contact, the roll and the landing of the
 * Mason with their own steps"; his crash came a second before he lay, and the rest in silence): the blow that ends him and his
 * maul as it goes up out of his hands, his steps up his stair, the maul on him, each step he strikes on his way down it with
 * his stones behind him, the floor, and the last stone.
 */
const MASON_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }), ask("swing.throw", { after: 60, rate: 0.6, gain: 2 }), ask("foe.flee", { after: MASON_FALL.flees, rate: 0.8, gain: 3 }),
  ask("course.broke", { after: MASON_FALL.maul, rate: 0.75, gain: 1 }), ask("blow.deep", { after: MASON_FALL.maul, rate: 0.75 }), ask("course.rang", { after: MASON_FALL.maul, rate: 0.7, gain: -4 }),
  ask("move.roll", { after: MASON_FALL.maul + 200, rate: 0.75 }), ...MASON_BUMPS.map((after, n) => ask("foe.fall", { after, rate: 1.2 - 0.08 * n, gain: -9 + n })),
  ask("course.toppled", { after: MASON_FALL.floor, rate: 0.8, gain: FALLS_OVER }), ask("blow.deep", { after: MASON_FALL.floor, rate: 0.7 }), ask("move.pebble", { after: MASON_FALL.stones, rate: 0.6, gain: 2 }),
];
/**
 * The Geode's, as skin/geode-room.ts draws it: the blow that ends it and its lid that grinds, its ore as it bursts out of it
 * and rings, the lid on the ground, hollow side up, and its rocking there, three times and each fainter.
 */
const GEODE_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }), ask("move.drag", { rate: 1.4, gain: -2 }), ask("body.stone", { after: GEODE_FALL.off - 40, rate: 0.8, gain: 1 }),
  ...[0, 70, 150].map((late, n) => ask("gold.lands", { after: GEODE_FALL.off + late, rate: 0.6 + 0.08 * n, gain: 1 - 2 * n })),
  ask("course.toppled", { after: GEODE_FALL.lies, rate: 0.9, gain: FALLS_OVER - 1 }), ask("blow.deep", { after: GEODE_FALL.lies, rate: 0.7, gain: -2 }), ask("body.stone", { after: GEODE_FALL.lies, rate: 0.55 }),
  ...[1, 2, 3].map((n) => ask("body.stone", { after: Math.round(GEODE_FALL.lies + (n * (GEODE_FALL.still - GEODE_FALL.lies)) / 3), rate: 0.7 + 0.05 * n, gain: -1 - 4 * n })),
];
/**
 * The King's on foot, as skin/king.ts draws it: the blow that ends him, his staff on the floor and again as it lies, his knee,
 * his crown where it falls, springs and lies still, and the hall's three lamps as they come on, each higher than the last.
 */
const KING_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }), ask("king.staff", { after: KING_FALL.staff[1], gain: -1 }), ask("king.staff", { after: KING_FALL.staff[1] + STAFF_SPRINGS, rate: 1.3, gain: -10 }),
  ask("course.toppled", { after: KING_FALL.knee, rate: 0.75, gain: FALLS_OVER }), ask("blow.deep", { after: KING_FALL.knee, rate: 0.7 }),
  ...CROWN_LANDS.map((after, n) => ask("gold.lands", { after, rate: 0.7 + 0.08 * n, gain: 5 - 3 * n })),
  ...[0.56, 0.68, 0.8].map((rate, n) => ask("swing.light", { after: Math.round(KING_FALL.lamps[0] + ((n + 1) * (KING_FALL.lamps[1] - KING_FALL.lamps[0])) / 3 - PEAK["swing.light"] / rate), rate, gain: 1 })),
];
/** The King's in his house, as skin/king-house.ts draws it: the blow that ends it, its walls as they give, and all of it coming down. */
const HOUSE_FALLS: readonly Ask[] = [
  ask("blow.deep", { rate: 0.8, dip: 10 }), ask("course.broke", { after: Math.round(HOUSE_MS.falls * RUIN.gives), rate: 1.1, gain: -5 }),
  ask("course.toppled", { after: Math.round(HOUSE_MS.falls * RUIN.down), rate: 0.75, gain: FALLS_OVER }), ask("blow.deep", { after: Math.round(HOUSE_MS.falls * RUIN.down), rate: 0.7 }),
];
/** Every boss's fall is heard as its own, by its content id: one without its own fails its test (test/loudness.test.tsx). */
const OWN_FALLS: Readonly<Record<string, readonly Ask[]>> = {
  delve_tor: TOR_FALLS, delve_adder: ADDER_FALLS, delve_badger: BADGER_FALLS, delve_toad: TOAD_FALLS, delve_geode: GEODE_FALLS,
  delve_maren: MASON_FALLS, delve_stowe: KING_FALLS, delve_kinghouse: HOUSE_FALLS, delve_kinggold: GOLD_FALLS,
};

/** Gold on gold as it flies up to him, each piece a little higher than the last: together as loud as a card laid, however many. */
const HANGS = (many: number, gain: number): readonly Ask[] => Array.from({ length: many }, (_, i) => ask("gold.lands", { after: 60 + ((GOLD_MS.hangs - 120) * i) / many, rate: 0.8 + 0.05 * i, gain }));
/** The house goes on its great feet: each heard where it comes down (ms), and nearer than the last. */
const treads = (at: readonly number[]): readonly Ask[] => at.map((after, i) => ask("blow.deep", { after: Math.round(after), rate: i % 2 === 0 ? 0.8 : 0.72, gain: i - at.length - 3 }));

/** When the first of her two rubs of the grease is done, as a share of the time it takes her (skin/motions.ts `rub`), and how long that is in its sound (audio/patches.ts), ms. */
const RUBBED = 0.33, RUB_MS = 75;

/** What a foe does besides striking, by its move's name (foe-looks.ts), as `ms` of it run before what comes of it. What her One Last Job lies on does its own there too. */
const MOVES: Readonly<Record<string, (ms: number, n: number) => readonly Ask[]>> = {
  [ROLLS_INTO]: () => [ask("move.roll")],
  [DIGS_SEAM]: (ms) => [ask("course.dug", { after: Math.max(0, ms - 40) })],
  [GOES_UNDER]: (ms) => [ask("move.dig", { after: Math.max(0, ms - 520) })],
  // The Badger woken (2026-12-24, as asked): one short snarl, over before his blow from below comes.
  [WOKEN_UP]: () => [ask("wind.snarl", { rate: 1.25, gain: 3 })],
  // Three scrapes of his claws, each lower.
  [DIGS_IN]: (ms) => [1.3, 1.15, 1].map((rate, n) => ask("move.dig", { after: ms * (.14 + .24 * n), rate, gain: -2 })),
  [TUNNELS]: (ms) => [ask("move.dig", { after: ms * .08, rate: 1.3, gain: -3 }), ask("move.dig", { after: ms * .5, rate: 1.1 })],
  // The last ore rings out of it, its lid grinds up, and the weight of it lands.
  [GEODE_OPENS]: (ms) => [ask("move.drag", { rate: 1.3, gain: -4 }), ask("course.stood", { after: ms - 20, rate: 0.55, gain: 3 }), ask("blow.deep", { after: ms, rate: 0.75, dip: 6 }), ask("gold.lands", { after: ms + 40, rate: 0.7, gain: -6 })],
  // What is left in it is flung out, ringing; its lid grinds up, and is heard shut as it lands (beats.tsx `thenSnaps`); and one ore after another comes up in it.
  [GEODE_THROWS]: (ms) => [ask("swing.throw", { after: ms * 0.6, rate: 0.8 }), ask("gold.lands", { after: ms * 0.6 + 30, rate: 0.9, gain: -6 })],
  [GEODE_SNAPS]: () => [ask("move.drag", { rate: 1.4, gain: -4 })],
  [GEODE_FILLS]: () => [0.6, 0.68, 0.76].map((rate, n) => ask("gold.lands", { after: 60 + n * 60, rate, gain: -2.5 })),
  [COMES_UP]: (ms) => [ask("move.dig", { after: Math.max(0, ms - 560), rate: 1.15 })],
  [GNAWS]: (ms) => [ask("status.ravenous", { after: Math.max(0, ms - 360) })],
  [FREEZES]: () => [ask("wind.breath")],
  [ROUNDS]: () => [ask("move.drag", { gain: -5, rate: 0.85 })],
  // It leans at them, grinding, and goes over: under the heaviest blows, for it strikes nobody.
  [JOB_DONE]: () => [ask("move.drag", { rate: 1.2, gain: -5 }), ask("course.toppled", { after: LEANS, gain: -2.5 })],
  // Four steps on stone and then none (2026-12-24, Burn That Bridge); he lands a long way down.
  [RUNS_OUT]: () => [0, 70, 140, 210].map((after) => ask("walk.step", { after, rate: 1.15, gain: -1 })),
  [FALLS_IN]: () => [ask("swing.throw", { rate: 0.6, gain: -6 }), ask("foe.fall", { after: FALLS_FOR, rate: 0.75, gain: -4 })],
  [FALLS_AGAIN]: (ms) => [ask("swing.throw", { after: ms - FALLS_FOR, rate: 0.6, gain: -6 }), ask("foe.fall", { after: ms, rate: 0.75, gain: -4 })],
  [CLOSES_UP]: (ms) => [ask("move.drag", { rate: 0.9, gain: -5 }), ask("course.toppled", { after: ms - 60, gain: -6 })],
  [HURLS]: (ms) => begun(ms, "swing.throw", 0.9),
  [TOPPLES]: (ms) => begun(ms, "wind.stone", 0.8),
  [STONE_FROM]: () => [ask("swing.throw", { rate: 1.25, gain: -5 })],
  // A larger one grinds as it breaks out of the wall.
  [STONE_HITS]: (_, n) => (thrownFor(n) === 0 ? [] : [ask("body.stone", thrownFor(n) === 1 ? { rate: 1.2, gain: -4 } : { rate: 0.75 })]),
  [CRACKS_ON]: (ms) => [ask("body.stone", { after: Math.max(0, ms - 40), rate: 0.85 })],
  // They run on; what gives as they gape is heard with the number (`contact`).
  [CRACKS_OPEN]: () => [ask("body.stone", { gain: -9, rate: 1.5 })],
  [MASON_HAULS]: () => [ask("move.drag")],
  [MASON_RINGS]: () => [ask("course.rang", { rate: 0.7, gain: -3 })],
  // His gate goes open and stops, his staff is on the sill, his steps, and his staff again where he stands.
  [KING_COMES]: () => [
    ask("move.drag", { rate: 0.6 }), ask("course.stood", { after: COMES.open, rate: 0.6 }), ask("king.staff", { after: COMES.stands }),
    ...[1, 2].map((n) => ask("blow.deep", { after: COMES.goes + n * COMES.step, gain: -9 })), ask("king.staff", { after: COMES.home, gain: 2 }), ask("blow.deep", { after: COMES.home }),
  ],
  // He calls, and nobody is struck: his staff on the slab, and what stirs in the rows.
  [KING_CALLS]: () => [ask("king.staff", { after: 60, rate: 1.1, gain: -3 })],
  // His breath, and the hall's three lamps going out one after another, each lower than the last (skin/king.ts `OUT`; 2026-12-23: they went out unheard).
  [KING_DARKENS]: (ms) => [ask("wind.breath", { rate: 0.7, gain: -2 }), ...[0.8, 0.68, 0.56].map((rate, n) => ask("swing.light", { after: Math.max(0, ms - 420) + 60 + n * 140, rate, gain: -4 }))],
  // The plates come up before it, and then a boulder rolls in over the grass and knocks home on it (skin/tor.ts).
  [TOR_GATHERS]: () => [ask("wind.stone", { rate: 0.55 }), ask("course.stood", { after: 260, rate: 0.7 }), ask("move.roll", { after: 300, rate: 0.9 }), ask("body.stone", { after: 740, rate: 0.7 })],
  // Its shoulder ploughs the meadow from a third of its way up to her, and is there as its blow lands, 480 ms in.
  [TOR_RAMS]: () => [ask("move.drag", { after: 160, rate: 1.15, gain: 2 })],
  // Two armfuls of rocks: each up out of its hands, and down on the whole course as the blow lands on her.
  [TOR_HAILS]: (ms) => [0, HAILS_AGAIN].flatMap((next) => [ask("swing.throw", { after: next + ms * HURLED, rate: 0.6 }), ask("course.broke", { after: next + ms + 20, rate: 1.15, gain: -5 })]),
  // Up in three heaves, each heavier; its own sound comes with the last, whose knock is its weight on its feet (audio/patches.ts, 600 ms in).
  [TOR_RISES]: (ms) => [
    ask("move.dig", { rate: 0.6 }), ask("course.stood", { after: ms * HEAVES.second, rate: 0.6 }),
    ask("foe.arrive.boss", { after: Math.max(0, ms * HEAVES.stands - 600) }), ask("blow.deep", { after: ms * HEAVES.stands, rate: 0.85 }),
  ],
  [KING_SETS]: () => [ask("king.staff", { after: STAFF.sets * STAFF.down })],
  [KING_HEAVES]: (ms) => [ask("king.under", { after: Math.max(0, ms * STAFF.up - 400) })],
  [KING_HELD]: (ms) => [ask("king.under", { after: Math.max(0, ms * STAFF.up - 400), gain: -3 })],
  // The King's walking house: its beams grind as a foot goes up, and all of it is heard where it comes down (skin/king-house.ts).
  [HOUSE_COMES]: () => treads(COMES_BY.map(([, down]) => down * COMES.ms)),
  [HOUSE_NEARS]: (ms) => [ask("move.drag", { rate: 0.7, gain: -4 }), ...treads([ms * 0.5, ms])],
  [HOUSE_LIFTS]: () => [ask("move.drag", { rate: 0.9, gain: -2 })],
  [HOUSE_STEPS]: (ms) => [ask("course.stood", { after: ms, rate: 0.6 })],
  [HOUSE_HELD]: (ms) => [ask("course.walled", { after: ms, rate: 0.7 })],
  [HOUSE_TRIPS]: (ms) => [ask("move.drag", { after: 120, rate: 0.8 }), ask("course.toppled", { after: Math.round(ms * DOWN.trips[1][0]), rate: 0.75 }), ask("blow.deep", { after: Math.round(ms * DOWN.trips[1][0]), rate: 0.7 })],
  // Lying, it is a leg that swings: its hinge, and then the stone of its foot.
  [HOUSE_DRAWS]: () => [ask("move.drag", { rate: 1.1, gain: -3 })],
  [HOUSE_KICKS]: (ms) => [ask("move.drag", { rate: 1.2 }), ask("course.stood", { after: ms, rate: 0.6 })],
  [HOUSE_KICK_HELD]: (ms) => [ask("move.drag", { rate: 1.2 }), ask("course.walled", { after: ms, rate: 0.7 })],
  [HOUSE_RISES]: (ms) => [ask("move.drag", { rate: 0.7 }), ...treads(DOWN.rises.map(([down]) => down * ms))],
  [HOUSE_LOSES]: () => [ask("course.broke", { rate: 1.2, gain: -4 }), ask("course.toppled", { after: HOUSE_MS.loses, rate: 1.15 })],
  // The King in gold: a piece rings as it leaves him, and again on the floor.
  [GOLD_CHIPS]: () => [ask("gold.lands", { rate: 1.3 }), ask("gold.lands", { after: GOLD_MS.falls, rate: 0.85, gain: -5 })],
  [GOLD_GILDS]: () => HANGS(4, 2),
  [GOLD_PATCHED]: () => HANGS(7, -1),
  // He goes down in his own few seconds: the blow that ends him, then his weight.
  // Nothing sounds after her fall until the page; the music has gone with the blow (skin/quiet.ts).
  [WREN_FALLS]: () => [ask("blow.deep", { rate: 0.8 }), ask("foe.fall", { after: Math.round(LIES.ms * LIES.down), gain: -2 })],
};

/**
 * What a boss who walks in is heard by before the ground moves under him (2026-12-24, as asked: "each its own kind before
 * the common arrival, under half a second"): the Badger's claws scrape twice, the Mason's chisel is on
 * stone, the Gas Toad breathes out, and an ore rings in the Geode's stone. With the Adder, who hisses as it is there (`ADDER_COMES`), five of them came in with one and the same sound.
 */
const COMES_FIRST: Readonly<Record<string, readonly Ask[]>> = {
  delve_badger: [ask("move.dig", { rate: 1.9, gain: 5 }), ask("move.dig", { after: 150, rate: 1.7, gain: 6 }), ask("blow.deep", { after: DIGS_UP.paws, gain: -5 })],
  delve_maren: [0, 150, 300].map((after, n) => ask("body.stone", { after, rate: 1.7 - 0.1 * n, gain: 4 + n })),
  delve_toad: [ask("body.hide", { rate: 0.6, gain: -2 }), ask("wind.breath", { rate: 1.2, gain: 1 }), ...HOPS.map((h, n) => ask("blow.deep", { after: h.lands, gain: -8 + 4 * n }))],
  delve_geode: [ask("body.stone", { rate: 0.6 }), ask("body.stone", { after: ROLLS.over - 90, rate: 0.9 }), ask("blow.deep", { after: ROLLS.down, gain: -4 }), ask("gold.lands", { after: ROLLS.opens, rate: 0.55, gain: 6 })],
};
/** From that to the common arrival, ms. */
const THEN_STANDS = 330;

/** What its feet are heard as, how high and how loud (dB); the lighter one of two that come down together is a little higher, and softer. Who only comes to wait is not heard. */
const FEET: Readonly<Partial<Record<Goes, { readonly sound: "foe.paw" | "foe.boot"; readonly rate: number; readonly gain: number }>>> = {
  heavy: { sound: "foe.paw", rate: 0.74, gain: -0.5 }, quick: { sound: "foe.paw", rate: 1.2, gain: 1 },
  tramps: { sound: "foe.boot", rate: 0.76, gain: -2 }, trips: { sound: "foe.boot", rate: 1.2, gain: -3.5 },
};
/**
 * The Foreman's way: his steps are only made out, then the block of his hammer is on the ground, and then he is, on both
 * stones at once (2026-12-24, as asked: "once, heavily").
 */
const haulsAs = (h: Haul, softer = 0): readonly Ask[] => [
  ...Array.from({ length: h.steps - 1 }, (_, i) => ask("foe.boot", { after: Math.round(h.stops * (1 - (1 - (i + 1) / h.steps) ** (1 / 1.2))), rate: 0.62, gain: -11 + i - softer })),
  ask("course.stood", { after: h.down, rate: 0.78, gain: -4 - softer }),
  ask("foe.lands", { after: h.lands, rate: 0.7, gain: -4.5 - softer }),
  ask("body.stone", { after: h.lands, rate: 0.6, gain: -8.5 - softer }),
];
/** And home from his blow, softer: the cards are being dealt over it. */
export const haulsHome = (): readonly Ask[] => haulsAs(HAULS.home, 4);
/** One on legs is heard on its feet as they come down, louder as it comes nearer. */
const feetOf = (goes: Goes | "hauls" | null): readonly Ask[] | null => {
  if (goes === "hauls") return haulsAs(HAULS.in);
  const feet = goes === null ? undefined : FEET[goes];
  if (goes === null || feet === undefined) return null;
  return landings(GAITS[goes]).map(({ ms, first }) => ask(feet.sound, { after: ms, rate: feet.rate * (first ? 1 : 1.12), gain: feet.gain - (first ? 0 : 4) - 5 * (1 - ms / GAITS[goes].ms) }));
};

/** One comes in. A boss is heard as a boss and not as any foe beside it (2026-12-24: each of them asked for both at one moment); the King by his gate (`MOVES`), the Adder by the ground it breaks and its hiss. */
function arrivesAs(b: Extract<Beat, { readonly beat: "arrive" }>, h: Heard): readonly Ask[] {
  const foe = h.foe(b.who) ?? "", first = h.off ? undefined : COMES_FIRST[foe];
  if (first !== undefined) return [...first, ask("foe.arrive.boss", { after: THEN_STANDS })];
  // The ground it breaks out of is the boss's own sound, which its event has; it hisses as it turns to her.
  if (b.by?.pose === ADDER_COMES) return [ask("wind.breath", { after: SLIDES.turns[0], rate: 1.8, gain: 1.5 })];
  if (bodyOf(foe) === "boss") return [];
  return feetOf(goesOf(b.by?.pose)) ?? [ask("foe.arrive")];
}

/** How long the Gas Toad's gas has caught before the blast of it strikes, ms (beats.tsx `HOLD.moves`). */
const CAUGHT = 340;
/** All of its gas goes off: it catches, and then the blast, the loudest thing of its fight (2026-12-24, as asked), at one block as at five. */
const GOES_OFF: readonly Ask[] = [
  ask("night.burn", { rate: 1.4, gain: -4 }), ask("night.burn", { after: CAUGHT, rate: 0.6, gain: 1 }),
  ask("course.toppled", { after: CAUGHT, rate: 0.75 }), ask("blow.deep", { after: CAUGHT, rate: 0.7, gain: 1, dip: 10 }),
];

/** What a foe's own rule moves, takes or lays down on her course, by the sign's kind, where its act has no move of its own to be heard by. */
const SIGNS: Readonly<Partial<Record<FoeSign["kind"], readonly Ask[]>>> = {
  stone: [ask("course.built")],
  takes: [ask("row.lift", { rate: 0.8 })],
  gives: [ask("card.draw")],
  hands: [ask("course.beside", { rate: 0.85 })],
  eats: [ask("status.ravenous", { rate: 1.15 })],
  throws: [ask("swing.throw", { rate: 0.8 }), ask("hit.flung", { after: 240, gain: -4 })],
  loosens: [ask("move.drag", { gain: -2.5 })],
  // His shield comes down behind the blocks (foe-things.tsx `Shield`), and is off them again.
  turns: [ask("move.drag", { gain: -5, rate: 1.2 }), ask("course.stood", { after: 290, gain: -4, rate: 0.85 })],
  lowers: [ask("move.drag", { gain: -5, rate: 0.9 })],
  // What a Root Gnawer gnaws through comes down, and what digs under a block breaks out of it.
  gnaws: [ask("course.toppled")],
  bursts: [ask("course.broke", { rate: 0.85 })],
  erupts: [ask("course.broke", { rate: 0.85 })],
  // The Gas Toad's gas (2026-12-24): a puff of it over one more block, and a light that burns it off its own.
  spreads: [ask("wind.breath", { rate: 1.3, gain: -4 })],
  burns: [ask("night.burn", { rate: 1.3, gain: -5 })],
  sparks: GOES_OFF,
  blows: GOES_OFF,
  // A Hound of stone runs on along the course: four feet on it.
  nears: [0, 70, 160, 230].map((after) => ask("body.stone", { after, gain: -11, rate: 1.4 })),
};

/** A piece of the Adder slides off its block and lands before the row. */
const PIECE_FALLS: readonly Ask[] = [ask("move.drag", { rate: 1.6, gain: -8 }), ask("foe.fall", { after: 260, rate: 1.25, gain: -5 })];

/** One goes down: it is heard as it meets the floor, a stone one by breaking on it. The blow that fells it may have thrown it down before its fall is told, and then it was heard there (beats.tsx `goesDown`). */
function fallsAs(b: Extract<Beat, { readonly beat: "defeat" | "own" }>, h: Heard): readonly Ask[] {
  // The floor gives way under him, he is a moment on his way, and it is a long way down (See You Downstairs).
  if (b.beat === "defeat" && b.by?.pose === GOES_DOWN && !h.off) return [ask("course.broke", { rate: 0.8, gain: -3 }), ask("swing.throw", { after: HANGS_OVER, rate: 0.55, gain: -5 }), ask("foe.fall", { after: HANGS_OVER + FALLS_FOR + 260, rate: 0.7, gain: -9 })];
  if (b.beat === "defeat" && b.how === "flee") return [ask("foe.flee")];
  if (b.beat === "defeat" && !h.off) return [];
  const after = h.off ? 0 : b.beat === "own" ? Math.round(FALLS.ms * FALLS.down) : FALL_MS;
  return [ask("foe.fall", { after }), ...(madeOf(h.foe(b.who)) === "stone" ? [ask("course.broke", { after, gain: -4 })] : []), ask("blow.deep", { after, gain: -8 })];
}

/**
 * The blocks of a row, one after another, in half tones over the first (2026-12-23, as asked: "Each a step higher and 1 dB
 * louder; the last deep"): five notes to the octave, so that any two agree. Past the eighth they climb no more.
 */
const STEPS = [0, 2, 4, 7, 9, 12, 14, 16] as const;
/**
 * A block fires. The last of a row is struck an octave under the first, with the floor under it, and is the fullest of its
 * row, the more so the longer the row; the last of all eight is as loud as a heavy blow and no louder (2026-12-23). A row
 * of one is struck as ever.
 */
function fires(sound: DelveSound, { step, last }: NonNullable<Heard["run"]>): readonly Ask[] {
  const n = Math.min(step, STEPS.length - 1);
  if (last) return [ask(sound, { rate: 0.5, gain: n / 2 - 1 }), ask("blow.deep", { gain: Math.min(-2, n - 6) })];
  return [ask(sound, n === 0 ? {} : { rate: Math.round(2 ** (STEPS[n]! / 12) * 1000) / 1000, gain: n })];
}

/** The sounds of a cue's beats and of its event, beside the ones the beats ask for themselves. */
export function heard(beats: readonly Beat[], h: Heard): readonly Ask[] {
  const out: Ask[] = [];
  const own = beats.find((b): b is Extract<Beat, { readonly beat: "own" }> => b.beat === "own");
  const falls = own?.move === BOSS_FALLS && !h.off ? OWN_FALLS[h.foe(own.who) ?? ""] : undefined;
  if (falls !== undefined) return falls;
  for (const b of beats) {
    if (b.beat === "hit") out.push(...contact(b, h).map((a) => (b.after === undefined ? a : { ...a, after: (a.after ?? 0) + b.after })));
    if (b.beat === "defeat" || (b.beat === "own" && (b.move === FELLED || b.move === BOSS_FALLS))) out.push(...fallsAs(b, h));
    if (b.beat === "arrive") out.push(...arrivesAs(b, h));
    if (h.off) continue;
    if (b.beat === "arrive" && b.by?.pose === DROPS_IN) out.push(ask("swing.throw", { rate: 0.7, gain: -6 }), ask("foe.fall", { after: DROPS.falls, rate: 0.85 }));
    const plan = planOf(b);
    if (plan !== null && (plan.blows.length > 0 || plan.digs > 0)) {
      const sound = h.lands === "light" ? "swing.light" : "swing.pick";
      out.push(ask(sound, { after: Math.max(0, plan.lead - PEAK[sound]) }));
    }
    // Her two pats on the thing that stands (One Last Job), and the grease rubbed in before she sets out (Elbow Grease), each as it is seen.
    if (plan?.thing !== undefined) out.push(...PATS.map((share, n) => ask("pat.stone", { after: Math.round(plan.lead * share), rate: 1 + 0.07 * n })));
    // Her match struck, and the block as it takes (Burn That Bridge).
    if (plan?.burns === true) out.push(ask("swing.light", { after: Math.round(plan.lead * 0.5), rate: 1.7, gain: -3 }), ask("night.burn", { after: plan.lead, rate: 0.9, gain: -1 }));
    // The bone let go of.
    if (plan?.tosses !== undefined) out.push(ask("swing.light", { after: Math.max(0, Math.round(plan.lead * TOSSED) - PEAK["swing.light"]), rate: 0.85 }));
    // Her boot on the cart, and its wheels.
    if (plan?.rolls !== undefined) out.push(ask("fire.wood", { after: Math.round(plan.lead * KICKED), rate: 0.7, gain: 2 }), ask("move.roll", { after: Math.round(plan.lead * KICKED), rate: 1.25, gain: -2 }));
    if (plan?.by !== undefined && plan.by.ms > 0) out.push(ask("grease.rubs", { after: Math.max(0, Math.round(plan.by.ms * RUBBED) - RUB_MS) }));
    if (b.beat === "attack" && !b.who.startsWith("hero")) out.push(...windUp(b, h, own === undefined || own.ms === 0 ? null : own.ms));
    if (b.beat === "own" && b.move === FIGHT_WON) out.push(ask("fight.won", { after: b.n ?? 0 }));
    if (b.beat === "own") out.push(...(MOVES[b.move]?.(b.ms, b.n ?? 0) ?? []));
  }
  const sign = h.event?.e === "mech" ? signIn(h.event) : null;
  if (sign?.kind === "piece" && sign.n === 0) out.push(...PIECE_FALLS);
  // Her light, as it lands in who has it now.
  if (sign !== null && "light" in sign.on && (sign.kind === "takes" || sign.kind === "eats")) out.push(ask("course.beside", { after: h.off ? 0 : 300, gain: -3, rate: 1.2 }));
  if (sign !== null) out.push(...(SIGNS[sign.kind] ?? []).filter((a) => !out.some((o) => o.sound === a.sound)));
  // A stamp is heard as it slams on.
  const mark = beats.find((b) => b.beat === "status"), stamped = mark !== undefined && !h.off ? (mark.after ?? 0) + STAMP.land : 0;
  // With the grease to rub in first, the block is heard to light as she sets out: it lay over the first rub.
  const rubs = h.off ? 0 : (beats.map(planOf).find((p) => p !== null)?.by?.ms ?? 0);
  const e = h.event;
  // A blow whose way was all there is to see of it (up through the block, on to the wall that holds it) lands as that way ends.
  if (e?.e === "hit" && e.amount > 0 && !beats.some((b) => b.beat === "hit")) out.push(ask((e.taken ?? 0) > 0 ? "course.walled" : "hit.guarded", { after: h.after }));
  // A fire nothing is seen of (a cart that stands there, until it rolls) is not heard either.
  const said = e === null || (e.e === "mech" && e.ev === "fired" && beats.length === 0) || e.e === "hit" || e.e === "row" || (e.e === "defeated" && beats.some((b) => b.beat === "defeat")) || (h.walled && e.e === "mech" && e.ev === "walled") ? null : soundOf(e as Parameters<typeof soundOf>[0]);
  if (said !== null && !out.some((a) => a.sound === said)) out.push(...(h.run === null ? [ask(said)] : fires(said, h.run)).map((a) => (h.after + stamped + rubs > 0 ? { ...a, after: h.after + stamped + rubs } : a)));
  return out;
}
