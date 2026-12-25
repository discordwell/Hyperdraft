// Three packs that stood before a boss (2026-12-23, asked for so: a way to set out at the last fight, with a deck a run
// really came there with; every new boss has such a page since 2026-12-24). Each is a whole run's of the strongest test
// player's, on Hard, as it went in to him: its cards by tier, its keepsakes, the keepers' things it had won and its gold. Her
// health before The King is what such a run has there now that he hits harder, or what this one had where that was less. The
// records hold no ore, so she has none. Nothing here is dealt in a run.

import type { DelveArchetype } from "../mechanics/types.ts";
import type { Piece } from "./kit.ts";

export type BossDeck = {
  readonly id: string;
  /** Its kind of deck (deck-kinds.ts), whose name it goes by. */
  readonly kind: DelveArchetype;
  /** Its cards, a plus after one for each raise. */
  readonly cards: readonly string[];
  readonly keepsakes: readonly string[];
  /** The keepers' things it had taken from them. */
  readonly kit: readonly Piece[];
  /** The fights of his act it had been in before him. */
  readonly fought: readonly string[];
  readonly gold: number;
  readonly health: number;
  /** The three of its cards it is shown by. */
  readonly shows: readonly [string, string, string];
};

/** Before The King, whichever way he comes. */
export const KING_DECKS: readonly BossDeck[] = [
  {
    id: "walls",
    kind: "mason",
    // prettier-ignore
    cards: [
      "behindstones", "behindwall+", "brace++", "brace++", "crust+++", "faultline", "fold+++", "foot+++", "counting++", "sledge++", "hurdle", "prop",
      "rampart", "rubble", "scoring++", "shim++", "shim+++", "staggered", "turf", "wall+++",
    ],
    keepsakes: ["saddle", "hobnails", "sunstone", "dovetail", "crook", "frostwedge"],
    kit: [],
    fought: ["delve_fight_16", "delve_fight_301"],
    gold: 10,
    health: 60,
    shows: ["wall+++", "foot+++", "fold+++"],
  },
  {
    id: "light",
    kind: "lamplight",
    // prettier-ignore
    cards: [
      "brace", "brace+", "brace++", "cast++", "chisel+++", "commission+++", "dazzle+++", "getbehind++", "lamp", "lightroom", "lightroom",
      "lightroom++", "longshift", "mirror+", "peg+", "prospector++", "readstones+++", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble",
      "rubble", "rubble", "rubble", "shim+", "tailings", "turf++", "wall+++",
    ],
    keepsakes: ["saltpouch", "heavypack", "colours", "heavyhammer", "everlit", "hobnails"],
    kit: ["warmth", "colour"],
    fought: ["delve_fight_17", "delve_fight_19", "delve_fight_301", "delve_fight_306"],
    gold: 116,
    health: 45,
    shows: ["dazzle+++", "commission+++", "readstones+++"],
  },
  {
    id: "cracks",
    kind: "quarry",
    // prettier-ignore
    cards: [
      "brace++", "brace+++", "chisel+++", "featherplug++", "featherplug++", "freezethaw+++", "grain++", "holdsplit", "hurdle", "hush", "mattock+++",
      "moonstone+", "muffle+++", "hurdle++", "rampart", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble",
      "sap+++", "shim+", "split", "split+", "wall+++",
    ],
    keepsakes: ["ropebell", "heavypack", "splitting", "saddle", "doublehook", "toll", "loudhammer"],
    kit: ["warmth", "colour"],
    fought: ["delve_fight_17", "delve_fight_19", "delve_fight_301", "delve_fight_306"],
    gold: 205,
    health: 30,
    shows: ["featherplug++", "freezethaw+++", "sap+++"],
  },
];

