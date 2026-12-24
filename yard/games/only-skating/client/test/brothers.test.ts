// The Two Brothers as the page has them (the rule: mechanics/line/spots-bosses.ts `PLANK`; plank.ts): who stands on the
// ground and who hangs in the air, what stands over each of their heads, and what is said when both are down. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/brothers.test.ts

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import { beatenOf } from "../diary.ts";
import { engine } from "../engine.tsx";
import { upOf } from "../plank.ts";
import { foesLaid, intentOf } from "../table.tsx";

const at = (left: number, right: number): GameState =>
  edit(game, fightOf(game, fight("a2-plank"), Array.from({ length: 10 }, () => "brace"), { difficulty: "hard" }), (es) => void [left, right].forEach((hp, i) => (es.enc.enemies[i]!.hp = hp)));
const encOf = (s: GameState) => {
  const o = engine.observe(s);
  if (o.screen.view !== "encounter") throw new Error("no fight");
  return o.screen;
};
const ups = (left: number, right: number): readonly (number | null)[] => ((foes) => foes.map((e) => upOf(e, foes)))(encOf(at(left, right)).enemies);

describe("the Two Brothers' plank", () => {
  it("has whoever has more health left lower than the other, both alike while they are level, and whoever is left alone on the ground", () => {
    expect(ups(900, 900)[0]).toBe(ups(900, 900)[1]);
    for (const [more, less] of [[900, 890], [900, 500], [900, 10]] as const) {
      expect(ups(more, less)[0], `${more} ${less}`).toBeLessThan(ups(more, less)[1]!);
      expect(ups(less, more)[1], `${less} ${more}`).toBeLessThan(ups(less, more)[0]!);
    }
    expect(ups(900, 0)[0]).toBe(0);
    expect(ups(0, 900)[1]).toBe(0);
  });

  it("keeps what stands over a head by the head: lower over whoever is lower", () => {
    const heads = foesLaid(encOf(at(900, 300))).map((f) => f.head ?? 1);
    expect(heads[0]).toBeLessThan(heads[1]!);
  });

  it("shows the blow over the one who has more, and over the other that he doesn't hit, and why", () => {
    const enc = encOf(at(900, 500)), [left, right] = enc.enemies.map((e) => intentOf(e, enc)!.chips);
    expect(left![0]!.n).toBeGreaterThan(0);
    expect(right).toHaveLength(1);
    expect(right![0]!.n).toBeNull();
    expect(right![0]!.tip).toMatch(/doesn't hit you this turn.*more health left/);
  });

  it("draws two men, not one man twice, and both by one name when they are down", () => {
    expect(foesLaid(encOf(at(900, 900))).map((f) => f.drawn ?? f.enemy)).toEqual(["brother", "brother_right"]);
    const beaten = beatenOf({ before: { screen: { view: "encounter", case: { id: fight("a2-plank") } } }, after: { screen: { view: "reward" } } } as never, { beaten: null } as never);
    expect(beaten).toEqual({ enemy: "brother", name: "The Two Brothers", both: true });
  });
});
