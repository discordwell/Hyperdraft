// The promises of the rule book that none of its examples shows (bible/rules.json names each test; KEPT.md, Promises).

import { describe, expect, it } from "vitest";
import type { CardId, CaseTier, RngKey } from "../../../packages/core/src/index.ts";
import { cloneState, newRun, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { OPENING, PARTNERS } from "../content/seeds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { fight } from "./helpers/asked-fight.ts";

describe("on the course", () => {
  // Regression (2026-12-12): past the last named metal a second level gained was worth less than the first.
  it("promise 4: a second level gained is worth at least what the first was, to hit with and to dig with", () => {
    const at = (level: number) => {
      const pick = () => fight([["pick", level]], { seam: { metal: 0, ore: 5000 }, alone: true });
      return [pick().work("pick@1").hurt(), pick().work("pick@4").course.dug] as const;
    };
    const levels = [0, 1, 2, 3, 4, 5, 6, 7].map(at);
    for (const what of [0, 1])
      for (let n = 2; n < levels.length; n++) {
        const [a, b, c] = [n - 2, n - 1, n].map((i) => levels[i]![what]!) as [number, number, number];
        expect([what, n, c - b >= b - a, b > a]).toEqual([what, n, true, true]);
      }
  });

  it("promise 35: Cracks take a foe's health as each of its turns starts, past its Guard, and never fall", () => {
    const f = fight(["wedge"], { alone: true });
    f.foes[0]!.block = 500;
    const once = f.work("wedge@1").hurt();
    expect(once).toBeGreaterThan(0);
    expect(f.work().hurt()).toBe(2 * once);
  });

  it("promise 38: Landslide throws down every Cairn that stands, for one hit more on every foe than it threw, and their blocks are free", () => {
    const f = fight(["cairn", "cairn", "landslide"], { place: "hall", foes: [{}, {}], alone: true }).work("cairn@1 cairn2@2").work("landslide@4");
    const [first] = f.hits;
    expect(f.hits.map(([foe]) => foe).sort()).toEqual(f.foes.flatMap((e) => [e.uid, e.uid, e.uid]).sort());
    expect(new Set(f.hits.map(([, n]) => n))).toEqual(new Set([first![1]]));
    expect([f.on(1), f.on(2)]).toEqual([null, null]);
  });

  it("promise 41: the course has no top: Set a Prop always adds its blocks", () => {
    const f = fight(["prop", "prop", "prop", "prop"], { place: "hall", alone: true }), was = f.course.blocks.length;
    const long = ["prop@1", "prop2@2", "prop3@3", "prop4@4"].map((row) => f.work(row).course.blocks.length - was);
    expect(long).toEqual([1, 2, 3, 4].map((n) => n * long[0]!));
    expect(long[0]).toBeGreaterThan(0);
  });
});

describe("what a run is offered", () => {
  // BRIEF 5.95; LN122, LN334, LN362.
  it("promise 31: the first morning shows three pairs, drawn by the run: each road's main card in some and not in all, with each card that feeds it", () => {
    const pairs = new Set<string>(), shown = new Map<string, number>(), RUNS = 60;
    for (let n = 1; n <= RUNS; n++) {
      const { screen } = newRun(game, { seed: seed(n), difficulty: n % 2 === 0 ? "regular" : "hard" }), head = screen.screen === "reward" ? screen.queue[0] : undefined;
      if (head?.choice !== "card") throw new Error("the run did not open on the first morning");
      expect(new Set(head.options.map((o) => o.card)).size).toBe(3);
      for (const o of head.options) {
        pairs.add(`${o.card} ${o.partner!.card}`);
        shown.set(o.card, (shown.get(o.card) ?? 0) + 1);
      }
    }
    expect([...pairs].sort()).toEqual(OPENING.flatMap((k) => PARTNERS[k]!.map((p) => `${kindId(k)} ${kindId(p.card)}`)).sort());
    for (const [card, n] of shown) expect(n, card).toBeLessThan(RUNS);
  });

  it.todo("promise 34: a road is built during the run: rewards other than more of the same win more runs than its first card alone (whole runs, read by the players and not by a unit test)");

  const offered = (tier: CaseTier): readonly CardId[] =>
    [...Array(40).keys()].flatMap((n) => rollCardOffer(game, cloneState(newRun(game, { seed: seed(n + 1), difficulty: "hard" })).run, `offer/${n}` as RngKey, tier).map((o) => o.card));

  it("promise 39: no reward holds a card of the first deck", () => {
    const starter = new Set<string>(game.content.starterDeck);
    for (const tier of ["normal", "elite", "boss"] as const) expect(offered(tier).filter((c) => starter.has(c)), tier).toEqual([]);
  });

  it("promise 40: a boss offers rares alone", () => {
    expect(offered("boss").filter((c) => game.content.cards[c]!.rarity !== "rare")).toEqual([]);
  });
});
