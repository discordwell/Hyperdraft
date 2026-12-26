// A run under a deal starts by it and plays by its rule (KEPT.md, promise 15, ruling 44 and bug 11; deals/).

import { describe, expect, it } from "vitest";
import { dealsOf, gameForRun, newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { cardText } from "../mechanics/course/words.ts";
import type { Card, Fight, Setup } from "./helpers/asked-fight.ts";
import { fight } from "./helpers/asked-fight.ts";

it.each(dealsOf(game))("a run under $name says so on its page, with what the deal asks", (deal) => {
  const s = newRun(game, { seed: seed(1), difficulty: "hard", tuning: deal.tuning });
  expect(observe(gameForRun(game, s.run), s).run.tuning).toMatchObject({ title: deal.name, deal: deal.face });
});

describe("the rule of", () => {
  const under = (deal: string) => (deck: readonly Card[], o: Setup = {}): Fight => fight(deck, { place: "hall", alone: true, deal, ...o });
  const plain = (deck: readonly Card[], o: Setup = {}): Fight => fight(deck, { place: "hall", alone: true, ...o });
  const levelOf = (f: Fight, name: string): number => f.s.run.deck[f.uid(name)]!.tier;
  const deckSize = (f: Fight): number => Object.values(f.s.run.deck).filter((c) => c.lifetime === "run").length;

  it("Double or Nothing: no tool may touch another", () => {
    const deck: readonly Card[] = ["pick", "mattock", "chisel", "brace"], f = under("double-or-nothing")(deck);
    expect(["pick@1 chisel@2", "mattock@1 pick@3", "pick@1 chisel@3", "mattock@1 brace@3 pick@4"].map((row) => f.may(row))).toEqual([false, false, true, true]);
    expect(plain(deck).may("pick@1 chisel@2")).toBe(true);
  });

  it("Borrow What You Like: the card after a lent one is raised for good, and activates at its new level in the same Work", () => {
    const f = under("borrow-what-you-like")(["guide", "pick", "brace"]).work("brace@1 guide@2 pick@3"), raised = plain([["pick", 2]]).work("pick@1").hits[0]![1];
    expect([levelOf(f, "pick"), levelOf(f, "brace"), new Set(f.hits.map(([, n]) => n))]).toEqual([2, 1, new Set([raised])]);
  });

  it("You Broke It, You Keep It: a foe she fells lies on the first free block with his health and is thrown like a wall, and is hers from then on", () => {
    const f = under("you-broke-it")(["pick", "topple"], { foes: [{ is: "noonman" }, {}] }), size = deckSize(f), full = f.foes[0]!.maxHp;
    f.foes[0]!.hp = 1;
    f.work("pick@1");
    expect([f.on(1)!.health, deckSize(f)]).toEqual([full, size + 1]);
    expect([f.work("topple@2").hurt() > full, f.on(1), deckSize(f)]).toEqual([true, null, size + 1]);
  });

  // 2026-12-26. Regression: under Cairn Mortar the wall's card named one number and the foe got up with another.
  it.each<{ readonly relics: readonly string[] }>([{ relics: [] }, { relics: ["dovetail"] }])("You Broke It, You Keep It: a foe whose wall the others break gets up with the health its card says, holding $relics", ({ relics }) => {
    const f = under("you-broke-it")(["pick"], { relics, hp: 900, foes: [{ is: "noonman" }, { hit: 400 }] });
    f.foes[0]!.hp = 1;
    f.still().work("pick@1");
    const { card } = f.s.run.deck[f.on(1)!.uid as never]!, said = cardText(f.game, f.game.content.cards[card]!, 1, relics.map((k) => `delve_${k}`))!;
    f.work("pick@2");
    expect(f.foe("noonman").hp).toBe(Number(/gets up with (\d+) health/.exec(said)![1]));
  });

  // 2026-12-24. Regression: a horn blown every other turn gave the deck a wall every other turn.
  it("You Broke It, You Keep It: a foe that another called joins no deck", () => {
    const f = under("you-broke-it")([["sledge", 5]], { place: "salt", hp: 900, foes: [{ is: "foreman", only: ["Bellow"], hp: 900 }] }), size = deckSize(f);
    f.work();
    expect(f.line).toContain("watch");
    f.foe("watch").hp = 1;
    f.work("sledge@1");
    expect([f.line.includes("watch") && f.foe("watch").hp === 1, deckSize(f)]).toEqual([false, size]);
  });

  it("Pass It Down: what lifted the next card lifts the row, and what lifted the row lifts the next card alone", () => {
    const deck: readonly Card[] = ["shim", "cairn", "pick", "pick", "pick"], levels = (f: Fight, row: string) => f.work(row).told.flatMap((e) => (e.e === "mech" && e.ev === "fired" && f.s.run.deck[e.about!.card!]!.card === "delve_pick" ? [e.n] : []));
    const rows = ["shim@1 pick@2 pick2@3 pick3@4", "cairn@1 pick@2 pick2@3 pick3@4"];
    expect(rows.map((row) => levels(under("pass-it-down")(deck), row))).toEqual([[3, 3, 3], [2, 1, 1]]);
    expect(rows.map((row) => levels(plain(deck), row))).toEqual([[3, 1, 1], [2, 2, 2]]);
  });

  it("Just the One: one card a Work, and it activates once for each card left in the hand", () => {
    const f = under("just-the-one")(["pick", "brace", "brace", "brace"]);
    expect([f.may("pick@1 brace@2"), f.work("pick@1").hits.length]).toEqual([false, 3]);
    expect(under("just-the-one")(["pick"]).work("pick@1").hits).toEqual([]);
  });

  it("Stop Hitting Yourself: what her Guard stops goes back at him, and what gets past it does not", () => {
    const f = under("stop-hitting-yourself")(["brace"], { foes: [{ hit: 40 }] }), lost = f.costs("brace@1");
    expect([lost < 40, f.hits.map(([, n]) => n)]).toEqual([true, [40 - lost]]);
    expect(under("stop-hitting-yourself")([], { foes: [{ hit: 40 }] }).work().hits).toEqual([]);
  });
});
