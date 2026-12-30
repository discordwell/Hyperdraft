// What somebody asks him in a fight: Surveygirl's questions and their form (fight/survey.ts, fight/asked.tsx).

import { createElement } from "react";
import { expect, test, vi } from "vitest";
import { mounted } from "../../../packages/shell/test/mounted.ts";
import { AskedSheet } from "../fight/asked.tsx";
import { layOf } from "../fight/lay.ts";
import { type Fight, apply, clone, start } from "../fight/rules.ts";
import { QUESTIONS } from "../fight/survey.ts";

const RULES = { offer: 0, mends: 0, price: 1, rest: 1, foeHits: 1, energy: 3, cards: 5, on: 1 };
const begun = (seed: number): Fight => start({ seed, group: "questions", deck: [], rules: RULES, patience: 5000, most: 5000, along: ["lawyer", "vest", "chief", "poster"] });

/** 2026-12-30, a player by hand: "INTERESTING! You and 10% of everybody" lay over the windows again after nearly every card of the day. */
test("what she says to an answer she says once, however often something else is going on", async () => {
  vi.useFakeTimers();
  try {
    const f = { ...begun(1), asks: [] } as Fight, l = layOf(1440, 800, 36, false), told = { q: "time", a: 0 as const, gnome: false, n: 1 };
    const sheet = (hidden: boolean) => createElement(AskedSheet, { f, l, can: true, told, weigh: () => {}, hidden, spot: () => [0, 0] as const });
    const page = await mounted(sheet(false));
    expect(page.says()).toMatch(/interesting/i);
    await page.after(() => vi.advanceTimersByTime(5000));
    for (const hidden of [true, false]) await page.after(() => page.draw(sheet(hidden)));
    expect(page.says()).not.toMatch(/interesting/i);
  } finally {
    vi.useRealTimers();
  }
});

/** 2026-12-30, the same player: "She asked only two of nine hundred questions." They are the fight, so she signs only once she has asked them all, however large the turn that fills her week. */
test("nobody gets round her questions: she signs when they are all answered, by him or by the gnome", () => {
  for (const seed of [1, 2, 3]) {
    let f = begun(seed);
    while (f.day < 2) f = apply(clone(f), "end");
    const top = f.room.find((m) => m.top === true)!;
    top.free = 1;
    let turns = 0;
    while (f.over === null && turns++ < 30) f = apply(clone(f), "end");
    expect(f.over).toBe("won");
    expect(new Set((f.asked ?? []).filter((q) => q in QUESTIONS)).size).toBeGreaterThan(3);
    expect(f.asks ?? []).toEqual([]);
  }
});
