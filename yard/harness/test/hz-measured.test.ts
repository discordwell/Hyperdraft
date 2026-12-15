// A measured gate's row (brief 5.46, LN377 and LN378; harness unit HZ): the round of its full measure, how each round's
// gate job is asked, what the measures said they made again, where a check still failing after the fix round is
// carried, and how a stage already past its first full measure when this landed is read (the third game's probes at
// round 8, the fourth's at round 2).

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { gateJobSpec } from "../jobs/gate.ts";
import { gateJobFolder, gateJobPlanFile, planJob } from "../run/job-start.ts";
import { asking, fullRound, measuredLines, recordRead, toldOf } from "../run/measured.ts";
import { type GateInput, Tx, afterGate, firstRead, initState, tuningOwner } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";

const root = mkdtempSync(join(tmpdir(), "yard-measured-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-14T00:00:00.000Z" };

/** A gate job of `round` in the run folder `dir`: its plan and spec, asked `--full` or not, and its result when `done`. */
function job(dir: string, id: string, round: number, full: boolean, done: boolean): void {
  const folder = gateJobFolder(dir, id, round);
  const key = `${round}`.padStart(12, "a");
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, `${key}.spec.json`), JSON.stringify({ chunks: [{ id: "census", lab: "census", cmd: ["node", "census.ts", ...(full ? ["--full"] : [])] }] }));
  planJob(gateJobPlanFile(dir, id, round), { stage: id, round, part: -1, cwd: folder, argv: ["node"], out: join(folder, `${key}.json`), log: join(folder, `${key}.log`) });
  if (done) writeFileSync(join(folder, `${key}.json`), "{}");
}

describe("how a round's gate job is asked", () => {
  it("in full at a stage's first measure, changed only after it, and as its own job was asked within a round", () => {
    const dir = join(root, "asked");
    const st = (round: number) => ({ round, measured: null });
    expect(asking(dir, "T5", st(1))).toEqual({ flag: true, asked: "full" });
    // A job started before `--full` existed, finished at round 1: read on its tree, and counted as the full measure.
    job(dir, "T5", 1, false, true);
    expect(asking(dir, "T5", st(1))).toEqual({ flag: false, asked: "full" });
    expect(fullRound(dir, "T5", st(2))).toBe(1);
    expect(asking(dir, "T5", st(2))).toEqual({ flag: false, asked: "changed" });
    // The row's own record wins over the folders.
    expect(fullRound(dir, "T5", { round: 9, measured: { full: 4, reads: [], carried: [] } })).toBe(4);
    // A round whose job was asked in full keeps its flag while it runs again.
    job(dir, "A3", 1, true, false);
    expect(asking(dir, "A3", st(1))).toEqual({ flag: true, asked: "full" });
  });

  it("reads what each measure said it made again, and a result that says nothing as not marked, never fresh", () => {
    const dir = join(root, "told");
    mkdirSync(join(dir, "lab"), { recursive: true });
    writeFileSync(join(dir, "lab", "census.json"), JSON.stringify({ making: { version: 1, mode: "changed", whyAll: null, made: ["arm:drive-home", "arm:pick"], stood: [{ id: "arm:base", on: "abc", at: "2026-12-14" }], sample: null, lines: ["2 arms made again, 1 stood"] } }));
    writeFileSync(join(dir, "lab", "growth.json"), JSON.stringify({ tool: "discover:growth" }));
    const spec = { chunks: [{ id: "census", lab: "census" }, { id: "growth", lab: "growth" }] };
    expect(toldOf(dir, spec)).toEqual([
      { lab: "census", mode: "changed", made: 2, stood: 1, why: "2 arms made again, 1 stood" },
      { lab: "growth", mode: "unsaid", made: 0, stood: 0, why: "made before measures said what they made again: its readings are not marked" },
    ]);
    const s = initState(run, run.created);
    s.stages["T5"]!.round = 2;
    const t = new Tx("2026-12-14T01:00:00.000Z");
    recordRead(dir, s, t, "T5", "changed", spec);
    recordRead(dir, s, t, "T5", "changed", spec);
    expect(s.stages["T5"]!.measured?.reads.length).toBe(1);
    expect(t.rows.map((r) => r.key)).toEqual(["measured|T5|r2|census", "measured|T5|r2|growth"]);
    expect(measuredLines(s)).toEqual(["- T5 measured round 2 changed only (census: 2 made, 1 stood; growth: not said)"]);
  });
});

