// The owner's eight cards, coupled: each has his words on it, and does what they say.

import { describe, expect, it } from "vitest";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { card } from "../content/keys.ts";
import type { CardKey } from "../content/keys.ts";
import { OWNER_WORDS } from "../mechanics/train/cards.ts";
import type { Held, Setting } from "./helpers/scene.ts";
import { scene } from "./helpers/scene.ts";

const FAR = 200;
/** What there is to see once the train has activated as the next turn opens. */
const pass = (cars: readonly Held[], o: Setting = {}) => {
  const s = scene({ ...o, cars }).end();
  return { ...s, dealt: FAR - s.foes[0]! };
};
const HIT = pass(["headbutt"]).dealt;

const DOES: Readonly<Record<string, () => readonly [seen: unknown, his: unknown]>> = {
  coal_shovel: () => [pass(["coal_shovel"]).heat, 3],
  steam_hammer: () => [[3, 1].map((heat) => { const s = pass(["steam_hammer"], { heat }); return [s.heat, s.dealt]; }), [[1, 16], [1, 0]]],
  salvage_crew: () => [pass(["headbutt", "brace", "salvage_crew"]).hand.length, pass(["headbutt", "brace"]).hand.length + 1],
  double_shift: () => [pass(["coal_shovel", "double_shift"]).heat, 2 * 3],
  dead_mans_switch: () => [scene({ cars: ["coal_shovel", "coal_shovel", "dead_mans_switch"], hand: ["loose_coupling"] }).play("loose_coupling").heat, 2 * 3],
  runaway_boiler: () => { const s = pass(["runaway_boiler"], { heat: 10 }); return [[s.heat, s.health - s.end().health], [20, 4]]; },
  dining_car: () => [pass(["dining_car"]).energy, pass(["brace"]).energy + 1],
  coupling_rod: () => { const s = pass(["headbutt", "coupling_rod", "coal_shovel"]); return [[s.train, s.dealt, s.heat], [["coal_shovel", "coupling_rod", "headbutt"], 2 * HIT, 3]]; },
};

// A promise, 14: rules.json names it by this file and title.
describe("promise 14: each of the owner's eight does what his words say when coupled", () => {
  it.each(Object.entries(OWNER_WORDS))("%s: %s", (key, words) => {
    expect(cardTextAt({ game, combat: null }, game.content.cards[card(key as CardKey)]!, 0)).toMatch(new RegExp(`ouple(?: for \\d)?: ${words}$`));
    const [seen, his] = DOES[key]!();
    expect(seen).toEqual(his);
  });

  // It swapped nothing at an end of the train.
  it("and a Coupling Rod at the front swaps the two behind it, and each still has its turn", () => {
    const s = pass(["coupling_rod", "brace", "headbutt"]);
    expect([s.train, s.dealt, s.block]).toEqual([["coupling_rod", "headbutt", "brace"], 2 * HIT, 2 * pass(["brace"]).block]);
  });
});
