// The owner's "this is wrong, go back" (`yard back`, DESIGN 1.4) on a run folder alone: which stages go round and how,
// the order they wait in, the bounds that do not bind him, a stage caught running, the briefs' section, intake's line,
// the stop page's section, and the command run twice or after a kill. The whole flow through real lanes and the real
// shapes is harness/test/lanes-run/back.test.ts.

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { backSection } from "../brief/back.ts";
import { castOf, seatsOf } from "../brief/cast.ts";
import { numbersIn } from "../brief/generate.ts";
import { dutyOf } from "../brief/roles.ts";
import { appendLateNote } from "../brief/late-notes.ts";
import { back, backHint, launchOrder } from "../cmd/back.ts";
import { STAGES } from "../graph.ts";
import { appendJournal, readJournal } from "../run/journal.ts";
import { type RunState, Tx, backPlan, endStage, initRun, readRun, readState, readyStages, sendBack, stepBack, writeState } from "../run/state.ts";
import { renderStopPage } from "../stop/page.ts";
import { readStop } from "../stop/read.ts";

const AT = "2026-12-10T03:00:00.000Z";
const LATER = "2026-12-10T04:00:00.000Z";
const scratch = mkdtempSync(join(tmpdir(), "yard-back-unit-"));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));
let dir = "";
let n = 0;

/** A run at the first stop: the theme phase done, stop 1 reached; the owner's words in late notes as LN1, a maintainer's as LN2. */
function atStop(): RunState {
  dir = join(scratch, `run-${++n}`, "probe");
  initRun(dir, { game: "probe", theme: "a scratch run", stops: [1, 2, 3], created: "2026-12-07T00:00:00.000Z" });
  const s = readState(dir);
  for (const id of ["T0", "T1", "T2", "T6", "T3", "T4", "T5", "T7", "T8"]) Object.assign(s.stages[id]!, { status: "done", started: "2026-12-07T01:00:00.000Z", outcome: "passed" });
  Object.assign(s.stages["T2"]!, { round: 2, role: "revise" });
  Object.assign(s.stages["T7"]!, { round: 7, role: "band" });
  s.stops["1"] = { reached: "2026-12-10T02:00:00.000Z", left: null, visits: 1, page: "stops/1/index.html" };
  for (const id of ["A1", "G1"]) Object.assign(s.stages[id]!, { status: "held", hold: "stop 1" });
  writeState(dir, s);
  appendLateNote(dir, "probe", { id: "LN1", at: AT, by: "owner", rule: "The theme and the look are redone as a block world; the mechanic stands.", quote: "I expected more of a block world. It's like a decent roguelike.", mark: "instruction", binding: "kept", placed: "T2" });
  appendLateNote(dir, "probe", { id: "LN2", at: AT, by: "maintainer", rule: "A maintainer's reading of the block world, for the style stage.", quote: null, mark: null, binding: null, placed: "T6" });
  return readState(dir);
}

const sendIt = (s: RunState, to: string[], keep: string[] = [], at = LATER): Tx => {
  const t = new Tx(at);
  sendBack(s, t, backPlan(s, to, keep), { notes: ["LN1"], stands: ["the intro"], why: "the theme and the look are redone" });
  appendJournal(dir, t.rows);
  writeState(dir, s);
  return t;
};

