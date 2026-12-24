// Her turn's start: what wears off, what bites, and what the hunt may not do on turn 1.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { actionNames, parseCommand } from "../../../packages/protocol/src/index.ts";
import { game } from "../content/index.ts";
import { shownStrikes } from "../mechanics/fall/block.ts";
import { endTurn, fallIn, read } from "./helpers/fight.ts";
import type { Stage, TestCard, TestHunt } from "./helpers/hunt.ts";
import { eat, foeAt, follower, grow, stage, standing, strike, wait, withCards, withHunt } from "./helpers/hunt.ts";
import { Water } from "./helpers/water.ts";

const at = (h: TestHunt, o: Stage, cards: Readonly<Record<string, TestCard>> = {}): readonly [Game, GameState] => {
  const g = withCards(withHunt(game, h), cards);
  return [g, stage(g, o)];
};
const body = (power: number, toughness: number, more: object = {}) => ({ power, toughness, ...more });
const biter = { power: 3, toughness: 4, moves: [[strike(3)], [eat(2)]] } as const;

describe("her turn's start", () => {
  it("damage wears off, everyone untaps and is no longer new, and what was for the turn is over", () => {
    const [g, s] = at({}, { floor: [body(2, 5, { damage: 4, isNew: true, tapped: true, more: 1, clear: true, wake: true, pump: { power: 3, toughness: 3 } })] });
    const f = follower(g, endTurn(g, s).state, 1)!;
    expect([f.damage, f.isNew, f.tapped, f.more, f.clear, f.wake, f.pump]).toEqual([0, false, false, 0, false, false, { power: 0, toughness: 0 }]);
  });

  it("the Stung take their Sting before anything else: one that falls to it does nothing as the turn starts", () => {
    const early: TestCard = { power: 1, toughness: 3, rule: ["starts: drop(1)"] };
    const [g, s] = at({}, { floor: [body(1, 3, { key: "early", stung: 3 }), body(1, 3, { key: "early", stung: 2 })] }, { early });
    const after = endTurn(g, s).state;
    // The first sank and left 3 food; the second is hurt, is Stung 1 now, and dropped 1.
    expect([standing(g, after), fallIn(g, after).fall, follower(g, after, 2)!.damage, follower(g, after, 2)!.stung]).toEqual([[2], 4, 2, 1]);
  });

  it("on turn 1 nothing strikes and nothing eats: the hunter grows and its kin wait", () => {
    const h: TestHunt = { fall: 5, turns: [[grow(1)], [strike(4, "heavy")]], kin: { biter }, comes: { 1: ["biter"] } };
    const [g, first] = at(h, { turn: 1 });
    expect(shownStrikes(read(g, first))).toEqual([]);
    const second = endTurn(g, first).state;
    expect([second.run.hp, fallIn(g, second).fall]).toEqual([first.run.hp, 5]);
    // From turn 2 on it hunts: a strike of 4 is 5 now, and the kin's own order begins.
    expect(shownStrikes(read(g, second)).map((x) => x.amount)).toEqual([5, 3]);
  });

  it("a Dazzled kin neither acts nor blocks this round, and next round it does what it was about to do", () => {
    const h: TestHunt = { kin: { biter }, comes: { 2: ["biter"] } };
    const [g, s] = at(h, { fall: 6, floor: [body(2, 3)], foes: { 1: { dazzled: 1 } } });
    const after = endTurn(g, s, "1:s").state;
    expect([foeAt(g, after, 0)!.hp, after.run.hp]).toEqual([198, s.run.hp]);
    expect(shownStrikes(read(g, after)).map((x) => x.amount)).toEqual([3]);
    // Free again: it blocks, and its strike comes.
    const next = endTurn(g, after, "1:s").state;
    expect([foeAt(g, next, 0)!.hp, standing(g, next), after.run.hp - next.run.hp]).toEqual([198, [], 3]);
  });
});

describe("her hand", () => {
  it("is six cards on turn 1 and three more on each turn after", () => {
    const w = new Water({ hunt: "a1-first-stragglers", first: "dealt", deck: Array(20).fill("nip") as string[] });
    const six = w.hand.length;
    expect([six, w.end().hand.length, w.end().hand.length]).toEqual([6, 9, 11]);
  });
  it("stays whole from turn to turn, a card that nothing plays with it, until it is over its limit", () => {
    const w = new Water({ hand: ["silt", "nip"] }).end();
    expect(w.hand).toEqual(expect.arrayContaining(["nip", "silt"]));
    const full = new Water({ hand: ["silt", ...(Array(8).fill("nip") as string[])] }).end();
    // Nine at the turn's end: the newest is given up, and she draws two.
    expect([full.spent, full.hand.includes("silt"), full.hand.length]).toEqual([["nip"], true, 10]);
  });
});

describe("the inks she is offered", () => {
  it("name first the card that nothing plays: it gives the same and costs her nothing", () => {
    // Regression (a player on Hard, 2026-12-22): on turn 1 a Wreckfish she could not pay for yet stood before Silt, and Silt was not in the list.
    const w = new Water({ hand: ["wreckfish", "wreckfish+", "silt"], deck: [] });
    const inks = actionNames(observe(w.game, w.state)).map((n) => n.name).filter((n) => n.startsWith("ink with"));
    expect(inks.slice(0, 3).every((n) => n.includes("Silt"))).toBe(true);
  });
});

describe("a turn ends for want of cards", () => {
  it("a trick played this turn is not dealt again in it, whatever draws", () => {
    // Undertow, a Comb Jelly that costs nothing by it and a Nautilus that draws as she joins again: for ever, were it dealt.
    const w = new Water({ floor: ["nautilus+"], hand: ["undertow", "comb-jelly"], deck: [] });
    w.cast("comb-jelly").cast("undertow", { name: ["comb-jelly"] }).cast("comb-jelly");
    expect([w.hand, w.spent]).toEqual([[], ["undertow"]]);
    w.end();
    expect(w.hand).toEqual(["undertow"]);
  });

  it("by its own Rise each card goes up once a turn, so all of the build at once comes to an end", () => {
    const floor = ["nautilus+", "pyrosome+", "lanternfish", "cleaner-shrimp+", "moray"];
    const hand = ["night-rise+", "false-bottom", "dim-water", "krill", "glass-shrimp", "snipe-eel"];
    const w = new Water({ floor, hand, deck: ["feather-star", "lanternfish", "moray", "krill", "nautilus", "dim-water"], keepsakes: ["brass-pulley"] });
    const rose: number[] = [];
    let acts = 0;
    for (;;) {
      const all = legalActions(w.game, w.state).map((l) => l.action);
      const up = all.find((a) => a.t === "mech" && a.payload.startsWith("rise:"));
      const next = up ?? all.find((a) => a.t === "play");
      if (next === undefined) break;
      if (up?.t === "mech") rose.push(w.s.followers.find((f) => up.payload === `rise:f${f.id}`)!.card!);
      w.take(next);
      acts += 1;
      expect(acts).toBeLessThan(60);
    }
    expect(rose.length).toBeGreaterThan(floor.length);
    expect(new Set(rose).size).toBe(rose.length);
  });
});
