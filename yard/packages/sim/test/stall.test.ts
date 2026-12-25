// A stall is not a loss (yard/notes/delve-why/WHY.md ask 10). A run cut off inside a fight in which the player lost no
// health in the last ten turns stalled: the player waited while nothing threatened it, so the run is counted apart
// from wins and losses, in the run's row, the stats, an A/B and a player-cause headline. Before, the run harness had no
// cap on a fight's turns and a waiting player ran to the action cap (20,000 steps) as "capped"; the second game's own
// driver scored such a run as lost.

import { describe, expect, it } from "vitest";
import type { Game, Observation } from "@yard/core";
import { enemyId } from "@yard/core";
import type { Bot, Decision, PublicModel, RunRow } from "../src/index.ts";
import { RUN_DEFAULTS, endAtCap, formatAb, newStats, playMeasuredRun, runsHeadline, summarise } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

/** The planted player that waits: in a fight it ends every turn laying nothing; elsewhere it takes the first listed. */
class Waiter implements Bot {
  readonly name = "waiter";
  reset(): void {}
  decide(obs: Observation, _model: PublicModel): Decision {
    const wait = obs.legal.find((l) => l.key === "endTurn:");
    return { key: (obs.screen.view === "encounter" && wait !== undefined ? wait : obs.legal[0]!).key, steps: 0, search: null };
  }
}

/** The fixture with the dummy, the cold open's only foe, made harmless: it braces and never swings. */
const harmless: Game = (() => {
  const id = enemyId("scaffold_dummy");
  const d = fixture.content.enemies[id]!;
  const brace = d.pattern.actions.find((a) => a.id.endsWith("brace"))!;
  const calm = { ...d, pattern: { ...d.pattern, actions: [{ ...brace, effect: brace.effect.filter((op) => op.op !== "attack") }], then: { kind: "cycle" as const, order: [brace.id] } } };
  return { ...fixture, content: { ...fixture.content, enemies: { ...fixture.content.enemies, [id]: calm } } };
})();

const run = (game: Game, fightTurns: number): RunRow => playMeasuredRun(game, 3, new Waiter(), newStats(), { ...RUN_DEFAULTS, fightTurns });

describe("a stall is not a loss", () => {
  // Stays: a run that only waited was told as lost, 11 December 2026.
  it("a player that waits out a foe that never hurts it stalls: apart from wins and losses", () => {
    const stats = newStats();
    const row = playMeasuredRun(harmless, 3, new Waiter(), stats, { ...RUN_DEFAULTS, fightTurns: 30 });
    expect(row.result).toBe("stalled");
    expect([stats.won, stats.lost, stats.capped, stats.stalled]).toEqual([0, 0, 0, 1]);
  });

  it("a player that waits while it is hurt is cut off as capped, not stalled; one hurt to death has lost", () => {
    expect(run(fixture, 6).result).toBe("capped");
    expect(run(fixture, 100).result).toBe("lost");
  });

  it("with no fight cap named, a waiting player stalls at the harness's own cap, long before the action cap", () => {
    expect(playMeasuredRun(harmless, 3, new Waiter(), newStats()).result).toBe("stalled");
  });

  it("the rule: no health lost in the last ten turns, health gained or kept", () => {
    expect(endAtCap(Array(12).fill(50), 50)).toBe("stalled");
    expect(endAtCap([...Array(11).fill(50), 49], 49)).toBe("capped");
    expect(endAtCap([40, ...Array(11).fill(50)], 52)).toBe("stalled");
    expect(endAtCap(Array(5).fill(50), 50)).toBe("capped");
  });

  it("an A/B and a player-cause headline count stalls apart", () => {
    const a = [run(harmless, 30), run(fixture, 100)];
    const b = [a[0]!, a[1]!];
    const s = summarise(a, b);
    expect([s.stalledA, s.stalledB, s.winsA]).toEqual([1, 1, 0]);
    expect(formatAb(s, "a", "b")).toContain("stalled (neither won nor lost): A 1, B 1");
    expect(runsHeadline("runs won", [a[0]!], [a[0]!]).stalled).toEqual({ base: 1, wider: 1 });
  });
});
