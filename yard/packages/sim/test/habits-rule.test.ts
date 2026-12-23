// The habits as plain rules (src/habits-rule.ts), asked with no game at all, as a game on another engine would ask them.

import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Habit, Habits } from "../src/habits-rule.ts";
import { HABITS, habitsOf, isCareful, isHabits, knows, passes, placeOf } from "../src/habits-rule.ts";
import { testDir } from "../../tmp/src/test.ts";

const FILE = join(import.meta.dirname, "../src/habits-rule.ts");

/** A hundred rolls, evenly spread, so a chance of 0.86 is 86 of them. */
const ROLLS = Array.from({ length: 100 }, (_, i) => (i + 0.5) / 100);
const careful = (who: Habits, habit: Habit, hp: number, maxHp = 100): number => ROLLS.filter((roll) => isCareful(who, habit, { hp, maxHp, roll })).length;

describe("the habits' rules, with no game", () => {
  it("import nothing, and run alone in a folder of their own", () => {
    expect(readFileSync(FILE, "utf8")).not.toMatch(/^\s*(import|export)\b[^;]*\bfrom\s*["']|^\s*import\s*["']|\b(import|require)\(/m);
    const alone = join(testDir("habits-rule-"), "rule.ts");
    copyFileSync(FILE, alone);
    const ask = `import(${JSON.stringify(alone)}).then((r) => console.log(r.isCareful(r.HABITS.full, "rest", { hp: 10, maxHp: 80, roll: 0.5 }), r.passes(r.HABITS.full, { act: 3, place: 0.4 })))`;
    expect(execFileSync(process.execPath, ["-e", ask], { encoding: "utf8" }).trim()).toBe("true true");
  });

  it("full heals the more the more it is hurt and never at full health, takes 86 hard fights of 100 however hurt, and leaves no gift", () => {
    expect([10, 24, 25, 49, 50, 94, 95, 100].map((hp) => careful(HABITS.full, "rest", hp))).toEqual([70, 70, 25, 25, 14, 14, 0, 0]);
    expect([1, 50, 100].map((hp) => careful(HABITS.full, "hard", hp))).toEqual([14, 14, 14]);
    expect([1, 50, 100].map((hp) => careful(HABITS.full, "gift", hp))).toEqual([0, 0, 0]);
    // Of its own size, whatever full health is.
    expect(careful(HABITS.full, "rest", 6, 30)).toBe(70);
  });

  it("bold does the careful thing under a set share of its health and never over it, and rolls nothing", () => {
    expect([19, 20, 100].map((hp) => careful(HABITS.bold, "rest", hp))).toEqual([100, 0, 0]);
    expect([24, 25, 100].map((hp) => careful(HABITS.bold, "hard", hp))).toEqual([100, 0, 0]);
    expect(careful(HABITS.bold, "gift", 1)).toBe(0);
  });

  it("full passes the lowest 15, 29 and 47 of 100 rewards by act, a later act as the third; bold has no say", () => {
    const passed = (who: Habits, act: number): number[] => ROLLS.flatMap((place, i) => (passes(who, { act, place }) ? [i] : []));
    expect([1, 2, 3, 4].map((act) => passed(HABITS.full, act).length)).toEqual([15, 29, 47, 47]);
    expect(Math.max(...passed(HABITS.full, 2))).toBe(28);
    expect(passed(HABITS.bold, 3)).toEqual([]);
  });

  it("an offer's place is as likely to be one as another: by what it is better than, and by the roll among its likes", () => {
    expect([0, 5, 10].map((worse) => Math.floor(11 * placeOf({ others: 10, worse, alike: 0, roll: 0.5 })))).toEqual([0, 5, 10]);
    // A player that likes all alike passes by the roll alone.
    expect(ROLLS.filter((roll) => passes(HABITS.full, { act: 1, place: placeOf({ others: 10, worse: 0, alike: 10, roll }) })).length).toBe(15);
    expect(placeOf({ others: 0, worse: 0, alike: 0, roll: 0.3 })).toBeCloseTo(0.3);
  });

  it("full does not know a foe that hides something until it has met it; bold knows them all", () => {
    const foes = [{ met: false, hides: true }, { met: true, hides: true }, { met: false, hides: false }, { met: true, hides: false }];
    expect(foes.map((f) => knows(HABITS.full, f))).toEqual([false, true, true, true]);
    expect(foes.map((f) => knows(HABITS.bold, f))).toEqual([true, true, true, true]);
  });

  it("are asked for by name", () => {
    expect(["bold", "full", "toString", ""].map(isHabits)).toEqual([true, true, false, false]);
  });

  it("are left out by name, one or more, and only those a player has", () => {
    const { gift: _, ...others } = HABITS.full;
    expect(habitsOf("full-gift")).toEqual(others);
    const calm = habitsOf("full-pass-meets");
    expect([passes(calm, { act: 3, place: 0 }), knows(calm, { met: false, hides: true }), careful(calm, "rest", 10)]).toEqual([false, true, 70]);
    expect(["full-gift", "bold-rest-hard", "full-gift-gift", "bold-pass", "full-everywhere", "full-", "-gift"].map(isHabits)).toEqual([true, true, false, false, false, false, false]);
  });
});
