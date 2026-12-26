// The music in a game's build for the site's shelf (harness/cmd/shelf-build.ts; docs/yard/site/DESIGN.md 3.3): every bed
// its audio table names is made before its client is built, which takes the built files by their names, and is then
// looked for in the folder the build wrote.
//
// Regression (ask R13, 2026-12-22): the shelf build made the client and the wiki and never a track. Built beds are
// ignored by git, the site builds each game from a copy out of git, and a client with no built bed plays none, so two
// games that have seven tracks each were silent on the site and the build said nothing.
//
// A download is kept once, by its pinned sha256, in the cache the caller names, so a copy out of git downloads nothing a
// second time. A bed that cannot be made holds nothing back: it is named with its reason, and the rest are made.
//
// A bed a game plays from a score of its own comes from no download, and playing it takes ten seconds and more: one game's
// 43 were 5 to 7 minutes of every build on the site's server, with nothing about its music changed (2026-12-23). The same
// score gives the same samples, so the finished files are kept beside the downloads, in composed/, under the bed's id and
// a hash of what makes it (`recipeOf`), and a build that finds them there plays nothing.

import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync } from "node:fs";
import { dirname, extname, join, relative } from "node:path";
import { MODULE, moduleGraph } from "../../harness/run/modules.ts";
import type { AudioTable, Bed } from "./report.ts";
import { FORMATS, builtHere, keptHere } from "./report.ts";

/** Runs one bed's build from `cwd`: its exit code and the end of what it said. */
export type RunBuild = (cmd: readonly string[], cwd: string) => Promise<{ readonly code: number; readonly said: string }>;

/** How many beds are made at once, and how long one may take, its download among it. */
const AT_ONCE = 3;
const BED_MS = 10 * 60_000;

const runBuild: RunBuild = (cmd, cwd) =>
  new Promise((done) => {
    let said = "";
    const child = spawn(cmd[0]!, cmd.slice(1), { cwd, stdio: ["ignore", "pipe", "pipe"], timeout: BED_MS });
    for (const out of [child.stdout, child.stderr]) out.on("data", (d: Buffer) => (said = (said + d.toString()).slice(-4000)));
    child.on("error", (e) => done({ code: 1, said: e.message }));
    child.on("close", (code, signal) => done({ code: code ?? 1, said: signal === null ? said : `${said}\nstopped by ${signal} after ${BED_MS / 60_000} minutes` }));
  });

const shaOf = (path: string): string => createHash("sha256").update(readFileSync(path)).digest("hex");

/** Whether a bed comes from a download, which is pinned; one a game makes itself has nothing to pin, and its `sha256` is empty. */
const isDownloaded = (b: Bed): boolean => b.sha256 !== "";

/** Copies `from` to `to` whole or not at all: another build may be reading or writing the same cache. */
function put(from: string, to: string): void {
  const part = `${to}.${process.pid}.part`;
  copyFileSync(from, part);
  renameSync(part, to);
}

/** The days a played bed is kept that no build has taken. */
const UNUSED_DAYS = 30;

/** The ffmpeg that writes the beds' files, by its own first line, or nothing on a machine without one. */
const ffmpegSays = (): string => (spawnSync("ffmpeg", ["-version"], { encoding: "utf8" }).stdout ?? "").split("\n")[0]!;

/**
 * What the beds of a game that plays its own are made of, as one hash: every module its bed build runs (one that only
 * types are taken from is none of them), whatever lies in the game's sound folder and is no module (a sample, a table),
 * the command, and the ffmpeg. Null where the beds come from downloads.
 */
function recipeOf(t: AudioTable, yard: string): string | null {
  if (t.sourceDir !== null || t.bedDir === null || t.bedBuild === undefined) return null;
  const root = dirname(yard), dir = dirname(t.bedDir), cmd = t.bedBuild.online;
  const modules = [...moduleGraph(root, cmd.filter((w) => MODULE.test(w)).map((w) => relative(root, join(yard, w))), { types: false }).files];
  const beside = readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && !MODULE.test(e.name)).map((e) => join(e.parentPath, e.name)).filter((f) => !f.startsWith(join(t.bedDir!, "/")) && !f.includes("node_modules"));
  const h = createHash("sha256").update(`${cmd.join(" ")}\n${ffmpegSays()}\n`);
  for (const f of [...modules, ...beside.map((f) => relative(root, f))].sort()) h.update(`${f} ${shaOf(join(root, f))}\n`);
  return h.digest("hex").slice(0, 16);
}

