// The rules of a fight that the wiki states (wiki/questions.ts, on the pages of the words): a hint or an answer that is not
// true is worse than none (the owner, 5.138). test/walk.test.ts holds what is foretold against what happens, which are one
// code; here the rule itself is held. Every card is made up for it, and the hunter is the test's own (helpers/water.ts): on
// turn 2 it strikes for 4 with Through, on turn 3 for 8 without.

import { expect, it } from "vitest";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import { packWith } from "./helpers/fight.ts";
import type { After, Given } from "./helpers/water.ts";
import { Water, played } from "./helpers/water.ts";

const one = { of: "mine", least: 1, most: 1 } as const;
const foe = { of: "foe", least: 1, most: 1 } as const;
const pack = packWith({
  // Bodies
  wee: { body: [1, 1] },
  big: { body: [5, 5] },
  wall: { body: [0, 6] },
  quick: { body: [2, 2], keywords: [{ kw: "quick" }] },
  gulper: { body: [1, 6], keywords: [{ kw: "gulp", n: 2 }] },
  shoaler: { body: [1, 1], keywords: [{ kw: "shoal" }] },
  riser: { body: [2, 2], cost: { generic: 3, pips: {} }, keywords: [{ kw: "rise" }] },
  low: { body: [1, 2] },
  glass: { body: [2, 1] },
  kid: { body: [4, 4], cost: { generic: 4, pips: {} }, keywords: [{ kw: "young", n: 3 }], rule: ["joins: hit(hunter,1)"] },
  actor: { body: [2, 2], rule: ["act: hit(hunter,1)"] },
  // Those who hear a thing, and hit the hunter for 1
  joiner: { body: [0, 1], rule: ["joins: hit(hunter,1)"] },
  toll: { body: [0, 9], rule: ["sinks yours: hit(hunter,1)"] },
  smoker: { body: [0, 9], rule: ["vents: hit(hunter,1)"] },
  poet: { body: [0, 9], rule: ["trick: hit(hunter,1)"] },
  // Tricks
  still: {},
  sink: { rule: ["cast: sink(aim)"], ask: one },
  lift: { rule: ["cast: lift(aim)"], ask: one },
  jab: { rule: ["cast: hit(aim,2)"], ask: foe },
  goad: { rule: ["cast: strike(aim)"], ask: one },
  sting: { rule: ["cast: sting(aim,3)"], ask: foe },
  dim: { rule: ["cast: dazzle(aim)"], ask: foe },
  flame: { rule: ["cast: vent(2)"] },
  blaze: { rule: ["cast: vent(9)"] },
});
const FIRE = new Water({ hand: ["flame"], food: 2 }, pack).cast("flame").dealt;

