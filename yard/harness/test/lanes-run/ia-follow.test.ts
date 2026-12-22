// No build is thrown away (brief 5.47, LN384; harness unit IA), through real lanes on the dry run's scratch
// repository with its stub session. On 2026-12-15 the sixth game's probes stage stepped back to the mechanic while its
// slice was building, and the slice's build was marked "its result will not be read"; its probes had asked for that step
// back in a result, and the runner took it at once.
//
// - The slice builds; the probes leave a game that cannot be played through past their ladder, and step back to the
//   mechanic. The slice's build is read when it returns and lands, and its next round follows what changed, once the
//   mechanic and the mechanic in text are done again.
// - A probes result asks to step back while the slice has run: the step back is carried, the probes land, and the first
//   stop's page asks the owner with the command that sends the game back.
// - A check that fails and leaves the game playable opens no round: the stage lands, and its finding is on its list.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { readLateNotes } from "../../brief/late-notes.ts";
import type { JournalRow } from "../../run/journal.ts";
import { openFound } from "../../run/found.ts";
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
  it("is read and lands, and its next round follows once the mechanic is done again", async () => {
    const run = new DryRun({ name: "the slice building through a step back", stops: [], verdicts: {}, work: { "T7:1:0": { held: true }, "T5:*": { breaks: [{ kind: "no-end", where: "the second fight" }] } } });
    made.push(run);
    const stepped = () => run.journal().some((r) => r.event === "step-back" && r.stage === "T5") || run.state().halt !== null;
    expect(await walk(run, stepped)).toEqual([]);
    let s = run.state();
    expect(s.halt).toBeNull();
    expect(s.stages["T7"]).toMatchObject({ status: "running", round: 1 });
    expect(s.stages["T7"]!.follow?.why).toEqual(["reopened: T5 stepped back to T3"]);
    expect(unread(run.journal())).toEqual([]);

    // The build returns: it is read, it lands, and its next round follows.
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

describe("a check that fails and leaves the game playable (BRIEF 5.89)", () => {
  it("opens no round: the stage lands at its first, and what it found is on the stage's list", async () => {
    const run = new DryRun({ name: "landed, then listed", stops: [], verdicts: { "dry.t3": { "*": fail("two growth systems, not three") } }, work: {} });
    made.push(run);
    const t3 = () => run.state().stages["T3"]!.status === "done" || run.state().halt !== null;
    expect(await walk(run, t3)).toEqual([]);
    const s = run.state();
    expect(run.journal().filter((r) => r.event === "round" && r.stage === "T3")).toEqual([]);
    expect(s.stages["T3"]).toMatchObject({ status: "done", round: 1 });
    await run.advance();
    expect(openFound(run.state()).filter((f) => f.stage === "T3")).toEqual([expect.objectContaining({ id: "dry.t3", kind: "rule", what: "two growth systems, not three", round: 1 })]);
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain("two growth systems, not three");
  });
});
