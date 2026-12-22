// The fight a seventh is tried in: her floor is full from the first moment, three of the six are fry, and there is mana for
// every card in the hand.

import type { Flow } from "./rule.ts";
import "./cards.ts";
import { HAGFISH, SQUID, fightOf } from "../base/plain.ts";

/** What there is to spend each turn, with no source to lay. */
export const MANA = { glow: 14, drift: 9, heat: 7 } as const;

export function start(): Flow {
  const f: Flow = fightOf({
    key: "seventh",
    hand: ["krill", "krill", "sea-lily", "king-crab", "herring-ball", "nautilus", "orange-roughy", "the-bloom"],
    deck: ["little-fry", "krill", "hatchetfish", "king-crab", "little-fry", "herring-ball", "krill", "rockfish", "sea-lily", "the-bloom", "brittle-star", "little-fry"],
    sources: [],
    floor: ["bosun", "grenadier", "brittle-star", "fry", "fry", "fry"],
    maren: [42, 46],
    hunter: { name: "The Biggest", art: "biggest", hp: 48, strikes: [8, 6, 12, 9, 16, 12, 22, 16, 30] },
    arrivals: [
      [{ ...SQUID, moves: ["strike", "wait"] }, { ...SQUID, moves: ["wait", "strike"] }],
      [],
      [{ ...HAGFISH, moves: ["strike", "wait"] }],
      [{ ...SQUID, moves: ["strike"] }],
    ],
    food: 2,
    x: { times: {}, bloom: 0, nests: {}, rises: [] },
  });
  f.mana = { ...MANA };
  f.fish.forEach((x, i) => (f.x.nests[x.id] = i));
  return f;
}
/** As her turn starts. */
export const opening = (f: Flow): Flow => ({ ...f, mana: { ...MANA }, x: { ...f.x, bloom: 0 } });
