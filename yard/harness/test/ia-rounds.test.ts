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

import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { castOf, seatsOf } from "../brief/cast.ts";
import { followSection } from "../brief/back.ts";
import { readLateNotes } from "../brief/late-notes.ts";
import { openCell } from "../cmd/advance.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { fileCarried } from "../run/carry.ts";
import { type GateInput, type RunState, type StageResult, Tx, afterGate, followOwed, initRun, initState, parseResult, readState, stepBack, writeState } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";
import { carriedBackQuestions } from "../stop/read.ts";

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

describe("the round caught at work, once its gate is read (LN384)", () => {
  /** The sixth game with the step back taken: the slice owes a follow while its round runs. */
  const owing = (): RunState => {
    const s = sixth();
    stepBack(s, new Tx(AT), "T5", "T3", "a fork the mechanic must close", "step-back", "verdicts/T5.json");
    Object.assign(s.stages["T7"]!, { status: "gating" });
    return s;
  };

  it("passes and merges, then opens a following round that mends its own result with the fix seats, never a first round", async () => {
    const s = owing();
    const t = new Tx("2026-12-15T05:00:00.000Z");
    await afterGate(s, t, input("T7", file([{ id: "screen.loads", cls: "gate", state: "pass" }])));
    expect(t.rows.filter((r) => r.event === "merge").map((r) => `${r.stage} r${r.round}`)).toEqual(["T7 r1"]);
    expect(followOwed(s, t, "T7")).toBe(true);
    expect(s.stages["T7"]).toMatchObject({ status: "pending", round: 2, role: "following", follow: null });
    expect(s.stages["T7"]!.why).toContain("reopened: T5 stepped back to T3");
    // It waits for the mechanic and the mechanic in text to be done again, as any round does.
    expect(followOwed(s, t, "T7")).toBe(false);
    const seats = seatsOf("build", castOf("T7", "build", "following"));
    expect(seats.map((x) => `${x.role}:${x.duty}`)).toEqual(["unit:mend", "verifier:verifier", "fixer:fixer"]);
  });

  it("a gate that opens another round folds the follow into it: one round, not two", async () => {
    const s = owing();
    const t = new Tx("2026-12-15T05:00:00.000Z");
    await afterGate(s, t, input("T7", file([{ id: "screen.loads", cls: "gate", state: "fail", holds: true }])));
    expect(s.stages["T7"]).toMatchObject({ status: "pending", round: 2, role: "look-fix", follow: null });
    expect(s.stages["T7"]!.why).toContain("and it follows what changed before it while round 1 worked: reopened: T5 stepped back to T3");
    expect(followOwed(s, t, "T7")).toBe(false);
  });

  it("a following round's brief says what changed and that its own last result is its base", () => {
    const dir = join(root, "brief", "x");
    initRun(dir, { game: "x", theme: "x", stops: [], created: run.created });
    const s = readState(dir);
    Object.assign(s.stages["T7"]!, { status: "pending", round: 2, role: "following", why: "reopened: T5 stepped back to T3" });
    writeState(dir, s);
    mkdirSync(join(dir, "results", "T7", "r1"), { recursive: true });
    const text = followSection({ dir, id: "T7", round: 2, role: "following" }).join("\n");
    expect(text).toContain("A stage before this one changed after this stage last ran: reopened: T5 stepped back to T3.");
    expect(text).toContain("`run/results/T7/r1/`");
    expect(text).toContain("Nothing is built again from nothing");
  });
});

