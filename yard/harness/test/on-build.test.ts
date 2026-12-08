// A person's run read on the build that wrote it (HA): `yard owner-runs` refused the owner's first two recorded runs
// because their content hash was an older build's, and the maintainer checked that commit out by hand. On a scratch
// repository with two builds of a small yard (each build's reader names the engine it ran on): a run is read on its own
// build in a scratch copy, with that build's own engine and not the tree's, and the copy is removed after; a run whose
// commit the repository does not hold stays refused, and so does one the disk plan's floor leaves no room for.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { testVolume } from "../run/disk.ts";
import { commitOf, copyBytes, readOnBuild } from "../run/on-build.ts";
import { CONFIG_DIR, run as git } from "./stage/scratch.ts";
import { YARD } from "./toy.ts";

const root = mkdtempSync(join(tmpdir(), "yard-ha-builds-"));
afterAll(() => {
  rmSync(root, { recursive: true, force: true });
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const put = (path: string, text: string): void => {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
};

/**
 * A build's yard: an engine package (`@yard/core`, whose content hash is the build's), a reader package that imports it
 * by its workspace name, and `yard owner-runs` as that build's reader. It reads a run whose content hash is its
 * engine's, records it as `owner-runs` does, and prints the engine it ran on.
 */
function writeBuild(repo: string, hash: string): void {
  const y = join(repo, "yard");
  put(join(y, "package.json"), JSON.stringify({ name: "yard", private: true, type: "module" }));
  put(join(y, "packages/core/package.json"), JSON.stringify({ name: "@yard/core", type: "module", exports: { ".": "./src/index.ts" } }));
  put(join(y, "packages/core/src/index.ts"), `export const CONTENT_HASH = ${JSON.stringify(hash)};\n`);
  put(join(y, "packages/sim/package.json"), JSON.stringify({ name: "@yard/sim", type: "module", exports: { ".": "./src/index.ts" }, dependencies: { "@yard/core": "workspace:*" } }));
  put(join(y, "packages/sim/src/index.ts"), 'export { CONTENT_HASH } from "@yard/core";\n');
  put(join(y, "harness/cmd/owner-runs.ts"), "export {};\n");
  put(
    join(y, "harness/bin/yard.ts"),
    `import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { CONTENT_HASH } from "../../packages/sim/src/index.ts";
const { values } = parseArgs({ args: process.argv.slice(3), options: { game: { type: "string" }, from: { type: "string" }, players: { type: "string" }, lab: { type: "string" }, workers: { type: "string" }, runs: { type: "string" } } });
const runs = [];
for (const f of readdirSync(values.from)) {
  const head = JSON.parse(readFileSync(join(values.from, f), "utf8").split("\\n")[0]);
  if (head.build.contentHash === CONTENT_HASH) runs.push({ run: head.runId, file: join("..", "runs-given", f), result: "abandoned", act: 1, day: 9 });
}
mkdirSync(join(values.runs, values.game, "players"), { recursive: true });
writeFileSync(join(values.runs, values.game, "players", "owner-runs.json"), JSON.stringify({ runs }));
console.log("Human runs: " + runs.length + " read on the engine " + CONTENT_HASH + " (lab " + values.lab + ", players " + values.players + ")");
`,
  );
}

const runLog = (id: string, commit: string, hash: string): string => `${JSON.stringify({ t: "head", game: "toy", build: { commit, contentHash: hash, schema: 1 }, runId: id, who: { kind: "human" } })}\n`;

// Two builds: A, then B. The tree is B, whose engine moved, so A's run is not this tree's to read.
const repo = join(root, "repo");
mkdirSync(repo);
git(repo, ["init", "-q"]);
writeBuild(repo, "hash-a");
git(repo, ["add", "-A"]);
git(repo, ["commit", "-qm", "build A"]);
const A = git(repo, ["rev-parse", "--short=8", "HEAD"]).trim();
writeBuild(repo, "hash-b");
git(repo, ["add", "-A"]);
git(repo, ["commit", "-qm", "build B"]);

const logs = join(root, "logs");
put(join(logs, "r-a.jsonl"), runLog("r-a", `${A}-dirty`, "hash-a"));
put(join(logs, "r-lost.jsonl"), runLog("r-lost", "deadbeef", "hash-x"));
const scratch = join(root, "scratch");
const base = { repo, gameId: "toy", shown: (f: string) => f.slice(root.length + 1), players: ["expert"], workers: 1, yard: YARD, scratch, floor: 0 };

describe("a run written by an older build", () => {
  it("is read on that build, in a scratch copy, with that build's own engine; the copy is removed after", async () => {
    expect(commitOf(`${A}-dirty`)).toEqual({ commit: A, dirty: true });
    const b = await readOnBuild({ ...base, commit: A, files: [join(logs, "r-a.jsonl")] });
    expect(b.read).toEqual([{ run: "r-a", file: "logs/r-a.jsonl", result: "abandoned", act: 1, day: 9 }]);
    expect(b.refused).toEqual([]);
    // Its reader ran on A's engine through the copy's own workspace link, not on the tree's (B).
    expect(b.text).toBe("Human runs: 1 read on the engine hash-a (lab none, players expert)");
    expect(existsSync(scratch) ? readdirSync(scratch) : []).toEqual([]);
  });

  it("stays refused when its commit is not in the repository", async () => {
    const b = await readOnBuild({ ...base, commit: "deadbeef", files: [join(logs, "r-lost.jsonl")] });
    expect(b.read).toEqual([]);
    expect(b.refused).toEqual([{ file: "logs/r-lost.jsonl", reason: "its build's commit deadbeef cannot be found in this repository" }]);
  });

  it("is not copied when the copy would take the disk under the disk plan's floor", async () => {
    const volume = testVolume(join(root, "none"), copyBytes(repo, A) + 10);
    const b = await readOnBuild({ ...base, commit: A, files: [join(logs, "r-a.jsonl")], volume, floor: 1000 });
    expect(b.read).toEqual([]);
    expect(b.refused[0]!.reason).toMatch(/^not read on its build: a scratch copy of [0-9a-f]+: .* need .*; a made-up volume/);
    expect(existsSync(scratch) ? readdirSync(scratch) : []).toEqual([]);
  });
});
