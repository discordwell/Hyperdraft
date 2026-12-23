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

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync } from "node:fs";
import { extname, join } from "node:path";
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

/**
 * Makes every bed of `t` not built here, with the game's own bed build run from `yard` for that bed alone: from its
 * download kept here or in `cache`, else downloading it, and then keeping it in `cache`. Returns why each bed that is
 * still not built is not, by its id.
 */
export async function makeBeds(t: AudioTable, yard: string, cache: string, run: RunBuild = runBuild): Promise<ReadonlyMap<string, string>> {
  const failed = new Map<string, string>();
  const kept = join(cache, "by-sha256");
  mkdirSync(kept, { recursive: true });
  const make = async (b: Bed): Promise<void> => {
    if (t.bedBuild === undefined) return void failed.set(b.id, "its audio table names no `bedBuild` that makes it");
    const store = isDownloaded(b) ? join(kept, b.sha256) : null;
    if (store !== null && t.sourceDir !== null && !keptHere(t, b) && existsSync(store) && shaOf(store) === b.sha256) {
      mkdirSync(t.sourceDir, { recursive: true });
      put(store, join(t.sourceDir, t.sourceFile(b)));
    }
    const r = await run([...(keptHere(t, b) ? t.bedBuild.offline : t.bedBuild.online), b.id], yard);
    if (store !== null && !existsSync(store) && keptHere(t, b)) put(join(t.sourceDir!, t.sourceFile(b)), store);
    if (!builtHere(t, b)) failed.set(b.id, `exit ${r.code}: ${r.said.trim().split("\n").slice(-2).join(" ").slice(-300)}`);
  };
  const missing = t.beds.filter((b) => !builtHere(t, b));
  // A game's own piece may be cut from a downloaded one (Last Train's won page), so the downloaded ones are whole first.
  for (const queue of [missing.filter(isDownloaded), missing.filter((b) => !isDownloaded(b))])
    await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let b = queue.shift(); b !== undefined; b = queue.shift()) await make(b); }));
  return failed;
}

/** The beds of `t` that the build in `dir` does not hold, read by the files' own bytes: a build may name them as it likes. */
export function bedsLacking(t: AudioTable, dir: string): readonly Bed[] {
  const held = new Set(readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && FORMATS.some((x) => extname(e.name) === `.${x}`)).map((e) => shaOf(join(e.parentPath, e.name))));
  return t.beds.filter((b) => !builtHere(t, b) || FORMATS.some((x) => !held.has(shaOf(join(t.bedDir!, `${b.file}.${x}`)))));
}
