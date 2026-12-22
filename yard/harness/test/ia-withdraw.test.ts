// A step back already taken can be taken back (brief 5.47, LN384; harness unit IA, `yard withdraw`). The sixth game's
// probes stage stepped back to the mechanic at 2026-12-15T04:32:46.024Z while its slice was building, and the runner
// marked the slice's build "its result will not be read". Withdrawn, the run is where that gate stood: the mechanic at
// the round it had passed, the slice's build its own again, the probes at their gate to be read again.

import { rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { withdraw } from "../cmd/withdraw.ts";
import { appendJournal, type JournalRow, readJournal } from "../run/journal.ts";
import { type RunState, Tx, initRun, readState, stepBack, writeState } from "../run/state.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const root = testDir("yard-ia-withdraw-");
afterAll(() => rmSync(root, { recursive: true, force: true }));
const AT = "2026-12-15T04:32:46.024Z";
const NOW = "2026-12-15T06:00:00.000Z";
const WHY = "LN384: the runner sends no game back by itself when that undoes work";
let n = 0;

/** A run folder with the theme done to the probes, as the sixth game's stood before its step back. */
function before(): { readonly dir: string; readonly s: RunState } {
  const dir = join(root, `run-${++n}`, "probe");
  initRun(dir, { game: "probe", theme: "a scratch run", stops: [1, 2, 3], created: "2026-12-13T00:00:00.000Z" });
  const s = readState(dir);
  for (const id of ["T0", "T1", "T2", "T6"]) Object.assign(s.stages[id]!, { status: "done", started: "2026-12-13T01:00:00.000Z", outcome: "passed", merged: "a" });
  Object.assign(s.stages["T3"]!, { status: "done", round: 2, role: "revise", why: "the gate failed", started: "2026-12-13T18:40:00.000Z", outcome: "passed", merged: "e6b0911887cd" });
  Object.assign(s.stages["T4"]!, { status: "done", round: 1, started: "2026-12-14T00:00:07.569Z", outcome: "passed", merged: "bab52ee031f8" });
  Object.assign(s.stages["T5"]!, { status: "gating", round: 3, role: "look-fix", why: "7 defects still open", started: "2026-12-15T00:24:00.016Z", run: "wf_ce63b729-e72" });
  Object.assign(s.stages["T7"]!, { status: "running", round: 1, started: "2026-12-15T00:24:00.016Z", run: "wf_5064ef57-6f1" });
  writeState(dir, s);
  const rows: JournalRow[] = [
    { at: "2026-12-13T18:39:10.115Z", key: "round|T3|r2", event: "round", stage: "T3", round: 2, role: "revise", why: "the gate failed" },
    { at: "2026-12-13T23:56:53.621Z", key: "merge|T3|r2|regate5", event: "merge", stage: "T3", round: 2, commit: "e6b0911887cd", outcome: "passed" },
    { at: "2026-12-14T00:00:07.569Z", key: "started|T4|r1|p0|wf_69d65497-fd0", event: "started", stage: "T4", round: 1, part: 0, run: "wf_69d65497-fd0" },
    { at: "2026-12-14T03:15:37.947Z", key: "round|T4|r2", event: "round", stage: "T4", round: 2, role: "fix", why: "the gate failed: run.stage-end" },
    { at: "2026-12-14T05:54:05.331Z", key: "merge|T4|r1|regate1", event: "merge", stage: "T4", round: 1, commit: "bab52ee031f8", outcome: "passed" },
    { at: "2026-12-14T05:58:23.093Z", key: "started|T5|r1|p0|job", event: "started", stage: "T5", round: 1, part: 0, run: "job" },
    { at: "2026-12-14T14:52:09.300Z", key: "round|T5|r2", event: "round", stage: "T5", round: 2, role: "look-fix", why: "17 defects still open" },
    { at: "2026-12-14T19:00:25.071Z", key: "round|T5|r3", event: "round", stage: "T5", round: 3, role: "look-fix", why: "7 defects still open" },
    { at: "2026-12-15T00:24:00.016Z", key: "started|T5|r3|p0|wf_ce63b729-e72", event: "started", stage: "T5", round: 3, part: 0, run: "wf_ce63b729-e72" },
    { at: "2026-12-15T00:24:00.016Z", key: "started|T7|r1|p0|wf_5064ef57-6f1", event: "started", stage: "T7", round: 1, part: 0, run: "wf_5064ef57-6f1" },
  ];
  appendJournal(dir, rows);
  return { dir, s: readState(dir) };
}

/** The step back as the runner took it before LN384: its rows, and the state it left (`T4`'s round row was a key already written, so it never reached the journal). */
function takenTheOldWay(dir: string): void {
  const s = readState(dir);
  Object.assign(s.stages["T3"]!, { status: "pending", round: 3, role: "step-back", why: "stepped back from T5: a ride never risks a bail", started: null, merged: null, outcome: null });
  Object.assign(s.stages["T4"]!, { status: "pending", round: 2, role: "rerun", why: "reopened: T5 stepped back to T3", started: null, merged: null, outcome: null, run: null });
  Object.assign(s.stages["T5"]!, { status: "pending", round: 4, role: "rerun", why: "reopened: T5 stepped back to T3", started: null, run: null });
  s.stages["T5"]!.loop = { fix: 0, premise: false, good: 0, flat: 0, gap: null, since: null, cost: null };
  Object.assign(s.stages["T7"]!, { status: "pending", round: 2, role: "rerun", why: "reopened: T5 stepped back to T3", started: null, run: null });
  s.steps = { "edge:T5>T3": 1, "class:to-mechanic": 1 };
  writeState(dir, s);
  appendJournal(dir, [
    { at: AT, key: "step-back|T5>T3|1", event: "step-back", stage: "T5", round: 3, to: "T3", why: "a ride never risks a bail", taken: 1 },
    { at: AT, key: "round|T3|r3", event: "round", stage: "T3", round: 3, role: "step-back", why: "stepped back from T5: a ride never risks a bail" },
    { at: AT, key: "orphan|T5|r3", event: "stale", stage: "T5", round: 3, run: "wf_ce63b729-e72", what: "it was gating: its result will not be read" },
    { at: AT, key: "round|T5|r4", event: "round", stage: "T5", round: 4, role: "rerun", why: "reopened: T5 stepped back to T3" },
    { at: AT, key: "orphan|T7|r1", event: "stale", stage: "T7", round: 1, run: "wf_5064ef57-6f1", what: "it was running: its result will not be read" },
    { at: AT, key: "round|T7|r2", event: "round", stage: "T7", round: 2, role: "rerun", why: "reopened: T5 stepped back to T3" },
    { at: AT, key: `stale|reopened: T5 stepped back to T3|T4,T5,T7|${AT}`, event: "stale", stages: ["T4", "T5", "T7"], why: "reopened: T5 stepped back to T3" },
    { at: "2026-12-15T04:34:14.074Z", key: "started|T3|r3|p0|wf_d8e72c50-98b", event: "started", stage: "T3", round: 3, part: 0, run: "wf_d8e72c50-98b" },
  ]);
  const t = readState(dir);
  Object.assign(t.stages["T3"]!, { status: "running", started: "2026-12-15T04:34:14.074Z", run: "wf_d8e72c50-98b" });
  writeState(dir, t);
}

const o = (dir: string, over: Partial<Parameters<typeof withdraw>[0]> = {}): Parameters<typeof withdraw>[0] => ({ dir, repo: null, from: "T5", why: WHY, now: NOW, dry: false, ...over });

describe("a step back the runner took before LN384, read back from the journal", () => {
  it("puts the mechanic at the round it passed, the slice's build and the probes' gate back as their own, and gives the bound back", () => {
    const { dir } = before();
    takenTheOldWay(dir);
    const out = withdraw(o(dir));
    expect(out.done).toBe("withdrawn");
    expect(out.lines).toContain("  T3 round 3 is set aside: its result is not read; stop its workflow wf_d8e72c50-98b if it still runs. What its lane holds stays on its branch.");
    const s = readState(dir);
    expect(s.stages["T3"]).toMatchObject({ status: "done", round: 2, role: "revise", outcome: "passed", merged: "e6b0911887cd" });
    expect(s.stages["T4"]).toMatchObject({ status: "done", round: 1, role: "first", outcome: "passed", merged: "bab52ee031f8" });
    expect(s.stages["T5"]).toMatchObject({ status: "gating", round: 3, role: "look-fix", run: "wf_ce63b729-e72", hold: null });
    // Its two rounds were look rounds, of no ladder now.
    expect(s.stages["T5"]!.loop).toMatchObject({ fix: 0, premise: false });
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 1, part: 0, role: "first", run: "wf_5064ef57-6f1" });
    expect(s.steps).toEqual({ "edge:T5>T3": 0, "class:to-mechanic": 0 });
    const row = readJournal(dir).at(-1)!;
    expect([row.event, row.key]).toEqual(["withdrawn", "withdrawn|step-back|T5>T3|1"]);
    // Run twice, the second does nothing.
    expect(withdraw(o(dir)).done).toBe("already");
  });

  it("refuses, saying why, when a stage it reopened has since launched a round", () => {
    const { dir } = before();
    takenTheOldWay(dir);
    appendJournal(dir, [{ at: "2026-12-15T05:00:00.000Z", key: "started|T7|r2|p0|wf_new", event: "started", stage: "T7", round: 2, part: 0, run: "wf_new" }]);
    const s = readState(dir);
    Object.assign(s.stages["T7"]!, { status: "running", started: "2026-12-15T05:00:00.000Z", run: "wf_new" });
    writeState(dir, s);
    expect(() => withdraw(o(dir))).toThrow(/^T7 launched round 2 since the step back: withdrawing it would lose that round's work, so it is refused\./);
  });
});

