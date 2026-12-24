// END TURN in its order, and a strike made in the middle of her turn.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { strikeNow } from "../mechanics/fall/round.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState } from "../mechanics/types.ts";
import { edit, endTurn, fallIn, packWith } from "./helpers/fight.ts";
import type { Stage, TestCard, TestHunt } from "./helpers/hunt.ts";
import { eat, foeAt, follower, stage, standing, strike, toldIn, wait, withCards, withHunt } from "./helpers/hunt.ts";
import { Water } from "./helpers/water.ts";

const at = (h: TestHunt, o: Stage, cards: Readonly<Record<string, TestCard>> = {}): readonly [Game, GameState] => {
  const g = withCards(withHunt(game, h), cards);
  return [g, stage(g, o)];
};
const body = (power: number, toughness: number, more: object = {}) => ({ power, toughness, ...more });
const card = (key: string, c: TestCard) => ({ power: c.power, toughness: c.toughness, key });
const inTurn = (g: Game, s: GameState, does: (es: EncSim, s: FallState) => void): GameState => edit(g, s, (es) => does(es, fallOf(es)!));
/** What the hunter lost in the step. */
const hurt = (g: Game, s: GameState, text: string): number => foeAt(g, s, 0)!.hp - (foeAt(g, endTurn(g, s, text).state, 0)?.hp ?? 0);

describe("the strikes of a round", () => {
  it("one that sinks before its strike does not strike", () => {
    const killer: TestCard = { power: 2, toughness: 3, rule: ["hurts once: sink(small_other)"] };
    const [g, s] = at({}, { floor: [card("killer", killer), body(5, 1), body(4, 4)] }, { killer });
    // The first strike sinks the 5/1, which struck for nothing.
    const after = endTurn(g, s, "1:s,2:s,3:s");
    expect([toldIn(after.events).filter((t) => t.ev === "strike").map((t) => t.n), standing(g, after.state)]).toEqual([[2, 4], [1, 3]]);
  });

  it("one that joins by an earlier strike does not strike this turn", () => {
    const caller: TestCard = { power: 2, toughness: 3, rule: ["hurts: fry(1)"] };
    const [g, s] = at({}, { floor: [card("caller", caller), body(4, 4)] }, { caller });
    const after = endTurn(g, s, "1:s,2:s").state;
    expect([200 - foeAt(g, after, 0)!.hp, standing(g, after).length]).toEqual([6, 3]);
  });

  it("one that leaves the floor as it is hit leaves unhurt, with nothing sunk, whether it struck or guarded", () => {
    const slips: TestCard = { power: 2, toughness: 1, rule: ["struck: lift(me)"] };
    const h: TestHunt = { kin: { wall: { power: 5, toughness: 9, moves: [[strike(5)]] } }, comes: { 2: ["wall"] } };
    const [g, s] = at(h, { floor: [card("slips", slips)] }, { slips });
    for (const text of ["1:s", `1:g>${foeAt(g, s, 1)!.uid}`]) {
      const after = endTurn(g, s, text);
      expect([text, standing(g, after.state), toldIn(after.events).some((t) => t.ev === "sink"), fallIn(g, after.state).fall]).toEqual([text, [], false, 0]);
    }
  });

  it("a strike is as strong as its striker is when it lands", () => {
    const first: TestCard = { power: 2, toughness: 3, rule: ["hurts: grow(big_other,3)"] };
    const [g, s] = at({}, { floor: [card("first", first), body(4, 4)] }, { first });
    expect(hurt(g, s, "1:s,2:s")).toBe(2 + 7);
  });

  it("Shoal counts everyone who set out, and Gulp eats before each strike", () => {
    const shoal: TestCard = { power: 1, toughness: 1, keywords: [{ kw: "shoal" }] };
    const gulper: TestCard = { power: 1, toughness: 4, keywords: [{ kw: "gulp", n: 2 }], rule: ["static strikes: 2"] };
    const [g, s] = at({}, { fall: 3, floor: [card("shoal", shoal), body(0, 2), card("gulper", gulper)] }, { shoal, gulper });
    // 1 and 2 for the two beside it; then 1 and 2 eaten, then 1 and 3 eaten.
    expect([hurt(g, s, "1:s,2:s,3:s"), fallIn(g, endTurn(g, s, "1:s,2:s,3:s").state).fall]).toEqual([3 + 3 + 4, 0]);
  });

  it("Shoal counts those that struck earlier this turn, one that has sunk since too, each once", () => {
    const g = packWith({ shoaler: { body: [1, 9], keywords: [{ kw: "shoal" }] }, other: { body: [1, 9] }, go: { rule: ["cast: strike(aim)"], ask: { of: "mine", least: 1, most: 1 } }, drown: { rule: ["cast: sink(aim)"], ask: { of: "mine", least: 1, most: 1 } } });
    const w = new Water({ floor: ["shoaler", "other"], hand: ["go", "go", "drown"] }, g).cast("go", { name: ["other"] }).cast("go", { name: ["shoaler"] });
    expect(w.dealt).toBe(1 + 2);
    expect(w.cast("drown", { name: ["other"] }).end([["shoaler", "s"]]).dealt).toBe(3 + 2);
  });

  it("a striker is tapped and guards nothing; one that can strike and still guard does both", () => {
    const wake: TestCard = { power: 3, toughness: 9, rule: ["static host_wake: 1"] };
    const h: TestHunt = { turns: [[wait], [strike(5, "heavy")]] };
    const [g, s] = at(h, { floor: [card("wake", wake)] }, { wake });
    const after = endTurn(g, s, "1:s>h").state;
    expect([200 - foeAt(g, after, 0)!.hp, s.run.hp - after.run.hp]).toEqual([3, 0]);
    const [g2, s2] = at(h, { floor: [body(3, 9)] });
    expect(() => endTurn(g2, s2, "1:s>h")).toThrow();
    expect(s2.run.hp - endTurn(g2, s2, "1:s").state.run.hp).toBe(5);
  });
});

