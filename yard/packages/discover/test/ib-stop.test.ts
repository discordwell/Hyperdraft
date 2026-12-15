// A census stopped part way (harness unit IB, step 1: the fault on delve's A3, 2026-12-15). Played on the scaffold with
// the pool stopped after a few chunks, as a job's wall budget stops it: every arm has some runs, not the first few arms
// all of theirs and the rest none.

import { describe, expect, it } from "vitest";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { Pool, knownGame, measureCensus } from "../src/index.ts";
import type { CensusJob } from "../src/index.ts";

/** A pool that plays `left` census chunks and then stops, as a start stopped at its wall budget; it names what it played. */
class StoppingPool extends Pool {
  readonly played: string[] = [];
  private left: number;
  constructor(left: number) {
    super(0);
    this.left = left;
  }
  override run<K extends Parameters<Pool["run"]>[0]>(kind: K, input: Parameters<Pool["run"]>[1]): ReturnType<Pool["run"]> {
    if (this.left <= 0) return Promise.reject(new Error("stopped: the wall budget")) as ReturnType<Pool["run"]>;
    this.left--;
    this.played.push((input as CensusJob).arm.id);
    return super.run(kind, input as never) as ReturnType<Pool["run"]>;
  }
}

describe("a census stopped part way", () => {
  it("has given every arm runs before any arm more than its first chunk", async () => {
    const ref = { module: "test:ib-stop", export: "game" };
    knownGame(ref, scaffold);
    const pool = new StoppingPool(4);
    const players = [{ name: "strongest", what: "the greedy player", spec: { bot: "greedy" as const } }];
    const cards = ["scaffold_look", "scaffold_heavy"];
    await measureCensus({ pool, ref, game: scaffold, difficulty: "hard", players, cards, runs: 12, seedPool: "dev", from: 0, per: 3, engine: [], payLine: 0, log: () => {} }).catch(() => null);
    await pool.close();
    // Four arms (base, dead, two cards) of four chunks each: a stop after four chunks has one chunk of each.
    expect([...new Set(pool.played)].sort()).toEqual(["strongest:base", "strongest:card:scaffold_heavy", "strongest:card:scaffold_look", "strongest:dead"]);
  });
});
