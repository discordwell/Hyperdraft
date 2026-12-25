// What Wren does for each card: the table. A card with no row here fails the test (../../test/things.test.tsx), so that no card
// comes in with nothing of its own to be seen (BRIEF 5.99, 2026-12-22: "you see, in full 3D, him just taking a swing or
// doing something that represents the attack").
//
// Cards share a motion (motions.ts) where they are the same job; what is in her hands, how big it is, where she stands
// and what comes of it (pieces.ts) tell them apart.

import { INK as I } from "../skin.tsx";
import type { Held, Item } from "./held.ts";
import type { MotionName } from "./motions.ts";

/** Where she goes for it: to whom it is done, to the block the card lies on, to the rock face at the row's end, or nowhere. */
export type Stand = "foe" | "block" | "face" | "here";

/** What comes of it: what rises, falls, flies or lights up. */
export type Piece =
  /** Stones laid a course at a time, `high` courses of them; `top`: what is set on it. */
  | { readonly of: "wall"; readonly high: number; readonly ink?: string; readonly cap?: string; readonly top?: Item }
  /** Stones one on another, the widest first; `top`: what stands on the last. */
  | { readonly of: "cairn"; readonly high: number; readonly top?: Item }
  /** What she carried, left standing. */
  | { readonly of: "prop"; readonly item: Item }
  /** The dark goes back from it, `wide` of her own heights. */
  | { readonly of: "glow"; readonly wide: number; readonly ink?: string }
  /** Light from her hand to each it is done to. */
  | { readonly of: "beam"; readonly ink?: string }
  /** What is in her hand flies to each it is done to. */
  | { readonly of: "throw"; readonly item: Item; readonly spin?: number }
  /** It goes from her hand in a high arc to who sleeps by the seam (`Plan.tosses`). */
  | { readonly of: "toss"; readonly item: Item }
  /** The course's own wall or cairns come down toward the foes. */
  | { readonly of: "fall"; readonly what: "wall" | "stones" }
  /** A hole in the rock face, and what she put there in it from then on. */
  | { readonly of: "hole" }
  /** The thing it is laid on, lit at every crack, until it leans at them and breaks. */
  | { readonly of: "job" }
  /** The block it lies on takes fire, and is burnt out by the time the foes come (skin/gap.ts, which draws it). */
  | { readonly of: "burns" }
  /** The roof comes down on them. */
  | { readonly of: "roof" }
  /** Ore out of the face: on the ground, or `out` at every foe. */
  | { readonly of: "ore"; readonly out?: boolean; readonly many?: number; readonly ink?: string }
  /** The ground cracks from her to each it is done to. */
  | { readonly of: "crack"; readonly ink?: string }
  /** Sparks off an edge. */
  | { readonly of: "sparks"; readonly ink?: string }
  /** It goes on to the cards at the right: to the next one, or to all of them. */
  | { readonly of: "send"; readonly far?: boolean; readonly ink?: string }
  /** Dust where it came down. */
  | { readonly of: "dust" }
  /** Sound, or breath: arcs that open from her mouth. */
  | { readonly of: "call"; readonly ink?: string }
  /** What she pushes rolls on along the row. */
  | { readonly of: "roll"; readonly item: Item; /** From her boot, over whatever stands in its way, and off the end into them all. */ readonly over?: true };

export type Move = {
  readonly motion: MotionName;
  readonly stand: Stand;
  readonly lead: Item | null;
  readonly off: Item | null;
  readonly pieces: readonly Piece[];
  /** How far before her what she makes on its block stands, in her own cells. */
  readonly back: number;
  /** The tool's length to its working end, in her own cells. */
  readonly length: number;
  /** What lands is her other hand. */
  readonly bare: boolean;
};

const in_ = (kind: Held, size = 1, ink?: string): Item => ({ kind, size, ...(ink === undefined ? {} : { ink }) });

type Row = readonly [motion: MotionName, stand: Stand, lead?: Item | null, off?: Item | null, ...pieces: Piece[]];

const wall = (high: number, ink?: string, cap?: string): Piece => ({ of: "wall", high, ...(ink === undefined ? {} : { ink }), ...(cap === undefined ? {} : { cap }) });
const cairn = (high: number, top?: Item): Piece => ({ of: "cairn", high, ...(top === undefined ? {} : { top }) });
const glow = (wide: number, ink?: string): Piece => ({ of: "glow", wide, ...(ink === undefined ? {} : { ink }) });
const next: Piece = { of: "send" }, along: Piece = { of: "send", far: true }, dust: Piece = { of: "dust" }, sparks: Piece = { of: "sparks" };
const crack: Piece = { of: "crack" };

