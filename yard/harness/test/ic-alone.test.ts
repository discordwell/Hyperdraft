// A machine's halt for one stage's gate holds that stage alone (brief 5.47, LN384 to LN386; harness unit IC), on a run
// folder alone. On 2026-12-15 the last-train run halted for the machine at its probes' gate (a stuck measure) and the
// slice, ready in another lane, did not launch. Through real lanes, `advance` itself: lanes-run/ic-alone.test.ts.
// Here: which halts stop the whole run, what is ready under one that does not, what each command says, and a state
// written before the field existed.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { planLines } from "../cmd/back.ts";
import { go } from "../cmd/go.ts";
import { type RunState, MACHINE_HOLD, RECORDS_HOLD, STUCK_HOLD, Tx, backPlan, haltRun, haltsRun, initRun, readState, readyStages, standingOf, writeState } from "../run/state.ts";
import { decide } from "../stop/restart.ts";

const AT = "2026-12-15T08:00:00.000Z";
const scratch = mkdtempSync(join(tmpdir(), "yard-ic-alone-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
let n = 0;
let dir = "";

/** The last-train run: the probes at their gate, the slice's build returned and its look round ready, in another lane. */
function lastTrain(stops: (1 | 2 | 3)[] = []): RunState {
  dir = join(scratch, `run-${++n}`, "probe");
  initRun(dir, { game: "probe", theme: "a scratch run", stops, created: "2026-12-15T00:00:00.000Z" });
  const s = readState(dir);
  for (const id of ["T0", "T1", "T2", "T6", "T3", "T4"]) Object.assign(s.stages[id]!, { status: "done", started: AT, outcome: "passed" });
  Object.assign(s.stages["T5"]!, { status: "gating", started: AT });
  Object.assign(s.stages["T7"]!, { status: "ready", part: 1, started: AT });
  return s;
}

/** The probes' measure stopped on a stuck chunk, as advance's gate step raises it. */
function stuck(s: RunState, t = new Tx(AT)): Tx {
  s.stages["T5"]!.hold = STUCK_HOLD;
  haltRun(s, t, "machine", "T5", "Its gate's measures stopped on a chunk far past its fellows.", false, "Once the measure is mended, the session reads the gate again.", true);
  return t;
}

describe("a machine's halt for one stage's gate", () => {
  it("holds that stage alone: the run is not halted, the stages after the others are ready, and the slice stands ready", () => {
    const s = lastTrain();
    stuck(s);
    expect(s.halt).toMatchObject({ reason: "machine", stage: "T5", alone: true });
    expect(haltsRun(s)).toBe(false);
    expect(s.halt!.message).toMatch(/^The run of probe holds T5 at its gate and goes on without it: /);
    // T8 needs the slice alone: once the slice is done it is ready, though the probes are held.
    Object.assign(s.stages["T7"]!, { status: "done", outcome: "passed" });
    expect(readyStages(s)).toEqual(["T8"]);
    expect(s.stages["T5"]).toMatchObject({ status: "gating", hold: STUCK_HOLD });
    // Act 1 needs the probes: it waits on them, as on any stage not done.
    expect(s.stages["A1"]!.hold).toBe("needs T8, T5");
  });

  it("is the run's standing only once nothing else moves", () => {
    const s = lastTrain();
    stuck(s);
    expect(standingOf(s)).toBe("launches printed");
    Object.assign(s.stages["T7"]!, { status: "running", run: "wf_x" });
    expect(standingOf(s)).toBe("waiting");
    Object.assign(s.stages["T7"]!, { status: "done", run: null });
    Object.assign(s.stages["T8"]!, { status: "done" });
    s.stops["1"] = { reached: AT, left: null, visits: 1, page: "stops/1/index.html" };
    expect(standingOf(s)).toBe("at a stop");
    s.stops["1"].left = AT;
    expect(standingOf(s)).toBe("halted");
  });

  it("never takes the place of a halt that stops the run, and the stage keeps its hold", () => {
    const s = lastTrain();
    haltRun(s, new Tx(AT), "disk-floor", "T7", "This volume does not hold the plan with the floor.", false);
    const t = stuck(s);
    expect(s.halt).toMatchObject({ reason: "disk-floor", stage: "T7" });
    expect(haltsRun(s)).toBe(true);
    expect(s.stages["T5"]!.hold).toBe(STUCK_HOLD);
    expect(readyStages(s)).toEqual([]);
    expect(standingOf(s)).toBe("halted");
    // The owner still hears of the stage's own hold.
    expect(t.rows.filter((r) => r.event === "message").map((r) => String(r["message"]))).toEqual([expect.stringContaining("holds T5 at its gate")]);
  });

  it("a later stage's own halt takes the slot, and the first stays held at its gate", () => {
    const s = lastTrain();
    stuck(s);
    Object.assign(s.stages["T7"]!, { status: "gating", hold: RECORDS_HOLD });
    haltRun(s, new Tx(AT), "machine", "T7", "A record its gates read is not this tree's.", false, null, true);
    expect(s.halt).toMatchObject({ stage: "T7", alone: true });
    expect([s.stages["T5"]!.hold, s.stages["T7"]!.hold]).toEqual([STUCK_HOLD, RECORDS_HOLD]);
    expect(standingOf(s)).toBe("halted");
  });

  it("every other halt stops the whole run, and so does one written before a halt could hold a stage alone", () => {
    for (const reason of ["disk-floor", "api-gone", "gate-red", "step-back-bound"] as const) {
      const s = lastTrain();
      haltRun(s, new Tx(AT), reason, "T5", "why", false, null, true);
      expect(haltsRun(s), reason).toBe(true);
      expect(s.halt!.alone, reason).toBeUndefined();
      expect(readyStages(s), reason).toEqual([]);
    }
    // A machine's halt with no stage, and one whose stage the machine holds by its own refusal, stop it too.
    const none = lastTrain();
    haltRun(none, new Tx(AT), "machine", null, "why", false, null, true);
    expect(haltsRun(none)).toBe(true);
    // The state file of a run halted before this change: its halt has no `alone`, and stops the run as it did.
    const old = lastTrain();
    stuck(old);
    writeState(dir, old);
    const file = join(dir, "state.json");
    const raw = JSON.parse(readFileSync(file, "utf8")) as { halt: Record<string, unknown> };
    delete raw.halt["alone"];
    writeFileSync(file, JSON.stringify(raw));
    const read = readState(dir);
    expect(read.halt).toMatchObject({ reason: "machine", stage: "T5" });
    expect(haltsRun(read)).toBe(true);
    expect(standingOf(read)).toBe("halted");
  });
});

describe("the commands that read the halt", () => {
  it("`yard go` leaves a stop while a stage is held alone, and refuses while the run is halted", () => {
    const s = lastTrain([1]);
    stuck(s);
    Object.assign(s.stages["T7"]!, { status: "done" });
    Object.assign(s.stages["T8"]!, { status: "done" });
    s.stops["1"] = { reached: AT, left: null, visits: 1, page: "stops/1/index.html" };
    writeState(dir, s);
    expect(go(dir, {}, AT).left).toBe(1);
    const h = readState(dir);
    h.stops["1"].left = null;
    haltRun(h, new Tx(AT), "disk-floor", null, "the disk", false);
    writeState(dir, h);
    expect(() => go(dir, {}, AT)).toThrow(/the run is halted/);
  });

  it("`yard back` says nothing launches only under a halt that stops the run", () => {
    const s = lastTrain();
    Object.assign(s.stages["T5"]!, { status: "done", outcome: "passed" });
    Object.assign(s.stages["T7"]!, { status: "gating", hold: RECORDS_HOLD });
    haltRun(s, new Tx(AT), "machine", "T7", "why", false, null, true);
    const plan = backPlan(s, ["T5"], []);
    expect(planLines(s, plan, { notes: ["LN1"] }).join("\n")).not.toContain("nothing launches");
    haltRun(s, new Tx(AT), "disk-floor", null, "the disk", false);
    expect(planLines(s, plan, { notes: ["LN1"] }).join("\n")).toContain("nothing launches until the halt is answered");
  });

  it("the restart job tells the owner once of a stage held alone, then carries the run on", () => {
    const s = lastTrain();
    stuck(s);
    const run = { game: "probe", theme: "x", stops: [], harness: "N1", restartJob: true, proved: [], created: AT } as unknown as Parameters<typeof decide>[0];
    const v = decide(run, s, null, () => false);
    expect(v).toMatchObject({ do: "tell", what: expect.stringContaining("holds T5 at its gate") });
    const told = { game: "probe", pid: 1, kind: "tell" as const, at: AT, told: [v.do === "tell" ? v.key : ""] };
    expect(decide(run, s, told, () => false)).toMatchObject({ do: "start" });
    // A halt that stops the run is told, then nothing starts.
    haltRun(s, new Tx(AT), "disk-floor", null, "the disk", false);
    const w = decide(run, s, null, () => false);
    expect(w).toMatchObject({ do: "tell" });
    expect(decide(run, s, { ...told, told: [w.do === "tell" ? w.key : ""] }, () => false).do).toBe("nothing");
  });
});

// The machine's own refusal of a stage's end (MACHINE_HOLD) halts nothing and is read again by the next advance: a stage
// so held is not one that waits for a command, and the run waits on it.
it("a stage the machine holds by its own refusal is still moving", () => {
  const s = lastTrain();
  Object.assign(s.stages["T7"]!, { status: "done" });
  s.stages["T5"]!.hold = MACHINE_HOLD;
  expect(standingOf(s)).toBe("waiting");
});
