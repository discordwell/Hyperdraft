// A player's run is read on the build that wrote it (run/on-build.ts): the owner's first two recorded runs were refused, as
// their rules were an older build's (2026-12-08). On a scratch repository whose builds each have a reader of their own.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { stateHash } from "../../packages/protocol/src/runlog/hash.ts";
import { testDir } from "../../packages/tmp/src/test.ts";
import type { BuildReader } from "../run/on-build.ts";
import { copyBuild, holdsCommit, onBranch, runOnBuild } from "../run/on-build.ts";
import { YARD, run as git, write } from "./git.ts";
import { cloneBesideStranger } from "./stranger.ts";

const root = testDir("yard-ha-builds-"), repo = join(root, "repo"), scratch = join(root, "scratch");
mkdirSync(repo);
git(repo, ["init", "-q"]);
const commit = (name: string): string => {
  git(repo, ["add", "-A"]);
  git(repo, ["commit", "-qm", name]);
  return git(repo, ["rev-parse", "--short=8", "HEAD"]).trim();
};

/** A build whose engine takes `takes`, though it lists "keep:1" alone; its reader refuses what is not listed (the fault since mended). */
function build(takes: string): string {
  write(repo, "yard/package.json", JSON.stringify({ name: "yard", private: true, type: "module" }));
  write(repo, "yard/packages/core/package.json", JSON.stringify({ name: "@yard/core", type: "module", exports: { ".": "./src/index.ts" } }));
  write(repo, "yard/packages/core/src/index.ts", `export const TAKES = /^${takes}:[0-9]*$/;\n`);
  write(repo, "yard/packages/sim/package.json", JSON.stringify({ name: "@yard/sim", type: "module", exports: { ".": "./src/index.ts" }, dependencies: { "@yard/core": "workspace:*" } }));
  write(repo, "yard/packages/sim/src/index.ts", 'export { TAKES } from "@yard/core";\n');
  write(repo, "yard/packages/protocol/src/runlog/hash.ts", readFileSync(join(YARD, "packages/protocol/src/runlog/hash.ts"), "utf8"));
  // A client that names a list of pictures outside the yard folder.
  write(repo, "yard/games/toy/client/sizes.ts", 'import SIZES from "../../../../art-runs/toy/final/manifest.json" with { type: "json" };\nexport const tall = SIZES.tall;\n');
  write(repo, "art-runs/toy/final/manifest.json", '{ "tall": 7 }\n');
  write(repo, "art-runs/toy/final/hero.png", "not a picture\n");
  write(repo, "yard/packages/shell/node/replay.ts", `export function replayShellRun(game, log) {
  let state = game.engine.newRun();
  for (const a of log.actions) {
    if (!game.engine.legal(state).some((l) => l.key === a.key)) return { ok: false, refusal: { reason: a.key + " is not legal there", at: a.n } };
    state = game.engine.step(state, a.key).state;
  }
  return { ok: true, run: { final: state, steps: log.actions, result: "unfinished" } };
}
export function decisionRows() {}
export function shellRunReport() {}
`);
  write(repo, "yard/harness/bin/yard.ts", `import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { TAKES } from "../../packages/sim/src/index.ts";
import { tall } from "../../games/toy/client/sizes.ts";
import { replayShellRun } from "../../packages/shell/node/replay.ts";
if (import.meta.url !== "file://" + process.argv[1]) process.exit(0);
const [given, out] = process.argv.slice(2);
const engine = {
  schema: 1, contentHash: () => "hash", profiles: { parse: () => null }, newRun: () => ({ kept: [] }), observe: (s) => s,
  legal: () => [{ key: "keep:1" }], name: (_, k) => k, narrate: () => [], ended: () => null,
  step: (s, k) => (TAKES.test(k) ? { ok: true, state: { kept: [...s.kept, k] }, log: [] } : { ok: false, reason: "no such answer" }),
};
const read = [];
for (const f of readdirSync(given)) {
  const lines = readFileSync(join(given, f), "utf8").trim().split("\\n").map((l) => JSON.parse(l));
  const r = replayShellRun({ id: "toy", engine }, { header: lines[0], actions: lines.slice(1), footer: null }, null);
  if (r.ok) read.push({ file: f, kept: r.run.final.kept, tall });
  else console.log(basename(f) + " (" + r.refusal.reason + ")");
}
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "read.json"), JSON.stringify(read));
`);
  return commit(`takes ${takes}`);
}