type Rule = readonly [says: string, given: Given, does: (w: Water) => unknown, after: After];
const RULES: readonly Rule[] = [
  // ---- food
  ["hers eat before the hunt does", { floor: ["wee"], kin: ["kin-hagfish-1"], food: 2 }, (w) => w.end().end([["wee", "e"]]), { food: 0, floor: ["wee 3/3"] }],
  ["food stays from turn to turn", { food: 4 }, (w) => w.end().end(), { food: 4 }],
  ["one that strikes gulps first, and strikes with it", { floor: ["gulper"], food: 5 }, (w) => w.end([["gulper", "s"]]), { food: 3, dealt: 3 }],
  ["one that eats does not gulp", { floor: ["gulper"], food: 5 }, (w) => w.end([["gulper", "e"]]), { food: 5 - FALL_TUNING.eat, dealt: 0 }],
  ["one that waits or guards does not gulp", { floor: ["gulper", "gulper"], food: 5 }, (w) => w.end([["gulper", "g>h"]]), { food: 5 }],
  ["all that eat have eaten before the first strike", { floor: ["gulper", "wee"], food: 2 }, (w) => w.end([["gulper", "s"], ["wee", "e"]]), { food: 0, dealt: 1, floor: ["gulper 1/6", "wee 3/3"] }],
  ["what sank leaves food, however big it had grown", { floor: ["wee^4"], hand: ["sink"] }, (w) => w.cast("sink", { name: ["wee"] }), { food: 1 }],
  ["a Vent burns what there is", { hand: ["blaze"], food: 2 }, (w) => w.cast("blaze"), { food: 0, dealt: FIRE }],
  ["a Vent with no food is none", { floor: ["smoker"], hand: ["blaze"] }, (w) => w.cast("blaze"), { dealt: 0 }],
  ["a Vent counts once, however much it burns", { floor: ["smoker"], hand: ["flame"], food: 2 }, (w) => w.cast("flame"), { food: 0, dealt: FIRE + 1 }],
  ["no kin blocks a Vent", { hand: ["flame"], food: 2, kin: ["kin-isopod-1"] }, (w) => w.cast("flame"), { dealt: FIRE }],
  // ---- who joins, sinks and comes back
  ["it does what it does as it joins each time it joins", { hand: ["joiner", "lift"] }, (w) => w.cast("joiner").cast("lift", { name: ["joiner"] }).cast("joiner"), { dealt: 2 }],
  ["one that goes back to the hand has not sunk, and loses its growth", { floor: ["toll", "big^3"], hand: ["lift"] }, (w) => w.cast("lift", { name: ["big"] }).cast("big"), { dealt: 0, food: 0, floor: ["toll 0/9", "big 5/5"] }],
  ["one she sinks herself has sunk", { floor: ["toll", "big"], hand: ["sink"] }, (w) => w.cast("sink", { name: ["big"] }), { dealt: 1, spent: ["big", "sink"] }],
  ["growth stays on the floor, damage does not", { floor: ["big^2"] }, (w) => w.end([["big", "g>h"]]).end([["big", "g>h"]]), { floor: [] }],
  ["and one that lives through a strike is whole again", { floor: ["wall"] }, (w) => w.end([["wall", "g>h"]]), { floor: ["wall 0/6"], also: (w) => expect(w.follower("wall").damage).toBe(0) }],
  // ---- strikes and guards
  ["one that struck in her turn strikes again at its end", { floor: ["big"], hand: ["goad"] }, (w) => w.cast("goad", { name: ["big"] }).end([["big", "s"]]), { dealt: 10 }],
  ["a kin that is not tired blocks one striker", { floor: ["wee", "wee"], kin: ["kin-isopod-1"] }, (w) => w.end([["wee", "s"], ["wee", "s"]]), { dealt: 1 }],
  ["and one that blocked in her turn blocks no more at its end", { floor: ["wee", "wee"], hand: ["goad"], kin: ["kin-isopod-1"] }, (w) => w.cast("goad", { name: ["wee"] }).end([["wee", "s"]]), { dealt: 1 }],
  ["what a kin lives through is gone by her next turn, and the hunter's wounds stay", { hand: ["jab", "jab"], kin: ["kin-isopod-1"] }, (w) => { const whole = w.kin; w.cast("jab", { at: "hunter" }).cast("jab", { at: "kin-isopod-1" }); expect(w.kin).not.toEqual(whole); w.end(); expect(w.kin).toEqual(whole); }, { dealt: 2 }],
  ["one guard stops a strike without Through, whatever its size", { floor: ["wee"] }, (w) => { w.end(); w.state.run.hp = w.state.run.maxHp; w.end([["wee", "g>h"]]); }, { hurt: 0 }],
  ["of one with Through a guard takes its toughness and 1 more", { floor: ["wee"] }, (w) => w.end([["wee", "g>h"]]), { hurt: 4 - 1 - 1 }],
  ["and the second its toughness and 2 more", { floor: ["wee", "wee"] }, (w) => w.end([["wee", "g>h"], ["wee", "g>h"]]), { hurt: 0 }],
  ["a guard does not hurt the hunter", { floor: ["big"] }, (w) => w.end([["big", "g>h"]]), { dealt: 0, hurt: 0 }],
  ["a guard stands before one strike of two", { hunt: "twice", floor: ["wall"] }, (w) => w.end().end([["wall", "g>h"]]), { hurt: 4 + 4 }],
  ["a new follower can guard", { hand: ["wall"] }, (w) => w.cast("wall").end([["wall", "g>h"]]), { hurt: 0 }],
  ["Shoal counts all others that strike, and not those that guard", { floor: ["shoaler", "wee", "wall"] }, (w) => w.end([["shoaler", "s"], ["wee", "s"], ["wall", "g>h"]]), { dealt: 1 + 1 + 1 }],
  ["a Quick one strikes as it joins", { hand: ["quick"] }, (w) => w.cast("quick").end([["quick", "s"]]), { dealt: 2 }],
  // ---- up, down and young
  ["what has risen costs 1 less", { floor: ["riser"] }, (w) => w.rise("riser").cast("riser"), { paid: 2 }],
  ["a Young one says nothing until it has eaten enough, and joins then", { hand: ["kid"], food: 9 }, (w) => { w.cast("kid", { young: true }); expect([w.floor, w.dealt]).toEqual([["kid 1/1"], 0]); w.end().end([["kid", "e"]]).end([["kid", "e"]]); }, { dealt: 1, also: (w) => expect(w.follower("kid").young).toBeNull() }],
  ["and strikes in the turn it grows up, for it is not new", { hand: ["kid", "gobble"], food: 3 }, (w) => w.cast("kid", { young: true }).end().cast("gobble", { name: ["kid"] }).end([["kid", "s"]]), { dealt: 1 + 4 }],
  ["one that goes back to the hand is the whole card again", { hand: ["kid", "lift"] }, (w) => w.cast("kid", { young: true }).cast("lift", { name: ["kid"] }).cast("kid"), { floor: ["kid 4/4"] }],
  // ---- marks and ink
  ["Stung 3 is 3, then 2, then 1", { hand: ["sting"] }, (w) => w.cast("sting", { at: "hunter" }).end().end().end().end(), { dealt: 3 + 2 + 1 }],
  ["a second Sting adds to the first", { hand: ["sting"], stung: 2 }, (w) => w.cast("sting", { at: "hunter" }), { also: (w) => expect(w.mark("hunter", "stung")).toBe(5) }],
  ["a Sting can win the fight, before the hunter strikes", { hand: ["sting"], health: 3 }, (w) => w.cast("sting", { at: "hunter" }).end(), { hurt: 0, also: (w) => expect(w.state.screen.screen).toBe("reward") }],
  ["a Dazzled hunter's strike is halved", { hand: ["dim"] }, (w) => w.cast("dim", { at: "hunter" }).end(), { hurt: 2 }],
  ["a Dazzled kin does not block", { floor: ["big"], hand: ["dim"], kin: ["kin-isopod-1"] }, (w) => w.cast("dim", { at: "kin-isopod-1" }).end([["big", "s"]]), { dealt: 5 }],
  ["an ink costs the card alone, and is no trick played", { floor: ["poet"], hand: ["still"] }, (w) => w.ink("still:g"), { paid: 0, hurt: 0, dealt: 0, spent: ["still"] }],
  ["a trick that happens twice is played once", { floor: ["poet"], hand: ["same-again", "still"] }, (w) => w.cast("same-again").cast("still"), { dealt: 2 }],
  ["the second ink of a fight takes two cards", { hand: ["still", "wee", "big"] }, (w) => { w.ink("still:g").end(); expect(() => w.ink("wee:g")).toThrow("refused"); w.ink("wee:g", "big:g"); }, { spent: ["big", "still", "wee"] }],
  ["a ghost guards, and leaves no food", { hand: ["still", "sink"] }, (w) => w.ink("still:d").cast("sink", { name: ["ghost"] }), { floor: [], food: 0 }],
  // ---- mana, sources and the deck
  ["a source gives its mana as it is laid", { hand: ["source-glow"] }, (w) => w.cast("source-glow"), { paid: -1 }],
  ["she is dealt a source while her deck has one", { deck: ["still", "still", "still", "source-heat"] }, (w) => w.end(), { hand: ["source-heat", "still"] }],
  ["mana she did not spend is gone", { mana: { any: 5 } }, (w) => w.take({ t: "endTurn", payload: "" }), { also: (w) => expect(w.s.mana.any).toBe(0) }],
  ["her spent pile becomes her deck", { deck: [], spent: ["still", "wee"] }, (w) => w.end(), { hand: ["still", "wee"], spent: [] }],
];
it.each(RULES)("%s", (_says, given, does, after) => {
  const { is, said } = played([given, does, after], pack);
  expect(is).toEqual(said);
});

