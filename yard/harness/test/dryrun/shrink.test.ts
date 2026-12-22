// The dry run with a stage that shrinks source files by more than half (harness unit HU, 2026-12-11, ask
// T7-shrink-early). Regression: the second game's slice passed every check at round 11 and then failed its end on one
// unstated shrink (tests moved to another file, said in a commit's subject), which opened a whole round. A round that
// states a shrink in its result's `shrinks` says nothing more of it; one it does not state is a finding, and no round.

import { rmSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { openFound } from "../../run/found.ts";
import { CONFIG_DIR } from "../stage/scratch.ts";
import { CLEAN } from "./scripts.ts";
import { DryRun, drive } from "./session.ts";

const STATED = "yard/games/probe/content/stated.ts";
const UNSTATED = "yard/games/probe/content/unstated.ts";
const long = Array.from({ length: 40 }, (_, i) => `export const line${i} = ${i};`).join("\n") + "\n";
const short = "export const line0 = 0;\nexport const line1 = 1;\n";

let run: DryRun | null = null;
afterAll(() => {
  run?.remove();
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

describe("source files a round cut by more than half", () => {
  it("lands them all at its first round, and lists the one its result states no reason for", async () => {
    run = new DryRun({
      ...CLEAN,
      name: "two shrinks, one stated",
      work: { "T2:*": { lane: { [STATED]: long, [UNSTATED]: long } }, "T3:1": { lane: { [STATED]: short, [UNSTATED]: short }, shrinks: [{ path: STATED, why: "its tests moved to small.ts" }] } },
    });
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), () => run!.state().stages["T3"]!.status === "done");
    expect(fails).toEqual([]);
    expect(run.journal().filter((r) => r.stage === "T3" && r.event === "round")).toEqual([]);
    expect(openFound(run.state()).map((f) => [f.id, f.file, f.stage])).toEqual([["diff.shrink", UNSTATED, "T3"]]);
    expect(openFound(run.state())[0]!.what).toContain("shrank from 40 to 2 lines with no stated reason");
  });
});
