// What a chunk of whole runs by arm rests on of the code (harness unit IB, item 3; src/code-stamp.ts). On delve's A3 the lane took the
// trunk twice between starts and every chunk went cold; 128 of them, played again under the new code, came out the
// same. A chunk's key rests on the files its runs load, read as a run reads them:
// - a doc comment or a type changed alone leaves it; code a run loads changed does not;
// - a file no such run loads (the judgement, a bin, a game's own measuring tools) leaves it;
// - the run policy tables the players read by name are read (a defect: no stamp named them, so a refit left every
//   result and chunk standing).

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { join, relative } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { censusCodeFiles, censusCodeStamp, playerHash, runtimeText, withoutComments } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const YARD = fileURLToPath(new URL("../../..", import.meta.url)).replace(/\/$/, "");
const code = { pack: join(YARD, "harness/scaffold/content/index.ts"), specs: [{ bot: "p4", policy: "prior" }] };
const disk = (p: string): string => readFileSync(p, "utf8");
const editing = (file: string, f: (text: string) => string) => (p: string): string => (p.endsWith(file) ? f(disk(p)) : disk(p));
const root = testDir("yard-ib-stamp-");
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("what a chunk rests on of the code", () => {
  const files = censusCodeFiles(YARD, code);
  const rel = files.map((f) => relative(YARD, f));

  it("reads the files its runs load and the tables its players read, and no other", () => {
    // The worker that plays a chunk loads every job's module and the sim's whole index.
    for (const f of ["packages/discover/src/worker.ts", "packages/discover/src/census.ts", "packages/discover/src/harvest.ts", "packages/sim/src/task.ts", "packages/sim/src/fight-ends-read.ts", "packages/core/src/observe.ts", "packages/core/src/run/fence.ts", "packages/mechanics/src/index.ts", "packages/sim/policy/run-policy.json", "packages/sim/policy/prior.json"]) expect(rel).toContain(f);
    // Not the judgement, the measures' own code, the bins, the sim's progress file, or the pack's content.
    for (const f of ["packages/discover/src/census-read.ts", "packages/discover/src/breadth.ts", "packages/discover/bin/growth.ts", "packages/discover/bin/cause.ts", "packages/sim/src/progress.ts", "harness/scaffold/content/index.ts"]) expect(rel).not.toContain(f);
  });

  // Bug 2026-12-15: a kept result stood though the table its player reads was refitted; and none stood after a comment.
  it("is left by a doc comment or a type changed alone, and moved by code a run loads", () => {
    const was = censusCodeStamp(YARD, code);
    expect(censusCodeStamp(YARD, code, editing("packages/core/src/observe.ts", (t) => `/**\n * A note on the views.\n */\n${t}\n// and one more\n`))).toBe(was);
    expect(censusCodeStamp(YARD, code, editing("packages/core/src/content.ts", (t) => `${t}\nexport type IbProbe = {\n  readonly said?: string;\n};\n`))).toBe(was);
    expect(censusCodeStamp(YARD, code, editing("packages/core/src/run/fence.ts", (t) => t.replace(/=== "attack"/, '=== "skill"')))).not.toBe(was);
    expect(censusCodeStamp(YARD, code, editing("packages/sim/policy/prior.json", (t) => t.replace(/\d/, "9")))).not.toBe(was);
  });

  it("leaves the pack's content to the arm's own key: a card retuned is no change to the code", () => {
    const was = censusCodeStamp(YARD, code);
    expect(censusCodeStamp(YARD, code, editing("harness/scaffold/content/index.ts", (t) => t.replace(/amount: (\d+)/, (_m, n: string) => `amount: ${Number(n) + 1}`)))).toBe(was);
  });

  // Bug 2026-12-15: the same, of the table a game's own player names.
  it("reads the files a player's spec names, and not the rest of their folder", () => {
    const dir = join(root, "players");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "run-policy.json"), '{ "weights": { "study": 1 } }\n');
    writeFileSync(join(dir, "forks.ts"), "export const forks = 1;\n");
    const named = { ...code, specs: [{ bot: "p4", policy: join(dir, "run-policy.json") }] };
    const files = censusCodeFiles(YARD, named).map((f) => relative(root, f));
    expect(files).toContain("players/run-policy.json");
    expect(files).not.toContain("players/forks.ts");
    const was = censusCodeStamp(YARD, named);
    writeFileSync(join(dir, "forks.ts"), "export const forks = 2;\n");
    expect(censusCodeStamp(YARD, named)).toBe(was);
    writeFileSync(join(dir, "run-policy.json"), '{ "weights": { "study": 4 } }\n');
    expect(censusCodeStamp(YARD, named)).not.toBe(was);
  });

  it("is left by a change to a file no run loads", () => {
    const was = censusCodeStamp(YARD, code);
    // How a result is judged is read again from the runs at every check: a change there leaves every chunk.
    expect(censusCodeStamp(YARD, code, editing("packages/discover/src/census-read.ts", (t) => `${t}\nexport const ibProbe = 1;\n`))).toBe(was);
    expect(censusCodeStamp(YARD, code, editing("packages/discover/bin/cause.ts", (t) => `${t}\nexport const ibProbe = 1;\n`))).toBe(was);
  });

  it("reads every source file it hashes without its comments, and each still parses as a module", () => {
    const ts = files.filter((f) => f.endsWith(".ts"));
    // Every file lexes: none falls back to its text as it is.
    for (const f of ts) expect(() => withoutComments(stripTypeScriptTypes(disk(f), { mode: "strip" })), f).not.toThrow();
    // And V8 parses what is left as a module, so nothing a run reads was taken for a comment.
    const script = 'import vm from "node:vm"; import { readFileSync } from "node:fs"; const bad = []; for (const x of JSON.parse(readFileSync(0, "utf8"))) { try { new vm.SourceTextModule(x.code); } catch (e) { bad.push(x.f + ": " + e.message); } } console.log(JSON.stringify(bad));';
    const r = spawnSync(process.execPath, ["--experimental-vm-modules", "--no-warnings", "--input-type=module", "-e", script], { input: JSON.stringify(ts.map((f) => ({ f: relative(YARD, f), code: runtimeText(f, disk(f)) }))), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    expect(r.status, r.stderr).toBe(0);
    expect(JSON.parse(r.stdout)).toEqual([]);
  });
});