describe("which stages go round, and how", () => {
  beforeEach(() => void atStop());

  it("a named stage is done again; every stage after one that has run follows; a kept one only follows; one not run is left", () => {
    const plan = backPlan(readState(dir), ["T2", "T6", "T3"], ["T3"]);
    expect(plan.stages.map((b) => [b.id, b.how, b.kept, b.from, b.round])).toEqual([
      ["T2", "again", false, 2, 3],
      ["T6", "again", false, 1, 2],
      ["T3", "following", true, 1, 2],
      ["T4", "following", false, 1, 2],
      ["T5", "following", false, 1, 2],
      ["T7", "following", false, 7, 8],
      ["T8", "following", false, 1, 2],
    ]);
    expect(plan.to).toEqual(["T2", "T6"]);
    expect(plan.notYet).toContain("A1");
    // The slice needs the mechanic in text and the style, not the probes (LN381): the two launch side by side.
    expect(launchOrder(plan)).toEqual([["T2"], ["T6"], ["T3"], ["T4"], ["T5", "T7"], ["T8"]]);
  });

  it("refuses a named stage that never ran, a kept stage nothing sends round, and a send-back that keeps everything", () => {
    const s = readState(dir);
    expect(() => backPlan(s, ["A1"], [])).toThrow(/A1 has not run/);
    expect(() => backPlan(s, ["T6"], ["T1"])).toThrow(/T1 is not after T6/);
    expect(() => backPlan(s, ["T3"], ["T3"])).toThrow(/no stage is done again/);
  });

  it("the stops between are reached again, a finished run is not finished, and each following stage waits for the ones before it", () => {
    const s = readState(dir);
    sendIt(s, ["T2", "T6"], ["T3"]);
    expect(s.stops["1"]).toMatchObject({ reached: null, left: null, visits: 1 });
    expect(readyStages(s)).toEqual(["T2"]);
    expect(s.stages["T6"]!.hold).toBe("needs T2");
    expect(s.stages["T3"]!.hold).toBe("needs T2, T6");
    // A stage not yet run waits again on the stages it needs, the page among them.
    expect([s.stages["A1"]!.round, s.stages["A1"]!.hold]).toEqual([1, "needs T8, T5"]);
    const f = atStop();
    f.stops["3"] = { reached: LATER, left: LATER, visits: 1, page: null };
    f.finished = LATER;
    for (const g of STAGES) Object.assign(f.stages[g.id]!, { status: "done", started: AT });
    writeState(dir, f);
    sendIt(f, ["F5"]);
    expect([f.finished, f.stops["3"].reached]).toEqual([null, null]);
  });

  // Regression (the third game, 2026-12-21): the acts stage was sent back while the tuning stage, which needs it and
  // works in the same lane, stood ready with its launch not taken. It stayed ready, a ready stage holds its lane's turn,
  // and the stage sent back was held behind it for good ("lane gameplay (A5)").
  it("a stage that stood ready, not launched, waits again when a stage it needs is sent back, and does not hold the lane", () => {
    const s = readState(dir);
    s.stops["1"] = { reached: AT, left: AT, visits: 1, page: "stops/1/index.html" };
    for (const id of ["A1", "A2", "A3", "A4"]) Object.assign(s.stages[id]!, { status: "done", hold: null, started: AT, outcome: "passed" });
    expect(readyStages(s)).toContain("A5");
    sendIt(s, ["A4"]);
    expect(s.stages["A5"]!.status).toBe("ready");
    const ready = readyStages(s);
    expect(ready).toContain("A4");
    expect(ready).not.toContain("A5");
    expect([s.stages["A5"]!.status, s.stages["A5"]!.hold]).toEqual(["pending", "needs A4"]);
    // A ready stage whose launch was taken is at work: it is not moved.
    Object.assign(s.stages["A4"]!, { status: "done" });
    readyStages(s);
    Object.assign(s.stages["A5"]!, { status: "ready", run: "wf_x", started: LATER });
    Object.assign(s.stages["A4"]!, { status: "pending" });
    readyStages(s);
    expect(s.stages["A5"]!.status).toBe("ready");
  });

  it("the step-back bounds do not bind the owner, and his send-back counts against none", () => {
    const s = readState(dir);
    s.steps = { "class:to-story:theme": 1, "edge:T3>T2": 1, "class:to-mechanic": 1 };
    const t = sendIt(s, ["T2"]);
    expect(s.steps).toEqual({ "class:to-story:theme": 1, "edge:T3>T2": 1, "class:to-mechanic": 1 });
    expect(s.stages["T2"]!.role).toBe("again");
    const row = t.rows.find((r) => r.event === "step-back")!;
    expect(row).toMatchObject({ by: "the owner", to: ["T2"], notes: ["LN1"], stands: ["the intro"] });
    expect(t.decisions[0]!.what).toBe("The owner sent the run back to T2 on his words (LN1): the theme and the look are redone");
  });

  // LN384 (2026-12-15): no build is thrown away. A stage his send-back moves only as following keeps its round while it
  // works: its result is read, its gate is read, and the round it opens next follows. Only his words naming it to be made
  // again set its result aside.
  it("a following stage caught running keeps its round, its result read, and follows after; one he names again is set aside", () => {
    const s = readState(dir);
    Object.assign(s.stages["T7"]!, { status: "running", run: "wf_t7" });
    const t = sendIt(s, ["T6"]);
    expect(t.rows.filter((r) => /will not be read/.test(String(r["what"] ?? "")))).toEqual([]);
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 7, role: "band", run: "wf_t7" });
    expect(s.stages["T7"]!.follow?.why).toEqual(["follows T6, which the owner sent back (LN1)"]);
    const again = atStop();
    Object.assign(again.stages["T7"]!, { status: "running", run: "wf_t7" });
    const t2 = sendIt(again, ["T7"]);
    expect(t2.rows.find((r) => r.key === "orphan|T7|r7")!["what"]).toBe("it was running: the owner named it to be made again, so its result will not be read; what its round left in its lane stays on its branch as round 7's, and round 8 starts from it");
    expect(again.stages["T7"]).toMatchObject({ status: "pending", round: 8, role: "again", run: null });
  });

  // Regression (the sixth game, 2026-12-15): the probes' step back to the mechanic marked the slice's build in progress
  // "its result will not be read". A runner's step back leaves a stage it catches at work to finish and be read.
  it("a runner's step back leaves a stage it catches at its gate to be read, and it follows after", () => {
    const s = readState(dir);
    Object.assign(s.stages["T7"]!, { status: "gating" });
    const t = new Tx(LATER);
    expect(stepBack(s, t, "T5", "T3", "a fork the mechanic must close", "step-back", "verdicts/T5.json")).toBe(true);
    expect(t.rows.filter((r) => r.key.startsWith("orphan|"))).toEqual([]);
    expect(t.rows.find((r) => r.key.startsWith("follow|T7|r7"))!["what"]).toMatch(/^it was gating: its result is read when it returns and its gate is read/);
    expect(s.stages["T7"]).toMatchObject({ status: "gating", round: 7 });
    expect([s.stages["T5"]!.status, s.stages["T5"]!.role]).toEqual(["pending", "following"]);
  });
});

