// What the harness is told of a card and of a fight: a card that says "for each" has a count to its name, a count named
// for a card can be read in a fight, and each number kept on the screen is read as it was set.

import { describe, expect, it } from "vitest";
import type { EnemyUid } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fallCounts } from "../mechanics/fall/counts.ts";
import { cardOf, faceAt } from "../mechanics/fall/data.ts";
import { countsRead, fallScales } from "../mechanics/fall/scales.ts";
import { fallIn, read } from "./helpers/fight.ts";
import { foeAt, stage, strike, withHunt } from "./helpers/hunt.ts";

const g = withHunt(game, { turns: [[strike(3)]], kin: { crab: { power: 2, toughness: 3 } }, comes: { 1: ["crab"] } });
const cards = Object.values(game.content.cards).flatMap((def) => ((fc) => (fc === null ? [] : [{ def, fc }]))(cardOf(game, def.id)));

describe("what a card grows with", () => {
  it("is known for every card whose words count something", () => {
    const silent = cards.filter(({ def, fc }) => fc.faces.some((f) => /\bfor each\b|\bas many as\b/i.test(f.text)) && fallScales(game, def).length === 0);
    expect(silent.map(({ def }) => `${def.name}: ${cardOf(game, def.id)!.faces.map((f) => f.text).join(" / ")}`)).toEqual([]);
  });

  it("is a number in a fight, for every count of every card", () => {
    const s = stage(g, { floor: [{ power: 1, toughness: 1 }] });
    const me = fallIn(g, s).followers[0]!;
    for (const { def, fc } of cards) for (const tier of [0, 1]) for (const c of countsRead(game, faceAt(fc, tier).rule)) expect(c.read(read(g, s), fallIn(g, s), { card: 1, follower: me }), `${def.name}: ${c.says}`).toSatisfy(Number.isFinite);
  });
});

describe("the numbers a fight keeps", () => {
  it.each(fallCounts().map((c) => [c.id, c] as const))("%s is read as it was set", (_id, c) => {
    const s = stage(g, { fall: 1 });
    const [es, f] = [read(g, s), fallIn(g, s)];
    const kin = foeAt(g, s, 1)!.uid as EnemyUid;
    for (const n of [3, 1]) {
      c.set(es, f, n, c.on === "foe" ? kin : undefined);
      const now = c.read(es, f);
      expect(typeof now === "number" ? now : now[kin as number]).toBe(n);
    }
  });
});