describe("a step back taken under LN384, restored from its own row", () => {
  it("gives back every row it moved exactly as it stood", () => {
    const { dir, s } = before();
    const was = structuredClone(s.stages);
    const t = new Tx(AT);
    expect(stepBack(s, t, "T5", "T3", "a fork the mechanic must close", "step-back", "verdicts/T5.json")).toBe(true);
    appendJournal(dir, t.rows);
    writeState(dir, s);
    withdraw(o(dir));
    const back = readState(dir);
    expect(back.stages["T7"]).toEqual(was["T7"]);
    for (const id of ["T3", "T4"]) expect(back.stages[id], id).toEqual({ ...was[id], takenBack: 1 });
    expect(back.stages["T5"]).toEqual({ ...was["T5"], status: "gating", hold: null, outcome: null, merged: null, takenBack: 1 });
  });

  // Regression (the gates verifier, 2026-12-21): the rows of a round number given out twice had the key of the first, which
  // the journal held, so the record kept the reason that was taken back and lost the one that stands.
  it("a second step back is in the journal with its own reason, and is taken back in its turn", () => {
    const { dir } = before();
    for (const why of ["a fork the mechanic must close", "a card with no counterplay"]) {
      const s = readState(dir);
      const t = new Tx(AT);
      expect(stepBack(s, t, "T5", "T3", why, "step-back", "verdicts/T5.json")).toBe(true);
      appendJournal(dir, t.rows);
      writeState(dir, s);
      const rows = readJournal(dir);
      for (const [event, stage] of [["step-back", "T5"], ["round", "T3"]]) expect(rows.filter((r) => r.event === event && r.stage === stage).at(-1)!["why"], event).toContain(why);
      expect(withdraw(o(dir, { why: `${WHY} (${why})` })).done).toBe("withdrawn");
    }
    expect(readState(dir).stages["T3"]).toMatchObject({ round: 2, takenBack: 2 });
  });
});
