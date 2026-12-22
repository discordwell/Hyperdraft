// The fight the ink is tried in: a heavy strike with three small kin beside it, then a lighter one, then heavier; so that
// each cloud is once the right one, and no one of them always.

import type { InkFight } from "./rule.ts";
import { NO_INK } from "./rule.ts";
import { HAGFISH, SQUID, fightOf } from "../base/plain.ts";

export const start = (): InkFight => fightOf({
  key: "ink",
  hand: ["source-drift", "orange-roughy", "jet", "king-crab", "rockfish", "krill"],
  deck: ["nip", "grenadier", "source-glow", "hot-light", "brittle-star", "krill", "source-heat", "hatchetfish", "jet", "sea-pigs", "scraps", "rockfish"],
  sources: ["source-glow", "source-glow", "source-drift", "source-heat"],
  floor: ["bosun", "hatchetfish"],
  maren: [28, 46],
  hunter: { name: "The Biggest", art: "biggest", hp: 90, strikes: [14, 7, 20, 9, 26, 12, 32, 15, 38] },
  arrivals: [
    [{ ...SQUID, moves: ["strike", "wait"] }, { ...SQUID, moves: ["strike", "wait"] }, { ...SQUID, moves: ["strike"] }],
    [{ ...HAGFISH, moves: ["strike", "wait"] }],
    [{ ...SQUID, moves: ["strike"] }, { ...SQUID, moves: ["strike", "wait"] }],
    [{ ...HAGFISH, moves: ["wait", "strike"] }],
    [{ ...SQUID, moves: ["strike"] }, { ...SQUID, moves: ["strike"] }, { ...SQUID, moves: ["wait", "strike"] }],
    [],
  ],
  food: 3,
  x: NO_INK,
});
