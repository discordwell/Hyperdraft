// A person's run read on the build that wrote it (HA): `yard owner-runs` refused the owner's first two recorded runs
// because their content hash was an older build's, and the maintainer checked that commit out by hand. On a scratch
// repository with two builds of a small yard (each build's reader names the engine it ran on): a run is read on its own
// build in a scratch copy, with that build's own engine and not the tree's, and the copy is removed after; a run whose
// commit the repository does not hold stays refused, and so does one the disk plan's floor leaves no room for. A copy
// holds the small JSON files its code names outside the yard folder, and a build whose run reader still drops a run at an
// answer its engine takes and does not list reads with the mended one.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { testVolume } from "../run/disk.ts";
import type { BuildReader } from "../run/on-build.ts";
import { commitOf, copyBuild, copyBytes, holdsCommit, onBranch, readOnBuild, runOnBuild, standIns } from "../run/on-build.ts";
import { stateHash } from "../../packages/protocol/src/runlog/hash.ts";
import { CONFIG_DIR, YARD, run as git } from "./git.ts";
import { cloneBesideStranger } from "./stranger.ts";
import { testDir } from "../../packages/tmp/src/test.ts";

const root = testDir("yard-ha-builds-");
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

/**
 * A build with a client that names a list of pictures outside the yard folder, and a run reader (`replay.ts`) that
 * refuses what its engine does not list. Its engine lists one answer to a look at the pile and takes any.
 */
function writeOldReader(repo: string, extra: string): string {
  const y = join(repo, "yard");
  put(join(y, "games/toy/client/sizes.ts"), 'import SIZES from "../../../../art-runs/toy/final/manifest.json" with { type: "json" };\nexport const tall = SIZES.tall;\n');
  put(join(repo, "art-runs/toy/final/manifest.json"), '{ "tall": 7 }\n');
  put(join(repo, "art-runs/toy/final/hero.png"), "not a picture\n");
  put(join(repo, "art-runs/toy/draft/manifest.json"), '{ "tall": 1 }\n');
  put(join(y, "packages/protocol/src/runlog/hash.ts"), readFileSync(join(YARD, "packages/protocol/src/runlog/hash.ts"), "utf8"));
  put(
    join(y, "packages/shell/node/replay.ts"),
    `export function replayShellRun(game, log) {
  let state = game.engine.newRun();
  for (const a of log.actions) {
    if (!game.engine.legal(state).some((l) => l.key === a.key)) return { ok: false, refusal: { reason: a.key + " is not legal there", at: a.n } };
    state = game.engine.step(state, a.key).state;
  }
  return { ok: true, run: { final: state, steps: log.actions, result: "unfinished" } };
}
export function decisionRows() {}
export function shellRunReport() {}
${extra}`,
  );
  put(
    join(y, "harness/bin/yard.ts"),
    `import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { replayShellRun } from "../../packages/shell/node/replay.ts";
const [given, out] = process.argv.slice(2);
const engine = {
  schema: 1, contentHash: () => "hash-c", profiles: { parse: () => null }, newRun: () => ({ kept: [] }), observe: (s) => s,
  legal: () => [{ key: "keep:1" }], name: (_, k) => k, narrate: () => [], ended: () => null,
  step: (s, k) => (/^keep:[0-9]*$/.test(k) ? { ok: true, state: { kept: [...s.kept, k] }, log: [] } : { ok: false, reason: "no such answer" }),
};
const read = [];
for (const f of readdirSync(given)) {
  const lines = readFileSync(join(given, f), "utf8").trim().split("\\n").map((l) => JSON.parse(l));
  const r = replayShellRun({ id: "toy", engine }, { header: lines[0], actions: lines.slice(1), footer: null }, null);
  if (r.ok) read.push({ file: f, kept: r.run.final.kept });
  else console.log(basename(f) + " (" + r.refusal.reason + ")");
}
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "read.json"), JSON.stringify(read));
`,
  );
  git(repo, ["add", "-A"]);
  git(repo, ["commit", "-qm", "a build with an old reader"]);
  return git(repo, ["rev-parse", "--short=8", "HEAD"]).trim();
}

describe("a run whose build's commit was never pushed", () => {
  it("is read on another build of the same game and content that the repository holds, and on no other", () => {
    const wrote = (commit: string, contentHash: string, game = "toy") => ({ game, commit, contentHash, schema: 1 });
    expect([...standIns(repo, [wrote("deadbee1", "hash-b"), wrote(A, "hash-a"), wrote("deadbee2", "hash-a"), wrote("deadbee3", "hash-a", "other")])]).toEqual([["deadbee2", A]]);
  });
});