describe("yard back", () => {
  beforeEach(() => void atStop());
  const o = (over: Partial<Parameters<typeof back>[0]> = {}): Parameters<typeof back>[0] => ({ dir, repo: null, to: ["T2", "T6"], keep: ["T3"], notes: ["LN1"], stands: [], why: null, now: LATER, dry: false, ...over });

  // The last merges (harness unit HR-C): a send-back on a maintainer's note was refused with "none of LN2 is the
  // owner's" and no word of what to do. The refusal names his notes placed at the stages it was asked to move, and the
  // command that gives them; with none placed there, intake.
  it("refuses words that are not the owner's, naming his notes at those stages and the command, and rows intake never wrote", () => {
    expect(() => back(o({ notes: ["LN2"] }))).toThrow(
      'LN2 is the maintainer\'s: only the owner\'s words send the run back. His notes placed at T2, T6: LN1 at T2 ("The theme and the look are redone as a block world; the mechanic stands."). Give the ones he means: pnpm yard back --game probe --to T2,T6 --keep T3 --note LN1 --dry',
    );
    expect(() => back(o({ notes: ["LN2"], to: ["T6"] }))).toThrow(/^LN2 is the maintainer's: only the owner's words send the run back, and no note of his is placed at T6\. If he said it, take his words in through intake first \(pnpm yard note apply\)/);
    expect(() => back(o({ notes: ["LN9"] }))).toThrow(/no row LN9 in late-notes.md/);
    expect(() => back(o({ notes: [] }))).toThrow(/name the late-note rows/);
  });

  it("dry, writes nothing; run twice, the second does nothing; killed after the journal, the next run applies it as recorded", () => {
    const state = readFileSync(join(dir, "state.json"), "utf8");
    expect(back(o({ dry: true })).done).toBe("dry");
    expect(readFileSync(join(dir, "state.json"), "utf8")).toBe(state);
    expect(readJournal(dir).some((r) => r.event === "step-back")).toBe(false);
    // Killed between the journal and state.json: the row is there, the rounds are not.
    const s = readState(dir);
    const t = new Tx(LATER);
    sendBack(s, t, backPlan(s, ["T2", "T6"], ["T3"]), { notes: ["LN1"], stands: [], why: "x" });
    appendJournal(dir, t.rows);
    expect(back(o()).done).toBe("sent back");
    expect(readState(dir).stages["T2"]!.round).toBe(3);
    const after = readFileSync(join(dir, "state.json"), "utf8");
    const journal = readFileSync(join(dir, "journal.jsonl"), "utf8");
    expect(back(o()).done).toBe("already");
    expect([readFileSync(join(dir, "state.json"), "utf8"), readFileSync(join(dir, "journal.jsonl"), "utf8")]).toEqual([after, journal]);
  });
});

