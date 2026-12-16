// A gate throws no build away (brief 5.47, LN384, LN385; harness unit IA), through real lanes on the dry run's scratch
// repository with its stub session. On 2026-12-15 the sixth game's probes stage stepped back to the mechanic while its
// slice was building, and the slice's build was marked "its result will not be read"; its probes had asked for that step
// back in a result, and the runner took it at once.
//
// - The slice builds; the probes fail a gate that holds the game past their ladder and step back to the mechanic. The
//   slice's build is read when it returns, its gate is read and it merges, and its next round follows what changed,
//   once the mechanic and the mechanic in text are done again.
// - A probes result asks to step back while the slice has run: the step back is carried, the probes pass, and the first
//   stop's page asks the owner with the command that sends the game back.
// - A mechanic gate that fails and leaves the game playable gets one fix round, then is carried, and the stage passes.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import type { JournalRow } from "../../run/journal.ts";
import { DryRun, step } from "../dryrun/session.ts";
import { CONFIG_DIR } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  for (const r of made) r.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const fail = (evidence: string) => ({ state: "fail" as const, evidence });
const unread = (j: readonly JournalRow[]) => j.filter((r) => /will not be read/.test(String(r["what"] ?? "")));

/** Steps the stub session until `stopAt`, failing on a run that waits with nothing to launch. */
async function walk(run: DryRun, stopAt: () => boolean, maxSteps = 200): Promise<string[]> {
  const fails: string[] = [];
  const check = (cond: boolean, what: string) => {
    if (!cond) fails.push(what);
  };
  for (let i = 0; i < maxSteps; i++) {
    const { out, launched } = await step(run, check, () => stopAt());
    if (stopAt()) return fails;
    if (out.standing === "waiting" && launched.length === 0 && run.heldBack.length === 0) throw new Error(`${run.script.name}: waiting with nothing to launch at ${run.now()}: ${out.lines.join(" / ")}`);
  }
  throw new Error(`${run.script.name}: not done after ${maxSteps} steps`);
}

describe("the slice's build is read when the probes step back (LN384)", () => {
  it("is read, gated and merged, and its next round follows once the mechanic is done again", async () => {
    const run = new DryRun({ name: "the slice building through a step back", stops: [], verdicts: { "dry.t5": { "*": fail("a fight neither side can finish") } }, work: { "T7:1:0": { held: true } } });
    made.push(run);
    const stepped = () => run.journal().some((r) => r.event === "step-back" && r.stage === "T5") || run.state().halt !== null;
    expect(await walk(run, stepped)).toEqual([]);
    let s = run.state();
    expect(s.halt).toBeNull();
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 1 });
    expect(s.stages["T7"]!.follow?.why).toEqual(["reopened: T5 stepped back to T3"]);
    expect(unread(run.journal())).toEqual([]);

    // The build returns: it is read, its gate is read, it merges, and its next round follows.
    expect(run.release("T7")).toBe(1);
    const followed = () => run.state().stages["T7"]!.round >= 2 || run.state().halt !== null;
    expect(await walk(run, followed)).toEqual([]);
    s = run.state();
    const j = run.journal();
    expect(j.some((r) => r.event === "result" && r.stage === "T7" && r.round === 1)).toBe(true);
    expect(j.some((r) => r.event === "merge" && r.stage === "T7" && r.round === 1)).toBe(true);
    expect(s.stages["T7"]).toMatchObject({ round: 2, role: "following" });
    expect(unread(j)).toEqual([]);

    // It launches once the mechanic in text has merged again.
    const launched = () => run.journal().some((r) => r.event === "started" && r.stage === "T7" && r.round === 2) || run.state().halt !== null;
    expect(await walk(run, launched)).toEqual([]);
    const k = run.journal();
    const t4 = k.findLastIndex((r) => r.event === "merge" && r.stage === "T4");
    const t7 = k.findIndex((r) => r.event === "started" && r.stage === "T7" && r.round === 2);
    expect(k[t4]!.round).toBeGreaterThan(1);
    expect(t7).toBeGreaterThan(t4);
  });
});

describe("a probes result that asks to step back while the slice has run (LN384)", () => {
  it("is carried: the probes pass, the mechanic stands, and the first stop's page asks with the command", async () => {
    const run = new DryRun({ name: "an asked step back carried", stops: [1], verdicts: {}, work: { "T5:1:1": { stepBack: { to: "T3", why: "a ride never risks a bail" } } } });
    made.push(run);
    const atStop = () => run.state().stops["1"].reached !== null || run.state().halt !== null;
    expect(await walk(run, atStop)).toEqual([]);
    const s = run.state();
    expect(run.journal().filter((r) => r.event === "step-back")).toEqual([]);
    expect([s.stages["T3"]!.round, s.stages["T5"]!.status]).toEqual([1, "done"]);
    expect(s.stages["T5"]!.backs).toEqual([expect.objectContaining({ to: "T3", cause: "asked", undoes: ["T7"], at: "A1" })]);
    const note = readLateNotes(run.dir).find((n) => n.placed === "A1")!;
    expect(note.rule).toContain("T5 round 1 asked to send the game back to T3 (mechanic): a ride never risks a bail.");
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain("would have sent the game back to T3 (asked): an ask on the next stop page");
    const page = join(run.dir, s.stops["1"].page!);
    expect(existsSync(page)).toBe(true);
    expect(readFileSync(page, "utf8")).toContain("The probes stage (T5) asked to send the game back to its mechanic stage (T3): a ride never risks a bail.");
  });
});

describe("a gate that leaves the game playable (LN385)", () => {
  it("gets one fix round, then is carried, and the stage passes with no fresh drafts and no premise attack", async () => {
    const run = new DryRun({ name: "one round, then carried", stops: [], verdicts: { "dry.soft": { "*": fail("two growth systems, not three") } }, work: {} }, [], { checks: [{ id: "dry.soft", cls: "gate", stage: "T3", holds: false }] });
    made.push(run);
    const t3 = () => run.state().stages["T3"]!.status === "done" || run.state().halt !== null;
    expect(await walk(run, t3)).toEqual([]);
    const s = run.state();
    const rounds = run.journal().filter((r) => r.event === "round" && r.stage === "T3").map((r) => String(r["role"]));
    expect(rounds).toEqual(["revise"]);
    expect([s.stages["T3"]!.round, s.stages["T3"]!.outcome]).toEqual([2, "listed"]);
    expect(s.stages["T3"]!.carried).toEqual([expect.objectContaining({ check: "dry.soft", cls: "gate", round: 2, to: null })]);
  });
});