/** Before a boss of Act 1: what a run came to The Great Tor with. */
export const ACT_ONE_DECKS: readonly BossDeck[] = [
  {
    id: "walls",
    kind: "mason",
    cards: ["brace", "brace", "brace", "chisel+", "fold", "hurdle", "hush", "mattock+", "pick+", "pick+", "pick+", "rubble", "wall+", "wall+"],
    keepsakes: ["hobnails"],
    kit: [],
    fought: ["delve_a1_open_rocks", "delve_a1_mid_bear", "delve_fight_6"],
    gold: 60,
    health: 70,
    shows: ["wall+", "fold", "hurdle"],
  },
  {
    id: "light",
    kind: "lamplight",
    // prettier-ignore
    cards: [
      "brace+", "brace+", "brace+", "cast", "chisel+", "glowworm", "glowworm+", "hurdle", "lamp+", "lightroom", "mattock+", "pick+", "pick+", "rampart",
      "rubble", "wall+",
    ],
    keepsakes: ["ropebell", "splitting"],
    kit: [],
    fought: ["delve_fight_1", "delve_a1_ring", "delve_a1_mid_cave", "delve_fight_6"],
    gold: 117,
    health: 70,
    shows: ["lamp+", "glowworm+", "lightroom"],
  },
  {
    id: "cracks",
    kind: "quarry",
    // prettier-ignore
    cards: [
      "brace+", "brace+", "brace+", "burst", "chisel+", "drill", "drill+", "featherplug+", "getbehind", "hurdle", "mattock+", "pick+", "pick+", "pick+",
      "rubble", "wall+",
    ],
    keepsakes: ["loudhammer"],
    kit: [],
    fought: ["delve_a1_open_rocks", "delve_a1_tinker", "delve_a1_mid_cave", "delve_a1_ring"],
    gold: 105,
    health: 70,
    shows: ["featherplug+", "drill+", "chisel+"],
  },
];

/** Before a boss of Act 2: what a run came to The Mason with. */
export const ACT_TWO_DECKS: readonly BossDeck[] = [
  {
    id: "walls",
    kind: "mason",
    // prettier-ignore
    cards: [
      "brace", "brace", "brace+", "cavein", "chisel++", "crust", "gap", "lamp", "lightroom", "peg+", "pick++", "pick++", "gatepost+",
      "rampart+", "rebuild+", "rubble", "spit", "throughstone++", "wall++", "walling++",
    ],
    keepsakes: ["colours", "sunstone"],
    kit: [],
    fought: ["delve_fight_10", "delve_a2_lamp"],
    gold: 42,
    health: 65,
    shows: ["wall++", "rampart+", "walling++"],
  },
  {
    id: "light",
    kind: "lamplight",
    // prettier-ignore
    cards: [
      "brace", "brace+", "brace++", "chisel++", "dazzle++", "doubleshift", "doubleshift+", "glowworm+", "grain++", "lamp", "lamp", "lightroom",
      "mattock++", "pick++", "pick++", "prospector", "rubble", "shim", "wall++", "aside",
    ],
    keepsakes: ["saltpouch", "doublehook", "vest", "tooth", "coldchisel"],
    kit: [],
    fought: ["delve_fight_8", "delve_a2_foreman", "delve_a2_lamp", "delve_fight_13"],
    gold: 80,
    health: 70,
    shows: ["lamp", "dazzle++", "glowworm+"],
  },
  {
    id: "cairns",
    kind: "cairn",
    // prettier-ignore
    cards: [
      "brace", "brace", "brace++", "capstone++", "chisel++", "claimcairn+", "counting+", "drive", "lamp", "landslide", "landslide", "mattock++",
      "peg", "pick++", "pick++", "prop++", "readstones++", "rubble", "spit", "wall++", "wall++", "wedgecairn", "wedgecairn+",
    ],
    keepsakes: ["crackedbell", "masonplumb", "pocketmirror", "saltpouch"],
    kit: [],
    fought: ["delve_fight_11", "delve_a2_foreman", "delve_a2_lamp", "delve_fight_13"],
    gold: 155,
    health: 61,
    shows: ["capstone++", "wedgecairn+", "drive"],
  },
];
