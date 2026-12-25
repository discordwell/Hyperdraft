// How Regular and Hard differ in a fight (content/level.ts): every foe of the first three acts has less health and hits
// for less on Regular, in the same moves, and what a trait says of its numbers is true on each.

import { describe, expect, it } from "vitest";
import type { EnemyDef, Op } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { LEVEL, REGULAR, levelled } from "../content/level.ts";
import { fightOf } from "./helpers/fight.ts";

const foes = Object.values(game.content.enemies);
const levelledFoes = foes.filter((e) => e.hardBaseHp !== undefined && !e.acts.includes(4 as never));
const hits = (effect: readonly Op[]): number => effect.reduce((n, o) => n + (o.op === "attack" && typeof o.amount === "number" ? o.amount : 0), 0);

describe("Regular beside Hard", () => {
  it("has every foe of Acts 1 to 3 last less and hit less, in the same moves", () => {
    expect(levelledFoes.length).toBeGreaterThan(20);
    for (const e of levelledFoes) {
      expect(e.hp, e.name).toBeLessThan(e.hardBaseHp!);
      for (const a of e.pattern.actions) {
        const hard = a.hardEffect ?? a.effect;
        expect(hard.map((o) => o.op), `${e.name}'s ${a.name}`).toEqual(a.effect.map((o) => o.op));
        expect(hits(a.effect), `${e.name}'s ${a.name}`).toBeLessThanOrEqual(hits(hard));
      }
    }
    const sum = (f: (e: EnemyDef) => number) => levelledFoes.reduce((n, e) => n + f(e), 0);
    expect(sum((e) => e.hp) / sum((e) => e.hardBaseHp!)).toBeCloseTo(REGULAR.hp, 1);
  });

  it("leaves Hard at each act's own level", () => {
    const any = levelledFoes[0]!;
    const { hardEffect: _, ...move } = any.pattern.actions[0];
    const plain: EnemyDef = { ...any, role: "regular", hp: 100, traits: [], pattern: { ...any.pattern, actions: [{ ...move, effect: [{ op: "attack", amount: 100, times: 1 }] }] } };
    for (const act of [1, 2, 3] as const) {
      const made = levelled(plain, act);
      expect([made.hardBaseHp, hits(made.pattern.actions[0].hardEffect ?? made.pattern.actions[0].effect)]).toEqual([Math.round(100 * LEVEL[act].plain.hp), Math.round(100 * LEVEL[act].plain.hit)]);
      expect([made.hp, hits(made.pattern.actions[0].effect)]).toEqual([Math.round(100 * LEVEL[act].plain.hp * REGULAR.hp), Math.round(100 * LEVEL[act].plain.hit * REGULAR.hit[act])]);
    }
  });

  it("says a growing hit's step as the setting has it", () => {
    const says = (difficulty: "regular" | "hard"): string => {
      const s = fightOf(game, fight("a2-hunt"), STARTER, { act: 2 });
      const o = observe(game, { ...s, run: { ...s.run, difficulty } }).screen;
      return o.view === "encounter" ? o.enemies.flatMap((e) => (e.traits ?? []).map((t) => t.says)).join(" ") : "";
    };
    const step = (share: number) => `${Math.round(4 * LEVEL[2].elite.hit * share)} more`;
    expect(says("regular")).toContain(step(REGULAR.hit[2]));
    expect(says("hard")).toContain(step(1));
  });
});