describe("the keepsakes that change a round", () => {
  const wall: TestHunt = { kin: { wall: { power: 1, toughness: 8 } }, comes: { 2: ["wall"] } };

  it("Sea Glass: nothing blocks two who strike together, and one alone is blocked", () => {
    const [g, s] = at(wall, { keepsakes: ["sea_glass"], floor: [body(2, 2), body(2, 2)] });
    expect([hurt(g, s, "1:s,2:s"), hurt(g, s, "1:s")]).toEqual([4, 0]);
  });

  it("Sword Tip: the first to strike has Through and 2 more for each turn of the fight, and only the first", () => {
    const [g, s] = at({ kin: { wall: { power: 5, toughness: 3 } }, comes: { 2: ["wall"] } }, { keepsakes: ["bill_chip"], floor: [body(5, 5), body(1, 5)] });
    // Alone: 5 and 4, past a toughness of 3 and 1 more. Beside another: the wall meets the small one, and 9 lands whole.
    expect([hurt(g, s, "1:s"), hurt(g, s, "1:s,2:s")]).toEqual([5, 9]);
  });

  it("Gizzard Stone: those that guard or eat gulp too, after the strikers, and one with no Gulp gulps 1", () => {
    const gulper: TestCard = { power: 1, toughness: 1, keywords: [{ kw: "gulp", n: 2 }] };
    const h: TestHunt = { turns: [[wait], [strike(1, "heavy")]] };
    const [g, s] = at(h, { fall: 5, keepsakes: ["gizzard_stone"], floor: [card("gulper", gulper), card("gulper", gulper), body(1, 1)] }, { gulper });
    const after = endTurn(g, s, "1:g>h,2:s,3:g>h").state;
    expect([1, 2, 3].map((id) => follower(g, after, id)?.growth)).toEqual([2, 2, 1]);
  });
});

