// What shows only after some turns in the first two acts, and would go wrong without a word.

import { expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import { END, after, enc, game, into } from "./fight.ts";

// 2026-12-25: nothing held its maximum, and it stood there with 0 health.
it("a Rollback whose maximum has run out is gone", () => {
  let s = into("river");
  const max = (): number | undefined => enc(s).enemies.find((e) => e.enemy === "rollback")?.maxHp;
  const seen: (number | undefined)[] = [max()];
  for (let reset = 0; reset < 5; reset++) { s = after(s, END, END, END); seen.push(max()); }
  expect(seen).toEqual([60, 48, 36, 24, 12, undefined]);
});

// 2026-12-25: "Clear the room and 2 Zombie Process, lyings come in."
it("two of a name with a comma in it keep the name", () => {
  expect(JSON.stringify(observe(game, into("cellar")))).toContain("2 Zombie Process, lying come in");
});

// Regression (counted, 2026-12-25): each new Fork became two as well, and a fight with four of them came to no end.
it("the Forks run out: six new ones come, and no more", () => {
  let s = into("drawer");
  const seen = new Set<number>(), forks = () => enc(s).enemies.filter((e) => e.enemy === "fork");
  for (let turn = 0; turn < 12; turn++) {
    forks().forEach((e) => seen.add(e.uid));
    // All but one of them dead each turn: the one left standing used to bring back as many as there is room for.
    s = structuredClone(s);
    enc(s).enemies.splice(0, enc(s).enemies.length, forks()[0]!);
    s = after(s, END);
  }
  expect(seen.size).toBe(4 + 6);
  expect(forks()).toHaveLength(1);
});
