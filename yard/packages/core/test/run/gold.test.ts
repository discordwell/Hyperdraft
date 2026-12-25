// What a fight pays (KEPT.md): from a range (LN540, BRIEF 5.56), in whole coins, and as the map says.

import { describe, expect, it } from "vitest";
import type { Economy, Game, RelicDef, RelicId } from "../../src/index.ts";
import { economyFaults, mapView } from "../../src/index.ts";
import { game as onMap } from "../../../../games/stub-map/content/index.ts";
import { changed, keys, press, start, withEconomy } from "../play.ts";

const { gold } = onMap.content.economy;
const HALF: RelicDef = { id: "half" as RelicId, name: "Half", rarity: "common", passives: { triggers: [], statics: [{ mod: "economy", field: "goldTimes", set: 0.5 }] } };
const paying = (more: Partial<Economy>): Game => {
  const g = withEconomy(onMap, more);
  return { ...g, content: { ...g.content, relics: { ...g.content.relics, [HALF.id]: HALF } } };
};

/** Every fight of a run's map: what its stop said it pays, and what was paid as it closed. */
function paid(g: Game, n: number, relics: RelicId[]): { says: string; pays: { gold: number; goldRange?: { min: number; max: number } }; got: number }[] {
  const out: ReturnType<typeof paid> = [];
  let s = changed(start(g, n), (x) => void (x.run.relics = [...relics]));
  for (let i = 0; i < 1500 && s.screen.screen !== "over"; i++) {
    s = changed(s, (x) => {
      x.run.hp = x.run.maxHp;
      if (x.screen.screen === "encounter") for (const e of x.screen.enc.enemies) e.hp = 1;
    });
    const map = s.run.map!, at = mapView(g, s.run)!.stops.find((v) => v.id === map.at), fights = s.screen.screen === "encounter";
    const r = press(g, s, keys(g, s).find((k) => !k.startsWith("mech")) ?? "");
    const got = r.told.flatMap((e) => (e.e === "gold" ? [e.delta] : []));
    if (fights && r.s.screen.screen === "reward" && at?.pays != null) out.push({ says: at.says, pays: at.pays, got: got.reduce((a, b) => a + b, 0) });
    s = r.s;
  }
  return out;
}

describe("a fight pays what the map says", () => {
  // 2026-12-23: with a keepsake that halves it a run held 264.5 gold, and the map said 15 where the fight paid 7.
  it.each<[string, Partial<Economy>]>([
    ["one sum", {}],
    ["a range", { gold: { ...gold, normal: { min: 10, max: 20 }, elite: { min: 25, max: 35 } } }],
    ["a spread to both sides", { goldSpread: { normal: 5, elite: 5, boss: 5 } }],
  ])("%s, with a keepsake that halves it too", (what, more) => {
    const g = paying(more), sums = new Set<number>();
    for (const relics of [[], [HALF.id]])
      for (let n = 1; n <= 10; n++)
        for (const { says, pays, got } of paid(g, n, relics)) {
          const { min, max } = pays.goldRange ?? { min: pays.gold, max: pays.gold };
          expect([Number.isInteger(got), got >= min, got <= max, says.includes(min === max ? `${min} gold` : `${min} to ${max} gold`)], `seed ${n}: ${says}, paid ${got}`).toEqual([true, true, true, true]);
          sums.add(got);
        }
    expect(sums.size > 6).toBe(what !== "one sum");
    expect(Math.min(...sums)).toBeLessThan(10);
  });
});

it("money no fight could pay is refused as a run starts, with every reason", () => {
  const bad = paying({ gold: { normal: { min: 20, max: 10 }, elite: { min: 1.5, max: 3 }, boss: -1 } });
  expect(economyFaults(bad.content)).toHaveLength(3);
  expect(() => start(bad, 1)).toThrow(/20 to 10.*1\.5 to 3.*-1/);
  expect(() => start(paying({ gold: { ...gold, normal: { min: 0, max: 2 ** 33 } } }), 1)).toThrow(/economy cannot run/);
  expect(economyFaults(onMap.content)).toEqual([]);
});
