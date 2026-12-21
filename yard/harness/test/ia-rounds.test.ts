// What opens a round, and what a step back leaves of the work around it (LN384; BRIEF 5.89), on a run's state alone. On
// 2026-12-15 the sixth game's probes stage asked to step back to the mechanic while its slice was building; the runner
// stepped back at once, which reopened the slice and marked its build "its result will not be read".
//
// - Only a game that cannot be played through opens a fix round: fix rounds, a premise attack, then the stage's end.
// - A stage caught running when a stage before it steps back keeps its round: its result is read, it lands, and the round
//   it opens next follows what changed, once, whatever moved it.
// - A result that asks for a step back is carried while a later stage has run, and taken when nothing would be undone.

import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { castOf, seatsOf } from "../brief/cast.ts";
import { followSection } from "../brief/back.ts";
import { readLateNotes } from "../brief/late-notes.ts";
import type { Verdict } from "../checks/types.ts";
import { openCell } from "../cmd/advance.ts";
import { DEFAULT_PLAN } from "../run/bill.ts";
import { fileBacks } from "../run/found.ts";
import { type LoopRead, type RunState, Tx, askedBack, backPlan, endStage, followOwed, initRun, initState, loopNext, mendRound, readState, sendBack, stepBack, writeState } from "../run/state.ts";
import { carriedBackQuestions } from "../stop/read.ts";