/** By card id. The first ten are the deck a run starts with. */
export const ACTS: Readonly<Record<string, Row>> = {
  delve_pick: ["strike", "foe", in_("pick", 1.15)],
  delve_mattock: ["heave", "foe", in_("mattock", 1.55), null, dust],
  delve_chisel: ["tap", "foe", in_("hammer"), in_("chisel", 1.15), next],
  delve_brace: ["brace", "block", in_("shield", 1.35)],
  delve_wall: ["build", "block", in_("stone"), null, wall(3)],
  delve_lamp: ["light", "block", in_("lamp", 1.15), null, glow(2.1)],

  // Edges.
  delve_sledge: ["spin", "foe", in_("maul", 1.7), null, dust],
  delve_adze: ["pry", "foe", in_("adze", 1.25)],
  delve_hatchet: ["throw", "here", in_("hatchet", 1.1), null, { of: "throw", item: in_("hatchet", 1.1), spin: 2 }],
  delve_hammer: ["rap", "foe", in_("hammer", 1.2)],
  delve_crowbar: ["pry", "foe", in_("bar", 1.7), null, dust],
  delve_heirloom: ["strike", "foe", in_("pick", 1.5, I.gold), null, sparks],
  delve_auger: ["bore", "foe", in_("auger", 1.35)],
  delve_drill: ["bore", "foe", in_("drill", 1.1), null, crack],
  delve_scoring: ["pry", "foe", in_("iron", 1.2), null, crack],
  delve_spalling: ["strike", "foe", in_("hammer", 1.55), null, { of: "crack", ink: I.slateLight }],
  delve_cairnhammer: ["rap", "foe", in_("maul", 1.35, I.stone), null, dust],
  delve_walling: ["rap", "foe", in_("hammer", 1.1, I.brass), in_("trowel"), wall(2)],
  delve_mallet: ["rap", "foe", in_("mallet", 1.25), null, glow(1.3, I.gold)],

  // Edges at the whetstone.
  delve_hone: ["hone", "block", in_("pick"), in_("whetstone"), sparks, next],
  delve_drawedge: ["hone", "block", in_("blade", 1.35), in_("whetstone", .8), sparks, next],
  delve_edgeonedge: ["hone", "block", in_("blade", 1.2), in_("blade", 1, I.gold), sparks, next],
  delve_temper: ["rap", "block", in_("hammer"), in_("blade", 1, I.amber), { of: "prop", item: in_("anvil", .9) }, { of: "sparks", ink: I.amber }, along],
  delve_anvil: ["plant", "block", in_("anvil", 1.4), null, { of: "prop", item: in_("anvil", 1.4) }, dust, along],
  delve_mark: ["tap", "block", in_("hammer", .8), in_("chisel", 1, I.gold), { of: "prop", item: in_("slab", .9) }, { of: "sparks", ink: I.gold }, along],

  // Cairns.
  delve_cairn: ["stack", "block", in_("stone", .85), null, cairn(4), along],
  delve_waymark: ["stack", "block", in_("lamp"), null, cairn(3, in_("lamp")), glow(1.8)],
  delve_standing: ["plant", "block", in_("slab", 1.2), null, { of: "prop", item: in_("slab", 1.2) }, dust],
  delve_wedgecairn: ["stack", "block", in_("spike", .8), null, cairn(3, in_("spike", .8)), crack],
  delve_heaped: ["stack", "block", in_("stone", 1.25), null, cairn(6), next],
  delve_guide: ["stack", "block", in_("stone", .8, I.gold), null, cairn(3, in_("stone", .8, I.gold)), next],
  delve_capstone: ["stack", "block", in_("slab", 1), null, cairn(4, in_("slab", 1)), dust, along],
  delve_claimcairn: ["stack", "block", in_("ore", 1.1), null, cairn(3, in_("ore", 1.1))],
  delve_throughstone: ["build", "block", in_("slab", .9), null, wall(2, undefined, I.slateLight)],
  delve_foot: ["plant", "block", in_("stone", 1.9), null, { of: "prop", item: in_("stone", 1.9) }, dust],
  delve_drive: ["tap", "foe", in_("maul", 1.3), in_("spike", 1.1), dust],
  delve_landslide: ["topple", "block", null, null, { of: "fall", what: "stones" }, dust],
  delve_behindstones: ["brace", "block", null, null, cairn(5)],
  delve_counting: ["look", "block", null, in_("tally"), cairn(3)],
  delve_readstones: ["look", "block", in_("lamp", .9), null, cairn(4), along],

  // Walls.
  delve_turf: ["build", "block", in_("turf"), null, wall(2, I.turf)],
  delve_hurdle: ["plant", "block", in_("hurdle", 1.1), null, { of: "prop", item: in_("hurdle", 1.1) }],
  delve_rampart: ["build", "block", in_("stone", 1.35), null, wall(5), dust],
  delve_shalewall: ["build", "block", in_("stone", .9, I.slateDeep), null, wall(3, I.slateDeep), crack],
  delve_fold: ["build", "block", in_("stone", 1.15), null, wall(4, I.slateLight), dust],
  delve_buttress: ["plant", "block", in_("stone", 1.8), null, wall(3), dust],
  delve_gatepost: ["plant", "block", in_("post", 1.1), null, { of: "prop", item: in_("post", 1.1) }, dust],
  delve_tailings: ["gather", "block", in_("spade"), null, wall(2, I.bark), dust],
  delve_rebuild: ["build", "block", in_("stone"), in_("trowel"), wall(4)],
  delve_raisecourse: ["stack", "block", in_("stone", 1.05), null, wall(4)],
  delve_isthatall: ["chin", "block", in_("pick", 1.75), null, dust],
  delve_staggered: ["build", "block", in_("stone", 1.1), null, wall(2), along],
  delve_topple: ["topple", "block", null, null, { of: "fall", what: "wall" }, dust],
  delve_behindwall: ["throw", "block", in_("stone", 1.2), null, { of: "throw", item: in_("stone", 1.2), spin: 1 }, wall(3)],
  delve_getbehind: ["brace", "block", in_("shield", 1.1), null, wall(4)],
  delve_penin: ["plant", "foe", in_("hurdle", 1.2), null, { of: "prop", item: in_("hurdle", 1.2) }, dust],
  delve_door: ["brace", "here", in_("door", 1.1), null, dust],

  // Lights.
  delve_glowworm: ["light", "block", in_("jar", 1.1), null, glow(1.7, I.moss)],
  delve_moonstone: ["light", "block", in_("moonstone", 1.25), null, glow(2.4, I.ice)],
  delve_prospector: ["light", "block", in_("staff", 1.5), null, glow(2), { of: "ore" }],
  delve_lightroom: ["light", "block", in_("lamp", 1.7), null, glow(3.2, I.amber), along],
  delve_noon: ["light", "here", in_("moonstone", 1.4, I.lamp), null, glow(4, I.lamp), { of: "beam" }],
  delve_niche: ["stack", "block", in_("lamp"), null, { of: "wall", high: 3, top: in_("lamp") }, glow(1.8), next],
  delve_mirror: ["plant", "block", in_("mirror", 1.2), null, { of: "prop", item: in_("mirror", 1.2) }, glow(2, I.ice)],
  delve_dazzle: ["flash", "block", in_("lamp", 1.5), null, { of: "beam" }],
  delve_pail: ["flash", "here", in_("pail", 1.2), null, { of: "beam", ink: I.rime }, glow(3, I.rime)],
  delve_ineyes: ["flash", "foe", in_("lamp", 1.25), null, { of: "beam" }],
  delve_cast: ["flash", "block", in_("mirror", 1.05), null, { of: "beam", ink: I.ice }, next],
  delve_eyes: ["look", "here", null, in_("lamp", .8), glow(2.6, I.mantle)],
  delve_flaws: ["look", "block", in_("lamp"), in_("chisel"), { of: "prop", item: in_("slab", 1.1) }, crack],

  // The seam.
  delve_burst: ["heave", "face", in_("maul", 1.6), null, { of: "ore", out: true, many: 9 }, dust],
  delve_lode: ["pry", "face", in_("bar", 1.5), null, { of: "ore", out: true, many: 6 }],
  delve_shake: ["rap", "face", in_("maul", 1.4), null, { of: "ore", many: 5 }, { of: "roof" }, dust],
  delve_follow: ["look", "face", in_("lamp", .9), in_("chisel"), { of: "ore", many: 2 }, next],
  delve_gad: ["tap", "face", in_("maul", 1.35), in_("spike", 1.2), { of: "ore", many: 9 }, dust],
  delve_dowsing: ["brace", "block", in_("ore", 1.2), null, { of: "prop", item: in_("ore", 2.1) }],
  delve_cart: ["topple", "block", null, null, { of: "roll", item: in_("cart", 1.2) }],
  delve_motherlode: ["plant", "block", in_("ore", 2), null, { of: "prop", item: in_("ore", 2) }, dust],
  delve_muffle: ["hone", "block", in_("pick"), in_("cloth", .8), next],
  delve_echo: ["rest", "block", in_("horn", 1.3), null, { of: "call" }, next],
  delve_hush: ["rest", "here", null, null, glow(1.4, I.mantle)],
  delve_ambush: ["heave", "foe", in_("blade", 1.6), null, dust],
  delve_paydirt: ["throw", "here", in_("ore", 1.3), null, { of: "throw", item: in_("ore", 1.3), spin: 1 }],

  // Cracks.
  delve_wedge: ["tap", "foe", in_("hammer"), in_("wedge", 1.15), crack],
  delve_featherplug: ["tap", "block", in_("maul", 1.35), in_("wedge", 1.4), crack, dust],
  delve_runcrack: ["strike", "foe", in_("iron", 1.4), null, crack],
  delve_drillline: ["bore", "block", in_("drill", 1), null, crack, dust],
  delve_split: ["heave", "foe", in_("hatchet", 1.7), null, crack],
  delve_shatter: ["heave", "foe", in_("maul", 1.7), null, { of: "crack", ink: I.rime }, dust],
  delve_brittle: ["heave", "block", in_("bar", 1.4), null, crack, dust],
  delve_faultline: ["pry", "block", in_("bar", 1.4), null, crack],
  delve_freezethaw: ["throw", "block", in_("flask", 1.2), null, { of: "throw", item: in_("flask", 1.2, I.ice), spin: 1 }, { of: "crack", ink: I.ice }],
  delve_bar: ["plant", "block", in_("bar", 1.9), null, { of: "prop", item: in_("bar", 1.9) }],
  delve_holdsplit: ["brace", "block", in_("shield", 1.2), null, { of: "crack", ink: I.slateLight }],

  // The rest.
  delve_swing: ["spin", "block", in_("pick", 1.25), null, next],
  delve_doubleshift: ["spin", "block", in_("mattock", 1.45), in_("pick"), along],
  delve_grain: ["plant", "block", in_("steps"), null, { of: "prop", item: in_("steps") }, along],
  // Never laid: she does this before the first blow of a card that has dug (plan.ts `by`), whose tool stays in her hand.
  delve_grease: ["rub", "here", null, in_("ore", .5, I.gold), { of: "sparks", ink: I.gold }],
  delve_lastjob: ["pat", "block", null, null, { of: "job" }],
  delve_putback: ["thumb", "face", in_("lump"), null, { of: "hole" }, sparks],
  delve_bridge: ["match", "block", in_("match"), null, { of: "burns" }],
  delve_runaway: ["kick", "block", null, null, { of: "roll", item: in_("cart", 1.35), over: true }, dust],
  delve_bone: ["toss", "here", in_("bone", 1.1), null, { of: "toss", item: in_("bone", 1.1) }],
  delve_downstairs: ["floor", "foe", in_("lamp", 1.2), null, dust],
  delve_bothhands: ["both", "foe", in_("pick", 1.3), in_("pick", 1.3), { of: "sparks", ink: I.rime }],
  delve_findgrain: ["pry", "block", in_("spade", 1.2), null, crack],
  delve_gap: ["look", "block", in_("staff", 1.3), null, { of: "prop", item: in_("gap") }, along],
  delve_prop: ["plant", "block", in_("timber", 1.05), null, { of: "prop", item: in_("timber", 1.05) }],
  delve_shim: ["tap", "block", in_("hammer", .8), in_("wedge", .75), next],
  delve_longshift: ["rest", "here", in_("flask", 1.1), null, along],
  delve_kit: ["gather", "block", in_("sack", 1.1), null, along],
  delve_barrow: ["topple", "block", null, null, { of: "roll", item: in_("barrow") }],
  delve_aside: ["gather", "block", in_("cloth", .85, I.scarf), null],
  delve_clear: ["throw", "block", in_("spade", 1.35), null, { of: "throw", item: in_("stone", .8), spin: 1 }, dust],
  delve_rubble: ["gather", "block", in_("stone", 1.1), null, dust],
  delve_wind: ["rest", "here", null, in_("pick"), { of: "call" }],
  delve_spit: ["hone", "here", null, null, { of: "call" }],
  delve_crust: ["throw", "here", in_("bread"), null, { of: "throw", item: in_("bread", .9), spin: 1 }],
  delve_hail: ["throw", "here", in_("stone", .7), null, { of: "throw", item: in_("stone", .7), spin: 1 }],
  delve_salt: ["throw", "block", in_("sack", .8), null, along],
  delve_peg: ["rap", "foe", in_("maul", 1.6, I.wood), null, dust],
  delve_sap: ["heave", "foe", in_("spade", 1.45), null, crack, dust],
  delve_breakguard: ["pry", "foe", in_("hatchet", 1.35), null, sparks],
  delve_weakspot: ["rap", "foe", in_("chisel", 1.4), null, sparks],
  delve_luckyfind: ["strike", "foe", in_("spade", 1.2, I.gold), null, { of: "ore", many: 2 }],
  delve_counterweight: ["spin", "foe", in_("mallet", 1.6, I.slate), null, dust],
  delve_cavein: ["pry", "block", in_("timber", 1), null, { of: "roof" }, dust],
  delve_commission: ["brace", "block", in_("crest", 1.1), null, { of: "sparks", ink: I.gold }],
  delve_digin: ["brace", "block", in_("spade", 1.2), null, wall(1, I.bark), dust],
};

