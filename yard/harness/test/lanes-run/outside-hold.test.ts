// A stage end whose diff touches what its lanes do not hold opens no round (ask A3-pool-draws, 2026-12-18). The second
// game's pool wrote the client files that draw its new cards; its end was refused only because its lane did not hold
// those paths, and the runner opened a premise round, as if what the work rested on were wrong. The stage waits with its
// work on its branch, each advance names every path no grant holds, and the first advance once they are granted, or taken
// out of the branch, ends it. Through real lanes on the dry run's scratch repository.

import { readFileSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { grantsOf } from "../../cmd/advance.ts";
import type { JournalRow } from "../../run/journal.ts";
import { OUTSIDE_HOLD } from "../../run/state.ts";
import { whereStage } from "../../run/stage.ts";
import { DryRun, step } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git, write } from "../stage/scratch.ts";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const OUTSIDE = "yard/games/probe/content/drawn.ts";
const WORDS = "yard/packages/client/src/shared/hooks/words.ts";
const rounds = (j: readonly JournalRow[], stage: string) => j.filter((r) => r.stage === stage && (r.event === "round" || r.event === "premise"));
const ends = (run: DryRun, stage: string) => run.journal().filter((r) => r.event === "gate" && r.stage === stage).map((r) => r["said"]);

/** Steps the stub session until `until`, failing on any step that changed something when run twice. */
async function stepUntil(run: DryRun, until: () => boolean, max = 60): Promise<void> {
  const fails: string[] = [];
  for (let i = 0; i < max && !until(); i++) await step(run, (ok, what) => void (ok || fails.push(what)));
  expect(fails).toEqual([]);
  expect(until()).toBe(true);
}

/** A run whose T1 has committed `file`, which its lanes do not hold, and waits; and its lane's folder. */
async function held(name: string, file: string): Promise<{ readonly run: DryRun; readonly lane: string }> {
  const run = new DryRun({ name, stops: [], verdicts: {}, work: { "T1:1": { held: true, agentHours: 60, lane: { [file]: "export const drawn = 1;\n" } } } });
  made.push(run);
  await stepUntil(run, () => run.heldBack.some((h) => h.stage === "T1"));
  // The round's agents commit a file outside the words lane, as the pool's authors committed its client files.
  expect(run.release("T1")).toBe(1);
  const lane = whereStage({ repo: run.lanes.repo, game: run.game, stage: "T1" });
  git(lane, ["add", file]);
  git(lane, ["commit", "-qm", "an author's commit outside the lane"]);
  await stepUntil(run, () => run.state().stages["T1"]!.hold !== null || rounds(run.journal(), "T1").length > 0);
  const t1 = run.state().stages["T1"]!;
  expect(rounds(run.journal(), "T1")).toEqual([]);
  expect([t1.status, t1.round, t1.hold, t1.loop.fix, t1.loop.premise]).toEqual(["gating", 1, OUTSIDE_HOLD, 0, false]);
  return { run, lane };
}

describe("a stage end that touches what its lanes do not hold", () => {
  it("opens no round, names each path, and lands once the trunk grants them", async () => {
    const { run, lane } = await held("a path no lane of it holds", OUTSIDE);
    expect(git(lane, ["show", `HEAD:${OUTSIDE}`])).toBe("export const drawn = 1;\n");
    expect(git(run.lanes.repo, ["ls-tree", "--name-only", "main", OUTSIDE])).toBe("");

    // Each advance says plainly what lacks a grant; nothing moves until the trunk grants it.
    const waiting = await run.advance();
    const said = waiting.lines.find((l) => l.startsWith("T1 waits on you: "))!;
    expect(said).toContain(`Not granted: ${OUTSIDE}.`);
    expect(said).toContain('Grant each to its words lane on the trunk (in yard/games/probe/game.json, under "lanes": {"words": [...]})');
    expect(said).toContain("Then `pnpm yard advance --game probe` ends it.");
    expect(ends(run, "T1")).toEqual(["outside"]);

    write(run.lanes.repo, "yard/games/probe/game.json", JSON.stringify({ id: "probe", lanes: { words: [OUTSIDE] } }));
    git(run.lanes.repo, ["add", "-A"]);
    git(run.lanes.repo, ["commit", "-qm", "probe(lanes): the words lane holds the drawn file"]);
    git(run.lanes.repo, ["push", "-q", "origin", "main"]);
    const out = await run.advance();
    expect(out.lines.some((l) => l.startsWith("T1 waits on you"))).toBe(false);
    const done = run.state().stages["T1"]!;
    expect([done.status, done.outcome, done.round, done.hold]).toEqual(["done", "passed", 1, null]);
    expect(git(run.lanes.repo, ["show", `main:${OUTSIDE}`])).toBe("export const drawn = 1;\n");
    expect(ends(run, "T1")).toEqual(["outside", "landed"]);
    expect(rounds(run.journal(), "T1")).toEqual([]);
  });

  // A check file moves by a harness: stage alone (3.7): it is put back in the lane, and the run's record of the hold, which
  // is tracked in a public repository, names no folder of this machine.
  it("a check file is put back in the lane, and the next advance lands the round", async () => {
    const { run, lane } = await held("a planted check file", WORDS);
    const said = (await run.advance()).lines.find((l) => l.startsWith("T1 waits on you: "))!;
    expect(said).toContain(`${WORDS} is on the check-files list (3.7); only a harness: stage may change it: put each right in the stage's lane (\`pnpm yard stage where T1 --game probe\`)`);
    for (const f of ["journal.jsonl", "state.json", "results/T1/r1/held.json", "results/T1/r1/stage-end.log"]) {
      const text = readFileSync(join(run.dir, f), "utf8");
      for (const folder of [run.lanes.root, run.runs, homedir()]) expect(text, f).not.toContain(folder);
    }
    git(lane, ["checkout", "-q", "main", "--", WORDS]);
    git(lane, ["commit", "-qm", "the words target as the trunk holds it"]);
    await run.advance();
    expect(run.state().stages["T1"]).toMatchObject({ status: "done", round: 1, hold: null });
    expect(git(run.lanes.repo, ["show", `main:${WORDS}`])).toBe("export const MAX_AT_REST = 30;\n");
    expect(rounds(run.journal(), "T1")).toEqual([]);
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