const old = build("keep"), base = { repo, gameId: "toy", shown: (f: string) => f.slice(root.length + 1), players: [], workers: 1, yard: YARD, scratch, floor: 0 };
build("leave");
type Read = { readonly file: string; readonly kept: readonly string[]; readonly tall: number };
const reader: BuildReader<Read> = { needs: "packages/shell/node/replay.ts", name: "its reader", args: (given, out) => [given, out], collect: (out) => JSON.parse(readFileSync(join(out, "read.json"), "utf8")) as Read[] };
/** A run of the build `of`, by these answers. */
function played(name: string, of: string, keys: readonly string[]): string {
  const file = join(root, `${name}.jsonl`), head = { t: "head", game: "toy", build: { commit: of, contentHash: "hash", schema: 1 }, setup: { seed: 1, difficulty: "hard" }, start: stateHash({ kept: [] }), runId: name, who: { kind: "human" } };
  writeFileSync(file, `${[head, ...keys.map((key, i) => ({ t: "act", n: i + 1, key }))].map((l) => JSON.stringify(l)).join("\n")}\n`);
  return file;
}

// An older build's reader dropped a run at an answer its engine takes and does not list; and its client names a file that lies
// outside the folder that is copied.
it("a run is read whole by the rules it was played by, not by today's, and what those refuse is told", async () => {
  const b = await runOnBuild({ ...base, commit: old, files: [played("r-1", old, ["keep:1", "keep:", "keep:22"]), played("r-2", old, ["keep:1", "steal:1"])] }, reader);
  expect(b.read).toEqual([{ file: "r-1.jsonl", kept: ["keep:1", "keep:", "keep:22"], tall: 7 }]);
  expect(b.refused).toEqual([{ file: "r-2.jsonl", reason: expect.stringContaining("steal:1 was refused (no such answer)") }]);
  expect(existsSync(scratch) ? readdirSync(scratch) : []).toEqual([]);
});

it("a run whose build nobody has is told, not guessed at", async () => {
  expect(await runOnBuild({ ...base, commit: "deadbeef", files: [played("r-3", "deadbeef", ["keep:1"])] }, reader)).toMatchObject({ read: [], refused: [{ file: "r-3.jsonl", reason: expect.stringContaining("cannot be found") }] });
});

// A run's log names any commit it likes, and git fetched the one it was asked about, a stranger's too.
it("a stranger's code is never fetched nor run for a log that names it", () => {
  const { clone, ours, stranger } = cloneBesideStranger(testDir("yard-stranger-")), known = (c: string) => [holdsCommit(clone, c), onBranch(clone, c)];
  expect([known(ours), known(stranger), known(stranger)]).toEqual([[true, true], [false, false], [false, false]]);
  expect(copyBuild({ repo: clone, commit: stranger, yard: YARD, scratch, floor: 0 })).toEqual({ why: expect.stringContaining("cannot be found") });
  git(clone, ["fetch", "-q", "origin", stranger]);
  expect(known(stranger)).toEqual([true, false]);
});

// macOS: its temporary folder is a link, and a tool called through one took itself for a mere import and read nothing.
it("a build's own tool runs where the scratch folder is reached through a link", async () => {
  mkdirSync(join(root, "real"));
  symlinkSync(join(root, "real"), join(root, "link"));
  const copy = copyBuild({ ...base, commit: old, scratch: join(root, "link") });
  if ("why" in copy) throw new Error(copy.why);
  const given = join(root, "given"), out = join(root, "out");
  mkdirSync(given);
  symlinkSync(played("r-4", old, ["keep:1"]), join(given, "r-4.jsonl"));
  execFileSync(process.execPath, [join(copy.yard, "harness/bin/yard.ts"), given, out]);
  copy.remove();
  expect(existsSync(join(out, "read.json")) && dirname(out)).toBe(root);
});
