// What the coast gives up: the three lanterns a run starts with, and what is found along it.

import type { Op, RelicDef } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { sweep, block, draw, oil } from "./cards/kit.ts";

function relic(key: string, name: string, rarity: RelicDef["rarity"], passives: RelicDef["passives"]): RelicDef {
  return { id: relicId(`moth_${key}`), name, rarity, passives };
}
const first = (...effect: Op[]): RelicDef["passives"] => ({ statics: [], triggers: [{ on: "turnStart", when: { cond: "turnIs", turn: 1 }, effect }] });
export const lanterns = [
  relic("jar", "Oil Jar", "rare", { statics: [{ mod: "energyCarry", cap: 10 }], triggers: [] }),
  relic("flint", "Twin Flint", "rare", first(oil(1), draw(2))),
  relic("coal", "Hot Coals", "rare", { statics: [], triggers: [{ on: "turnStart", when: { cond: "compare", of: { count: "exhausted" }, atLeast: 2 }, effect: [oil(1)] }] }),
];
export const relics = [
  ...lanterns,
  relic("shell", "Limpet", "common", first(block(10))),
  relic("kite", "Paper Kite", "common", first(draw(2))),
  relic("wick", "Dry Wick", "common", first(oil(1))),
  relic("flame", "Blue Flame", "uncommon", first({ op: "gainGrit", n: 2 })),
  relic("tide", "Rip Tide", "uncommon", first(sweep(9))),
  relic("star", "North Star", "boss", { statics: [{ mod: "energyPerTurn", delta: 1 }], triggers: [] }),
  relic("crown", "Coral Crown", "boss", first({ op: "gainGrit", n: 4 })),
  relic("coat", "Storm Glass", "boss", { statics: [], triggers: [{ on: "turnStart", when: null, effect: [block(5)] }] }),
  relic("chart", "Star Chart", "boss", { statics: [], triggers: [{ on: "turnStart", when: null, effect: [draw(2)] }] }),
];