describe("the briefs of a round the owner's send-back opened", () => {
  it("again: his words, the last result as what is replaced, what he did not fault; following: what changed, its base; kept; no number restated", () => {
    const s = atStop();
    // His words hold a number here: the brief names the row and does not restate it.
    appendLateNote(dir, "probe", { id: "LN3", at: AT, by: "owner", rule: "Lock it in a box for a hundred days.", quote: "a box for 100 days", mark: "example", binding: "loose", placed: "T2" });
    const t = new Tx(LATER);
    sendBack(s, t, backPlan(s, ["T2", "T6"], ["T3"]), { notes: ["LN1", "LN3"], stands: ["the intro's length"], why: "redone" });
    appendJournal(dir, t.rows);
    writeState(dir, s);
    const again = backSection({ dir, id: "T2", round: 3 }).join("\n");
    expect(again).toContain("## Sent back: this stage is done again");
    expect(again).toContain('- `LN1`: "I expected more of a block world. It\'s like a decent roguelike." Read as: The theme and the look are redone as a block world; the mechanic stands.');
    expect(again).toContain("- `LN3`: his words name a number: read them in `run/late-notes.md`.");
    expect(again).toContain("What this round replaces: this stage's last result, `run/results/T2/r2/`");
    expect(again).toContain("- the intro's length\n- the result of `T3` (mechanic): his words keep it, and it only follows.");
    expect(again).toContain("drafted fresh from his words");
    const t3 = backSection({ dir, id: "T3", round: 2 }).join("\n");
    expect(t3).toContain("- `T2` (story, cast and world), done again: its last result was `run/results/T2/r2/`; its new one is not written yet: this stage launches after it.");
    expect(t3).toContain("Your last result stands as your base: `run/results/T3/r1/`");
    expect(t3).toContain("The owner's words keep this stage's result: it stands.");
    expect(t3).toContain("No drafts are drawn");
    // Once T2 is done again, T3's brief names its new result beside its old.
    Object.assign(s.stages["T2"]!, { status: "done", started: LATER });
    writeState(dir, s);
    expect(backSection({ dir, id: "T3", round: 2 }).join("\n")).toContain("its last result was `run/results/T2/r2/`; its new one is `run/results/T2/r3/`.");
    const t4 = backSection({ dir, id: "T4", round: 2 }).join("\n");
    expect(t4).not.toContain("keep this stage's result");
    expect(t4).not.toContain("No drafts");
    for (const text of [again, t3, t4]) expect(numbersIn(text)).toEqual([]);
    // His words are quoted even when the session's reading of them names a number (the second game's LN48 did).
    appendLateNote(dir, "probe", { id: "LN4", at: AT, by: "owner", rule: "Read with BRIEF 5.25: the mechanic stands.", quote: "It's like a decent roguelike.", mark: "verdict", binding: "kept", placed: "T3" });
    const t5 = new Tx("2026-12-10T05:00:00.000Z");
    sendBack(s, t5, backPlan(s, ["T6"], []), { notes: ["LN4"], stands: [], why: "x" });
    appendJournal(dir, t5.rows);
    writeState(dir, s); // the send-back is the run's state (`yard back` writes both)
    expect(backSection({ dir, id: "T6", round: s.stages["T6"]!.round }).join("\n")).toContain('- `LN4`: "It\'s like a decent roguelike." How they were read is the row\'s rule, in `run/late-notes.md`.');
    // A round no send-back opened carries no section.
    expect(backSection({ dir, id: "T3", round: 1 })).toEqual([]);
  });

  // Regression (HK check, 2026-12-09, on a copy of the second game's run): the owner sent the run back to the story and
  // the style keeping the mechanic, then again to the style alone before anything launched. Each round's brief found only
  // the second send-back: the style's lost the words it was redone for, the mechanic was no longer kept, and the slice
  // no longer knew the story had changed. A stage a send-back opened "again" that a later one moves as following
  // stayed following, so a panel would draw no drafts for words no agent had read.
  it("sent back twice before its rounds run, a round carries both send-backs' words, what they moved, and what they kept", () => {
    const s = atStop();
    appendLateNote(dir, "probe", { id: "LN3", at: AT, by: "owner", rule: "The figures are chunkier, like toys.", quote: "chunkier, like toys", mark: "complaint", binding: "kept", placed: "T6" });
    sendIt(s, ["T2", "T6"], ["T3"]);
    const t = new Tx("2026-12-10T05:00:00.000Z");
    sendBack(s, t, backPlan(s, ["T6"], []), { notes: ["LN3"], stands: [], why: "chunkier" });
    appendJournal(dir, t.rows);
    writeState(dir, s);
    const t6 = backSection({ dir, id: "T6", round: s.stages["T6"]!.round }).join("\n");
    expect(t6).toContain("## Sent back: this stage is done again");
    expect(t6).toContain("`LN1`: \"I expected more of a block world.");
    expect(t6).toContain("`LN3`: \"chunkier, like toys\"");
    expect(t6).toContain("- the result of `T3` (mechanic): his words keep it, and it only follows.");
    expect(t6).toContain("this stage's last result, `run/results/T6/r1/`");
    const t3 = backSection({ dir, id: "T3", round: s.stages["T3"]!.round }).join("\n");
    expect(t3).toContain("The owner's words keep this stage's result: it stands.");
    expect(t3).toContain("- `T2` (story, cast and world), done again: its last result was `run/results/T2/r2/`");
    const t7 = backSection({ dir, id: "T7", round: s.stages["T7"]!.round }).join("\n");
    expect(t7).toContain("- `T2` (story, cast and world), done again");
    expect(t7).toContain("- `T3` (mechanic), following, kept (his words keep its result: it stands): its last result was `run/results/T3/r1/`");
    expect(t7).toContain("Your last result stands as your base: `run/results/T7/r7/`");
    for (const text of [t6, t3, t7]) expect(numbersIn(text)).toEqual([]);
    // The story stage, opened "again" by the first, stays "again" when a later send-back to the theme moves it.
    const u = atStop();
    sendIt(u, ["T6"]);
    const plan = backPlan(u, ["T2"], []);
    expect(plan.stages.find((b) => b.id === "T6")).toMatchObject({ how: "again", kept: false, from: 1, round: 3 });
    // Once a round has launched, a later send-back opens a fresh one from it: nothing is folded in.
    Object.assign(u.stages["T6"]!, { status: "done", started: LATER });
    expect(backPlan(u, ["T2"], []).stages.find((b) => b.id === "T6")).toMatchObject({ how: "following", from: 2, round: 3 });
  });

  // Regression (HK check, 2026-12-09): the second game's owner kept the mechanic's rules and its reading asked the
  // mechanic stage for new names and a changed starter scaler (a late note), which the change before it does not force:
  // a kept stage was told to change only what that change forces, and its critics to fault anything else.
  it("a following or kept stage may take what a late note asks of it, and its critics do not fault that", () => {
    const s = atStop();
    sendIt(s, ["T2"], ["T3"]);
    const t3 = backSection({ dir, id: "T3", round: 2 }).join("\n");
    expect(t3).toContain("Change only what the change before it forces and what a late note asks of this stage");
    expect(t3).toContain("Change what follows from the change and what a late note asks of this stage");
    const duties = seatsOf("several", castOf("T3", "several", "following")).map((x) => x.duty);
    expect(duties).toContain("follow");
    expect(dutyOf("follow").does).toContain("what a late note asks of this stage");
    expect(dutyOf("critic").does).toContain("neither the change nor a late note asked for");
  });

  it("a panel that follows draws no drafts: a revise seat, the judges' lenses as critics after it, and the referee", () => {
    const names = (id: string) => seatsOf("several", castOf(id, "several", "following")).map((x) => `${x.role}:${x.name}:${x.duty}`);
    // Then the seats that mend the referee's findings of the gate's words in the round (harness unit HW, gap 3).
    expect(names("T3")).toEqual(["synthesis:revise:follow", "referee:critic-rows:critic", "referee:critic-buildable:critic", "referee:critic-bold:critic", "referee:referee:referee", "fixer:fixer:gate-fixer", "confirm:confirm:confirm"]);
    expect(names("A3").filter((x) => x.includes("critic-"))).toHaveLength(4);
    // Done again, a panel draws fresh: its whole cast.
    expect(seatsOf("several", castOf("T2", "several", "again")).filter((x) => x.role === "draft")).toHaveLength(5);
    // The judgment stages' critics and revise seat sit on the strongest model, as their judges and synthesis do.
    expect(seatsOf("several", castOf("T3", "several", "following")).filter((x) => x.role !== "fixer" && x.role !== "confirm").every((x) => x.model === "fable")).toBe(true);
  });
});

