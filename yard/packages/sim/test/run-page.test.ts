// The page about one run a person played (src/run-page.ts), with the test players on the same start beside it.

import { expect, it } from "vitest";
import type { KitRow } from "../src/kit-row.ts";
import type { RunFacts } from "../src/run-facts.ts";
import { runPage } from "../src/run-page.ts";

type Fight = KitRow["fights"][number];
const fight = (name: string, day: number, hpIn: number, hpOut: number): Fight => ({ act: 1, day, case: name.toLowerCase(), name, tier: "normal", hpIn, hpOut, maxHp: 70, turns: 4, won: hpOut > 0 });
const run = { result: "lost", act: 1, day: 4, end: null, cards: [], rests: [], forks: [], gifts: [], deck: ["lamp"], relics: [] } as const;

/** What the page says of each fight, by the last cell of its line: the health the test player beside it lost there. */
function beside(their: readonly Fight[], its: readonly Fight[], sameStart = true, packStart = true): { readonly lost: readonly string[]; readonly text: string } {
  const facts: RunFacts = {
    ...{ run: "r-made-up-0001", game: "toy", title: "A Toy", commit: "abcdef12", seed: 5, difficulty: "hard", startedAt: "2026-01-02T03:04:05.000Z", result: "lost", actions: 90, packStart, playedMs: 125_000, undos: 0 },
    ...{ row: { ...run, fights: their }, tuning: null, opening: null, starter: [], acts: 3, fightMs: their.map(() => 1000), plays: [], relics: [], unplayed: [], held: {}, left: null, pauses: [], names: { lamp: "Lamp" }, problems: [] },
  };
  const row: KitRow = { ...run, v: 1, game: "toy", commit: "abcdef12", player: "strongest", seed: 5, difficulty: "hard", salt: 0, seconds: 1, fights: its, plays: "x", kit: "k", sameStart };
  const text = runPage(facts, [{ name: "the strongest player", row }], "2026-01-02T04:00:00.000Z", []);
  return { text, lost: text.split("\n").filter((l) => l.includes("| Rats |") || l.includes("| Ogre |")).map((l) => l.split(" | ").at(-1)!.replace(" |", "")) };
}

// 2026-12-22: a fight met twice stood both times beside the test player's first.
it("sets each fight beside the test player's own, a second meeting beside its second, and says where there was none", () => {
  const their = [fight("Rats", 1, 70, 69), fight("Rats", 3, 60, 58), fight("Rats", 4, 50, 47), fight("Ogre", 4, 30, 0)];
  expect(beside(their, [fight("Rats", 1, 70, 59), fight("Rats", 3, 60, 38)]).lost).toEqual(["11", "22", "not met", "not met"]);
});

// 2026-12-22: a test player was said to have begun elsewhere in every game with a start of its own.
it("says that a test player began elsewhere only when it did", () => {
  const says = (sameStart: boolean, packStart: boolean): boolean => beside([fight("Rats", 1, 70, 69)], [], sameStart, packStart).text.includes("not from the same start");
  expect([says(true, true), says(false, false)]).toEqual([false, true]);
});
