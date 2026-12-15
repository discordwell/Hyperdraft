// A gate throws no build away (brief 5.47, LN384, LN385; harness unit IA). On 2026-12-15 the sixth game's probes stage
// returned a result that asked to step back to the mechanic while its slice was building; the runner stepped back at
// once, which reopened the slice and marked its build "its result will not be read". The third game's probes stage was
// at round 9 and its slice at round 10, each gate running its whole ladder for findings that left the game playable.
//
// On a run folder alone, through the state's own rules:
// - a stage caught running when a stage before it steps back keeps its round: its result is read, its gate is read,
//   and the round it opens next follows what changed;
// - a result that asks for a step back is carried while a later stage has run: a late note, an ask, the stage passes;
// - a failing check that does not hold opens one fix round, then is carried, and the stage passes; one that holds runs
//   the whole ladder.

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { type GateInput, type RunState, type StageResult, Tx, afterGate, initState, parseResult, stepBack } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";

const root = mkdtempSync(join(tmpdir(), "yard-ia-rounds-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-15T00:00:00.000Z" };
const AT = "2026-12-15T04:32:46.024Z";

/** The sixth game at its probes' third gate: the theme done to the mechanic in text, the slice building beside it. */
function sixth(): RunState {
  const s = initState(run, run.created);
  for (const id of ["T0", "T1", "T2", "T6", "T3", "T4"]) Object.assign(s.stages[id]!, { status: "done", outcome: "passed", started: run.created, merged: "abc" });
  Object.assign(s.stages["T5"]!, { status: "gating", round: 3, role: "look-fix", started: "2026-12-15T00:24:00.016Z", run: "wf_ce63b729-e72" });
  s.stages["T5"]!.loop.look = 2;
  s.stages["T5"]!.loop.read = 1;
  Object.assign(s.stages["T7"]!, { status: "running", round: 1, started: "2026-12-15T00:24:00.016Z", run: "wf_5064ef57-6f1" });
  return s;
}

/** A gate's verdict file: each check `id` with its class, state and whether its failure holds the stage. */
function file(checks: readonly { readonly id: string; readonly cls: "gate" | "band" | "advisory"; readonly state: "pass" | "fail"; readonly holds?: boolean }[]): VerdictFile {
  return {
    game: "x",
    ran: { stage: "T5" },
    at: AT,
    classes: Object.fromEntries(checks.map((c) => [c.id, c.cls])),
    holds: Object.fromEntries(checks.map((c) => [c.id, c.holds ?? false])),
    verdicts: checks.map((c) => ({ check: c.id, state: c.state, examined: 5, evidence: `${c.id} ${c.state}`, ...(c.state === "fail" ? { faults: [{ code: c.id, path: "-", message: `${c.id} fails`, row: null, fix: null }] } : {}) })),
    refused: [],
    blocking: checks.filter((c) => c.cls === "gate" && c.state === "fail").map((c) => c.id),
  } as unknown as VerdictFile;
}

const input = (id: string, f: VerdictFile, results: readonly StageResult[] = []): GateInput => ({ run, id, file: f, gateError: null, results, asks: [], lineOf: () => null, flatGame: async () => null, evidence: `verdicts/${id}.json`, commit: "def" });

describe("a stage caught running when a stage before it steps back (LN384)", () => {
  it("keeps its round: no row says its result will not be read, and it owes a following round", () => {
    const s = sixth();
    const t = new Tx(AT);
    expect(stepBack(s, t, "T5", "T3", "a fork the mechanic must close", "step-back", "verdicts/T5.json")).toBe(true);
    expect(t.rows.filter((r) => /will not be read/.test(String(r["what"] ?? "")))).toEqual([]);
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 1, run: "wf_5064ef57-6f1" });
    expect(s.stages["T7"]!.follow?.why).toEqual(["reopened: T5 stepped back to T3"]);
  });
});

describe("a result that asks to step back while a later stage has run (LN384)", () => {
  it("is carried: the mechanic is not reopened, the slice keeps building, and the ask is on the stage's row", async () => {
    const s = sixth();
    const t = new Tx(AT);
    const asked = parseResult({ stepBack: { to: "T3", why: "a ride never risks a bail" } });
    await afterGate(s, t, input("T5", file([{ id: "fights.every-fight-ends", cls: "gate", state: "pass" }]), [asked]));
    expect(s.stages["T3"]).toMatchObject({ status: "done", round: 1 });
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 1 });
    expect(t.rows.filter((r) => r.event === "step-back")).toEqual([]);
    expect(s.stages["T5"]!.backs).toEqual([expect.objectContaining({ from: "T5", round: 3, to: "T3", cause: "asked", undoes: ["T7"], at: "A1", closed: null })]);
    expect(s.stages["T5"]!.status).toBe("done");
  });
});

describe("a failing check that does not hold (LN385)", () => {
  it("opens one fix round, then is carried, and the stage passes", async () => {
    const s = initState(run, run.created);
    for (const id of ["T0", "T1", "T2", "T6"]) Object.assign(s.stages[id]!, { status: "done", started: run.created });
    Object.assign(s.stages["T3"]!, { status: "gating", round: 1, started: run.created });
    const f = file([{ id: "mechanic.growth-three", cls: "gate", state: "fail", holds: false }]);
    await afterGate(s, new Tx(AT), input("T3", f));
    expect(s.stages["T3"]).toMatchObject({ status: "pending", round: 2, role: "revise" });
    Object.assign(s.stages["T3"]!, { status: "gating", started: AT });
    const t = new Tx(AT);
    await afterGate(s, t, input("T3", f));
    expect(s.stages["T3"]).toMatchObject({ status: "done", round: 2, outcome: "listed" });
    expect(s.stages["T3"]!.carried).toEqual([expect.objectContaining({ check: "mechanic.growth-three", cls: "gate", round: 2 })]);
  });

  it("one that holds runs the whole ladder", async () => {
    const s = initState(run, run.created);
    for (const id of ["T0", "T1", "T2", "T6"]) Object.assign(s.stages[id]!, { status: "done", started: run.created });
    Object.assign(s.stages["T3"]!, { status: "gating", round: 1, started: run.created });
    const f = file([{ id: "fights.every-fight-ends", cls: "gate", state: "fail", holds: true }]);
    const roles: string[] = [];
    for (let i = 0; i < 4; i++) {
      await afterGate(s, new Tx(AT), input("T3", f));
      roles.push(s.stages["T3"]!.role);
      Object.assign(s.stages["T3"]!, { status: "gating", started: AT });
    }
    expect(roles).toEqual(["revise", "revise", "new-drafts", "premise"]);
  });
});