describe("the runner's own step back while a send-back follows (HM, 2026-12-10)", () => {
  // Regression (HK check, open): the owner kept the mechanic and sent the run back to the story and the style; T4, in
  // following, failed past its fix rounds and the runner stepped back to the mechanic. The mechanic's new round, and the
  // rounds after it, lost the "Sent back" section (it was found by the round the send-back opened), and the mechanic's
  // panel drew full drafts over a result his words keep.
  it("every round of the stages it moved carries his words until every one of them is done; a following panel keeps following", () => {
    const s = atStop();
    sendIt(s, ["T2", "T6"], ["T3"]);
    const ran = (id: string, round: number) => {
      mkdirSync(join(dir, "results", id, `r${round}`), { recursive: true });
      Object.assign(s.stages[id]!, { round, status: "done", started: LATER });
    };
    ran("T2", 3);
    ran("T6", 2);
    ran("T3", 2);
    // T4 went round following, and failed: the runner steps back to the mechanic.
    mkdirSync(join(dir, "results", "T4", "r2"), { recursive: true });
    Object.assign(s.stages["T4"]!, { status: "failed", started: LATER });
    const t = new Tx("2026-12-10T05:00:00.000Z");
    expect(stepBack(s, t, "T4", "T3", "the plan does not build", "step-back", "verdicts/T4.json")).toBe(true);
    appendJournal(dir, t.rows);
    writeState(dir, s);
    expect([s.stages["T3"]!.round, s.stages["T3"]!.role]).toEqual([3, "following"]);
    expect(seatsOf("several", castOf("T3", "several", s.stages["T3"]!.role)).some((x) => x.role === "draft")).toBe(false);
    expect([s.stages["T4"]!.role, s.stages["T5"]!.role]).toEqual(["following", "following"]);
    const t3 = backSection({ dir, id: "T3", round: 3 }).join("\n");
    expect(t3).toContain("## Sent back: this stage goes round again on the owner's words");
    expect(t3).toContain('- `LN1`: "I expected more of a block world.');
    expect(t3).toContain("This stage went round on his words in `run/results/T3/r2/`. This round goes on from the last of them: stepped back from T4: the plan does not build.");
    expect(t3).toContain("The owner's words keep this stage's result: it stands.");
    expect(t3).toContain("- `T2` (story, cast and world), done again: its last result was `run/results/T2/r2/`; its new one is `run/results/T2/r3/`.");
    const t4 = backSection({ dir, id: "T4", round: s.stages["T4"]!.round }).join("\n");
    expect(t4).toContain("This stage went round on his words in `run/results/T4/r2/`.");
    // T5's following round never launched: it opens as the first round on his words, from its base before them.
    const t5 = backSection({ dir, id: "T5", round: s.stages["T5"]!.round }).join("\n");
    expect(t5).toContain("## Sent back: this stage follows");
    expect(t5).toContain("Your last result stands as your base: `run/results/T5/r1/`");
    for (const text of [t3, t4, t5]) expect(numbersIn(text)).toEqual([]);
    // A state written before the send-back was held in it reads it from the journal.
    const file = join(dir, "state.json");
    const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    const held = raw["sentBack"];
    delete raw["sentBack"];
    writeFileSync(file, JSON.stringify(raw));
    expect(readState(dir).sentBack).toEqual(held);
    writeState(dir, s);
    // Every stage it moved done: the send-back is finished, and a later round of one of them carries nothing.
    for (const id of ["T3", "T4", "T5", "T7"]) Object.assign(s.stages[id]!, { status: "done" });
    const end = new Tx("2026-12-10T06:00:00.000Z");
    endStage(s, end, readRun(dir), "T8", "passed", "abc123");
    expect(s.sentBack).toBeNull();
    expect(end.rows.some((r) => r.event === "listed" && String(r["what"]).startsWith("every stage the owner's send-back moved is done"))).toBe(true);
    appendJournal(dir, end.rows);
    writeState(dir, s);
    expect(backSection({ dir, id: "T3", round: 4 })).toEqual([]);
    expect(readState(dir).sentBack).toBeNull();
  });
});

