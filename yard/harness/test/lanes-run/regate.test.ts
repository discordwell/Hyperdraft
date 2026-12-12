// A gate read again after a fault of the harness's own (HA): the second game's research was refused at its stage's end
// by the push guard's own fault, and its story once by the loop's time alone, and each time the only way on was a
// whole fix round with nothing to fix. `yard advance --regate <stage> --why "<what was fixed in the harness>"` reads
// the failed round's gate again at the current trunk, without spending a round of the stage's ceiling, as a `by hand`
// row; it refuses when the lane changed since that round's checkpoint. On a scratch repository with a bare remote and
// the dry run's stub session (no agent and no model call runs).

import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { checkpoint, whereStage } from "../../run/stage.ts";
import { DryRun, digest, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const WHY = "the loop's failure was the harness's own, fixed on the trunk";

describe("a stage refused at its end by a fault of the harness", () => {
  it("is merged by a regate once the harness is fixed, with its ceiling untouched; a changed lane refuses it", async () => {
    const run = new DryRun({ name: "a harness fault at T1's end", stops: [], verdicts: {}, work: {} });
    made.push(run);
    // The fault: every lane's loop is red, as the trunk's loop ran past its time on a joined trunk.
    run.lanes.loop("fail");
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    expect(fails).toEqual([]);
    expect(ofKind(run.journal(), "gate").find((r) => r.stage === "T1")).toMatchObject({ round: 1, blocking: ["run.stage-end"] });
    const refused = run.state().stages["T1"]!;
    expect([refused.round, refused.role, refused.status, refused.loop.fix]).toEqual([2, "gap-briefs", "ready", 1]);

    // The harness is fixed on the trunk.
    run.lanes.loop("pass");
    const regate = { stage: "T1", why: WHY };
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T1" });

    // A file nobody committed is work the round's gate did not read: refused, and nothing changes.
    const before = digest(run.dir);
    writeFileSync(join(lane, "yard/games/probe/wiki/stray.md"), "a fix round's start\n");
    await expect(run.advance({ regate })).rejects.toThrow(/the lane changed since round 1's checkpoint.*words:yard\/games\/probe\/wiki\/stray\.md is not committed/);
    rmSync(join(lane, "yard/games/probe/wiki/stray.md"));
    // So is a commit on the stage's branch after the checkpoint.
    const checkpointed = git(lane, ["rev-parse", "HEAD"]).trim();
    writeFileSync(join(lane, "yard/games/probe/wiki/stray.md"), "committed after\n");
    git(lane, ["add", "-A"]);
    git(lane, ["commit", "-qm", "a fix round's commit"]);
    await expect(run.advance({ regate })).rejects.toThrow(/\("a fix round's commit"\) was committed after the round's checkpoint/);
    git(lane, ["reset", "-q", "--hard", checkpointed]);
    expect(digest(run.dir)).toBe(before);
    // Regression (the third game's slice, 2026-12-11): a reason stated after the round's checkpoint is a commit that
    // changes no file (`checkpoint --shrinks` with nothing staged). The gate reads the same tree, so it is not other
    // work; the regate below goes through with it on the lane.
    const stated = checkpoint({ repo: run.lanes.repo, game: run.game, stage: "T1", unit: "a shrink reason", paths: ["yard/games/probe/wiki"], shrinks: [["yard/games/probe/wiki/moved.ts", "its tests moved to another file"]] });
    expect(stated.ok).toBe(true);
    expect(stated.files).toEqual([]);
    expect(git(lane, ["rev-parse", "HEAD"]).trim()).not.toBe(checkpointed);
    // A stage that has not failed a gate has nothing to read again.
    await expect(run.advance({ regate: { stage: "T2", why: WHY } })).rejects.toThrow(/T2 has not been gated/);

    // The regate: round 1's gate read again, its end merged at the current trunk, and no round spent.
    const out = await run.advance({ regate });
    expect(out.lines[0]).toMatch(/^regated T1: round 1's gate read again \(.*\); T1 is done \(passed\), with no round spent$/);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round, t1.loop.fix]).toEqual(["done", "passed", 1, 0]);
    const j = run.journal();
    expect(ofKind(j, "merge").filter((r) => r.stage === "T1")).toMatchObject([{ round: 1 }]);
    expect(ofKind(j, "by hand").find((r) => String(r.key).startsWith("by-hand|regate|T1|r1"))?.["what"]).toMatch(/without spending a round of its ceiling .*: the loop's failure was the harness's own/);
    // Both readings are in the journal: the refused end, then the end read again.
    expect(ofKind(j, "cell").filter((r) => r.stage === "T1" && r["check"] === "run.stage-end").map((r) => r["state"])).toEqual(["fail"]);
    expect(ofKind(j, "gate").filter((r) => r.stage === "T1").map((r) => r["blocking"])).toEqual([["run.stage-end"], []]);
    expect(git(run.lanes.repo, ["show", "main:yard/games/probe/wiki/T1-r1-p0.md"])).toBe("T1 round 1 part 0\n");
    expect(git(run.lanes.repo, ["rev-parse", "main"])).toBe(git(run.lanes.remote, ["rev-parse", "main"]));

    // The same line run again changes nothing; the run carries on to the next stage.
    const done = digest(run.dir);
    await run.advance({ regate });
    expect(digest(run.dir)).toBe(done);
    expect((await run.advance()).launches.map((l) => l.stage)).toContain("T2");
  });

  // Regression (the third game's slice, 2026-12-11): a round fails with every check green when an open item's fields
  // name what is not there (an ask never filed). That reading is the harness's too, but a regate was refused as "its
  // last gate did not fail", and the only way on was the fix round.
  it("reads again a round that failed on an open item's fields, once the ask it names is filed", async () => {
    const item = { what: "a number waits on the harness", worst: 2, ask: ["T1-not-filed-yet"], band: "" };
    const run = new DryRun({ name: "an open item names an ask not filed", stops: [], verdicts: {}, work: { "T1:1": { open: [item] } } });
    made.push(run);
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    const failed = run.state().stages["T1"]!;
    expect([failed.round, failed.status]).toEqual([2, "ready"]);
    expect(failed.why).toMatch(/^open items name what is not there: .*which is not filed/);
    expect(ofKind(run.journal(), "gate").find((r) => r.stage === "T1")).toMatchObject({ round: 1, blocking: [] });
    // Nothing is fixed yet: the regate is allowed, reads the same, and the fix round stands.
    const again = await run.advance({ regate: { stage: "T1", why: "read again, nothing changed" } });
    expect(again.lines[0]).toMatch(/^regated T1: round 1's gate read again \(read again, nothing changed\) and failed again; round 2/);
  });

  // Regression (the HA2 check, 2026-12-08): a lane's gate runs the lane's own checks, and a lane meets the trunk only at
  // its stage's end, after its gate. So a regate after a fix to a check (the second game's style stage: its art bands
  // read the harness's references, fixed on the trunk) read the lane's old check again and failed as before. The
  // regate merges the trunk into the lane first, under the end's own subject.
  it("reads the gate again on the check the trunk fixed, not the lane's old copy", async () => {
    const fixed = "harness/fixed-check.txt";
    const run = new DryRun({ name: "a check fixed on the trunk", stops: [], verdicts: { "dry.t1": { "*": { state: "pass", needs: fixed } } }, work: {} });
    made.push(run);
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    expect(fails).toEqual([]);
    expect(ofKind(run.journal(), "gate").find((r) => r.stage === "T1")).toMatchObject({ round: 1, blocking: ["dry.t1"] });

    // The check is fixed on the trunk, after T1's lane branched from it.
    writeFileSync(join(run.lanes.repo, "yard", fixed), "the fix\n");
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the harness: the check fixed"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);

    const out = await run.advance({ regate: { stage: "T1", why: "the check fixed on the trunk" } });
    expect(out.lines[0]).toMatch(/^regated T1: round 1's gate read again \(the check fixed on the trunk\); T1 is done \(passed\), with no round spent$/);
    expect(ofKind(run.journal(), "gate").filter((r) => r.stage === "T1").map((r) => r["blocking"])).toEqual([["dry.t1"], []]);
    // The lane took the trunk under the end's own subject, which a later regate's check of the lane allows.
    expect(git(run.lanes.repo, ["log", "--format=%s", "main"])).toContain("merge(probe T1): the trunk into the lane");
  });
  // Regression (the third game's slice, 2026-12-12): at twice its plan in agent-hours a stage's failed gate opens a
  // premise attack in place of a fix round. Its round 5 failed on one check whose faults were the measure's own; the
  // fix landed on the trunk, and the regate was refused: "opened a premise round, not a fix round".
  it("gives back a premise attack that stood in for the fix round, and reads the gate again", async () => {
    const fixed = "harness/fixed-check.txt";
    const run = new DryRun({ name: "a premise attack after a harness fault", stops: [], verdicts: { "dry.t1": { "*": { state: "pass", needs: fixed } } }, work: { "T1:1": { agentHours: 60 } } });
    made.push(run);
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => ofKind(run.journal(), "gate").some((r) => r.stage === "T1"));
    expect(fails).toEqual([]);
    const opened = run.state().stages["T1"]!;
    expect([opened.round, opened.role, opened.status, opened.loop.premise, opened.loop.cost]).toEqual([2, "premise", "ready", true, "taken"]);

    writeFileSync(join(run.lanes.repo, "yard", fixed), "the fix\n");
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "the harness: the check fixed"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);

    const out = await run.advance({ regate: { stage: "T1", why: "the check fixed on the trunk" } });
    expect(out.lines[0]).toMatch(/^regated T1: round 1's gate read again \(the check fixed on the trunk\); T1 is done \(passed\), with no round spent$/);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.outcome, t1.round]).toEqual(["done", "passed", 1]);
    expect(ofKind(run.journal(), "gate").filter((r) => r.stage === "T1").map((r) => r["blocking"])).toEqual([["dry.t1"], []]);
  });
});