/** A blow at the vein with whatever she has: the cards that dig, on the seam's face. */
const digging = (row: Row): Row => [row[0] === "bore" ? "bore" : "dig", "face", row[2] ?? null, null, { of: "ore" }];

/** Reach past the hand of what she holds, in cells at size 1; every other thing's is a tool's. */
const LENGTH: Readonly<Partial<Record<Held, number>>> = { shield: 4, crest: 4, stone: 4, spike: 7, hurdle: 3, blade: 14, spade: 16, bar: 12, drill: 21, auger: 17, iron: 12, chisel: 10, lump: 3, match: 11 };
/** How far before her each motion does its work on a block: at arm's length of what it builds. */
const BACK: Readonly<Partial<Record<MotionName, number>>> = { build: 17, stack: 17, plant: 16, brace: 12, chin: 14, match: 21, kick: 15, topple: 18, look: 16, pat: 17, gather: 17, tap: 18, rap: 16, heave: 20, strike: 18, pry: 16, bore: 20, light: 4 };

/** A card whose work comes once the whole row has fired (plan.ts `sets`): what she does as it fires. Its row in ACTS is that work. */
export const SETS: Readonly<Record<string, Row>> = {
  delve_burst: ["tap", "face", in_("hammer", 1), in_("wedge", 1.3), sparks],
  delve_runaway: ["plant", "block", in_("cart", 1.35), null, { of: "prop", item: in_("cart", 1.35) }, dust],
};

const made = new Map<string, Move>();
/** The act of a card, or as it digs at the face. A card of no row (a branch's, before its own test has run) is struck as the pick is. */
export function moveOf(card: string, digs = false, sets = false): Move {
  const key = `${card}:${digs}:${sets}`;
  let move = made.get(key);
  if (move === undefined) {
    const own = (sets ? SETS[card] : undefined) ?? ACTS[card] ?? ACTS["delve_pick"]!;
    const [motion, stand, lead = null, off = null, ...pieces] = digs ? digging(own) : own;
    // What drives is the hammer, what lands is the edge it is set to; and whom the floor opens under, she is not beside.
    const end = motion === "tap" ? 10 : motion === "floor" ? 22 : (lead === null ? 2 : (LENGTH[lead.kind] ?? 9)*(lead.size ?? 1));
    move = { motion, stand, lead, off, pieces, back: BACK[motion] ?? 0, length: end, bare: motion === "look" };
    made.set(key, move);
  }
  return move;
}