describe("the runner's own step backs (LN384, LN385)", () => {
  it("the end of a fix ladder on a failure that holds the game steps back even when that reopens later work, which keeps its round", async () => {
    const s = sixth();
    Object.assign(s.stages["T5"]!.loop, { fix: 3, premise: true, look: 0 });
    const t = new Tx(AT);
    await afterGate(s, t, input("T5", file([{ id: "fights.every-fight-ends", cls: "gate", state: "fail", holds: true }])));
    expect(t.rows.filter((r) => r.event === "step-back").map((r) => `${r.stage}>${r["to"]}`)).toEqual(["T5>T3"]);
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 1, run: "wf_5064ef57-6f1" });
    expect(s.stages["T7"]!.follow).not.toBeNull();
  });

  it("the flat-game check's return to the pool is carried when it would undo work and the flat game leaves it playable", async () => {
    const s = initState(run, run.created);
    for (const g of ["T0", "T1", "T2", "T6", "T3", "T4", "T5", "T7", "T8", "A1", "A2", "A3", "A4", "G1", "G3", "W1"]) Object.assign(s.stages[g]!, { status: "done", started: run.created, outcome: "passed" });
    Object.assign(s.stages["A5"]!, { status: "gating", round: 2, started: AT });
    s.stages["A5"]!.loop.read = 1;
    s.stages["A5"]!.loop.good = 1;
    const t = new Tx(AT);
    const flat = { check: "players.flat-game", state: "fail", examined: 1, evidence: "the best deck is the median deck", stamp: {} } as never;
    await afterGate(s, t, { ...input("A5", file([{ id: "players.certificate", cls: "gate", state: "fail", holds: false }])), flatGame: async () => flat, holdsOf: () => false });
    expect(t.rows.filter((r) => r.event === "step-back")).toEqual([]);
    expect(s.stages["A5"]!.backs).toEqual([expect.objectContaining({ to: "A3", cause: "flat", undoes: ["G3", "W1"] })]);
    expect([s.stages["A5"]!.status, s.stages["A5"]!.outcome]).toEqual(["done", "degraded"]);
  });
});

describe("a step back carried, as the owner and the stage that takes it see it (LN384)", () => {
  it("is a late note at the first Act 1 stage that changes rules, an ask on the stop page with its command, and open on the row", async () => {
    const dir = join(root, "carried", "x");
    initRun(dir, { game: "x", theme: "x", stops: [1, 2, 3], created: run.created });
    const s = sixth();
    const t = new Tx(AT);
    await afterGate(s, t, input("T5", file([{ id: "fights.every-fight-ends", cls: "gate", state: "pass" }]), [parseResult({ stepBack: { to: "T3", why: "a ride never risks a bail" } })]));
    expect(fileCarried(dir, "x", s, t, "T5")).toHaveLength(1);
    const note = readLateNotes(dir).at(-1)!;
    expect([note.by, note.placed]).toEqual(["maintainer", "A1"]);
    expect(note.rule).toContain("T5 round 3 asked to send the game back to T3 (mechanic): a ride never risks a bail.");
    expect(note.rule).toContain("`pnpm yard back --game x --to T3 --note <his row>`");
    expect(fileCarried(dir, "x", s, t, "T5")).toEqual([]);
    const ask = carriedBackQuestions(s)[0]!;
    expect(ask.ask).toMatch(/^The probes stage \(T5\) asked to send the game back to its mechanic stage \(T3\): a ride never risks a bail\. It was carried, not taken: T7 had run, and A1 takes it as late note LN\d+\. `pnpm yard back --game x --to T3 --note <your row>` sends it\.$/);
    expect(openCell(s.stages["T5"]!)).toBe("would have sent the game back to T3 (asked): an ask on the next stop page");
  });
});

describe("a stage at work when this landed (LN385)", () => {
  /** The slice at a round's gate, its loop written before the loop kept its first reading. */
  const slice = (round: number): RunState => {
    const s = sixth();
    Object.assign(s.stages["T7"]!, { status: "gating", round, role: round === 1 ? "first" : "following" });
    delete s.stages["T7"]!.loop.read;
    return s;
  };
  const softFail = () => file([{ id: "screen.clipping", cls: "gate", state: "fail", holds: false }, { id: "art.screens", cls: "band", state: "fail" }]);

  it("past its first round (the third game's slice at round 10): what does not hold is carried, and it passes", async () => {
    const s = slice(10);
    await afterGate(s, new Tx(AT), { ...input("T7", softFail()), ownerOf: (c) => (c === "screen.clipping" ? "G2" : null) });
    expect([s.stages["T7"]!.status, s.stages["T7"]!.outcome, s.stages["T7"]!.round]).toEqual(["done", "listed", 10]);
    expect(s.stages["T7"]!.carried?.map((c) => [c.check, c.cls, c.to])).toEqual([["screen.clipping", "gate", "G2"], ["art.screens", "band", null]]);
  });

  it("at its first round (the fourth game's slice): one fix round first", async () => {
    const s = slice(1);
    await afterGate(s, new Tx(AT), input("T7", softFail()));
    expect([s.stages["T7"]!.status, s.stages["T7"]!.round, s.stages["T7"]!.role]).toEqual(["pending", 2, "look-fix"]);
  });
});