const root = mkdtempSync(join(tmpdir(), "yard-ia-rounds-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const run = { game: "x", theme: "x", stops: [], harness: "N1", plan: DEFAULT_PLAN, restartJob: false, proved: [], created: "2026-12-15T00:00:00.000Z" };
const AT = "2026-12-15T04:32:46.024Z";
const LATER = "2026-12-15T05:00:00.000Z";

const done = (s: RunState, ids: readonly string[]): void => {
  for (const id of ids) Object.assign(s.stages[id]!, { status: "done", outcome: "passed", started: run.created, merged: "abc" });
};
const stepsBack = (t: Tx) => t.rows.filter((r) => r.event === "step-back").map((r) => `${r.stage}>${r["to"]}`);
const unread = (t: Tx) => t.rows.filter((r) => /will not be read/.test(String(r["what"] ?? "")) || r.key.startsWith("orphan|"));

/** The sixth game at its probes' third round: the theme done to the mechanic in text, the slice building beside it. */
function sixth(): RunState {
  const s = initState(run, run.created);
  done(s, ["T0", "T1", "T2", "T6", "T3", "T4"]);
  Object.assign(s.stages["T5"]!, { status: "gating", round: 3, role: "following", started: "2026-12-15T00:24:00.016Z", run: "wf_ce63b729-e72" });
  Object.assign(s.stages["T7"]!, { status: "running", round: 1, started: "2026-12-15T00:24:00.016Z", run: "wf_5064ef57-6f1" });
  return s;
}

describe("a game that cannot be played through (BRIEF 5.89)", () => {
  /** The roles of the rounds `id` is given until something other than a round follows. */
  const ladder = (id: string, from: Partial<RunState["stages"][string]> = {}) => {
    const s = initState(run, run.created);
    Object.assign(s.stages[id]!, { status: "gating", round: 1, started: run.created, ...from });
    const roles: string[] = [];
    const t = new Tx(AT);
    for (let i = 0; i < 9; i++) {
      const before = s.stages[id]!.round;
      mendRound(s, t, run, id, "the shop: nothing leaves it", `results/${id}/r${before}/playable.json`);
      const st = s.stages[id]!;
      if (st.round === before || s.halt !== null || stepsBack(t).length > 0) break;
      roles.push(st.role);
      Object.assign(st, { status: "gating", started: AT });
    }
    return { s, t, roles };
  };

  it("gets three fix rounds and a premise attack, then a step back where its stage has one", () => {
    const { s, t, roles } = ladder("T5");
    expect(roles).toEqual(["fix", "fix", "fix", "premise"]);
    expect(stepsBack(t)).toEqual(["T5>T3"]);
    expect(s.halt).toBeNull();
  });

  it("then halts the run where its stage has none, naming what a person cannot get past", () => {
    const { s, roles } = ladder("T3");
    expect(roles).toEqual(["fix", "fix", "fix", "premise"]);
    expect(s.halt).toMatchObject({ reason: "unplayable", stage: "T3" });
    expect(s.halt!.message).toContain("the shop: nothing leaves it");
  });

  it("then drops a variant", () => {
    const { s, roles } = ladder("F4");
    expect(roles).toEqual(["fix", "fix", "fix", "premise"]);
    expect([s.halt, s.stages["F4"]!.status, s.stages["F4"]!.outcome]).toEqual([null, "done", "dropped"]);
  });
});

describe("a stage caught at work when stages before it change (LN384)", () => {
  /** The sixth game with the step back taken: the slice owes a follow while its round runs. */
  const owing = (): RunState => {
    const s = sixth();
    const t = new Tx(AT);
    expect(stepBack(s, t, "T5", "T3", "a fork the mechanic must close", "step-back", "verdicts/T5.json")).toBe(true);
    expect(unread(t)).toEqual([]);
    return s;
  };

  it("keeps its round, and owes a following one", () => {
    const s = owing();
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 1, run: "wf_5064ef57-6f1" });
    expect(s.stages["T7"]!.follow?.why).toEqual(["reopened: T5 stepped back to T3"]);
  });

  it("once it has landed, opens a following round that mends its own result with the fix seats, never a first round", () => {
    const s = owing();
    const t = new Tx(LATER);
    endStage(s, t, run, "T7", "passed", "def");
    expect(t.rows.filter((r) => r.event === "merge").map((r) => `${r.stage} r${r.round}`)).toEqual(["T7 r1"]);
    expect(followOwed(s, t, "T7")).toBe(true);
    expect(s.stages["T7"]).toMatchObject({ status: "pending", round: 2, role: "following", follow: null });
    expect(s.stages["T7"]!.why).toContain("reopened: T5 stepped back to T3");
    expect(followOwed(s, t, "T7")).toBe(false);
    const seats = seatsOf("build", castOf("T7", "build", "following"));
    expect(seats.map((x) => `${x.role}:${x.duty}`)).toEqual(["unit:mend", "verifier:verifier", "fixer:fixer"]);
  });

  it("folds the follow into the fix round it needs: one round, not two", () => {
    const s = owing();
    const t = new Tx(LATER);
    Object.assign(s.stages["T7"]!, { status: "gating" });
    mendRound(s, t, run, "T7", "the shop: nothing leaves it", "results/T7/r1/playable.json");
    expect(s.stages["T7"]).toMatchObject({ status: "pending", round: 2, role: "fix", follow: null });
    expect(s.stages["T7"]!.why).toContain("and it follows what changed before it while round 1 worked: reopened: T5 stepped back to T3");
    expect(followOwed(s, t, "T7")).toBe(false);
  });

  it("moved twice, by the owner's send-back between its parts and then a step back, follows once on both changes", () => {
    const s = initState(run, run.created);
    done(s, ["T0", "T1", "T2", "T6", "T3", "T4", "T5"]);
    Object.assign(s.stages["T7"]!, { status: "ready", round: 2, part: 1, role: "following", started: "2026-12-15T03:00:00.000Z", run: "wf_plant-slice-r2" });
    const t = new Tx(AT);
    // T7 follows T4 only on its contract (graph.ts `onContract`): the owner sends the story back, which T7 rests on through the style.
    sendBack(s, t, backPlan(s, ["T2"], []), { notes: ["LN900"], stands: [], why: "the story's villain changes" });
    expect(unread(t)).toEqual([]);
    expect(s.stages["T7"]).toMatchObject({ status: "ready", round: 2, part: 1, run: "wf_plant-slice-r2" });
    Object.assign(s.stages["T5"]!, { status: "gating", round: 2, started: AT });
    const t2 = new Tx(AT);
    stepBack(s, t2, "T5", "T3", "a fork the mechanic must close", "step-back", "verdicts/T5.json");
    expect(unread(t2)).toEqual([]);
    const t3 = new Tx(LATER);
    endStage(s, t3, run, "T7", "passed", "def");
    expect(followOwed(s, t3, "T7")).toBe(true);
    expect(s.stages["T7"]).toMatchObject({ status: "pending", round: 3, role: "following", follow: null });
    expect(s.stages["T7"]!.why).toContain("the owner sent back");
    expect(s.stages["T7"]!.why).toContain("T5 stepped back to T3");
    expect(followOwed(s, t3, "T7")).toBe(false);
  });

  it("has its round set aside only when the owner names the stage itself again", () => {
    const s = initState(run, run.created);
    done(s, ["T0", "T1", "T2", "T6", "T3", "T4", "T5"]);
    Object.assign(s.stages["T7"]!, { status: "ready", round: 2, part: 1, role: "following", started: AT, run: "wf_plant-slice-r2" });
    const t = new Tx(AT);
    sendBack(s, t, backPlan(s, ["T7"], []), { notes: ["LN901"], stands: [], why: "the slice is made again" });
    expect(unread(t).map((r) => r.key)).toEqual(["orphan|T7|r2"]);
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

describe("a landed result that asks to step back (LN384)", () => {
  /** Act 1 at its pool, landed: the theme and the stop done, the rules and the pilot done. */
  const pool = (screensRan: boolean): RunState => {
    const s = initState(run, run.created);
    done(s, ["T0", "T1", "T2", "T6", "T3", "T4", "T5", "T7", "T8", "A1", "A2", "A3", "G1", ...(screensRan ? ["G2"] : [])]);
    return s;
  };
  const ask = { to: "A1", why: "a pool built on growth needs a rule the engine lacks" } as const;

  it("is carried while a later stage has run: nothing reopened, a late note at the stage that owns it, an ask on the stop page", () => {
    const dir = join(root, "ask", "x");
    initRun(dir, { game: "x", theme: "x", stops: [1, 2, 3], created: run.created });
    const s = pool(true);
    const t = new Tx(AT);
    askedBack(s, t, "A3", ask, "results/A3/r1/p0.json");
    expect(stepsBack(t)).toEqual([]);
    for (const id of ["A1", "A3", "G2"]) expect(s.stages[id], id).toMatchObject({ status: "done", round: 1 });
    // No stage after the act's stop changes the rules (graph.ts `clientFollows`): the note goes to the first later stage
    // in the target's lane, Acts 2 and 3, not to no stage at all.
    expect(s.stages["A3"]!.backs).toEqual([expect.objectContaining({ from: "A3", to: "A1", cause: "asked", undoes: ["G2"], at: "F1", closed: null })]);
    fileBacks(dir, "x", s, t, "A3");
    fileBacks(dir, "x", s, t, "A3");
    const notes = readLateNotes(dir);
    expect(notes).toHaveLength(1);
    expect([notes[0]!.by, notes[0]!.placed]).toEqual(["maintainer", "F1"]);
    expect(notes[0]!.rule).toContain("A3 round 1 asked to send the game back to A1 (rules and engine): a pool built on growth needs a rule the engine lacks.");
    expect(notes[0]!.rule).toContain("`pnpm yard back --game x --to A1 --note <his row>`");
    expect(carriedBackQuestions(s)[0]!.ask).toMatch(/It was carried, not taken: G2 had run, and F1 takes it as late note LN\d+\. `pnpm yard back --game x --to A1 --note <your row>` sends it\.$/);
    expect(openCell(s.stages["A3"]!)).toContain("would have sent the game back to A1 (asked)");
  });

  it("is taken when no stage after the target has run besides the asking stage and what it needs", () => {
    const s = pool(false);
    const t = new Tx(AT);
    askedBack(s, t, "A3", ask, "results/A3/r1/p0.json");
    expect(stepsBack(t)).toEqual(["A3>A1"]);
    expect(s.stages["A3"]!.backs ?? []).toEqual([]);
  });

  it("past its bound is carried, and the run goes on", () => {
    const s = pool(false);
    askedBack(s, new Tx(AT), "A3", ask, "e");
    for (const id of ["A1", "A2", "A3"]) Object.assign(s.stages[id]!, { status: "done", started: AT, merged: "abc" });
    const t = new Tx(LATER);
    s.steps = Object.fromEntries(Object.keys(s.steps).map((k) => [k, 9]));
    askedBack(s, t, "A3", ask, "e");
    expect(stepsBack(t)).toEqual([]);
    expect(s.stages["A3"]!.backs).toEqual([expect.objectContaining({ to: "A1", undoes: [] })]);
    expect(s.halt).toBeNull();
  });
});

describe("the flat-game check's return to the pool (2.7, LN384)", () => {
  const flat = { check: "players.flat-game", state: "fail", examined: 1, evidence: "the best deck is the median deck", stamp: {} } as unknown as Verdict;
  const read: LoopRead = { gaps: [{ check: "players.ladder", by: 1, interval: null } as never], why: "the certificate fails", clean: false, flatGame: async () => flat, evidence: "verdicts/A5.json" };
  /** Getting good at its last round, landed: Act 1 up to it done, with or without the screens and the wiki. */
  const good = (beside: readonly string[]): RunState => {
    const s = initState({ ...run, stops: [1, 2, 3] }, run.created);
    done(s, ["T0", "T1", "T2", "T6", "T3", "T4", "T5", "T7", "T8", "A1", "A2", "A3", "A4", ...beside]);
    Object.assign(s.stages["A5"]!, { status: "gating", round: 3, started: AT, merged: "abc" });
    s.stages["A5"]!.loop.good = 2;
    return s;
  };

  it("is carried when it would undo work, and the loop ends in the degraded mode", async () => {
    const s = good(["G1", "G3", "W1"]);
    const t = new Tx(AT);
    expect(await loopNext(s, t, { ...run, stops: [1, 2, 3] }, "A5", read)).toBe(false);
    expect(stepsBack(t)).toEqual([]);
    expect(s.stages["A5"]!.backs).toEqual([expect.objectContaining({ to: "A3", cause: "flat", undoes: ["G3", "W1"] })]);
    expect([s.stages["A5"]!.status, s.stages["A5"]!.outcome, s.trust.closed]).toEqual(["done", "degraded", true]);
  });

  it("is taken, once, when it undoes nothing", async () => {
    const s = good([]);
    const t = new Tx(AT);
    expect(await loopNext(s, t, { ...run, stops: [1, 2, 3] }, "A5", read)).toBe(true);
    expect(stepsBack(t)).toEqual(["A5>A3"]);
    expect(s.trust.closed).toBe(false);
  });
});
