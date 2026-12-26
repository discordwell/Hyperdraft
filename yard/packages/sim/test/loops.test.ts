// The search for turns without end (src/loops.ts), with the limit on cards a turn lifted: a turn counts if it goes on at
// no cost and adds something each time round, and it is shrunk to the pieces that make it.

import { describe, expect, it } from "vitest";
import { loopOf } from "@yard/core";
import type { CardId, Game } from "@yard/core";
import { probe1 } from "../../content-probe/src/index.ts";
import { LoopFinder, applyOverrides } from "../src/index.ts";
import { noir } from "./fixtures/first-game.ts";

const endless = (game: Game, ...pieces: string[]): readonly string[] | null => {
  const finder = new LoopFinder(game);
  const got = finder.endless(pieces);
  return got === null ? null : [...finder.shrink(got)!.pieces].sort();
};

describe("a turn without end", () => {
  // 2026-12-22: a search for a turn without end that names one where the cards go round and add nothing is no use to a lead.
  it("is none where the cards go round and add nothing, and is one beside a card that adds, without the cards it can do without", () => {
    expect(endless(noir, "pick_the_lock", "night_owl")).toBeNull();
    expect(loopOf(noir.content, ["pick_the_lock", "night_owl"])).toBeNull();
    expect(endless(noir, "pick_the_lock", "pick_the_lock", "night_owl", "connections", "duck", "jab")).toEqual(["connections", "jab", "night_owl", "pick_the_lock"]);
  });

  // 2026-12-22: a round that makes the foe hit harder was taken for one that cannot go on.
  it("is one where each round does damage and makes the foe hit harder, for a foe that falls hits nobody", () => {
    // Two that draw two for nothing, and one that does damage and gives its foe 3 Grit.
    const free = applyOverrides(probe1, { tuning: [], content: ["k13", "k12"].map((c) => ({ path: ["cards", c, "base", "cost"], value: 0 })) });
    expect(free.content.cards["k12" as CardId]).toMatchObject({ base: { effect: [{ op: "damage" }, { op: "applyStatus", status: "grit", target: { sel: "chosen" } }] } });
    expect(endless(free, "k13", "k13")).toBeNull();
    expect(endless(free, "k13", "k13", "k12")).toEqual(["k12", "k13", "k13"]);
  });

  // 2026-12-23, found by hand in Harrow: the search had begun every turn with nothing spent before it.
  it("is one that lives on two cards spent the turn before", () => {
    const back = applyOverrides(probe1, { tuning: [], content: [{ path: ["cards", "k13", "base"], value: { cost: 0, keywords: [], effect: [{ op: "takeBack", free: true }] } }] });
    expect(back.content.cards["k12" as CardId]).toMatchObject({ base: { cost: 1 } });
    expect(endless(back, "k13", "b_look", "k12")).toEqual(["b_look", "k12", "k13"]);
    expect(endless(back, "b_look", "k12")).toBeNull();
  });

  // 2026-12-23, found by hand in Only Skating: the search had left out every round that costs health.
  it("is told where each round costs health and the damage is enough for the first boss before the health is gone, and not where it is too little", () => {
    const paid = (health: number): LoopFinder => new LoopFinder(applyOverrides(probe1, { tuning: [], content: [
      ...["k13", "k12"].map((c) => ({ path: ["cards", c, "base", "cost"], value: 0 })),
      { path: ["cards", "k12", "base", "effect"], value: [{ op: "damage", amount: 14, times: 1, target: { sel: "chosen" } }, { op: "damage", amount: health, times: 1, target: { sel: "player" } }] },
    ] }));
    const finder = paid(1);
    expect([probe1.content.economy.maxHp, finder.bosses]).toEqual([60, [{ act: 1, hp: 98 }]]);
    const got = finder.shrink(finder.endless(["k13", "k13", "k12"])!)!;
    expect(finder.tell(got)).toMatchObject({ how: "bought", adds: ["1 health", `${59 * 14} damage`, "the boss of act 1 on Hard (98)"] });
    // Two rounds and the third kills her: 42 of 98.
    expect(paid(20).endless(["k13", "k13", "k12"])).toBeNull();
  });
});