describe("the gate job's spec", () => {
  it("asks each measure `--full` at the first full measure and none after", () => {
    const runs = join(root, "spec-runs");
    const cmds = (full: boolean) => (gateJobSpec("stub", runs, "T5", ["census", "strength", "player-cause", "fight-ends"], full)!["chunks"] as { id: string; cmd: string[] }[]).map((c) => [c.id, c.cmd.includes("--full")] as const);
    const full = cmds(true);
    expect(full.filter(([id]) => id === "census" || id === "strength")).toEqual([["census", true], ["strength", true]]);
    // sim:cause and sim:ends take `--full` too (builder B), so their reading says it was made in full.
    expect(full.filter(([id]) => id === "player-cause" || id === "fight-ends").every(([, f]) => f)).toBe(true);
    expect(cmds(false).every(([, f]) => !f)).toBe(true);
  });
});

describe("where a check still failing after the fix round is carried", () => {
  it("to the first tuning stage not done whose gate reads it, else the first not done, else the page", () => {
    const at: Record<string, readonly string[]> = { A6: ["balance.no-cruise"], F3: ["content.boss-threatens"] };
    const checksAt = (x: string) => at[x] ?? [];
    expect(tuningOwner("T5", "balance.no-cruise", checksAt, () => false)).toBe("A6");
    expect(tuningOwner("T5", "content.boss-threatens", checksAt, () => false)).toBe("F3");
    expect(tuningOwner("T5", "content.card-words", checksAt, () => false)).toBe("A6");
    expect(tuningOwner("T5", "balance.no-cruise", checksAt, (x) => x === "A6")).toBe("F3");
    expect(tuningOwner("F4", "balance.no-cruise", checksAt, () => false)).toBeNull();
  });
});

describe("a stage already past its first full measure when this landed", () => {
  const file = (bandState: "pass" | "fail"): VerdictFile =>
    ({
      game: "x",
      ran: { stage: "T5" },
      at: run.created,
      classes: { "fights.every-fight-ends": "gate", "balance.no-cruise": "band", "content.player-cause": "advisory" },
      verdicts: [
        { check: "fights.every-fight-ends", state: "pass", examined: 5, evidence: "ok" },
        { check: "balance.no-cruise", state: bandState, value: 10, examined: 5, evidence: "a pick carries the run", faults: bandState === "fail" ? [{ code: "cruise", path: "drive-home", message: "Drive Home carries the run from fight 3" }] : [] },
        { check: "content.player-cause", state: "fail", examined: 5, evidence: "the player is the cause of 2 readings", faults: [{ code: "cause", path: "-", message: "the player is the cause of 2 readings" }] },
      ],
      refused: [],
    }) as unknown as VerdictFile;
  const gate = async (look: number, round: number, read?: number | null) => {
    const s = initState(run, run.created);
    const st = s.stages["T5"]!;
    Object.assign(st, { status: "gating", round, started: run.created });
    st.loop.look = look;
    if (read === undefined) delete st.loop.read;
    else st.loop.read = read;
    const t = new Tx("2026-12-14T02:00:00.000Z");
    const input: GateInput = { run, id: "T5", file: file("fail"), gateError: null, results: [], asks: [], lineOf: () => 25, flatGame: async () => null, evidence: "verdicts/T5.json", commit: "abc", measured: { ownerOf: (c) => (c === "content.player-cause" ? "A6" : "A6") } };
    await afterGate(s, t, input);
    return s.stages["T5"]!;
  };

  it("carries its failing band and advisory at its next gate and passes, as the third game's probes at round 8 will", async () => {
    // Written before the field existed: a loop that has spent a round is past its first reading.
    expect(firstRead({ fix: 1, premise: false, look: 2, redo: 0, amended: false, band: 0, good: 0, flat: 0, gap: null, since: null, cost: null })).toBe(0);
    expect(firstRead({ fix: 0, premise: false, look: 0, redo: 0, amended: false, band: 0, good: 0, flat: 0, gap: null, since: null, cost: null })).toBeNull();
    const st = await gate(2, 8, undefined);
    expect([st.status, st.outcome, st.round]).toEqual(["done", "listed", 8]);
    expect(st.measured?.carried.map((c) => [c.check, c.cls, c.to])).toEqual([
      ["balance.no-cruise", "band", "A6"],
      ["content.player-cause", "advisory", "A6"],
    ]);
    expect(st.listed.bands[0]).toContain("carried to A6");
  });

  it("opens one fix round at a stage's first reading, and carries at the next", async () => {
    const first = await gate(0, 1, null);
    expect([first.status, first.round, first.role, first.loop.read]).toEqual(["pending", 2, "band", 1]);
    const next = await gate(0, 2, 1);
    expect([next.status, next.outcome]).toEqual(["done", "listed"]);
  });
});
