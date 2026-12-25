// A measure of whole runs by arm stopped part way (harness unit IB, step 1: the fault on delve's A3, 2026-12-15). Played on the scaffold with
// the pool stopped after a few chunks, as a job's wall budget stops it: every arm has some runs, not the first few arms
// all of theirs and the rest none (before the unit: the first arm's four chunks and nothing else), and the result was
// written whole before the stop.

import { describe, expect, it } from "vitest";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { Pool, knownGame, packStamped, unpackStamped } from "../src/index.ts";
import type { BudgetRead, CensusJob, Sampled } from "../src/index.ts";
import { playCards } from "./fixtures/card-arms.ts";

/** A pool that plays `left` chunks and then stops, as a start stopped at its wall budget; it names what it played. */
class StoppingPool extends Pool {
  readonly played: string[] = [];
  private left: number;
  constructor(left: number) {
    super(0);
    this.left = left;
  }
  override costed<K extends Parameters<Pool["costed"]>[0]>(kind: K, input: Parameters<Pool["costed"]>[1]): ReturnType<Pool["costed"]> {
    if (this.left <= 0) return Promise.reject(new Error("stopped: the wall budget")) as ReturnType<Pool["costed"]>;
    this.left--;
    this.played.push((input as CensusJob).arm.id);
    return super.costed(kind, input as never) as ReturnType<Pool["costed"]>;
  }
}

describe("a measure stopped part way", () => {
  // Bug 2026-12-15: a measure stopped part way had all runs of its first arms and none of the rest.
  it("has given every arm runs before any arm more than its first chunk, and written what it read", async () => {
    const ref = { module: "test:ib-stop", export: "game" };
    knownGame(ref, scaffold);
    const pool = new StoppingPool(3);
    const players = [{ name: "strongest", what: "the greedy player", spec: { bot: "greedy" as const } }];
    const cards = ["scaffold_look", "scaffold_heavy"];
    const written: string[] = [];
    await playCards({ pool, ref, players, cards, runs: 12, first: 3, per: 3, onPass: (arms) => void written.push(JSON.stringify(packStamped(arms))) }).catch(() => null);
    await pool.close();
    // Three arms (dead, two cards) of four chunks each: a stop after three chunks has one chunk of each.
    expect([...new Set(pool.played)].sort()).toEqual(["strongest:card:scaffold_heavy", "strongest:card:scaffold_look", "strongest:dead"]);
    // The first pass ended before the stop, and its result reads back with every arm's three runs.
    const read = unpackStamped(JSON.parse(written[0]!)) as Sampled[];
    expect(read.map((a) => [a.arm.id, a.runs.length])).toEqual([
      ["strongest:dead", 3],
      ["strongest:card:scaffold_look", 3],
      ["strongest:card:scaffold_heavy", 3],
    ]);
  });

  it("is read as far as it went when it stops inside a pass: the arms played, each with its runs, the rest with none", async () => {
    const ref = { module: "test:ib-stop-inside", export: "game" };
    knownGame(ref, scaffold);
    const pool = new StoppingPool(2);
    const players = [{ name: "strongest", what: "the greedy player", spec: { bot: "greedy" as const } }];
    const cards = ["scaffold_look", "scaffold_heavy"];
    let last: { text: string; read: BudgetRead } | null = null;
    await playCards({ pool, ref, players, cards, runs: 12, first: 3, per: 3, writeEvery: 0, onPass: (arms, read) => void (last = { text: JSON.stringify(packStamped(arms)), read }) }).catch(() => null);
    await pool.close();
    // A pass of three chunks stopped after two: written after each, the reference arm first.
    const got = last as { text: string; read: BudgetRead } | null;
    expect(got?.read.ended).toBe("running");
    expect((unpackStamped(JSON.parse(got!.text)) as Sampled[]).map((a) => [a.arm.id, a.runs.length])).toEqual([
      ["strongest:dead", 3],
      ["strongest:card:scaffold_look", 3],
      ["strongest:card:scaffold_heavy", 0],
    ]);
  });
});