describe("the players' stamp", () => {
  it("moves when a run policy table the players read changes", () => {
    for (const [f, text] of [
      ["packages/sim/src/a.ts", "export const a = 1;\n"],
      ["packages/sim/policy/prior.json", '{ "weights": { "study": 1 } }\n'],
      ["packages/discover/src/census.ts", "export const c = 1;\n"],
    ] as const) {
      mkdirSync(join(root, f, ".."), { recursive: true });
      writeFileSync(join(root, f), text);
    }
    const was = playerHash(root, null);
    writeFileSync(join(root, "packages/sim/policy/prior.json"), '{ "weights": { "study": 4 } }\n');
    expect(playerHash(root, null)).not.toBe(was);
  });

  it("moves for one game when its measuring player takes up other flags, and for none when a trial is written down", () => {
    const file = join(root, "packages/sim/players/strongest.json");
    mkdirSync(join(file, ".."), { recursive: true });
    const [one, other] = ["one", "other"].map((id) => join(root, "games", id)) as [string, string];
    const write = (flags: object, tried: readonly object[]) => writeFileSync(file, JSON.stringify({ games: { one: { ...flags, tried }, other: { tried: [] } } }));
    const before = [one, other].map((g) => playerHash(root, g));
    write({}, []);
    expect([one, other].map((g) => playerHash(root, g))).toEqual(before);
    write({ flags: "--bot t2" }, []);
    const [with1, other1] = [one, other].map((g) => playerHash(root, g));
    expect(with1).not.toBe(before[0]);
    expect(other1).toBe(before[1]);
    write({ flags: "--bot t2" }, [{ laid: "--route priced", own: 1, with: 2 }]);
    expect([one, other].map((g) => playerHash(root, g))).toEqual([with1, other1]);
    write({ flags: "--bot t2 --beam 8" }, []);
    expect(playerHash(root, one)).not.toBe(with1);
  });
});
