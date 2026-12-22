// Her turn's start: what wears off, what bites, and what the hunt may not do on turn 1.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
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
  it("stays whole from turn to turn, a card that nothing plays with it, until it is over its limit", () => {
    const w = new Water({ hand: ["silt", "nip"] }).end();
    expect(w.hand).toEqual(expect.arrayContaining(["nip", "silt"]));
    const full = new Water({ hand: ["silt", ...(Array(8).fill("nip") as string[])] }).end();
    // Nine at the turn's end: the newest is given up, and she draws two.
    expect([full.spent, full.hand.includes("silt"), full.hand.length]).toEqual([["nip"], true, 10]);
  });
  it("keeps what rises as the turn ends before the cards she held, unless she names it to go", () => {
    const at = (): Water => new Water({ floor: ["nautilus"], hand: Array(8).fill("nip") as string[], deck: Array(4).fill("krill") as string[] });
    const w = at().end([["nautilus", "r"]]);
    expect([w.hand.includes("nautilus"), w.spent]).toEqual([true, ["nip"]]);
    const named = at();
    const obs = observe(named.game, named.state);
    const typed = parseCommand("End turn: Nautilus 100 rises; give up Nautilus 100", actionNames(obs), obs, named.game);
    if (!typed.ok) throw new Error(typed.error);
    named.take(typed.legal.action);
    expect([named.hand.includes("nautilus"), named.spent]).toEqual([false, ["nautilus"]]);
  });
});
