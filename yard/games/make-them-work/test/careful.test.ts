// The last fight of Careful (fight/act4b.ts).

import { expect, test } from "vitest";
import { type Fight, apply, clone, start } from "../fight/rules.ts";

const begun = (seed: number): Fight => start({ seed, group: "bigtree", deck: [], rules: { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, energy: 3, cards: 5, on: 2 }, patience: 9000, most: 9000, along: ["lawyer", "vest", "chief", "poster"] });

/** 2026-12-30, a player by hand: both his weeks passed in one night of day 2, and he had asked his question once. It is the fight, so there is a morning between his weeks, and he asks on each. */
test("however large a turn is, the Worried Builder has one week of his filled a day, and asks every morning", () => {
  for (const seed of [1, 2, 3]) {
    let f = begun(seed), asked = 0;
    const weeks = f.room.concat(f.lift).find((m) => m.top === true)!.more + 1;
    for (let turn = 0; f.over === null && turn < 40; turn++) {
      const top = f.room.find((m) => m.top === true), more = top?.more;
      // As if his row were as good as any there is: one hour is left of this week.
      if (top !== undefined) top.free = 1;
      asked += (f.asks ?? []).length;
      f = apply(clone(f), "end");
      if (f.over === null && more !== undefined) expect(more - f.room.find((m) => m.top === true)!.more).toBeLessThanOrEqual(1);
    }
    expect(f.over).toBe("won");
    expect(asked).toBeGreaterThanOrEqual(weeks - 1);
  }
});