const NOT: readonly (readonly [says: string, given: Given, does: (w: Water) => unknown])[] = [
  ["strike and guard", { floor: ["wee"] }, (w) => w.end([["wee", "s>h"]])],
  ["eat and guard", { floor: ["wee"], food: 2 }, (w) => w.end([["wee", "e>h"]])],
  ["eat where there is no food", { floor: ["wee"] }, (w) => w.end([["wee", "e"]])],
  ["strike as it joins", { hand: ["wee"] }, (w) => w.cast("wee").end([["wee", "s"]])],
  ["strike as it joins again", { floor: ["wee"], hand: ["lift"] }, (w) => w.cast("lift", { name: ["wee"] }).cast("wee").end([["wee", "s"]])],
  ["rise as it joins", { hand: ["riser"] }, (w) => w.cast("riser").rise("riser")],
  ["Act as it joins", { hand: ["actor"] }, (w) => w.cast("actor").act("actor")],
  ["Act twice", { floor: ["actor"] }, (w) => w.act("actor").act("actor")],
  ["Act and strike", { floor: ["actor"] }, (w) => w.act("actor").end([["actor", "s"]])],
  ["strike a kin", { floor: ["wee"], kin: ["kin-squid-1"] }, (w) => w.end([["wee", "s>kin-squid-1"]])],
];
it.each(NOT)("no follower can %s", (_says, given, does) => {
  expect(() => does(new Water(given, pack))).toThrow("refused");
});
it("she inks once a turn", () => {
  expect(() => new Water({ hand: ["still", "wee", "big"] }, pack).ink("still:g").ink("wee:g", "big:g")).toThrow("refused");
});
it("a kin blocks the biggest it sinks and outlives, else one it outlives, else one it takes with it", () => {
  /** Who is left on both sides once all of them have struck. */
  const left = (...floor: readonly string[]): readonly string[] => {
    const w = new Water({ floor, kin: ["kin-squid-1"] }, pack).end(floor.map((k) => [k, "s"]));
    return [...w.floor, ...w.kin].map((x) => x.split(" ")[0]!);
  };
  expect(left("wee", "low", "big")).toEqual(["wee", "big", "kin-squid-1"]);
  expect(left("wall", "glass", "big")).toEqual(["wall", "glass", "big", "kin-squid-1"]);
  expect(left("glass", "big")).toEqual(["big"]);
});
