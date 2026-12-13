// The dry run with a slice that shrinks a source file by more than half (harness unit HU, 2026-12-11, ask
// T7-shrink-early). Regression: the second game's slice passed every gate check at round 11 and then failed its end on
// one unstated shrink (tests moved to another file, said in a commit's subject), which opened a whole look-fix round.
// Now a round that states the shrink in its result's `shrinks` ends at once; one that does not is held at its gate with
// the one line that states it, the session runs that line, and the next advance reads the end again: no round is spent.

import { spawnSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { CONFIG_DIR } from "../stage/scratch.ts";
import { YARD } from "../toy.ts";
import { CLEAN } from "./scripts.ts";
import { DryRun, drive } from "./session.ts";

const BIG = "yard/games/probe/art/big.ts";
const long = Array.from({ length: 40 }, (_, i) => `export const line${i} = ${i};`).join("\n") + "\n";
const short = "export const line0 = 0;\nexport const line1 = 1;\n";

const made: DryRun[] = [];
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

/** The theme phase with the style stage writing a long source file and the slice cutting it to two lines. */
const scenario = (name: string, stated: boolean) => ({
  ...CLEAN,
  name,
  stops: [1] as (1 | 2 | 3)[],
  work: {
    "T6:*": { lane: { [BIG]: long } },
    "T7:1": { lane: { [BIG]: short }, ...(stated ? { shrinks: [{ path: BIG, why: "its tests moved to small.ts" }] } : {}) },
  },
});

describe("a shrink one line states", () => {
  it("stated in the round's result, the slice ends at once", async () => {
    const run = new DryRun(scenario("a shrink stated", true));
    made.push(run);
    const fails: string[] = [];
    await drive(run, (ok, what) => void (ok || fails.push(what)), (o) => o.standing === "at a stop");
    expect(fails).toEqual([]);
    const j = run.journal();
    expect(j.find((r) => r.key === "merge|T7|r1")).toBeDefined();
    expect(j.some((r) => r.key === "round|T7|r2")).toBe(false);
    expect(readFileSync(join(run.dir, "results", "T7", "r1", "gate.log"), "utf8")).not.toMatch(/with no stated reason/);
  });

  it("not stated, the slice's gate holds with the line that states it; once it is run, its end is read again and no round is spent", async () => {
    const run = new DryRun(scenario("a shrink unstated", false));
    made.push(run);
    const fails: string[] = [];
    const held = await drive(run, (ok, what) => void (ok || fails.push(what)), (o) => o.lines.some((l) => l.includes("asks only for what one line states")));
    expect(fails).toEqual([]);
    const said = held.lines.find((l) => l.includes("asks only for what one line states"))!;
    expect(said).toMatch(/^T7's checks passed, and its end asks only for what one line states, so no round is opened: yard\/games\/probe\/art\/big\.ts shrank from 40 to 2 lines with no stated reason/);
    const line = /`(pnpm yard stage checkpoint T7 [^`]+)`/.exec(said)![1]!;
    expect(line).toBe(`pnpm yard stage checkpoint T7 --game probe --unit reasons --path ${BIG} --shrinks ${BIG}="<why it shrank>"`);
    // The round's own checkpoint said it as it committed.
    expect(readFileSync(join(run.dir, "results", "T7", "r1", "gate.log"), "utf8")).toContain(`${BIG} shrank from 40 to 2 lines with no stated reason`);
    expect(run.state().stages["T7"]).toMatchObject({ status: "gating", round: 1 });
    expect(run.journal().some((r) => r.key === "round|T7|r2")).toBe(false);

    // The session runs the line, with the reason, in the lane.
    const args = line.replace(/^pnpm yard /, "").replace(`="<why it shrank>"`, "=its tests moved to small.ts").split(" ");
    const r = spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), ...args, "--repo", run.lanes.repo], { cwd: YARD, encoding: "utf8" });
    expect(r.status, r.stderr).toBe(0);
    await drive(run, (ok, what) => void (ok || fails.push(what)), (o) => o.standing === "at a stop");
    expect(fails).toEqual([]);
    const j = run.journal();
    expect(j.find((x) => x.key.startsWith("stated-read|T7|r1"))).toMatchObject({ end: "merged" });
    expect(j.find((x) => x.key === "merge|T7|r1")).toBeDefined();
    expect(j.some((x) => x.key === "round|T7|r2")).toBe(false);
  });
});
