// A stage end refused on path.outside alone opens no round (ask A3-pool-draws, 2026-12-18). The second game's pool wrote
// the client files that draw its new cards; every check of its gate had passed or been carried, its end was refused only
// because its lane did not hold those paths, and the runner opened a premise round, as if what the work rested on were
// wrong. Now the stage holds at its gate with its work on its branch, each advance names every path no grant holds and
// the one command to run once they are granted, and that advance takes the trunk and reads the end again on the round's
// verdicts. Through real lanes on the dry run's scratch repository; the stage is past its plan in agent-hours, so a
// failed gate would open the premise attack.

import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { grantsOf } from "../../cmd/advance.ts";
import type { JournalRow } from "../../run/journal.ts";
import { whereStage } from "../../run/stage.ts";
import { DryRun, step } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git, write } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const OUTSIDE = "yard/games/probe/content/drawn.ts";
const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);

/** Steps the stub session until `until`, failing on any step that changed something when run twice. */
async function stepUntil(run: DryRun, until: () => boolean, max = 60): Promise<void> {
  const fails: string[] = [];
  for (let i = 0; i < max && !until(); i++) await step(run, (ok, what) => void (ok || fails.push(what)));
  expect(fails).toEqual([]);
  expect(until()).toBe(true);
}

describe("a stage end refused only for paths its lanes do not hold", () => {
  it("opens no round, names each path and the one command, and merges once the trunk grants them", async () => {
    const run = new DryRun({ name: "an end refused on path.outside alone", stops: [], verdicts: {}, work: { "T1:1": { held: true, agentHours: 60, lane: { [OUTSIDE]: "export const drawn = 1;\n" } } } });
    made.push(run);
    await stepUntil(run, () => run.heldBack.some((h) => h.stage === "T1"));
    // The round's agents commit a file outside the words lane, as the pool's authors committed its client files.
    expect(run.release("T1")).toBe(1);
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T1" });
    git(lane, ["add", OUTSIDE]);
    git(lane, ["commit", "-qm", "an author's commit outside the lane"]);
    await stepUntil(run, () => run.state().stages["T1"]!.hold !== null || run.journal().some((r) => r.key === "round|T1|r2"));

    // No round of any kind; the stage waits at its gate with its work on its branch; nothing reached the trunk.
    const j = run.journal();
    expect(j.filter((r) => r.stage === "T1" && (r.event === "round" || r.event === "premise"))).toEqual([]);
    const t1 = run.state().stages["T1"]!;
    expect([t1.status, t1.round, t1.hold, t1.loop.fix, t1.loop.premise]).toEqual(["gating", 1, "a grant: its checks passed and its end was refused only for paths its lanes do not hold", 0, false]);
    expect(git(lane, ["show", `HEAD:${OUTSIDE}`])).toBe("export const drawn = 1;\n");
    expect(git(run.lanes.repo, ["ls-tree", "--name-only", "main", OUTSIDE])).toBe("");
    expect(ofKind(j, "gate").find((r) => String(r.key).startsWith("outside|T1|r1|"))).toMatchObject({ paths: [OUTSIDE] });

    // Each advance says plainly what lacks a grant and the one command; nothing moves until the trunk grants it.
    const waiting = await run.advance();
    const said = waiting.lines.find((l) => l.startsWith("T1's checks passed or were carried"))!;
    expect(said).toContain(`Not granted: ${OUTSIDE}.`);
    expect(said).toContain('Grant each to its words lane on the trunk (in yard/games/probe/game.json, under "lanes": {"words": [...]})');
    expect(said).toContain("then run `pnpm yard advance --game probe`");
    // The other ways out are said too, with what they cost: the review of A3-pool-draws, 2026-12-18.
    expect(said).toContain("A grant committed in the lane instead, or a path taken out of the branch, changes the lane's files, and that advance reads the gate again whole, its checks run again.");
    expect(run.state().stages["T1"]!.hold).not.toBeNull();
    await expect(run.advance({ regate: { stage: "T1", why: "a grant" } })).rejects.toThrow(`--regate T1: ${said}`);

    // The session grants it on the trunk; the next advance takes the trunk into the lane and reads the end again,
    // with no check read again: the gate's verdict file and its log stay the round's own.
    const vfile = join(run.dir, "verdicts", "T1.json");
    const gated = [readFileSync(vfile, "utf8"), readFileSync(join(run.dir, "results", "T1", "r1", "gate.log"), "utf8")];
    write(run.lanes.repo, "yard/games/probe/game.json", JSON.stringify({ id: "probe", lanes: { words: [OUTSIDE] } }));
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "probe(lanes): the words lane holds the drawn file"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);
    const out = await run.advance();
    expect(out.lines.some((l) => l.startsWith("T1's checks passed or were carried"))).toBe(false);
    const done = run.state().stages["T1"]!;
    expect([done.status, done.outcome, done.round, done.hold]).toEqual(["done", "passed", 1, null]);
    expect(git(run.lanes.repo, ["show", `main:${OUTSIDE}`])).toBe("export const drawn = 1;\n");
    const after = run.journal();
    expect(after.some((r) => String(r.key).startsWith("outside-read|T1|r1|") && r["end"] === "merged")).toBe(true);
    expect(after.some((r) => String(r.key).startsWith("trunk|T1|r1|granted|"))).toBe(true);
    expect([readFileSync(vfile, "utf8"), readFileSync(join(run.dir, "results", "T1", "r1", "gate.log"), "utf8")]).toEqual(gated);
    expect(after.filter((r) => r.stage === "T1" && (r.event === "round" || r.event === "premise"))).toEqual([]);
    expect(existsSync(join(run.dir, "results", "T1", "r1", "outside.json"))).toBe(true);
  });

  it("with the path taken out of its branch instead, reads the gate again whole, as its line says, and merges", async () => {
    const run = new DryRun({ name: "an outside path taken back", stops: [], verdicts: {}, work: { "T1:1": { held: true, lane: { [OUTSIDE]: "export const drawn = 1;\n" } } } });
    made.push(run);
    await stepUntil(run, () => run.heldBack.some((h) => h.stage === "T1"));
    expect(run.release("T1")).toBe(1);
    const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T1" });
    git(lane, ["add", OUTSIDE]);
    git(lane, ["commit", "-qm", "an author's commit outside the lane"]);
    await stepUntil(run, () => run.state().stages["T1"]!.hold !== null || run.journal().some((r) => r.key === "round|T1|r2"));
    expect(run.state().stages["T1"]!.hold).toBe("a grant: its checks passed and its end was refused only for paths its lanes do not hold");
    const gateLog = join(run.dir, "results", "T1", "r1", "gate.log");
    rmSync(gateLog);

    // The session takes the path out of the branch, not granting it: the lane changed in its files.
    git(lane, ["rm", "-q", OUTSIDE]);
    git(lane, ["commit", "-qm", "the drawn file is not the words lane's"]);
    await run.advance();
    const j = run.journal();
    expect(j.some((r) => String(r.key).startsWith("outside-changed|T1|r1|"))).toBe(true);
    expect(existsSync(gateLog)).toBe(true);
    const done = run.state().stages["T1"]!;
    expect([done.status, done.outcome, done.round, done.hold]).toEqual(["done", "passed", 1, null]);
    expect(git(run.lanes.repo, ["ls-tree", "--name-only", "main", OUTSIDE])).toBe("");
    expect(j.filter((r) => r.stage === "T1" && (r.event === "round" || r.event === "premise"))).toEqual([]);
  });

  it("names the files of one folder of the game's as that folder", () => {
    const client = Array.from({ length: 30 }, (_, i) => `yard/games/probe/client/part-${i}.tsx`);
    expect(grantsOf([...client, "yard/games/probe/audio/cues.ts", "yard/packages/client/src/a.ts", "yard/packages/client/src/b.ts", "yard/other.md"], "probe")).toEqual([
      "yard/games/probe/client/** (30 files)",
      "yard/games/probe/audio/cues.ts",
      "yard/packages/client/** (2 files)",
      "yard/other.md",
    ]);
  });
});