/** Takes away what no build has taken from the folder of played beds for `UNUSED_DAYS`. Another build may do the same. */
function sweep(composed: string): void {
  for (const f of readdirSync(composed)) {
    const at = statSync(join(composed, f), { throwIfNoEntry: false });
    if (at !== undefined && Date.now() - at.mtimeMs > UNUSED_DAYS * 86_400_000) rmSync(join(composed, f), { force: true });
  }
}

/**
 * Makes every bed of `t` not built here, with the game's own bed build run from `yard` for that bed alone: from its
 * download kept here or in `cache`, else downloading it, and then keeping it in `cache`. One the game plays itself is
 * taken from `cache` where an earlier build has played the same, and is kept there else. Returns why each bed that is
 * still not built is not, by its id.
 */
export async function makeBeds(t: AudioTable, yard: string, cache: string, run: RunBuild = runBuild): Promise<ReadonlyMap<string, string>> {
  const failed = new Map<string, string>();
  const [kept, composed] = [join(cache, "by-sha256"), join(cache, "composed")];
  const queue = t.beds.filter((b) => !builtHere(t, b)), recipe = queue.length === 0 ? null : recipeOf(t, yard);
  for (const dir of [kept, ...(recipe === null ? [] : [composed, t.bedDir!])]) mkdirSync(dir, { recursive: true });
  /** A played bed's files: here, and where they are kept. */
  const playedAt = (b: Bed): readonly { readonly here: string; readonly store: string }[] => FORMATS.map((x) => ({ here: join(t.bedDir!, `${b.file}.${x}`), store: join(composed, `${b.id}-${recipe}.${x}`) }));
  const make = async (b: Bed): Promise<void> => {
    if (t.bedBuild === undefined) return void failed.set(b.id, "its audio table names no `bedBuild` that makes it");
    if (recipe !== null && playedAt(b).every((f) => existsSync(f.store))) {
      const now = new Date();
      for (const f of playedAt(b)) {
        utimesSync(f.store, now, now);
        put(f.store, f.here);
      }
      return;
    }
    const store = isDownloaded(b) ? join(kept, b.sha256) : null, whole = store !== null && existsSync(store) && shaOf(store) === b.sha256;
    if (whole && t.sourceDir !== null && !keptHere(t, b)) {
      mkdirSync(t.sourceDir, { recursive: true });
      put(store, join(t.sourceDir, t.sourceFile(b)));
    }
    const r = await run([...(keptHere(t, b) ? t.bedBuild.offline : t.bedBuild.online), b.id], yard);
    if (store !== null && !whole && keptHere(t, b)) put(join(t.sourceDir!, t.sourceFile(b)), store);
    if (!builtHere(t, b)) failed.set(b.id, `exit ${r.code}: ${r.said.trim().split("\n").slice(-2).join(" ").slice(-300)}`);
    else if (recipe !== null) for (const f of playedAt(b)) put(f.here, f.store);
  };
  // A game's own piece may be cut from a downloaded one (Last Train's won page), so the downloaded ones are whole first.
  for (const turn of [queue.filter(isDownloaded), queue.filter((b) => !isDownloaded(b))])
    await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let b = turn.shift(); b !== undefined; b = turn.shift()) await make(b); }));
  if (recipe !== null) sweep(composed);
  return failed;
}

/** The beds of `t` that the build in `dir` does not hold, read by the files' own bytes: a build may name them as it likes. */
export function bedsLacking(t: AudioTable, dir: string): readonly Bed[] {
  const held = new Set(readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && FORMATS.some((x) => extname(e.name) === `.${x}`)).map((e) => shaOf(join(e.parentPath, e.name))));
  return t.beds.filter((b) => !builtHere(t, b) || FORMATS.some((x) => !held.has(shaOf(join(t.bedDir!, `${b.file}.${x}`)))));
}