// A run log's header names any commit. Asked whether it had one, git fetched it from the origin, a stranger's too, and the
// answer was yes.
describe("a commit only a stranger's pull request holds", () => {
  it("is not held, and asking does not fetch it; once here for another reason, it is on no branch of ours", () => {
    const { clone, ours, stranger } = cloneBesideStranger(testDir("yard-stranger-"));
    expect([holdsCommit(clone, ours), onBranch(clone, ours), onBranch(clone, ours.slice(0, 8))]).toEqual([true, true, true]);
    expect([holdsCommit(clone, stranger), onBranch(clone, stranger), holdsCommit(clone, stranger)]).toEqual([false, false, false]);
    expect(copyBuild({ repo: clone, commit: stranger, yard: YARD, scratch, floor: 0 })).toEqual({ why: expect.stringContaining("cannot be found") });
    git(clone, ["fetch", "-q", "origin", stranger]);
    expect([holdsCommit(clone, stranger), onBranch(clone, stranger)]).toEqual([true, false]);
  });
});

describe("a build whose client and run reader have a fault since mended", () => {
  const C = writeOldReader(repo, "");
  const D = writeOldReader(repo, "export function onlyHere() {}\n");
  type Kept = { readonly file: string; readonly kept: readonly string[] };
  const reader: BuildReader<Kept> = { needs: "packages/shell/node/replay.ts", name: "its reader", args: (given, out) => [given, out], collect: (out) => JSON.parse(readFileSync(join(out, "read.json"), "utf8")) as Kept[] };
  const logOf = (name: string, commit: string, keys: readonly string[]): string => {
    const head = { t: "head", game: "toy", build: { commit, contentHash: "hash-c", schema: 1 }, setup: { seed: 1, difficulty: "hard" }, start: stateHash({ kept: [] }), runId: name, who: { kind: "human" } };
    const file = join(logs, `${name}.jsonl`);
    put(file, `${[head, ...keys.map((key, i) => ({ t: "act", n: i + 1, key }))].map((l) => JSON.stringify(l)).join("\n")}\n`);
    return file;
  };

  it("has in its copy the JSON its code names outside the yard folder, and nothing else from there", async () => {
    const copy = copyBuild({ repo, commit: C, yard: YARD, scratch, floor: 0 });
    if ("why" in copy) throw new Error(copy.why);
    try {
      const { tall } = (await import(join(copy.yard, "games/toy/client/sizes.ts"))) as { readonly tall: number };
      expect(tall).toBe(7);
      expect(readdirSync(join(copy.root, "art-runs/toy"))).toEqual(["final"]);
      expect(readdirSync(join(copy.root, "art-runs/toy/final"))).toEqual(["manifest.json"]);
    } finally {
      copy.remove();
    }
  });

  // macOS: its temporary folder is a link, and a tool called through one took itself for a mere import and read nothing.
  it("runs a tool of its own that asks whether it was called, with the scratch folder reached through a link", () => {
    put(join(repo, "yard/tool.ts"), "if (import.meta.url === `file://${process.argv[1]}`) console.log('called');\n");
    git(repo, ["add", "-A"]);
    git(repo, ["commit", "-qm", "a tool"]);
    mkdirSync(join(root, "real"));
    symlinkSync(join(root, "real"), join(root, "link"));
    const copy = copyBuild({ repo, commit: git(repo, ["rev-parse", "--short=8", "HEAD"]).trim(), yard: YARD, scratch: join(root, "link"), floor: 0 });
    if ("why" in copy) throw new Error(copy.why);
    try {
      expect(execFileSync(process.execPath, [join(copy.yard, "tool.ts")], { encoding: "utf8" })).toBe("called\n");
    } finally {
      copy.remove();
    }
  });

  it("reads a run whole past an answer its engine takes and does not list, and still refuses one the engine refuses", async () => {
    const b = await runOnBuild({ ...base, commit: C, files: [logOf("r-c1", C, ["keep:1", "keep:", "keep:22"]), logOf("r-c2", C, ["keep:1", "steal:1"])] }, reader);
    expect(b.read).toEqual([{ file: "logs/r-c1.jsonl", kept: ["keep:1", "keep:", "keep:22"] }]);
    expect(b.refused).toEqual([{ file: "logs/r-c2.jsonl", reason: `its build, ${C}, refused it too: steal:1 was refused (no such answer)` }]);
  });

  it("keeps its own reader where the mended one does not fit, and says so", async () => {
    const b = await runOnBuild({ ...base, commit: D, files: [logOf("r-d1", D, ["keep:22"])] }, reader);
    expect(b.read).toEqual([]);
    expect(b.refused[0]!.reason).toContain("keep:22 is not legal there");
    expect(b.refused[0]!.reason).toContain("read with its own packages/shell/node/replay.ts, not the mended one (the build's own also gives onlyHere)");
  });
});
