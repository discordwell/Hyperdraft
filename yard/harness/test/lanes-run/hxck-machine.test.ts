// The HX check's own plants for gap 1, on the dry run's scratch repository: a measuring job of another game whose chunk
// is covered (a game's fork chunk, which yields only at its end) and holds every one of the eight slots, beside a stage
// end that asks for all eight; then a stage end red on a test of the game's own, which still opens its round, and on a
// test of the harness's, which still holds as HW built it.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseSpec, runJob } from "../../cmd/job.ts";
import type { JournalRow } from "../../run/journal.ts";
import { LANES } from "../../run/lanes.ts";
import { reapStage } from "../../run/reap.ts";
import { MACHINE_HOLD, TEST_HOLD } from "../../run/state.ts";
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
  lock = mkdtempSync(join(tmpdir(), "yard-hxck-lock-"));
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

async function untilTrue(ok: () => boolean, ms = 20_000): Promise<void> {
  const t0 = Date.now();
  while (!ok()) {
    if (Date.now() - t0 > ms) throw new Error(`not within ${ms} ms`);
    await new Promise((r) => setTimeout(r, 50));
  }
}

describe("the HX check: a stage end beside a covered job on every slot", () => {
  it("merges or holds for the machine, and opens no round", async () => {
    const other = mkdtempSync(join(tmpdir(), "yard-hxck-busy-"));
    Object.assign(process.env, { YARD_READER_KEY_FILE: join(other, "key"), YARD_TEST_VOLUME_BYTES: String(1024 ** 4), YARD_TEST_VOLUME_ROOT: other });
    const out = join(other, "runs", "other", "results", "T5", "r1", "p0.json");
    // A fork chunk of another game: covered by its job's lease of all eight slots, it gives none back until it ends.
    const spec = parseSpec({ what: "another game's forks", fixed: 1, of: "its forks", arms: 1, chunks: [{ id: "fork-a", cmd: [process.execPath, "-e", "setTimeout(() => require('node:fs').writeFileSync(process.argv[1], '{}'), 45000)", "{out}"], measure: true }], chunkThreadSeconds: 1, workers: 8, wallBudget: 600 }, "busy");
    const chunks = join(other, "chunks");
    const job = runJob({ stage: "T5", game: "other", round: 1, out, spec, chunks, cwd: YARD, print: () => {} });
    try {
      await untilTrue(() => holders().held >= 8);
      const run = new DryRun({ name: "a stage end beside a covered job", stops: [], verdicts: {}, work: {} });
      made.push(run);
      run.lanes.config({ loops: loops(8) });
      run.lanes.loop("slots 8 5000");
      const fails: string[] = [];
      await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "merge").some((r) => r.stage === "T1") || t1Rounds(run).length > 0 || run.state().stages["T1"]!.hold === MACHINE_HOLD);
      expect(fails).toEqual([]);
      const st = run.state();
      expect(t1Rounds(run)).toEqual([]);
      expect(st.stages["T1"]!.loop.fix).toBe(0);
      expect(st.halt).toBeNull();
      expect(st.stages["T1"]!.status === "done" || st.stages["T1"]!.hold === MACHINE_HOLD).toBe(true);
    } finally {
      await reapStage({ roots: [], recorded: [join(chunks, "started")] });
      await job;
      rmSync(other, { recursive: true, force: true });
    }
  }, 300_000);
});

describe("the HX check: a stage end red on a test", () => {
  it("of the game's own opens its round", async () => {
    const run = new DryRun({ name: "the game's own test red", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.loop("fail-test|fast tests||games/probe/test/hxck-digs.test.ts|a dig takes the row below");
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    const t1 = run.state().stages["T1"]!;
    expect([t1.round, t1.loop.fix, t1.hold]).toEqual([2, 1, null]);
  }, 300_000);

  it("of the harness's holds with the test named, and no round", async () => {
    const run = new DryRun({ name: "a harness test red", stops: [], verdicts: {}, work: {} });
    made.push(run);
    run.lanes.loop("fail-test|harness tests|harness/test/vitest.config.ts|hxck-ledger.test.ts|every row is held");
    await drive(run, () => undefined, () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.hold, t1.round, t1.loop.fix]).toEqual(["gating", TEST_HOLD, 1, 0]);
    expect(run.state().halt!.message).toContain("yard/harness/test/hxck-ledger.test.ts > every row is held (harness tests)");
  }, 300_000);
});