describe("the rest of the turn's end", () => {
  it("those told to eat eat two each, in the order they were told to, while there is food", () => {
    const [g, s] = at({}, { fall: 3, floor: [body(1, 1), body(1, 1), body(1, 1)] });
    const grown = (text: string): readonly number[] => [1, 2, 3].map((id) => follower(g, endTurn(g, s, text).state, id)!.growth);
    expect([grown("1:e,2:e,3:e"), grown("3:e,1:e,2:e")]).toEqual([[2, 1, 0], [1, 0, 2]]);
  });

  it("strikers strike, and gulp, in the order they were sent, whichever joined first", () => {
    // Regression (the first stranger's run, 2026-12-23): five guesses at the order, all wrong. It was the order they had joined.
    const gulper: TestCard = { power: 1, toughness: 9, keywords: [{ kw: "gulp", n: 2 }] };
    const [g, s] = at({ turns: [[wait], [strike(1, "heavy")]] }, { fall: 3, floor: [card("gulper", gulper), body(3, 3), card("gulper", gulper)] }, { gulper });
    const struck = (text: string): readonly number[] => toldIn(endTurn(g, s, text).events).flatMap((t) => (t.ev === "strike" ? [t.n] : []));
    // Each lands 1 and what it has just eaten: the first of the two has 2 of the 3 food.
    expect([struck("1:s,2:s,3:s"), struck("3:s,2:s,1:s"), struck("2:s,3:s,1:s")]).toEqual([[3, 3, 2], [3, 3, 2], [3, 3, 2]]);
    const grown = (text: string): readonly number[] => [1, 3].map((id) => follower(g, endTurn(g, s, text).state, id)!.growth);
    expect([grown("1:s,2:s,3:s"), grown("3:s,2:s,1:s")]).toEqual([[2, 1], [1, 2]]);
  });

  it("the mana she did not spend is gone, and nothing is asked while the hunt acts", () => {
    const seer: TestCard = { power: 1, toughness: 9, rule: ["struck: look(3)", "ends: look(3)"] };
    const [g, s] = at({ turns: [[wait], [strike(2, "heavy")]] }, { floor: [card("seer", seer)] }, { seer });
    const after = endTurn(g, inTurn(g, s, (_, f) => void (f.mana.any = 5)), "1:g>h").state;
    if (after.screen.screen !== "encounter") throw new Error("the fight goes on");
    expect([after.screen.enc.turn, after.screen.enc.pending, fallIn(g, after).mana.any]).toEqual([3, null, 0]);
  });

  it("a hunter that falls to its Sting loses the fight before it strikes", () => {
    const [g, s] = at({ health: 3, turns: [[wait], [strike(99, "heavy")]] }, { foes: { 0: { stung: 3 } } });
    const after = endTurn(g, s).state;
    expect([after.screen.screen === "encounter", after.run.hp]).toEqual([false, s.run.hp]);
  });

  it("the kin sink to their Sting before they act, and leave their food", () => {
    const h: TestHunt = { kin: { biter: { power: 4, toughness: 2, moves: [[strike(4)], [eat(1)]] } }, comes: { 2: ["biter"] } };
    const [g, s] = at(h, { foes: { 1: { stung: 2 } } });
    const after = endTurn(g, s).state;
    expect([after.run.hp, foeAt(g, after, 1), fallIn(g, after).fall]).toEqual([s.run.hp, null, 2]);
  });
});

describe("a strike made now", () => {
  const wall: TestHunt = { kin: { wall: { power: 1, toughness: 8 } }, comes: { 2: ["wall"] } };

  it("a kin blocks once a turn, for it as much as for one at the end", () => {
    const [g, s] = at(wall, { floor: [body(3, 5), body(2, 5)] });
    const after = inTurn(g, s, (es, f) => strikeNow(es, f, f.followers[0]!, { by: "rule", key: "test" }));
    expect([foeAt(g, after, 0)!.hp, foeAt(g, after, 1)!.hp]).toEqual([200, 5]);
    // It is not tapped by it, and nothing blocks at the end.
    expect(hurt(g, after, "1:s,2:s")).toBe(5);
    expect(hurt(g, s, "1:s,2:s")).toBe(2);
  });

  it("nothing blocks it where that is said, and it is struck back only where it is blocked", () => {
    const [g, s] = at(wall, { floor: [body(3, 5, { isNew: true, tapped: true })] });
    const cause = { by: "rule", key: "test" } as const;
    const clear = inTurn(g, s, (es, f) => strikeNow(es, f, f.followers[0]!, cause, { clear: true }));
    expect([foeAt(g, clear, 0)!.hp, follower(g, clear, 1)!.damage]).toEqual([197, 0]);
    const unhurt = inTurn(g, s, (es, f) => strikeNow(es, f, f.followers[0]!, cause, { unhurt: true }));
    expect([foeAt(g, unhurt, 1)!.hp, follower(g, unhurt, 1)!.damage]).toEqual([5, 0]);
  });
});
