// The walk that says whether a game can be played to its end (bin/walk-run.ts): one planted game for each thing that stops a
// person, and what it must not call one.

import { describe, expect, it } from "vitest";
import type { EndTurnPayloads, EnemyDef, Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import { hangWatch, walkPlan, walkRun } from "../bin/walk-run.ts";
import type { WalkRun } from "../bin/walk-run.ts";
import { cappedKind } from "../bin/census-problem.ts";
import { bothBlock } from "./plants/both-block.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const stub = scaffold as unknown as Game;
const run = (over: Partial<WalkRun> = {}): WalkRun => ({ arm: "real", player: "greedy", difficulty: "regular", seed: 1001, variant: null, ...over });

/** `game` whose turn's end lists what `menu` gives, and takes only what `problem` lets through. */
function ending(game: Game, over: Partial<EndTurnPayloads>): Game {
  const { mechanics } = game.rules;
  return { ...game, rules: { ...game.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, endTurn: { ...mechanics.defining.endTurn!, ...over } } } } } as Game;
}

/** `game` whose foes met in the given act alone take an action that is not there, so their first turn throws. */
function throwsInAct(game: Game, act: number): Game {
  const cases = Object.values(game.content.cases);
  const met = (of: (act: number) => boolean): Set<string> => new Set(cases.filter((c) => of(c.act)).flatMap((c) => c.enemies.map((slot) => slot.enemy as string)));
  const elsewhere = met((a) => a !== act);
  const enemies: Record<string, EnemyDef> = { ...game.content.enemies };
  for (const id of met((a) => a === act)) if (!elsewhere.has(id)) enemies[id] = { ...enemies[id]!, pattern: { ...enemies[id]!.pattern, opener: [], then: { kind: "cycle", order: ["nowhere" as never] } } };
  return { ...game, content: { ...game.content, enemies: enemies as Game["content"]["enemies"] } };
}

// The promise that no run stands still or stops: each thing that stops a person, planted once.
describe("a walk", () => {
  it("ends every run of a game that plays, the same way each time", () => {
    const w = walkRun(stub, run());
    expect([w.finding, w.cut]).toEqual([null, null]);
    expect(["won", "lost"]).toContain(w.end);
    expect(walkRun(stub, run())).toEqual(w);
    for (const player of ["random", "first"] as const) expect(walkRun(stub, run({ player })).finding).toBeNull();
  });

  it("meets a crash in the third act with the hero's health held, though every run at real health dies first", () => {
    const game = throwsInAct(noir, 3);
    const plan = walkPlan(game);
    const real = plan.real.filter((r) => r.player === "greedy").slice(0, 2).map((r) => walkRun(game, r));
    expect(real.map((w) => w.finding)).toEqual(real.map(() => null));
    expect(Math.max(...real.map((w) => w.act))).toBeLessThan(3);
    const held = plan.held.map((r) => () => walkRun(game, r)).reduce<ReturnType<typeof walkRun> | null>((got, walk) => (got?.finding != null ? got : walk()), null)!;
    expect(held.finding).toMatchObject({ kind: "crash", where: expect.stringMatching(/act 3/) });
    expect(held.finding!.what).toMatch(/threw: .*nowhere.* \(yard\/packages\/core\/src\/[^ ]+\.ts:\d+\)$/);
  });

  it("finds an action the game offers and refuses", () => {
    let n = 0;
    const w = walkRun(ending(stub, { menu: () => [`turn-${n++}`], problem: () => "not now", cards: () => [] }), run());
    expect(w.finding).toMatchObject({ kind: "refused", what: expect.stringMatching(/^it offers endTurn:turn-\d+ and refuses it$/) });
  });

  it("finds a screen with no action", () => {
    expect(walkRun(ending(stub, { menu: () => [] }), run({ player: "first" })).finding).toMatchObject({ kind: "stuck", what: "no action is offered" });
  });

  it("finds a fight nobody can end, and calls one a searching player ends a dawdle", () => {
    expect(walkRun(bothBlock(stub), run()).finding).toMatchObject({ kind: "no-end", what: expect.stringContaining("neither a searching player nor one 5 times as wide ends this fight") });
    // A hero whose health is held cannot lose, so his long fight says nothing.
    expect(walkRun(bothBlock(stub), run({ arm: "held" }))).toMatchObject({ end: "cut", finding: null });
  });

  it("finds a new run that does not start", () => {
    const acts = stub.content.acts.map((a) => ({ ...a, coldOpens: ["nowhere"] })) as unknown as Game["content"]["acts"];
    expect(walkRun({ ...stub, content: { ...stub.content, acts } }, run()).finding).toMatchObject({ kind: "no-start", where: "a new run" });
  });
});

// The same promise where a rule never comes back, so that the walk cannot say it: told by the work done, not by the clock,
// since a loaded machine is no rule that hangs, and never while a player judges a fight.
it("a rule that never comes back is seen by the work it has done", () => {
  const ticks = new Int32Array(new SharedArrayBuffer(8));
  let cpu = 0;
  const hung = hangWatch(ticks, 60, () => ({ user: cpu * 1e6, system: 0 }));
  const after = (s: number, calls: number, judging: number): boolean => {
    cpu += s;
    ticks.set([calls, judging]);
    return hung();
  };
  expect([after(50, 0, 0), after(50, 1, 0), after(500, 1, 1), after(50, 1, 0), after(20, 1, 0)]).toEqual([false, false, false, false, true]);
});

// 2026-12-22: a long run was told as one that cannot end.
it("a run the census cut off is one that cannot end only where the walk of the same run says so", () => {
  expect(cappedKind(bothBlock(stub), "greedy", 1001, "regular")).toBe("no-end");
  expect(cappedKind(stub, "greedy", 1001, "regular")).toBe("long");
});
