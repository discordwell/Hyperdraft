// What the rows of turns come to (src/acts-read.ts) and what a thing does by taking it away (src/acts-gain.ts), on rows
// written by hand.

import { describe, expect, it } from "vitest";
import type { ActsFight } from "../bin/acts-fights.ts";
import type { TurnRow } from "../src/acts.ts";
import { boardsOf, gainOf } from "../src/acts-gain.ts";
import { page } from "../src/acts-page.ts";
import type { ActsRow } from "../src/acts-read.ts";
import { gap, give, oneWay, strata, things } from "../src/acts-read.ts";

const turn = (o: { readonly day?: number; readonly turn: number; readonly did: string[]; readonly foes: number; readonly dead?: number } & Partial<Pick<TurnRow, "by" | "could" | "aside" | "buttons">>): TurnRow => {
  const { day = 1, turn: n, did, foes, dead = 0, ...rest } = o;
  return {
    fight: { act: 1, day, case: "ox", tier: "normal" }, turn: n, fresh: 5, kept: 0, back: 0, done: did.length, self: 0, idle: 0,
    energy: { fresh: 3, kept: 0, back: 0, paid: did.length, left: 0 },
    foes: { meant: foes + dead, did: foes, denied: { dead, held: 0, other: 0 }, now: dead }, did, ...rest,
  };
};
const run = (o: { readonly turns: readonly TurnRow[]; readonly lost?: number; readonly won?: boolean; readonly chose?: ActsRow["acts"]["chose"] }): ActsRow => {
  const days = [...new Set(o.turns.map((t) => t.fight.day))];
  const fights = days.map((day) => ({ act: 1, day, case: "ox", name: "Ox", tier: "normal", hpIn: 50, hpOut: 50 - (o.lost ?? 0), maxHp: 50, turns: o.turns.filter((t) => t.fight.day === day).length, won: true, held: { gold: 0, relics: ["cup"], deck: ["cut", "cut+", "pan"] } }));
  return { result: o.won === true ? "won" : "lost", deck: ["cut", "pan"], relics: ["cup"], fights, acts: { turns: o.turns, chose: o.chose ?? [] } } as unknown as ActsRow;
};

describe("what turns come to", () => {
  it("by act and kind of fight: acts and foes' moves a fight, and the share of them denied", () => {
    const rows = [run({ lost: 10, turns: [turn({ turn: 1, did: ["cut", "pan"], foes: 2 }), turn({ turn: 2, did: ["cut"], foes: 0, dead: 2 }), turn({ day: 2, turn: 1, did: ["cut"], foes: 1, dead: 1 })] })];
    expect(strata(rows)).toMatchObject([{ act: 1, tier: "normal", fights: 2, won: 2, turns: { mean: 1.5 }, acts: { mean: 2 }, foes: { mean: 1.5 }, lost: { mean: 10 }, denied: 0.5, how: { dead: 0.5 } }]);
  });

  it("the gap between two players is shared between fewer moves of the foes and what each costs", () => {
    const player = (foes: number, lost: number): ActsRow[] => Array.from({ length: 8 }, () => run({ lost, turns: [turn({ turn: 1, did: ["cut"], foes })] }));
    // Four times the health for twice the moves: half of it (by logarithms) is the moves.
    expect(gap(strata(player(1, 5)), strata(player(2, 20)))).toMatchObject({ lost: [5, 20], foes: [1, 2], byMoves: 0.5 });
    expect(gap(strata(player(1, 5)), strata(player(1, 20)))!.byMoves).toBe(0);
    expect(gap(strata(player(1, 5).slice(0, 7)), strata(player(2, 20)))).toBeNull();
  });

  it("a thing's sums are a fight it was held in, better or not, and how often it was played where it could be", () => {
    const rows = [run({ won: true, turns: [turn({ turn: 1, did: ["cut+"], foes: 1, by: { "card:cut": { dead: 0.5 }, "relic:cup": { energy: 1 } } }), turn({ day: 2, turn: 1, did: [], foes: 1, could: ["cut"] })] })];
    const by = new Map(things(rows).map((t) => [t.key, t]));
    expect(by.get("card:cut")).toMatchObject({ fights: 2, used: 1, dead: 0.25, plays: 0.5, inHand: 2, could: 2, did: 1, runs: 1, won: 1 });
    expect(by.get("relic:cup")).toMatchObject({ fights: 2, energy: 0.5 });
  });
});

