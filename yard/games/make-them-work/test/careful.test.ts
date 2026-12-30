// The last fight of Careful (fight/act4b.ts).

import { expect, test } from "vitest";
import { game } from "../content/index.ts";
import { tipOf } from "../fight/board-says.ts";
import { PEOPLE } from "../fight/people.ts";
import { ahead } from "../fight/read.ts";
import { type Fight, apply, clone, start, step } from "../fight/rules.ts";

const RULES = { ...game.content.numbers.rules, offer: 0, mends: 0, price: 1, rest: 1 };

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

/** The order of 30 December 2026: "What will happen is shown before, exactly." Whoever comes for his next week walks in on the evening this one is full, and what they take stands on the button and in his note before it is pressed. */
test("the evening a week of the Worried Builder is full, those his note names come in, and take what the button says", () => {
  const f = start({ seed: 1, group: "bigtree", deck: [], rules: { ...RULES, foeHits: 2 }, patience: 500, most: 500, people: true }), boss = { ...[...f.room, ...f.lift].find((m) => m.top === true)!, free: 1 };
  for (const more of [2, 1]) {
    const now: Fight = { ...f, lift: [], room: [{ ...boss, more }], aim: [boss.id] }, turn = ahead(now)!.end, then = step(now, "end").state, came = then.room.filter((m) => m.top !== true);
    const note = tipOf({ f: now, turn, late: false }, now.room[0]!, 1).line;
    expect(came.length).toBe(more === 2 ? 2 : 4);
    for (const m of came) expect(note).toContain(PEOPLE[m.who]!.name);
    expect(then.patience).toBe(turn.end.patience);
    expect(came.some((m) => (turn.costs.get(m.id) ?? 0) > 0)).toBe(true);
  }
});
