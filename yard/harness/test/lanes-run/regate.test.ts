// A round ended again after a fault of the harness's own (HA): the second game's research was refused at its stage's end
// by the push guard's own fault, and its story once by the loop's time alone, and each time the only way on was a whole
// fix round with nothing to fix. `yard advance --regate <stage> --why "<what was wrong>"` takes back the fix round the
// last end opened, unspent, and ends the round before it again at the current trunk, as a `by hand` row. On a scratch
// repository with a bare remote and the dry run's stub session (no agent and no model call runs).

import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { whereStage } from "../../run/stage.ts";
import { DryRun, type WorkSpec, digest, drive, step } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const ends = (run: DryRun, stage: string) => ofKind(run.journal(), "gate").filter((r) => r.stage === stage).map((r) => [r.round, r["said"]]);
const WHY = "the playable test drew the shop with no money to spend, fixed on the trunk";

/** A run whose T2 the playable test was wrong of: its round 1 held, and a fix round opened, not launched. */
async function wrongOfT2(work: Readonly<Record<string, WorkSpec>> = {}): Promise<DryRun> {
  const run = new DryRun({ name: "a fault of the test's own", stops: [], verdicts: {}, work });
  made.push(run);
  const fails: string[] = [];
  const check = (ok: boolean, what: string) => void (ok || fails.push(what));
  await drive(run, check, () => ofKind(run.journal(), "merge").some((r) => r.stage === "T1"));
  run.lanes.playable("wrong");
  await drive(run, check, () => ends(run, "T2").length > 0);
  expect(fails).toEqual([]);
  expect(ends(run, "T2")).toEqual([[1, "unplayable"]]);
  const t2 = run.state().stages["T2"]!;
  expect([t2.round, t2.role, t2.status, t2.loop.fix]).toEqual([2, "fix", "ready", 1]);
  run.lanes.playable("pass");
  return run;
}

describe("a stage held at its end by a fault of the harness", () => {
  it("lands by a regate at its own round, with the fix round given back, and the same line again changes nothing", async () => {
    const run = await wrongOfT2();
    // A stage no end has held has nothing to end again.
    const before = digest(run.dir);
    await expect(run.advance({ regate: { stage: "T1", why: WHY } })).rejects.toThrow(/T1 is done at round 1: only a round its last end opened, before it is launched, is taken back/);
    expect(digest(run.dir)).toBe(before);

    run.hours += 1;
    const regate = { stage: "T2", why: WHY };
    const out = await run.advance({ regate });
    expect(out.lines[0]).toBe(`T2 ended again by hand: ${WHY}: round 1 is asked again whether the game can be played through, with no round spent`);
    const t2 = run.state().stages["T2"]!;
    expect([t2.status, t2.outcome, t2.round, t2.loop.fix]).toEqual(["done", "passed", 1, 0]);
    expect(ends(run, "T2")).toEqual([[1, "unplayable"], [1, "landed"]]);
    expect(ofKind(run.journal(), "by hand").at(-1)!["what"]).toContain(WHY);
    expect(git(run.lanes.repo, ["show", "main:yard/games/probe/content/T2-r1-p0.md"])).toBe("T2 round 1 part 0\n");
    expect(git(run.lanes.repo, ["rev-parse", "main"])).toBe(git(run.lanes.remote, ["rev-parse", "main"]));

    const done = digest(run.dir);
    await run.advance({ regate });
    expect(digest(run.dir)).toBe(done);
  });

  // Regression (the gates verifier, 2026-12-21): the round opened the second time had the first's journal key, so its reason
  // was lost and the one taken back stood in the record.
  it("ended again and held for another reason, its round is in the journal with that reason", async () => {
    const run = await wrongOfT2();
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T2" });
    run.lanes.breaks(lane, { kind: "crash", where: "the second door" });
    git(lane, ["add", "-A"]);
    git(lane, ["commit", "-qm", "what the test was wrong of is gone, and this is not"]);
    run.hours += 1;
    await run.advance({ regate: { stage: "T2", why: WHY } });
    const t2 = run.state().stages["T2"]!;
    expect([t2.round, t2.role, t2.loop.fix]).toEqual([2, "fix", 1]);
    const opened = ofKind(run.journal(), "round").filter((r) => r.stage === "T2");
    expect(opened.map((r) => [r.round, /the test itself|the second door/.exec(String(r["why"]))?.[0]])).toEqual([[2, "the test itself"], [2, "the second door"]]);
    expect(opened.at(-1)!["why"]).toBe(t2.why);
  });

  it("is refused once the fix round is launched: its agents work in the lane", async () => {
    const run = await wrongOfT2({ "T2:2": { held: true } });
    await step(run, () => undefined);
    expect(run.state().stages["T2"]).toMatchObject({ round: 2, status: "running" });
    await expect(run.advance({ regate: { stage: "T2", why: WHY } })).rejects.toThrow(/T2 is running at round 2/);
  });
});
