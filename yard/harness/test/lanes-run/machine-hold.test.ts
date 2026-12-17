// A stage's end is never failed by the machine, and never opens a round for it (harness unit HX, gap 1). The sixth
// game's T3 end (2026-12-13) was refused five times before it passed and its T4 end once, each time with every check
// green: a test worker killed by SIGILL, a loop past its budget behind three games' measuring jobs that held seven of
// the eight worker slots (twice), the harness's own stuck-chunk test failing under load; each opened a round, and the
// session read the gate again by hand. Here, on the dry run's scratch repository: a busy measuring job of another game
// beside a stage's end, a worker killed by a signal, a loop at its hard stop once, and one at it twice on a free
// machine, which is still the stage's (L86); and a loop that ends green past its budget, which is carried.

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseSpec, runJob } from "../../cmd/job.ts";
import { readAsks } from "../../run/asks.ts";
import type { JournalRow } from "../../run/journal.ts";
import { LANES } from "../../run/lanes.ts";
import { reapStage } from "../../run/reap.ts";
import { MACHINE_HOLD } from "../../run/state.ts";
import { LIMITS } from "../../targets.ts";
import { holders } from "../../../packages/lock/src/index.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR } from "../stage/scratch.ts";
import { YARD } from "../toy.ts";

const made: DryRun[] = [];
const saved = { ...process.env };
let lock = "";
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});
beforeEach(() => {
  lock = mkdtempSync(join(tmpdir(), "yard-hx-lock-"));
  Object.assign(process.env, { YARD_LOCK_DIR: lock, YARD_LOCK_SLOTS: "8", N2_LOCK_MODULE: join(YARD, "packages", "lock", "src", "index.ts") });
  delete process.env["YARD_LOCK_COVER"];
  delete process.env["YARD_LOCK_KIND"];
});
afterEach(() => {
  process.env = { ...saved };
  rmSync(lock, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const loops = (budget: number) => Object.fromEntries(LANES.map((l) => [l, { cmd: ["node", "loop.mjs"], budget, what: `the ${l} loop` }]));
const t1Rounds = (run: DryRun) => ofKind(run.journal(), "round").filter((r) => r.stage === "T1");
const held = (run: DryRun) => run.journal().some((r) => r.event === "gate" && String(r.key).startsWith("machine-hold|T1|"));
const HARD_STOP = LIMITS["loop.hard-stop"].value;
/** A stage end's words for a loop's hard stop on a budget of `budget` s, as a pattern that matches them literally. */
const hardStop = (budget: number): string => `its hard stop of ${Math.round(budget * HARD_STOP * 10) / 10} s, ${HARD_STOP} times its budget of ${budget} s`.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function untilTrue(ok: () => boolean, ms = 20_000): Promise<void> {
  const t0 = Date.now();
  while (!ok()) {
    if (Date.now() - t0 > ms) throw new Error(`not within ${ms} ms`);
    await new Promise((r) => setTimeout(r, 50));
  }
}

describe("a stage's end beside the machine's other work", () => {
  it("gets every slot it asks for from another game's measuring job that holds them, and merges with no round", async () => {
    // Another game's gate measures: a job whose chunk is a measuring tool on seven of the eight slots, as the three
    // games' census and growth jobs held seven on 2026-12-13.
    const other = mkdtempSync(join(tmpdir(), "yard-hx-busy-"));
    Object.assign(process.env, { YARD_READER_KEY_FILE: join(other, "key"), YARD_TEST_VOLUME_BYTES: String(1024 ** 4), YARD_TEST_VOLUME_ROOT: other });
    const out = join(other, "runs", "other", "results", "T5", "r1", "p0.json");
    const spec = parseSpec({ what: "another game's census", fixed: 1, of: "the measures its gate reads", arms: 1, chunks: [{ id: "census", cmd: [process.execPath, join(YARD, "harness", "test", "fixtures", "machine", "busy-tool.ts"), "--workers", "{workers}", "--seconds", "240", "--out", "{out}"], slots: "tool" }], chunkThreadSeconds: 1, workers: 7, wallBudget: 600 }, "busy");
    const chunks = join(other, "chunks");
    const job = runJob({ stage: "T5", game: "other", round: 1, out, spec, chunks, cwd: YARD, print: () => {} });
    try {
      await untilTrue(() => holders().held >= 7);
      const run = new DryRun({ name: "a stage end beside a busy job", stops: [], verdicts: {}, work: {} });
      made.push(run);
      // Its tests ask for all eight workers and take 5 s on them, eight times that on one: within a budget of 8 s
      // (stretched at most four times for a thin grant) only when the lock gives them what they ask for.
      run.lanes.config({ loops: loops(8) });
      run.lanes.loop("slots 8 5000");
      const fails: string[] = [];
      await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "merge").some((r) => r.stage === "T1") || t1Rounds(run).length > 0);
      expect(fails).toEqual([]);
      const st = run.state();
      expect([st.stages["T1"]!.status, st.stages["T1"]!.round, st.stages["T1"]!.loop.fix]).toEqual(["done", 1, 0]);
      expect(t1Rounds(run)).toEqual([]);
      expect(st.halt).toBeNull();
      // Within its budget, not carried as slow: the lock gave the loop what it asked for.
      expect(readAsks(run.dir).filter((a) => a.id.startsWith("T1-"))).toEqual([]);
    } finally {
      await reapStage({ roots: [], recorded: [join(chunks, "started")] });
      await job;
      rmSync(other, { recursive: true, force: true });
    }
  }, 300_000);
});

describe("a stage's end the machine refuses", () => {
  it("holds the stage on a test worker killed by a signal, opens no round and halts nothing, and reads its end again at the next advance by itself", async () => {
    const run = new DryRun({ name: "a crashed test worker at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.loop("machine");
    const fails: string[] = [];
    const out = await drive(run, (ok, what) => void (ok || fails.push(what)), () => held(run));
    expect(fails).toEqual([]);
    const st = run.state();
    expect(st.halt).toBeNull();
    expect([st.stages["T1"]!.status, st.stages["T1"]!.hold, st.stages["T1"]!.round, st.stages["T1"]!.loop.fix]).toEqual(["gating", MACHINE_HOLD, 1, 0]);
    expect(t1Rounds(run)).toEqual([]);
    expect(out.lines.join("\n")).toMatch(/T1's checks passed, and the machine refused its end \(machine\.worker-signal, at .*\), so no round is opened: `pnpm yard advance --game probe` reads its end again by itself from /);
    const end = JSON.parse(readFileSync(join(run.dir, "results", "T1", "r1", "machine.json"), "utf8")) as { faults: { code: string; message: string }[] };
    expect(end.faults[0]!.message).toMatch(/a test worker killed by a signal, and again when its step ran alone, with no test failing/);

    // Read again too soon by the run's clock: nothing moves. Past the gap, still the machine's: it holds again, no round.
    await run.advance();
    expect(run.journal().filter((r) => String(r.key).startsWith("machine-read|T1|"))).toEqual([]);
    run.hours += 1;
    await run.advance();
    expect(run.journal().filter((r) => String(r.key).startsWith("machine-read|T1|"))).toHaveLength(1);
    expect([run.state().stages["T1"]!.hold, run.state().halt, t1Rounds(run)]).toEqual([MACHINE_HOLD, null, []]);
    // The machine passes the loop: the next advance reads the end again and merges, with no round and no regate.
    run.lanes.loop("pass");
    run.hours += 1;
    await run.advance();
    const after = run.state();
    expect([after.stages["T1"]!.status, after.stages["T1"]!.round, after.stages["T1"]!.loop.fix, after.halt]).toEqual(["done", 1, 0, null]);
    expect(t1Rounds(run)).toEqual([]);
  }, 300_000);

  it("reads a loop at its hard stop once more, and merges on the second reading with no round", async () => {
    const run = new DryRun({ name: "a loop at its hard stop once at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.config({ loops: loops(1) });
    // Past its hard stop the first time it runs, by 3 s.
    run.lanes.loop(`over-once ${join(run.root, "over-once")} ${(HARD_STOP + 3) * 1000}`);
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "merge").some((r) => r.stage === "T1") || t1Rounds(run).length > 0);
    expect(fails).toEqual([]);
    expect([run.state().stages["T1"]!.status, run.state().stages["T1"]!.loop.fix]).toEqual(["done", 0]);
    expect(t1Rounds(run)).toEqual([]);
    expect(readFileSync(join(run.dir, "results", "T1", "r1", "stage-end.log"), "utf8")).toMatch(new RegExp(`ran past ${hardStop(1)}, on a machine the bench did not read as loaded past its cap; read once more`));
  }, 300_000);

  it("calls a loop at its hard stop twice on a machine with room and every worker it asked for the stage's (L86)", async () => {
    const run = new DryRun({ name: "a loop that never ends at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.config({ loops: loops(0.2) });
    run.lanes.loop("sleep");
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => t1Rounds(run).length > 0);
    expect(fails).toEqual([]);
    expect(t1Rounds(run)[0]!["why"]).toMatch(new RegExp(`run\\.stage-end .*ran at the merged head past ${hardStop(0.2)}, and was stopped, read twice \\(L86\\)`));
  }, 300_000);
});

// 2026-12-17 (BRIEF 5.47, the owner, 2026-12-15): a green loop past its budget is carried, not a failed end. Last
// Train's T5 and the Beast's A1 ends failed three times that day with their gates passed and their loops green when run
// to the end, the load rising during the loop where the bench before it had not seen it.
describe("a stage's end whose loop ends green past its budget", () => {
  it("merges with no round and no hold, and asks the harness once", async () => {
    const run = new DryRun({ name: "a slow green loop at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.config({ loops: loops(1) });
    run.lanes.loop("wait 2500");
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "merge").some((r) => r.stage === "T1") || t1Rounds(run).length > 0 || held(run));
    expect(fails).toEqual([]);
    const st = run.state();
    expect([st.stages["T1"]!.status, st.stages["T1"]!.round, st.stages["T1"]!.loop.fix, st.stages["T1"]!.hold ?? null, st.halt]).toEqual(["done", 1, 0, null, null]);
    expect(t1Rounds(run)).toEqual([]);
    expect(readFileSync(join(run.dir, "results", "T1", "r1", "stage-end.log"), "utf8")).toMatch(/: green in [\d.]+ s at \w+, past its budget of 1 s: carried as slow, not a fault of the stage's/);
    expect(readAsks(run.dir).filter((a) => a.id.startsWith("T1-")).map((a) => [a.id, a.to, a.status])).toEqual([["T1-loop-slow", "harness", "open"]]);
  }, 300_000);
});
