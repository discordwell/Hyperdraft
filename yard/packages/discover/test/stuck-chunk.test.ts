// No measure plays for ever unseen: a part of it that will not end is named, then stopped, and one that is only slow is
// neither.

import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PLANT_FIGHTS, plantGame } from "@yard/content-plant";
import type { KeptChunk, Progress } from "@yard/sim";
import { ChunkStuck, ProgressFile, STOP_LEAST_S, STUCK_LEAST_S, UNFENCED_S, UNFENCED_STOP_S, parseFlags } from "@yard/sim";
import type { CensusJob } from "../src/index.ts";
import { DiskCache, Lab, Pool, startOf } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const dir = testDir("yard-stuck-chunk-");
// A slot of this file's own: it plays the same however many others wait for the machine's.
const lock = process.env["YARD_LOCK_DIR"];
beforeAll(() => void (process.env["YARD_LOCK_DIR"] = join(dir, "lock")));
afterAll(() => {
  if (lock === undefined) delete process.env["YARD_LOCK_DIR"];
  else process.env["YARD_LOCK_DIR"] = lock;
  rmSync(dir, { recursive: true, force: true });
});

/** A progress file on a clock the test moves, with `kept` parts read from the cache and `played` parts of ten seconds. */
function clocked(kept: number, played: number) {
  let now = 0;
  const p = new ProgressFile({ file: null, tool: "t", game: "g", heartbeatMs: 0, now: () => now });
  const begin = (key: string): number => p.start({ key, arm: "a", seeds: [1, 1], replay: "" });
  for (let i = 0; i < kept; i++) p.fromCache();
  for (let i = 0; i < played; i++) p.end(begin(`part ${i}`), 10);
  begin("the last");
  /** What is said of the last part once it is `s` seconds old: named as stuck, and stopped. */
  return (s: number): readonly [boolean, boolean] => {
    now = s * 1000;
    const r = p.beat();
    return [r.stuck.length > 0, r.stopped !== null];
  };
}

describe("a part of a measure that will not end", () => {
  // Bug 2026-12-13: a measure sat five hours in one part, unseen.
  it("is named, then stopped, once it is far past its fellows", () => {
    const at = clocked(0, 12);
    expect([STUCK_LEAST_S - 1, STUCK_LEAST_S * 5, STOP_LEAST_S + 1].map(at)).toEqual([[false, false], [true, false], [true, true]]);
  });

  // Bugs 2026-12-13 and 14: after a warm cache a healthy part was named by the times of those read, and a hang was never stopped.
  it("is held to no time read from the cache, and is stopped all the same", () => {
    for (const played of [0, 2]) {
      const at = clocked(900, played);
      expect([UNFENCED_S - 1, UNFENCED_S + 1, UNFENCED_STOP_S + 1].map(at), `${played} played`).toEqual([[false, false], [true, false], [true, true]]);
    }
  });

  // Bug 2026-12-13: a part half read from the cache counted as a fellow played whole.
  it("is held to no time of a part half read from the cache", async () => {
    const plant = plantGame(1).game;
    const read = async (shuffles: number): Promise<string | null> => {
      const pool = new Pool(0, new DiskCache(join(dir, "half")), "half", { file: null, tool: "t", game: "g" });
      const fights = PLANT_FIGHTS.slice(0, 3).map((c) => ({ case: c, difficulty: "regular" as const, hp: 40 }));
      await new Lab(pool, { module: "@yard/content-plant", export: "plant1" }, { fights, shuffles, seedBase: 1000, death: 20 }, { bot: { bot: "greedy" }, rules: [] }).outs(startOf(plant, "regular").build);
      return JSON.stringify(pool.progress!.read().fence);
    };
    expect(await read(1)).not.toBe("null");
    expect(await read(2)).toBe("null");
  });

  // Bug 2026-12-13: the same, played: the measure fails, says which part, and keeps the job that plays it alone.
  it("ends the measure, which says which part it was and keeps it", async () => {
    const file = join(dir, "growth.progress.json");
    const thinker = parseFlags(["--bot", "p4", "--policy", "prior", "--la-kinds", "card,board", "--la-samples", "1", "--la-horizon", "0"]).spec;
    const endless = { ...thinker, lookahead: { ...thinker.lookahead, fightTurns: 1_000_000_000, actions: Number.MAX_SAFE_INTEGER } };
    const job = (id: string, bot: CensusJob["bot"], seed: number): CensusJob => ({ game: { module: fileURLToPath(new URL("./fixtures/stuck.ts", import.meta.url)), export: "stuck" }, bot, difficulty: "hard", arm: { id, player: "p", added: [], draft: "none" }, seeds: [seed], engine: [] });
    // One thread, so that its fellows are done before it starts; then the clock runs a thousand times as fast.
    let played = 0;
    let from = Infinity;
    const now = (): number => Date.now() + 1000 * Math.max(0, Date.now() - from);
    const progress = { file, tool: "discover:growth", game: "stuck", least: { stuck: 0, stop: 0 }, now };
    const pool = new Pool(1, null, "", progress);
    pool.onPlayed = () => void (++played === 12 && (from = Date.now()));
    const thrown: unknown = await pool.all("census", [...Array.from({ length: 12 }, (_, i) => job("plain", { bot: "greedy" }, i + 1)), job("planted", endless, 101)]).catch((e: unknown) => e);
    await pool.close(thrown);
    expect(thrown).toBeInstanceOf(ChunkStuck);
    const p = JSON.parse(readFileSync(file, "utf8")) as Progress;
    expect(p).toMatchObject({ state: "stopped", done: 12, stopped: { fault: "lab.chunk-stuck", arm: "planted", seeds: [101, 101] } });
    const kept = join(fileURLToPath(new URL("../../..", import.meta.url)), p.stopped!.replay.split(" ").at(-1)!);
    expect((JSON.parse(readFileSync(kept, "utf8")) as KeptChunk).job.input).toMatchObject({ arm: { id: "planted" }, seeds: [101] });
  }, 60_000);
});
