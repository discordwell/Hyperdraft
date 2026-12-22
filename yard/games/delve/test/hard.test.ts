// What Hard does to the foes (content/hard.ts, 2026-12-22): it grows them and changes nothing Regular meets. The owner:
// "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy with full notes".

import { describe, expect, it } from "vitest";
import type { EnemyDef, Op } from "../../../packages/core/src/index.ts";
import { actionDef, enemyMaxHp, initialRun, seed } from "../../../packages/core/src/index.ts";
import { ACT_ONE } from "../content/act1/index.ts";
import { ENEMIES } from "../content/foes.ts";
import { game } from "../content/index.ts";

const run = (difficulty: "regular" | "hard") => initialRun(game, { seed: seed(1), difficulty, forced: {} });

/** Every number of an effect's hits, in order, a hit of three counted three times. */
const hits = (ops: readonly Op[]): number[] =>
  ops.flatMap((op) => (op.op === "attack" ? Array.from({ length: Number(op.times) }, () => Number(op.amount)) : op.op === "if" ? [...hits(op.then), ...hits(op.else)] : []));

const movesOf = (e: EnemyDef, difficulty: "regular" | "hard") => e.pattern.actions.map((a) => hits(actionDef(e.pattern, a.id, difficulty).effect));

describe("Hard's foes", () => {
  it("are Regular's or stronger: no move hits for less, none has less health", () => {
    for (const e of ENEMIES) {
      expect(enemyMaxHp(game, run("hard"), e), e.name).toBeGreaterThanOrEqual(enemyMaxHp(game, run("regular"), e));
      const [hard, regular] = [movesOf(e, "hard"), movesOf(e, "regular")];
      regular.forEach((r, i) => {
        expect(hard[i]!.length, `${e.name}: ${e.pattern.actions[i]!.name}`).toBe(r.length);
        r.forEach((n, j) => expect(hard[i]![j]!, `${e.name}: ${e.pattern.actions[i]!.name}`).toBeGreaterThanOrEqual(n));
      });
    }
  });

  it("hit harder in every fight of Acts 2 and 3, and at every harder fight and boss", () => {
    for (const c of Object.values(game.content.cases)) {
      if (c.act === 1 && c.tier === "normal") continue;
      const foes = [...c.enemies, ...c.waves.flatMap((w) => w.enemies)].map((s) => game.content.enemies[s.enemy]!);
      expect(foes.some((e) => JSON.stringify(movesOf(e, "hard")) !== JSON.stringify(movesOf(e, "regular"))), c.name).toBe(true);
    }
  });

  it("are Regular's own in the run's first fights, which stay kind to a starter deck: Act 1's cold opens and its middle", () => {
    const first = [...ACT_ONE.coldOpens, ACT_ONE.middle].map((id) => game.content.cases[id]!);
    for (const e of first.flatMap((c) => [...c.enemies, ...c.waves.flatMap((w) => w.enemies)]).map((s) => game.content.enemies[s.enemy]!)) {
      expect(movesOf(e, "hard"), e.name).toEqual(movesOf(e, "regular"));
      expect(enemyMaxHp(game, run("hard"), e), e.name).toBe(e.hp);
    }
  });
});
