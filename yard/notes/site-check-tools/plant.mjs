// Plants one fault at a time in this checkout (run it on a clean tree), runs the checks that should catch it, and puts the file back
// (git checkout -- <file>; each file is clean before). Prints CAUGHT or MISSED per plant.
//   node plant.mjs [name...]
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = (await import("node:url")).fileURLToPath(new URL("../../..", import.meta.url)).replace(/\/$/, "");
const YARD = `${ROOT}/yard`;
const vitest = (config, ...files) => ({ cwd: YARD, cmd: "node_modules/.bin/vitest", args: ["run", ...(config ? ["--config", config] : []), ...files] });
const vgame = (...files) => ({ cwd: YARD, cmd: "node_modules/.bin/vitest", args: ["run", ...files] });
const pytest = (...files) => ({ cwd: ROOT, cmd: "python3", args: ["-m", "pytest", "-q", "-x", ...files] });

const PLANTS = [
  // 1. The games' list: a game with no build listed.
  { name: "list: the server lists and serves a game whose build is missing (no index.html check)", file: "src/server/roguelike.py",
    old: `        if not (game / "index.html").is_file():\n            log.error`, new: `        if False:\n            log.error`, checks: [pytest("tests/test_server_roguelike.py")] },
  { name: "list: games-json lists a pin whose build wrote no entry", file: "scripts/roguelike/games-json.mjs",
    old: `  const e = read(join(out, pin.id, "entry.json"));`, new: `  let e; try { e = read(join(out, pin.id, "entry.json")); } catch { e = { id: pin.id, formerly: [], runlogFormat: 1, artStyle: null }; }`, checks: [pytest("tests/test_build_yard.py")] },
  // "shelf:build lists a game with no client" was planted by removing shelf-build's needPart. Since site2 the client is
  // built through packages/shell/bin/build.ts buildCommand, which refuses a game with no client too, so removing one
  // refusal leaves the other and plants no fault: the plant is gone, and shelf-build.test.ts still holds the refusal.
  { name: "list: shelf:build's entry names no storage prefix", file: "yard/harness/cmd/shelf-build.ts",
    old: `    storage: built.format.storage,\n`, new: ``, checks: [vitest("harness/test/vitest.config.ts", "harness/test/shelf-build.test.ts")] },
  { name: "list: a shell game's build keeps its keys under another game's prefix", file: "yard/packages/shell/bin/build.ts",
    old: `storage: storagePrefix(ns),`, new: `storage: "yard.stub.",`, checks: [vitest("harness/test/vitest.config.ts", "harness/test/shelf-build.test.ts")] },
  // 2. A limit.
  { name: "limit: the per-source bucket lets an empty bucket through", file: "yard/tools/play-server/hosted.ts",
    old: `    if (b.tokens < 1) return false;`, new: `    if (b.tokens < -1000) return false;`, checks: [vitest("tools/play-server/vitest.config.ts")] },
  { name: "limit: the default new runs per source per day is 5,000, not 50", file: "yard/tools/play-server/hosted.ts",
    old: `sourceRunsPerDay: 50,`, new: `sourceRunsPerDay: 5000,`, checks: [vitest("tools/play-server/vitest.config.ts")] },
  { name: "limit: the default disk cap is 200 GiB, not 2 GiB", file: "yard/tools/play-server/hosted.ts",
    old: `maxBytes: 2 * GiB,`, new: `maxBytes: 200 * GiB,`, checks: [vitest("tools/play-server/vitest.config.ts")] },
  { name: "limit: the default free-space floor is 0", file: "yard/tools/play-server/hosted.ts",
    old: `freeFloor: 2 * GiB }`, new: `freeFloor: 0 }`, checks: [vitest("tools/play-server/vitest.config.ts")] },
  { name: "limit: a run's file cap never refuses", file: "yard/tools/play-server/hosted.ts",
    old: `    if ((held ?? 0) + Buffer.byteLength(req.body, "utf8") > this.limits.maxRun)`, new: `    if (false)`, checks: [vitest("tools/play-server/vitest.config.ts")] },
  // 2b. What a run's file takes (site2, 2026-12-08).
  { name: "store: a header's key no browser sends is stored", file: "yard/tools/play-server/hosted.ts",
    old: `    if (k !== null) return \`the header holds a key`, new: `    if (k === "") return \`the header holds a key`, checks: [vitest("tools/play-server/vitest.config.ts")] },
  { name: "store: lines past a run's footer are appended", file: "yard/tools/play-server/handler.ts",
    old: `      if (past !== null) return past;`, new: ``, checks: [vitest("tools/play-server/vitest.config.ts")] },
  // 3. The hash check.
  { name: "hash: replay takes a run of another content hash", file: "yard/packages/protocol/src/runlog/replay.ts",
    old: `  if (h.build.contentHash !== have.contentHash) return refuse(`, new: `  if (false) return refuse(`, checks: [vgame("packages/protocol/test"), vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts", "harness/test/on-build.test.ts")] },
  { name: "hash: replay takes a footer whose final state differs", file: "yard/packages/protocol/src/runlog/replay.ts",
    old: `  if (log.footer !== null && stateHash(state) !== log.footer.hash)`, new: `  if (false)`, checks: [vgame("packages/protocol/test"), vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  { name: "hash: the site's build does not check the client's save key against another game's", file: "scripts/roguelike/games-json.mjs",
    old: `twice("saveKey", "save key");`, new: ``, checks: [pytest("tests/test_build_yard.py")] },
  // 4. The reader's small-count rule.
  { name: "reader: a rate from fewer than --least runs is printed", file: "yard/harness/run/site-runs.ts",
    old: `  if (r.runs < least) return \`fewer than \${least} runs\`;`, new: ``, checks: [vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  { name: "reader: a time from fewer than --least runs is printed", file: "yard/harness/run/site-runs.ts",
    old: `  if (q.runs < least) return \`fewer than \${least} runs\`;`, new: ``, checks: [vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  // 4b. The reader's rules (site2, 2026-12-08).
  { name: "reader: one-run-once folds before the replay", file: "yard/harness/cmd/runs.ts",
    old: `    if (l !== undefined && [...kept].some((k) => logOf.has(k.file) && partOf(l, logOf.get(k.file)!))) same.push(d.file);`, new: `    if (l !== undefined && toRead.some((k) => k.log !== l && partOf(l, k.log))) same.push(d.file);`, checks: [vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  { name: "reader: a run naming a build builds.jsonl does not name is read", file: "yard/harness/cmd/runs.ts",
    old: `    if (served !== null && (built === null || !served.has(built.toLowerCase()))) {`, new: `    if (false) {`, checks: [vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  { name: "reader: a run with a hole is counted as a run", file: "yard/harness/cmd/runs.ts",
    old: `    if (x.problems.length > 0) {`, new: `    if (false) {`, checks: [vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  { name: "reader: Hard pools with Regular", file: "yard/harness/run/site-runs.ts",
    old: "    const k = `${d.game}\\u0000${d.tuning ?? \"\"}\\u0000${d.difficulty}`;", new: "    const k = `${d.game}\\u0000${d.tuning ?? \"\"}`;", checks: [vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  { name: "reader: a fight's deaths are not counted", file: "yard/harness/run/site-runs.ts",
    old: `      r[f.result === "won" ? "won" : f.result === "lost" ? "lost" : "left"]++;`, new: `      r[f.result === "won" ? "won" : "left"]++;`, checks: [vitest("harness/test/vitest.config.ts", "harness/test/runs.test.ts")] },
  // 5. The notice's switch: recording continues after it is off.
  { name: "switch: a session takes chunks with RECORD RUNS off", file: "yard/packages/client/src/shared/session/runlog.ts",
    old: `    return this.on && this.url !== null;`, new: `    return this.url !== null;`, checks: [vgame("packages/client/test/shared/runlog.test.ts")] },
  { name: "switch: the queue is flushed with RECORD RUNS off", file: "yard/packages/client/src/shared/session/runlog.ts",
    old: `    if (!this.on || url === null || t === null || this.noEndpoint || this.queued().length === 0) return Promise.resolve();`, new: `    if (url === null || t === null || this.noEndpoint || this.queued().length === 0) return Promise.resolve();`, checks: [vgame("packages/client/test/shared/runlog.test.ts")] },
  { name: "switch: beacons go with RECORD RUNS off", file: "yard/packages/client/src/shared/session/runlog.ts",
    old: `    if (!this.on || url === null || t === null || this.noEndpoint) return;\n    for (const c of this.queued()) t.beacon`, new: `    if (url === null || t === null || this.noEndpoint) return;\n    for (const c of this.queued()) t.beacon`, checks: [vgame("packages/client/test/shared/runlog.test.ts")] },
  { name: "switch: Settings' RECORD RUNS no longer reaches the recorder", file: "yard/packages/client/src/shared/app/store.ts",
    old: `      this.deps.runlog?.setEnabled(patch.record);`, new: ``, checks: [vgame("packages/client/test/shared/runlog.test.ts")] },
  // 5b. Off stops the record itself (site2, 2026-12-08): nothing of a run played while off is recorded or sent.
  { name: "switch: Settings' off no longer stops the run's record", file: "yard/packages/client/src/shared/app/store.ts",
    old: `      if (!patch.record) this.session?.stopRecording();`, new: ``, checks: [vgame("packages/client/test/shared/runlog.test.ts")] },
  { name: "switch: a run started with RECORD RUNS off is recorded", file: "yard/packages/client/src/shared/session/session.ts",
    old: `    if (this.box !== null && (rec === "off" || !this.box.enabled)) this.unrecorded = true;\n    else if`, new: `    if`, checks: [vgame("packages/client/test/shared/runlog.test.ts")] },
  { name: "switch: switched off mid-run, the record goes on", file: "yard/packages/client/src/shared/session/session.ts",
    old: `    this.recorder = null;\n    this.unrecorded = true;\n    this.save();`, new: `    this.save();`, checks: [vgame("packages/client/test/shared/runlog.test.ts")] },
  { name: "switch (shell): a run started with RECORD RUNS off is recorded", file: "yard/packages/shell/src/session/session.ts",
    old: `    if (s.box?.enabled === true)\n`, new: `    if (s.box !== null)\n`, checks: [vitest("packages/shell/vitest.config.ts", "packages/shell/test/runlog.test.ts")] },
  { name: "switch (shell): switched off mid-run, the record goes on", file: "yard/packages/shell/src/session/session.ts",
    old: `    this.recorder = null;\n    this.save();`, new: `    this.save();`, checks: [vitest("packages/shell/vitest.config.ts", "packages/shell/test/runlog.test.ts")] },
  // 6. Every key a game keeps under its id (site2, 2026-12-08).
  { name: "keys (shell): the player id is one key for the whole site", file: "yard/packages/shell/src/session/runlog.ts",
    old: `player: storageKey(init.ns, KEY.player),`, new: `player: "yard.player",`, checks: [vitest("packages/shell/vitest.config.ts", "packages/shell/test/runlog.test.ts")] },
];

const only = process.argv.slice(2);
for (const p of PLANTS) {
  if (only.length > 0 && !only.some((o) => p.name.startsWith(o))) continue;
  const path = `${ROOT}/${p.file}`;
  const dirty = execFileSync("git", ["-C", ROOT, "status", "--porcelain", "--", p.file], { encoding: "utf8" });
  if (dirty.trim() !== "") throw new Error(`${p.file} is not clean`);
  const src = readFileSync(path, "utf8");
  const at = src.indexOf(p.old);
  if (at < 0 || src.indexOf(p.old, at + 1) >= 0) {
    console.log(`SKIP  ${p.name}: the planted text is not in ${p.file} exactly once`);
    continue;
  }
  writeFileSync(path, src.replace(p.old, p.new));
  const failed = [];
  try {
    for (const c of p.checks) {
      const r = spawnSync(c.cmd, c.args, { cwd: c.cwd, encoding: "utf8", env: { ...process.env, CI: "1" }, maxBuffer: 1 << 26 });
      if (r.status !== 0) {
        const out = `${r.stdout}\n${r.stderr}`;
        const why = out.split("\n").filter((l) => /FAIL|✗|×|AssertionError|assert |Error:|failed/.test(l)).slice(0, 3).join(" | ");
        failed.push(`${c.args.filter((a) => !a.startsWith("--")).slice(-1)[0]}: ${why.slice(0, 300)}`);
      }
    }
  } finally {
    execFileSync("git", ["-C", ROOT, "checkout", "--", p.file]);
  }
  console.log(`${failed.length > 0 ? "CAUGHT" : "MISSED"} ${p.name}${failed.length > 0 ? `\n        by ${failed.join("\n        by ")}` : ""}`);
}