describe("what always goes one way", () => {
  const taking = (n: number, took: string): ActsRow["acts"]["chose"] => Array.from({ length: n }, () => ({ act: 1, day: 1, hp: 50, maxHp: 50, at: "reward card", open: ["take card:cut", "take card:pan", "skipCard"], took }));
  it("is a choice open thirty times or more and made or refused in more than 95 of 100", () => {
    const names = (chose: ActsRow["acts"]["chose"]): string[] => oneWay([run({ turns: [], chose })]).between.map((a) => `${a.what} ${a.took}/${a.open}`);
    expect(names(taking(29, "take card:cut"))).toEqual([]);
    expect(names(taking(30, "take card:cut")).sort()).toEqual(["skipCard 0/30", "something 30/30", "take card:cut 30/30", "take card:pan 0/30"]);
    expect(names([...taking(27, "take card:cut"), ...taking(3, "take card:pan")]).sort()).toEqual(["skipCard 0/30", "something 30/30"]);
  });

  it("in a fight, a flask beside the hand and a button that were left count as open", () => {
    const turns = (n: number, o: Partial<TurnRow>): TurnRow[] => Array.from({ length: n }, (_, i) => ({ ...turn({ day: i + 1, turn: 1, did: [], foes: 1 }), ...o }));
    const rows = [run({ turns: [...turns(40, { did: ["flask"] }), ...turns(40, { aside: ["flask"], buttons: ["act:x"] })] })];
    expect(oneWay(rows).within.map((a) => `${a.what} ${a.took}/${a.open}`)).toEqual(["act:x 0/40"]);
  });
});

describe("a thing taken away", () => {
  const fight = (o: Partial<ActsFight>): ActsFight => ({ end: "won", turns: 5, acts: 10, foes: { meant: 8, did: 6 }, lost: 10, maxHp: 50, seconds: 1, ...o });
  it("is told by the turns and moves of the fights both won, the health of all, and those lost", () => {
    const pairs = [
      { thing: fight({ turns: 3, foes: { meant: 8, did: 2 } }), blank: fight({}) },
      { thing: fight({ lost: 0 }), blank: fight({ end: "lost", turns: 2, foes: { meant: 2, did: 2 }, lost: 50 }) },
      { thing: fight({ end: "bad" }), blank: fight({}) },
    ];
    expect(gainOf(pairs)).toMatchObject({ fights: 2, turns: { mean: 2 }, foes: { mean: 4 }, lost: { mean: 25 }, died: [0, 1] });
  });

  it("the boards of any stretch hold every act alike, and a longer list begins as a shorter one does", () => {
    const usual = [1, 2, 3, 1, 2, 3].map((act) => ({ act }));
    const cases = [1, 2, 3].flatMap((act) => ["normal", "elite", "boss"].map((tier) => ({ id: `${act}${tier}`, act, tier }))) as unknown as Parameters<typeof boardsOf>[1];
    const list = boardsOf(usual, cases, 12);
    expect(list.map((b) => b.act)).toEqual([1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3]);
    expect(list.map((b) => b.case)).toEqual(["1normal", "2normal", "3normal", "1elite", "2elite", "3elite", "1normal", "2normal", "3normal", "1boss", "2boss", "3boss"]);
    expect(boardsOf(usual, cases, 40).slice(0, 12)).toEqual(list);
  });
});

it("the page says how many starts the two players have in common", () => {
  const from = (...seeds: number[]): ActsRow[] => seeds.map((seed) => ({ ...run({ turns: [turn({ turn: 1, did: ["cut"], foes: 1 })] }), seed, difficulty: "hard", player: "p" }));
  const said = (best: ActsRow[], simple: ActsRow[]): string => page({ title: "Ox", commit: "0".repeat(40), best, simple, names: new Map(), gains: [], seconds: 0 });
  expect(said(from(1, 2, 3), from(2, 3, 4, 5))).toContain("Starts: 3 and 4, 2 of them the same.");
  expect(said(from(1, 2), from(3, 4))).toContain("They have no start in common");
});

it("gives a mean of few fights the wide interval of few", () => {
  // Three values with a standard error of 1/√3: Student's 4.3 of them, where many would have 1.96.
  expect(give([1, 2, 3])).toBeCloseTo(4.3 / Math.sqrt(3), 6);
  expect(give(Array.from({ length: 400 }, (_, i) => i % 2))).toBeCloseTo(0.049, 3);
});
