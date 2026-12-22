// The fight the guests are tried in: three to ride on, at once; mana for all but one of the hand; a strike too heavy for any one of
// them, so that a host sinks in a guard early and its guests swim on.

import { HAGFISH, SQUID, fightOf } from "../base/plain.ts";
import type { GuestFight } from "./rule.ts";
import { NONE_ABOARD } from "./rule.ts";

export const start = (): GuestFight => fightOf({
  key: "guests",
  hand: ["pilotfish", "tongue-louse", "fire-urchin", "cloak-anemone", "anglers-mate", "deep-mantis-shrimp"],
  deck: ["bosun", "tongue-louse", "scraps", "pilotfish", "rockfish", "fire-urchin", "anglers-mate", "nip", "cloak-anemone", "deep-mantis-shrimp", "tongue-louse", "bosun"],
  sources: ["source-glow", "source-glow", "source-drift", "source-drift", "source-heat", "source-heat", "source-heat"],
  floor: ["bosun", "rockfish", "fry"],
  maren: [42, 46],
  hunter: { name: "The Biggest", art: "biggest", hp: 70, strikes: [9, 5, 11, 6, 14, 7, 16, 9, 20] },
  arrivals: [
    [{ ...SQUID, moves: ["strike"] }, { ...HAGFISH, moves: ["wait", "strike"] }],
    [],
    [],
    [{ ...SQUID, moves: ["strike", "wait"] }],
    [],
    [{ ...HAGFISH, moves: ["strike", "wait"] }],
  ],
  food: 4,
  x: NONE_ABOARD,
});
