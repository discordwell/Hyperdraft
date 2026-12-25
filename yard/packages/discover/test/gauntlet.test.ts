// DESIGN.md 4.2, item 5: the gauntlet is every boss of the act and the cases where the reference's runs die most, the
// same at every seed. At seed 1 the old gauntlet missed the boss where 16 of the reference's 31 deaths happened
// (the_ledger_cage); at seed 2 it held that boss and missed another (yard/notes/discover-verify.md).

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { plantGame } from "@yard/content-plant";
import { BUDGETS, Pool, bossesOf, gauntletFor, gauntletOf } from "../src/index.ts";
import type { Config, FightRecord, RunRecord } from "../src/index.ts";

const empty = { deck: [], relics: [] };
const fight = (c: string, tier: string, hpStart: number, hpEnd: number): FightRecord => ({ case: c, tier, act: 1, day: 1, hpStart, hpEnd, won: hpEnd > 0, turns: 5, build: empty, uses: {} });
const run = (seed: number, fights: FightRecord[]): RunRecord => ({ seed, survived: fights.every((f) => f.won), hpEnd: fights[fights.length - 1]?.hpEnd ?? 0, build: empty, fights, decisions: [] });

describe("the gauntlet", () => {
  it("knows every boss of an act from the act's own definition", () => {
    const bosses = bossesOf(noir, 1);
    expect(bosses.length).toBeGreaterThanOrEqual(3);
    for (const b of bosses) expect(noir.content.cases[b as never]?.tier).toBe("boss");
    // The fallback is a boss too: the case the old gauntlet missed at one seed.
    expect(bosses).toContain(noir.content.acts[0].boss.fallback);
    expect(bossesOf(plantGame(1).game, 1)).toEqual(["f_wall"]);
  });

  // Bug 2026-12-07: the fights a deck is read on missed the boss where 16 of 31 runs died.
  it("holds every boss and the cases where runs die most, each at the HP the runs entered it with", () => {
    const records = [
      run(1, [fight("street", "normal", 70, 60), fight("cellar", "normal", 60, 0)]),
      run(2, [fight("street", "normal", 70, 50), fight("cellar", "normal", 50, 0)]),
      run(3, [fight("street", "normal", 70, 65), fight("back_office", "elite", 65, 0)]),
      run(4, [fight("street", "normal", 70, 66), fight("gate", "elite", 66, 40), fight("roof", "boss", 40, 0)]),
      run(5, [fight("street", "normal", 70, 66), fight("gate", "elite", 66, 30), fight("roof", "boss", 30, 20)]),
    ];
    const game = { ...noir, content: { ...noir.content, acts: [{ ...noir.content.acts[0], boss: { variants: [{ when: [], case: "roof" }], fallback: "cage" }, others: undefined }, ...noir.content.acts.slice(1)] } } as unknown as typeof noir;
    const g = gauntletOf(game, 1, "hard", records, 2, 70);
    // Both bosses, though the runs never met the cage, and the two cases runs died in most (the cellar twice, then
    // the back office), not the gate that cost HP and killed nobody.
    expect(g.map((f) => f.case)).toEqual(["back_office", "cage", "cellar", "roof"]);
    expect(g.find((f) => f.case === "cellar")!.hp).toBe(55);
    expect(g.find((f) => f.case === "roof")!.hp).toBe(35);
    // A boss no run met is entered at the median HP the runs entered any boss with.
    expect(g.find((f) => f.case === "cage")!.hp).toBe(35);
    expect(g.every((f) => f.difficulty === "hard")).toBe(true);
  });

  it("is chosen from runs on seeds of their own: the same at every seed of a discovery", async () => {
    const pool = new Pool(0);
    try {
      const at = (seed: number): Config => ({ game: { module: "@yard/content-plant", export: "plant1" }, difficulty: "regular", act: 1, reference: { bot: "greedy" }, second: null, workers: 0, budget: { ...BUDGETS.small, harvest: 6 }, seed });
      const [one, two] = await Promise.all([gauntletFor(pool, at(1), plantGame(1).game), gauntletFor(pool, at(2), plantGame(1).game)]);
      expect(one).toEqual(two);
      expect(one.map((f) => f.case)).toContain("f_wall");
    } finally {
      await pool.close();
    }
  }, 60_000);
});
