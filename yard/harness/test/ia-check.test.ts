// The checker's own plants for harness unit IA (brief 5.47, LN384 to LN386): fixtures the builders did not write, each
// trying to break one of the unit's claims through the run state's own rules.
//
// - A stage between the parts of its round when the owner sends the game back over it, and again when a stage before it
//   steps back: its result is read, and its next round follows on its own result, one round for both changes.
// - A result that asks for a step back from the pool while the acts have run: carried, a late note, an ask; with nothing
//   after the target run: taken.
// - A stage with one failure that holds and three that do not (a screen check, a band, the session's judged fail).

import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../brief/late-notes.ts";
import { openCell } from "../cmd/advance.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { carriedLines, fileCarried } from "../run/carry.ts";
import { type GateInput, type RunState, type StageResult, Tx, afterGate, backPlan, followOwed, initRun, initState, parseResult, sendBack, stepBack } from "../run/state.ts";
import type { VerdictFile } from "../run/verdict.ts";
import { carriedBackQuestions } from "../stop/read.ts";

const root = mkdtempSync(join(tmpdir(), "yard-ia-check-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = { game: "g", theme: "g", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-15T00:00:00.000Z" };
const AT = "2026-12-15T09:00:00.000Z";
const LATER = "2026-12-15T10:00:00.000Z";

type Spec = { readonly id: string; readonly cls: "gate" | "band" | "advisory"; readonly state: "pass" | "fail"; readonly holds?: boolean };

function verdicts(stage: string, checks: readonly Spec[]): VerdictFile {
  return {
    game: "g",
    ran: { stage },
    at: AT,
    classes: Object.fromEntries(checks.map((c) => [c.id, c.cls])),
    holds: Object.fromEntries(checks.map((c) => [c.id, c.holds ?? false])),
    verdicts: checks.map((c) => ({ check: c.id, state: c.state, examined: 3, evidence: `${c.id}: ${c.state}`, ...(c.state === "fail" ? { faults: [{ code: c.id, path: "-", message: `${c.id} is planted to fail`, row: null, fix: null }] } : {}) })),
    refused: [],
    blocking: checks.filter((c) => c.cls === "gate" && c.state === "fail").map((c) => c.id),
  } as unknown as VerdictFile;
}

const gateInput = (id: string, f: VerdictFile, results: readonly StageResult[] = [], extra: Partial<GateInput> = {}): GateInput => ({ run, id, file: f, gateError: null, results, asks: [], lineOf: () => null, flatGame: async () => null, evidence: `verdicts/${id}.json`, commit: "c0ffee", ...extra });

const done = (s: RunState, ids: readonly string[]): void => {
  for (const id of ids) Object.assign(s.stages[id]!, { status: "done", outcome: "passed", started: run.created, merged: "abc" });
};

/** The theme done through its probes; the slice between the two parts of its round (its build part merged, its look part next). */
function sliceBetweenParts(): RunState {
  const s = initState(run, run.created);
  done(s, ["T0", "T1", "T2", "T6", "T3", "T4", "T5"]);
  Object.assign(s.stages["T7"]!, { status: "ready", round: 2, part: 1, role: "look-fix", started: "2026-12-15T08:00:00.000Z", run: "wf_plant-slice-r2" });
  s.stages["T7"]!.loop.read = 1;
  return s;
}

const unread = (t: Tx) => t.rows.filter((r) => /will not be read/.test(String(r["what"] ?? "")) || r.key.startsWith("orphan|"));

describe("claim 1: a stage at work keeps its round when stages before it change (LN384)", () => {
  it("the owner's send-back over a slice between its parts, then a runner's step back: one result read, one following round", async () => {
    const s = sliceBetweenParts();
    const t = new Tx(AT);
    // (T7 follows T4 only on its contract, graph.ts `onContract`: the owner sends the story back, which T7 rests on through the style.)
    sendBack(s, t, backPlan(s, ["T2"], []), { notes: ["LN900"], stands: [], why: "the story's villain changes" });
    expect(unread(t)).toEqual([]);
    expect(s.stages["T7"]).toMatchObject({ status: "ready", round: 2, part: 1, run: "wf_plant-slice-r2" });
    expect(s.stages["T2"]).toMatchObject({ status: "pending", round: 2, role: "again" });
    expect(s.stages["T7"]!.follow?.why).toHaveLength(1);

    // The story to the mechanic in text done again, T5 then steps back to T3 at the end of its ladder on a failure that holds: the slice is still at work.
    Object.assign(s.stages["T7"]!, { status: "gating" });
    Object.assign(s.stages["T5"]!, { status: "gating", round: 2, started: AT });
    Object.assign(s.stages["T5"]!.loop, { fix: 3, premise: true, read: 1 });
    const t2 = new Tx(AT);
    await afterGate(s, t2, gateInput("T5", verdicts("T5", [{ id: "fights.every-fight-ends", cls: "gate", state: "fail", holds: true }])));
    expect(t2.rows.filter((r) => r.event === "step-back").map((r) => `${r.stage}>${r["to"]}`)).toEqual(["T5>T3"]);
    expect(unread(t2)).toEqual([]);
    expect(s.stages["T7"]!.follow?.why).toHaveLength(2);

    // The slice's own gate is read on its own result: it passes and merges round 2, then follows once, on both changes.
    const t3 = new Tx(LATER);
    await afterGate(s, t3, gateInput("T7", verdicts("T7", [{ id: "page.every-card-renders", cls: "gate", state: "pass", holds: true }])));
    expect(t3.rows.filter((r) => r.event === "merge").map((r) => `${r.stage} r${r.round}`)).toEqual(["T7 r2"]);
    expect(followOwed(s, t3, "T7")).toBe(true);
    expect(s.stages["T7"]).toMatchObject({ status: "pending", round: 3, role: "following", follow: null });
    expect(s.stages["T7"]!.why).toContain("the owner sent back");
    expect(s.stages["T7"]!.why).toContain("T5 stepped back to T3");
    expect(followOwed(s, t3, "T7")).toBe(false);
  });

  it("only the owner naming the slice itself again sets its round aside", () => {
    const s = sliceBetweenParts();
    const t = new Tx(AT);
    sendBack(s, t, backPlan(s, ["T7"], []), { notes: ["LN901"], stands: [], why: "the slice is made again" });
    expect(unread(t).map((r) => r.key)).toEqual(["orphan|T7|r2"]);
  });
});

/** Act 1 at its pool: the theme and the stop done, the rules and the pilot done, the pool at its gate. */
function poolAtGate(actsRan: boolean): RunState {
  const s = initState(run, run.created);
  done(s, ["T0", "T1", "T2", "T6", "T3", "T4", "T5", "T7", "T8", "A1", "A2", "G1"]);
  if (actsRan) done(s, ["G2"]);
  Object.assign(s.stages["A3"]!, { status: "gating", round: 2, role: "critics-revision", started: AT });
  Object.assign(s.stages["A3"]!.loop, { read: 1, fix: 1 });
  return s;
}

const askBack = parseResult({ stepBack: { to: "A1", why: "a pool built on growth needs a rule the engine lacks" } });

describe("claim 2: a result that asks for a step back (LN384)", () => {
  it("is carried while a later stage has run: nothing reopened, a late note at the stage that owns it, an ask on the stop page, the stage passes", async () => {
    const dir = join(root, "ask", "g");
    initRun(dir, { game: "g", theme: "g", stops: [1, 2, 3], created: run.created });
    const s = poolAtGate(true);
    const t = new Tx(AT);
    await afterGate(s, t, gateInput("A3", verdicts("A3", [{ id: "content.fire-census", cls: "gate", state: "pass", holds: true }]), [askBack]));
    expect(t.rows.filter((r) => r.event === "step-back")).toEqual([]);
    expect(s.stages["A1"]).toMatchObject({ status: "done", round: 1 });
    expect(s.stages["G2"]).toMatchObject({ status: "done", round: 1 });
    expect(s.stages["A3"]!.status).toBe("done");
    const back = s.stages["A3"]!.backs![0]!;
    // No stage after the act's stop changes the rules (graph.ts `clientFollows`): the note goes to the first later stage
    // in the target's lane, Acts 2 and 3, not to no stage at all (found by this plant: it went nowhere but the page).
    expect(back.at).toBe("F1");
    expect(back).toMatchObject({ to: "A1", cause: "asked", undoes: ["G2"], closed: null });
    fileCarried(dir, "g", s, t, "A3");
    const note = readLateNotes(dir).find((n) => n.id === s.stages["A3"]!.backs![0]!.note)!;
    expect(note.placed).toBe(back.at);
    expect(note.rule).toContain("pnpm yard back --game g --to A1");
    expect(carriedBackQuestions(s)[0]!.ask).toContain("`pnpm yard back --game g --to A1 --note <your row>` sends it.");
    expect(openCell(s.stages["A3"]!)).toContain("would have sent the game back to A1 (asked)");
  });

  it("is taken when no stage after the target has run besides the asking stage and what it needs", async () => {
    const s = poolAtGate(false);
    const t = new Tx(AT);
    await afterGate(s, t, gateInput("A3", verdicts("A3", [{ id: "content.fire-census", cls: "gate", state: "pass", holds: true }]), [askBack]));
    expect(t.rows.filter((r) => r.event === "step-back").map((r) => `${r.stage}>${r["to"]}`)).toEqual(["A3>A1"]);
  });

  it("with a failure that holds beside it, while a later stage has run", async () => {
    const s = poolAtGate(true);
    const t = new Tx(AT);
    await afterGate(s, t, gateInput("A3", verdicts("A3", [{ id: "content.fire-census", cls: "gate", state: "fail", holds: true }]), [askBack]));
    // As built: the ask is carried and the holding failure opens the stage's fix ladder; nothing after A1 goes round.
    expect(t.rows.filter((r) => r.event === "step-back")).toEqual([]);
    expect(s.stages["A3"]!.backs?.map((b) => b.to)).toEqual(["A1"]);
    expect(s.stages["A3"]).toMatchObject({ status: "pending", round: 3 });
  });
});

describe("claim 3: one failure that holds and three that do not (LN385)", () => {
  // A5 has no gate checks of its own in this plant; T5, a stage with checks and a fix ladder, holds the four.
  const four = (holdingFails: boolean): VerdictFile =>
    verdicts("T5", [
      { id: "fights.every-fight-ends", cls: "gate", state: holdingFails ? "fail" : "pass", holds: true },
      { id: "screen.text-size", cls: "gate", state: "fail", holds: false },
      { id: "content.card-words", cls: "band", state: "fail" },
      { id: "session.judged", cls: "gate", state: "fail", holds: false },
    ]);

  it("counts the rounds: one fix round, then the three are carried and named while the holding one alone opens rounds", async () => {
    const dir = join(root, "four", "g");
    initRun(dir, { game: "g", theme: "g", stops: [1, 2, 3], created: run.created });
    const s = initState(run, run.created);
    done(s, ["T0", "T1", "T2", "T6", "T3", "T4"]);
    Object.assign(s.stages["T5"]!, { status: "gating", round: 1, role: "first", started: AT });
    const owners = (c: string) => (c === "screen.text-size" ? "G2" : c === "session.judged" ? null : "A6");
    const rounds: string[] = [];
    const gate = async (holdingFails: boolean) => {
      const t = new Tx(AT);
      await afterGate(s, t, gateInput("T5", four(holdingFails), [], { ownerOf: owners }));
      rounds.push(`r${s.stages["T5"]!.round} ${s.stages["T5"]!.status} ${s.stages["T5"]!.role}`);
      if (s.stages["T5"]!.status === "pending") Object.assign(s.stages["T5"]!, { status: "gating", started: AT });
      return t;
    };
    await gate(true); // round 1: all four fail
    expect(s.stages["T5"]!.carried ?? []).toEqual([]);
    await gate(true); // round 2, the one fix round's gate: all four still fail
    // The three that do not hold are carried now, each a late note once; the holding one opens another round alone.
    expect(s.stages["T5"]!.carried?.map((c) => [c.check, c.cls, c.to, c.round])).toEqual([["screen.text-size", "gate", "G2", 2], ["session.judged", "gate", null, 2], ["content.card-words", "band", "A6", 2]]);
    expect(s.stages["T5"]!.why).toContain("carried, not this round's work: screen.text-size, session.judged, content.card-words");
    expect(openCell(s.stages["T5"]!)).toBe("carried screen.text-size to G2, session.judged to the page, content.card-words to A6");
    const t2 = new Tx(AT);
    expect(fileCarried(dir, "g", s, t2, "T5")).toHaveLength(2);
    expect(carriedLines(s)).toHaveLength(3);
    await gate(true); // round 3: the holding one still fails, so does the rest: nothing carried twice
    await gate(false); // round 4: the holding one passes
    expect(rounds).toEqual(["r2 pending fix", "r3 pending fix", "r4 pending fix", "r4 done fix"]);
    expect(s.stages["T5"]).toMatchObject({ status: "done", outcome: "listed" });
    expect(s.stages["T5"]!.carried).toHaveLength(3);
    expect(fileCarried(dir, "g", s, new Tx(AT), "T5")).toEqual([]);
    expect(readLateNotes(dir)).toHaveLength(2);
  });
});
