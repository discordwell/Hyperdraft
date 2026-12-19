// A regate whose gate, read again, holds the stage at its end with no round opened says so in its first line. The review
// of A3-pool-draws, 2026-12-18: a regate read the gate whole, its checks passed, and its end was refused only for a path
// its lanes did not hold (OUTSIDE_HOLD), or asked only for a line the session states (STATED_HOLD); the regate's line
// fell through to "failed again; round 1 (first) follows", though no round was opened, and the line the session acts on
// came second. Through real lanes on the dry run's scratch repository: round 1 fails on a check the trunk then fixes.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { JournalRow } from "../../run/journal.ts";
import { whereStage } from "../../run/stage.ts";
import { DryRun, drive } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const FIXED = "harness/fixed-check.txt";
const failsUntilFixed = { "dry.t1": { "*": { state: "pass", needs: FIXED } } } as const;
const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

/** Writes files under the trunk's yard/, commits and pushes them. */
function onTrunk(run: DryRun, files: Readonly<Record<string, string>>, subject: string): void {
  for (const [path, text] of Object.entries(files)) {
    const f = join(run.lanes.repo, "yard", path);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, text);
  }
  git(run.lanes.repo, ["add", "-A"]);
  git(run.lanes.repo, ["commit", "-qm", subject]);
  git(run.lanes.repo, ["push", "-q", "origin", "main"]);
}

/** Drives T1 to its first gate, which fails on the check the trunk has not fixed yet, then fixes it there. */
async function failedThenFixed(run: DryRun): Promise<void> {
  await drive(run, () => undefined, () => run.journal().some((r) => r.key === "gate|T1|r1"));
  expect(ofKind(run.journal(), "gate").find((r) => r.key === "gate|T1|r1")).toMatchObject({ blocking: ["dry.t1"] });
  expect(run.state().stages["T1"]).toMatchObject({ status: "ready", round: 2 });
  onTrunk(run, { [FIXED]: "the fix\n" }, "the harness: the check fixed");
}

describe("a regate whose end, read again, holds the stage with no round opened", () => {
  it("refused only for paths its lanes do not hold: says it waits on their grant, with no round spent", async () => {
    const OUTSIDE = "yard/games/probe/content/drawn.ts";
    const run = new DryRun({ name: "a regate to a grant hold", stops: [], verdicts: failsUntilFixed, work: { "T1:1": { held: true, lane: { [OUTSIDE]: "export const drawn = 1;\n" } } } });
    made.push(run);
    await drive(run, () => undefined, () => run.heldBack.some((h) => h.stage === "T1"));
    // The round's agents commit a file outside the words lane.
    expect(run.release("T1")).toBe(1);
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T1" });
    git(lane, ["add", OUTSIDE]);
    git(lane, ["commit", "-qm", "an author's commit outside the lane"]);
    await failedThenFixed(run);

    const out = await run.advance({ regate: { stage: "T1", why: "the check fixed on the trunk" } });
    expect(out.lines[0]).toBe(
      "regated T1: round 1's gate read again (the check fixed on the trunk); its checks passed or were carried, and its end was refused only for paths its lanes do not hold, so no round is opened: it waits at its gate on their grant, with no round spent. The line below names each path and the one command to run once they are granted",
    );
    expect(out.lines.slice(1).some((l) => l.startsWith("T1's checks passed or were carried") && l.includes(`Not granted: ${OUTSIDE}.`))).toBe(true);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.round, t1.hold, t1.loop.fix]).toEqual(["gating", 1, "a grant: its checks passed and its end was refused only for paths its lanes do not hold", 0]);
  });

  it("asking only for a line the session states: says it waits for that line, with no round spent", async () => {
    const BIG = "games/probe/wiki/big.ts";
    const long = Array.from({ length: 40 }, (_, i) => `export const line${i} = ${i};`).join("\n") + "\n";
    const run = new DryRun({ name: "a regate to a stated hold", stops: [], verdicts: failsUntilFixed, work: { "T1:1": { lane: { [`yard/${BIG}`]: "export const line0 = 0;\n" } } } });
    made.push(run);
    // The trunk holds a long source file in the words lane, which the round cuts to one line and gives no reason for.
    onTrunk(run, { [BIG]: long }, "probe(wiki): a long source file");
    await failedThenFixed(run);

    const out = await run.advance({ regate: { stage: "T1", why: "the check fixed on the trunk" } });
    expect(out.lines[0]).toBe(
      "regated T1: round 1's gate read again (the check fixed on the trunk); its checks passed, and its end asks only for what one line states, so no round is opened: it waits at its gate for that line, with no round spent. The line below names it",
    );
    expect(out.lines.slice(1).some((l) => l.startsWith("T1's checks passed, and its end asks only for what one line states") && l.includes(`yard/${BIG} shrank from 40 to 1 lines with no stated reason`))).toBe(true);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.round, t1.hold, t1.loop.fix]).toEqual(["gating", 1, "a line the session states: its checks passed and its end asks for a reason that changes no file", 0]);
  });
});