describe("intake says when the owner's words bear on stages already done", () => {
  it("names the done stages, the earliest, and the one command; says nothing for a loose row or a stage still to run", () => {
    const s = atStop();
    const line = backHint(s, "probe", [
      { id: "LN5", mark: "instruction", binding: "kept", stages: ["T6", "T2"] },
      { id: "LN6", mark: "complaint", binding: "loose", stages: ["T7"] },
      { id: "LN7", mark: "example", binding: "loose", stages: ["T3"] },
      { id: "LN8", mark: "instruction", binding: "kept", stages: ["A1"] },
    ]);
    expect(line).toEqual([
      "LN5 (instruction, kept) and LN6 (complaint, loose) bear on stages already done: T2, T6, T7. The earliest is T2. A done stage reads no new note, so these words reach nothing there unless the run goes back. On the owner's word, the session runs: pnpm yard back --game probe --to T2,T6,T7 --note LN5 --note LN6 (with --keep <stage> for a stage his words say stands; --dry first prints what it would do).",
    ]);
    // The plants: a loose example on a done stage, and a kept row on a stage still to run, file silently as before.
    expect(backHint(s, "probe", [{ id: "LN7", mark: "example", binding: "loose", stages: ["T3"] }])).toEqual([]);
    expect(backHint(s, "probe", [{ id: "LN8", mark: "instruction", binding: "kept", stages: ["A1"] }])).toEqual([]);
  });
});

describe("the stop page", () => {
  it("says how a 'this is wrong, go back' is taken, and each send-back since the last stop", async () => {
    const s = atStop();
    sendIt(s, ["T2", "T6"], ["T3"]);
    const html = renderStopPage(await readStop({ dir, n: 1, now: LATER, harness: null }));
    const part = html.slice(html.indexOf('<section id="go-back">'), html.indexOf("</section>", html.indexOf('<section id="go-back">')));
    expect(part).toContain("Say so, in your words, and say what stands.");
    expect(part).toContain("<code>pnpm yard back</code>");
    expect(part).toContain("back to <b>T2, T6</b> on your words (<code>LN1</code>), keeping T3. They were done again; T3, T4, T5, T7, T8 followed on what changed.");
    writeFileSync(join(scratch, "page.html"), html);
  });
});
