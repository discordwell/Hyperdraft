// Three packs that stood before The King's hall (2026-12-23, asked for so: a way to set out at the last fight, with a deck a
// run really came there with). Each is a whole run's of the strongest test player's, on Hard, as it went in to him: its
// cards by tier, its keepsakes, the keepers' things it had won and its gold. Her health is what such a run has there now
// that he hits harder, or what this one had where that was less. The records hold no ore, so she has none. Nothing here is
// dealt in a run.

import type { DelveArchetype } from "../mechanics/types.ts";
import type { Piece } from "./kit.ts";

export type KingDeck = {
  readonly id: string;
  /** Its kind of deck (deck-kinds.ts), whose name it goes by. */
  readonly kind: DelveArchetype;
  /** Its cards, a plus after one for each raise. */
  readonly cards: readonly string[];
  readonly keepsakes: readonly string[];
  /** The keepers' things it had taken from them. */
  readonly kit: readonly Piece[];
  /** The fights of the last act it had been in, by their numbers (act3/fights.ts). */
  readonly fought: readonly number[];
  readonly gold: number;
  readonly health: number;
  /** The three of its cards it is shown by. */
  readonly shows: readonly [string, string, string];
};

export const KING_DECKS: readonly KingDeck[] = [
  {
    id: "walls",
    kind: "mason",
    // prettier-ignore
    cards: [
      "behindstones", "behindwall+", "brace++", "brace++", "crust+++", "faultline", "fold+++", "foot+++", "guide++", "hail++", "penin", "prop",
      "rampart", "rubble", "scoring++", "shim++", "shim+++", "staggered", "turf", "wall+++",
    ],
    keepsakes: ["saddle", "hobnails", "sunstone", "dovetail", "crook", "frostwedge"],
    kit: [],
    fought: [16, 301],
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
    fought: [17, 19, 301, 306],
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
      "moonstone+", "muffle+++", "penin++", "rampart", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble", "rubble",
      "sap+++", "shim+", "split", "split+", "wall+++",
    ],
    keepsakes: ["ropebell", "heavypack", "splitting", "saddle", "doublehook", "toll", "loudhammer"],
    kit: ["warmth", "colour"],
    fought: [17, 19, 301, 306],
    gold: 205,
    health: 30,
    shows: ["featherplug++", "freezethaw+++", "sap+++"],
  },
];
