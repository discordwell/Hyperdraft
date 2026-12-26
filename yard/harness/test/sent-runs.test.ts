// What `yard runs` counts of the runs players sent (cmd/runs.ts): the balance of a game is judged by it. Runs of the shell's
// stub, recorded as a browser records them, and copies of them with one thing wrong.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { gitCommit } from "../../packages/sim/src/index.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import { readRuns } from "../cmd/runs.ts";
import { runsText } from "../run/site-runs.ts";
import { YARD } from "./git.ts";
import { e, recorded } from "./recorded.ts";

const id = (n: number): string => `r-stub-00000${n}`;
const runs = Array.from({ length: 4 }, (_, i) => recorded(id(i), 7 + i, i % 2 === 0 ? "regular" : "hard"));
/** A folder with these logs, read. */
async function reads(logs: Readonly<Record<string, string>>, over: Partial<Parameters<typeof readRuns>[0]> = {}) {
  const dir = testDir("yard-runs-");
  for (const [name, text] of Object.entries(logs)) writeFileSync(join(dir, `${name}.jsonl`), text);
  const r = await readRuns({ folders: [dir], root: YARD, least: 3, reference: null, workers: 1, builds: null, ...over });
  return { ...r, why: Object.fromEntries([...r.notReplayed, ...r.short].map((x) => [x.file.split("/").pop()!.replace(".jsonl", ""), x.reason])) };
}
const as = (n: number, name: string): string => runs[n]!.text.replaceAll(id(n), name);
const actions = (text: string, keep: (line: string, i: number) => boolean): string => `${text.trim().split("\n").filter((l) => !l.startsWith('{"t":"end"')).filter(keep).join("\n")}\n`;

// A longer copy that does not replay had taken the place of the real run, which was then lost (2026-12-08).
it("each run counts once, by its difficulty, and none that cannot have been played; every other is named with why", async () => {
  const r = await reads({
    ...Object.fromEntries(runs.map(({ text }, i) => [id(i), text])),
    "r-again": as(0, "r-again"),
    "r-forged": as(1, "r-forged").replace(/"start":"[0-9a-f]+"/, '"start":"0000000000000000"'),
    "r-longer": `${actions(as(2, "r-longer"), () => true)}${JSON.stringify({ t: "act", n: runs[2]!.actions + 1, key: "nothing:offered" })}\n`,
    "r-holed": actions(as(3, "r-holed"), (l) => !l.startsWith('{"t":"act","n":5,')),
    "r-headless": '{"t":"act","n":1,"key":"endTurn"}\n',
    "r-gone": as(0, "r-gone").replaceAll('"game":"stub"', '"game":"no-such-game"'),
  });
  expect([r.read, r.same.length]).toEqual([4, 1]);
  expect(r.corpora.map((c) => [c.difficulty, c.runs]).sort()).toEqual([["hard", 2], ["regular", 2]]);
  expect(r.why).toEqual({ "r-forged": expect.stringMatching(/start/), "r-longer": expect.any(String), "r-holed": expect.stringMatching(/action 5 is missing/), "r-headless": expect.stringMatching(/no header/), "r-gone": expect.stringContaining("no-such-game") });
  // The same day a time from two runs was printed as if it said something.
  const said = runsText(r);
  expect(said).not.toMatch(/\d+% \(\d+ of [12]\)/);
  expect(said.match(/fewer than 3 runs/g)!.length).toBeGreaterThan(3);
});

// 2026-12-08: a run begins in a fight that no step opens, and every run's first fight was missing from the table.
it("a run left in the fight it began in counts there; and only a build that players were given is read", async () => {
  const first = e.opening!(e.observe(e.newRun({ seed: 7, difficulty: "regular", variant: null }, e.profiles.fresh)))!, asked: string[] = [];
  let kept = 0;
  const left = actions(runs[0]!.text, (l) => !l.startsWith('{"t":"act"') || kept++ < 2), forged = as(1, "r-forged-build").replace(/"commit":"[^"]*"/, '"commit":"deadbeef"');
  const r = await reads({ [id(0)]: left, "r-forged-build": forged }, { builds: [gitCommit()!.toLowerCase()], onBuild: async (commit) => (asked.push(commit), { commit, read: [], refused: [], text: "" }) });
  expect(r.corpora[0]!.fights.map((f) => [f.id, f.met, f.left])).toEqual([[first.id, 1, 1]]);
  expect([r.read, r.why["r-forged-build"], asked]).toEqual([1, expect.stringContaining("not one the site served"), []]);
});
