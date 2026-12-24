// The Two Brothers as the page has them (the rule: mechanics/line/spots-bosses.ts `PLANK`; plank.ts): who stands on the
// ground and who hangs in the air, what stands over each of their heads, and what is said when both are down. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/brothers.test.ts

import { describe, expect, it } from "vitest";
import type { EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { PLANK } from "../../mechanics/line/spots-bosses.ts";
import type { SpotTrickView } from "../../mechanics/types.ts";
import { edit, fightOf, lineIn } from "../../test/helpers/fight.ts";
import { costsOf } from "../costs.ts";
import { beatenOf } from "../diary.ts";
import { engine } from "../engine.tsx";
import { upOf } from "../plank.ts";
import { liveThings } from "../spot-board.tsx";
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

  it("goes over as her landing hits, by the health the page shows them with, and not when all of the turn has been shown", () => {
    const enc = encOf(at(900, 900)), trick = (enc.mech as unknown as { line: { spot: { trick: SpotTrickView } } }).line.spot.trick;
    const [left, right] = enc.enemies as [EnemyView, EnemyView];
    expect(trick.things["plank"]).toBe(0.5);
    expect(liveThings(trick, enc.enemies, [{ ...left, hp: 300 }, right])["plank"]).toBeGreaterThan(0.5);
    expect(liveThings(trick, enc.enemies, [left, { ...right, hp: 0 }])["plank"]).toBe(0);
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

  it("has over each of them, once she points at LAND, what he hits her for after that landing, and at rest what riding brings", () => {
    const s = edit(game, at(900, 900), (es) => {
      const line = es.enc.mech!["line"] as unknown as ReturnType<typeof lineIn>;
      line.cards.push({ uid: es.enc.piles.hand[0]!.uid as number, key: "brace", tier: 0, points: 300, plain: true, put: { spin: 0, grind: 0, hands: 0, flip: 0 } });
      line.plainPoints = 300;
    });
    const { turn } = engine.observe(s), enc = encOf(s), uids = enc.enemies.map((e) => e.uid as number), n = PLANK.level[1] + Math.floor(300 / PLANK.each[1]);
    const over = (onto: number | null): readonly number[] => {
      const asked = turn?.ends.find((e) => e.kind === "land" && e.foe === onto)?.key ?? null;
      return enc.enemies.map((e) => ((blow) => (intentOf(e, enc, blow)!.chips[0]!.glyph === "spares" || blow === undefined || blow.pale ? 0 : (blow.n as number)))(costsOf(turn, null, asked, { hp: 60, block: 0 }, null).blows.get(e.uid as number)));
    };
    expect(over(null)).toEqual([PLANK.level[1], 0]);
    expect(over(uids[0]!)).toEqual([0, n]);
    expect(over(uids[1]!)).toEqual([n, 0]);
  });

  it("draws two men, not one man twice, and both by one name when they are down", () => {
    expect(foesLaid(encOf(at(900, 900))).map((f) => f.drawn ?? f.enemy)).toEqual(["brother", "brother_right"]);
    const beaten = beatenOf({ before: { screen: { view: "encounter", case: { id: fight("a2-plank") } } }, after: { screen: { view: "reward" } } } as never, { beaten: null } as never);
    expect(beaten).toEqual({ enemy: "brother", name: "The Two Brothers", both: true });
  });
});
