// A person's run read on the build that wrote it (DESIGN 4.6; HA). A run log names the build that wrote it: its
// commit, its content's hash, its schema. A build whose content moved since cannot replay it, so `yard owner-runs`
// refused the owner's first two recorded runs, and the maintainer had to check the commit out by hand. This does it:
// the commit's yard folder is copied out of git into a scratch folder (only the code: no art, notes, runs or
// playtests), with the small JSON files that code names outside the yard folder (`jsonNamedOutside`), the build's own
// packages are linked to each other there, its own `yard owner-runs` reads the runs, and the folder is removed. Nothing
// is written to the repository: `git archive` reads it. A build whose run reader still has a fault since mended here
// reads with the mended one, where it fits (`mendReaders`).
//
// Refused before anything is written: a commit this repository does not hold, and a copy the disk plan's floor does
// not leave room for. A build too old to have the reader says so.

import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, sep } from "node:path";
import { type Volume, fits, floorBytes, realVolume } from "./disk.ts";
import { GIT_ENV, gitTry } from "./lanes.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";

/** The commit a run's build names: "096dab53-dirty" was built from 096dab53 with changes not committed. */
export function commitOf(build: string | null): { readonly commit: string; readonly dirty: boolean } | null {
  if (build === null || !/^[0-9a-f]{7,40}(-dirty)?$/.test(build)) return null;
  return { commit: build.replace(/-dirty$/, ""), dirty: build.endsWith("-dirty") };
}

/**
 * A clone that holds only the files it has needed so far asks its origin for any object it lacks, and a host may give a
 * commit that is on no branch there (a stranger's, from a fork). A question about a commit a log names asks nobody. The
 * second setting is for a git older than the first.
 */
const OFFLINE = { GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "none" };

/** Whether the repository holds the commit. */
export const holdsCommit = (repo: string, commit: string): boolean => gitTry(repo, ["cat-file", "-e", `${commit}^{commit}`], OFFLINE).code === 0;

/** Whether the commit is on a branch of this repository or of its origin, so it is code its owners put there. */
export function onBranch(repo: string, commit: string): boolean {
  const r = gitTry(repo, ["for-each-ref", "--contains", commit, "--count=1", "refs/heads", "refs/remotes/origin"], OFFLINE);
  return r.code === 0 && r.out.trim() !== "";
}

/** The build a run log's header names, and the game. */
export type Wrote = { readonly game: string; readonly commit: string; readonly contentHash: string; readonly schema: number };

/**
 * For each build of `wrote` whose commit the repository does not hold (a checkpoint that was never pushed), another of
 * them it does hold, of the same game, content and schema: the same rules, so it can replay the runs. The replay itself
 * says whether it did: it checks the hashes the log carries. `holds`: which commits count as held.
 */
export function standIns(repo: string, wrote: readonly Wrote[], holds = holdsCommit): ReadonlyMap<string, string> {
  const held = new Map([...new Set(wrote.map((w) => w.commit))].map((c) => [c, holds(repo, c)]));
  const same = (a: Wrote, b: Wrote): boolean => a.game === b.game && a.contentHash === b.contentHash && a.schema === b.schema;
  const out = new Map<string, string>();
  for (const w of wrote) {
    const other = held.get(w.commit) === true ? undefined : wrote.find((o) => held.get(o.commit) === true && same(o, w));
    if (other !== undefined) out.set(w.commit, other.commit);
  }
  return out;
}

/** What of a commit's yard folder is copied: its code. Art, notes, runs and recorded playtests are left out. */
const LEFT_OUT = ["yard/packages/client/public", "yard/playtests", "yard/notes", "yard/runs", "yard/node_modules"] as const;

/** The bytes the copy takes: the tracked files under yard/ at `commit`, the left-out folders not counted. */
export function copyBytes(repo: string, commit: string): number {
  const r = gitTry(repo, ["ls-tree", "-r", "-l", "--full-tree", commit, "--", "yard"]);
  let n = 0;
  for (const l of r.out.split("\n")) {
    const m = /^\d+ blob [0-9a-f]+\s+(\d+)\t(.*)$/.exec(l);
    if (m !== null && !LEFT_OUT.some((p) => m[2] === p || m[2]!.startsWith(`${p}/`))) n += Number(m[1]);
  }
  return n;
}

/** The largest JSON file copied from outside the yard folder: a list of pictures is some tens of KB. */
const JSON_AT_MOST = 1 << 20;

/**
 * The JSON files the copy's code names by a path that leaves the yard folder (a client that imports its art's list of
 * sizes), as paths from the repository's root. Without them the client cannot load, and none of its runs could be read.
 */
export function jsonNamedOutside(root: string): string[] {
  const yard = join(root, "yard");
  const out = new Set<string>();
  const walk = (dir: string): void => {
    for (const d of readdirSync(dir, { withFileTypes: true })) {
      const at = join(dir, d.name);
      if (d.isDirectory() && d.name !== "node_modules") walk(at);
      else if (d.isFile() && /\.[cm]?[jt]sx?$/.test(d.name))
        for (const m of readFileSync(at, "utf8").matchAll(/["'`]((?:\.\.\/)+[^"'`\n*?{}$]+\.json)["'`]/g)) {
          const path = join(dirname(at), m[1]!);
          if (path.startsWith(root + sep) && !path.startsWith(yard + sep)) out.add(relative(root, path).split(sep).join("/"));
        }
    }
  };
  for (const d of ["games", "packages"]) if (existsSync(join(yard, d))) walk(join(yard, d));
  return [...out].sort();
}

/** Of `paths`, those `commit` holds as files small enough to be data. */
function smallFilesAt(repo: string, commit: string, paths: readonly string[]): string[] {
  if (paths.length === 0) return [];
  const r = gitTry(repo, ["ls-tree", "-l", "-z", "--full-tree", commit, "--", ...paths]);
  return r.out.split("\0").flatMap((l) => {
    const m = /^\d+ blob [0-9a-f]+\s+(\d+)\t(.*)$/s.exec(l);
    return m !== null && Number(m[1]) <= JSON_AT_MOST ? [m[2]!] : [];
  });
}

/**
 * In a clone that holds only the files it has needed so far, git fetches a missing one when it is read, each by itself:
 * a copy of an old commit took minutes. This asks for all of them at once. One that cannot be fetched is left for the
 * copy to refuse.
 */
function fetchMissing(repo: string, commit: string): void {
  const promisor = /^remote\.(.+)\.promisor true$/m.exec(gitTry(repo, ["config", "--get-regexp", "^remote\\..*\\.promisor$"]).out)?.[1];
  if (promisor === undefined) return;
  const missing = gitTry(repo, ["rev-list", "--objects", "--missing=print", "--no-walk", commit, "--", "yard", ...LEFT_OUT.map((p) => `:(exclude)${p}`)]).out.split("\n").filter((l) => l.startsWith("?")).map((l) => l.slice(1));
  if (missing.length === 0) return;
  spawnSync("git", ["-c", "gc.auto=0", "-c", "maintenance.auto=false", "-c", "fetch.negotiationAlgorithm=noop", "fetch", promisor, "--no-tags", "--no-write-fetch-head", "--recurse-submodules=no", "--filter=blob:none", "--stdin"], { cwd: repo, env: GIT_ENV(), input: `${missing.join("\n")}\n`, encoding: "utf8" });
}

/**
 * The run readers mended since a build was made, by their path under the yard folder, each with words only a
 * faulty one holds. `replay.ts` refused an action the engine takes and does not list (a scry's answer), so the longest
 * runs of every build before that mend were dropped; and it looked at each state twice, which in builds of those days
 * changed some, so their hashes were not the recorded ones.
 */
const MENDED: readonly { readonly file: string; readonly faults: readonly string[] }[] = [{ file: "packages/shell/node/replay.ts", faults: ["is not legal there", "const before = e.observe(state);"] }];

/** A mended reader a build's copy could not take, with why: its own, faulty, reads there. */
export type Unmended = { readonly file: string; readonly why: string };

/**
 * Puts this tree's mended run readers in a build's copy in place of its own, where the build's has the fault and the
 * mended one fits: everything the build's exports, the mended one exports too, and every file the mended one runs is
 * there. A build with no such reader, or whose reader has no such fault, is left as it is.
 */
export function mendReaders(copy: string, live: string): { readonly mended: readonly string[]; readonly not: readonly Unmended[] } {
  const mended: string[] = [];
  const not: Unmended[] = [];
  const exported = (text: string): string[] => [...text.matchAll(/^export (?:async )?(?:function|const|let|class) (\w+)/gm)].map((m) => m[1]!);
  for (const { file, faults } of MENDED) {
    const faulty = (text: string): boolean => faults.some((f) => text.includes(f));
    const at = join(copy, file);
    const ours = join(live, file);
    if (!existsSync(at)) continue;
    const own = readFileSync(at, "utf8");
    if (!faulty(own)) continue;
    const text = existsSync(ours) ? readFileSync(ours, "utf8") : "";
    const lost = exported(own).filter((n) => !exported(text).includes(n));
    const absent = [...text.matchAll(/^import (?!type )[^"\n]*"(\.[^"]+)"/gm)].map((m) => m[1]!).filter((p) => !existsSync(join(dirname(at), p)));
    if (text === "" || faulty(text)) not.push({ file, why: "this tree has no mended one" });
    else if (lost.length > 0) not.push({ file, why: `the build's own also gives ${lost.join(", ")}` });
    else if (absent.length > 0) not.push({ file, why: `the build lacks ${absent.join(", ")}` });
    else {
      writeFileSync(at, text);
      mended.push(file);
    }
  }
  return { mended, not };
}

/** One run as the build that wrote it read it, from that build's record. */
export type ReadThere = { readonly run: string; readonly file: string; readonly result: string | null; readonly act: number | null; readonly day: number | null };

/** What a build read, by the reader it was asked to run. */
export type OnBuildOf<T extends { readonly file: string }> = {
  readonly commit: string;
  /** Read on the commit's build: its own reader's record, run by run (each `file` as `shown` gives it). */
  readonly read: readonly T[];
  /** The files it was given that it did not read, each with why. */
  readonly refused: readonly { readonly file: string; readonly reason: string }[];
  /** That build's report, as its reader printed it. */
  readonly text: string;
};

export type OnBuild = OnBuildOf<ReadThere>;

/**
 * A reader a build runs on the runs it is given: a `yard` command of that build. `needs` is the file a build must hold
 * to have it; `args` its arguments, given the folder of runs and the folder it writes to; `collect` what it read, from
 * what it wrote, each item naming the file it came from.
 */
export type BuildReader<T extends { readonly file: string }> = {
  readonly needs: string;
  readonly name: string;
  readonly args: (given: string, out: string) => readonly string[];
  readonly collect: (out: string) => readonly T[];
};

export type OnBuildOptions = {
  readonly repo: string;
  readonly commit: string;
  readonly gameId: string;
  /** The run files, absolute. */
  readonly files: readonly string[];
  /** How a file is shown in what this writes (relative, never an account's home). */
  readonly shown: (file: string) => string;
  readonly players: readonly string[];
  readonly workers: number;
  /** The yard folder whose installed modules a build's packages borrow for what is not theirs. */
  readonly yard: string;
  readonly volume?: Volume;
  readonly floor?: number;
  /** Where the scratch folder is made (default: the system's temp folder). */
  readonly scratch?: string;
  readonly timeoutMs?: number;
};

const refuseAll = <T extends { readonly file: string }>(o: OnBuildOptions, reason: string, text = ""): OnBuildOf<T> => ({ commit: o.commit, read: [], refused: o.files.map((f) => ({ file: o.shown(f), reason })), text });

/** `yard owner-runs` as a build's reader (the people's runs, one by one, with the players and no lab). */
export function ownerRunsReader(o: Pick<OnBuildOptions, "gameId" | "players" | "workers">): BuildReader<ReadThere> {
  return {
    needs: "harness/cmd/owner-runs.ts",
    name: "the run reader (harness/cmd/owner-runs.ts)",
    args: (given, out) => ["owner-runs", "--game", o.gameId, "--from", given, "--players", o.players.join(","), "--lab", "none", "--workers", String(o.workers), "--runs", out],
    collect: (out) => {
      const recordFile = join(out, o.gameId, "players", "owner-runs.json");
      const rec = existsSync(recordFile) ? (JSON.parse(readFileSync(recordFile, "utf8")) as { runs?: { run: string; file: string; result?: string; act?: number; day?: number }[] }) : { runs: [] };
      return (rec.runs ?? []).map((x) => ({ run: x.run, file: x.file, result: x.result ?? null, act: x.act ?? null, day: x.day ?? null }));
    },
  };
}

/**
 * Each package of the copy gets its own `node_modules`: a workspace package (`@yard/x`) links to the copy's own, so
 * the build runs its own engine; anything else links to what the live yard folder installed. A link that leads nowhere
 * (a kept copy outlives the checkout it borrowed from) is made again.
 */
export function linkModules(copy: string, live: string): void {
  const own = new Set(existsSync(join(copy, "packages")) ? readdirSync(join(copy, "packages")) : []);
  const pkgDirs = [...[...own].map((p) => join(copy, "packages", p)), join(copy, "harness"), join(copy, "tools"), copy].filter((d) => existsSync(join(d, "package.json")));
  for (const dir of pkgDirs) {
    const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    for (const dep of Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })) {
      const at = join(dir, "node_modules", dep);
      if (existsSync(at)) continue;
      const ws = /^@yard\/(.+)$/.exec(dep);
      const target = ws !== null && own.has(ws[1]!) ? join(copy, "packages", ws[1]!) : [join(live, relative(copy, dir), "node_modules", dep), join(live, "node_modules", dep)].find((p) => existsSync(p));
      if (target === undefined) continue;
      mkdirSync(dirname(at), { recursive: true });
      rmSync(at, { force: true });
      try {
        symlinkSync(ws !== null && own.has(ws[1]!) ? relative(dirname(at), target) : realpathSync(target), at);
      } catch (e) {
        // Two commands linking one copy at once: the other's link is the same.
        if (!existsSync(at)) throw e;
      }
    }
  }
}

/** Runs a command to its end, or stops it at the limit. */
function runFor(cmd: string, args: readonly string[], cwd: string, env: NodeJS.ProcessEnv, limitMs: number): Promise<{ readonly code: number | null; readonly out: string; readonly err: string; readonly hung: boolean }> {
  return new Promise((done) => {
    const p = spawn(cmd, [...args], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    let err = "";
    let hung = false;
    p.stdout.on("data", (b: Buffer) => void (out += b.toString("utf8")));
    p.stderr.on("data", (b: Buffer) => void (err += b.toString("utf8")));
    const timer = setTimeout(() => {
      hung = true;
      p.kill("SIGKILL");
    }, limitMs);
    p.on("close", (code) => {
      clearTimeout(timer);
      done({ code, out, err, hung });
    });
  });
}

/** Reads `files` on `commit`'s build with `yard owner-runs` (ownerRunsReader). */
export function readOnBuild(o: OnBuildOptions): Promise<OnBuild> {
  return runOnBuild(o, ownerRunsReader(o));
}

/** A scratch copy of a commit's yard folder, its packages linked; `remove` deletes it. */
export type BuildCopy = { readonly root: string; readonly yard: string; remove(): void };

/** Unpacks `paths` of `commit` under `root`; why not, or null when they are there. */
function unpack(repo: string, commit: string, root: string, paths: readonly string[]): string | null {
  const tar = join(root, "build.tar");
  // The art store's filters are turned off: a picture stays the small pointer git holds, and nothing is fetched.
  const a = spawnSync("git", ["-c", "filter.lfs.smudge=", "-c", "filter.lfs.process=", "-c", "filter.lfs.required=false", "archive", "--format=tar", "-o", tar, commit, "--", ...paths], { cwd: repo, env: GIT_ENV(), encoding: "utf8" });
  if (a.status !== 0) return `its build's commit ${commit} could not be copied out: ${(a.stderr ?? "").trim().split("\n").pop()}`;
  const x = spawnSync("tar", ["-xf", tar, "-C", root], { encoding: "utf8" });
  rmSync(tar, { force: true });
  return x.status === 0 ? null : `the copy of ${commit} could not be unpacked: ${(x.stderr ?? "").trim().split("\n").pop()}`;
}

/**
 * A scratch copy of `commit`'s yard folder, its packages linked to each other and to the live yard folder's modules,
 * or why there is none: a commit this repository does not hold, a copy the disk plan's floor does not leave room for, a
 * copy that cannot be made. The caller removes it.
 */
export function copyBuild(o: Pick<OnBuildOptions, "repo" | "commit" | "yard" | "scratch" | "volume" | "floor">): BuildCopy | { readonly why: string } {
  if (!holdsCommit(o.repo, o.commit)) return { why: `its build's commit ${o.commit} cannot be found in this repository` };
  const bytes = copyBytes(o.repo, o.commit);
  const base = o.scratch ?? tmpdir();
  mkdirSync(base, { recursive: true });
  // An older build's tools compare the path they were called by with their own real one: through a link they do nothing.
  const under = realpathSync(base);
  const fit = fits(o.volume ?? realVolume(base), bytes, `a scratch copy of ${o.commit}`, o.floor ?? floorBytes());
  if (!fit.ok) return { why: `not read on its build: ${fit.lines.join("; ")}` };
  const root = tempDir(`yard-build-${o.commit.slice(0, 12)}-`, { under });
  const remove = () => removeDir(root);
  fetchMissing(o.repo, o.commit);
  const why = unpack(o.repo, o.commit, root, ["yard", ...LEFT_OUT.map((p) => `:(exclude)${p}`)]);
  if (why !== null) {
    remove();
    return { why };
  }
  const data = smallFilesAt(o.repo, o.commit, jsonNamedOutside(root));
  if (data.length > 0) unpack(o.repo, o.commit, root, data);
  const copy = join(root, "yard");
  linkModules(copy, o.yard);
  return { root, yard: copy, remove };
}

/** Runs `reader` on `files` on `commit`'s build in a scratch copy of it, which is removed after, whatever happens. */
export async function runOnBuild<T extends { readonly file: string }>(o: OnBuildOptions, reader: BuildReader<T>): Promise<OnBuildOf<T>> {
  const made = copyBuild(o);
  if ("why" in made) return refuseAll(o, made.why);
  const { root, yard: copy } = made;
  try {
    if (!existsSync(join(copy, reader.needs))) return refuseAll(o, `its build, ${o.commit}, is older than ${reader.name}, so nothing there can read it`);
    const { not } = mendReaders(copy, o.yard);
    const given = join(root, "runs-given");
    mkdirSync(given);
    const named = new Map<string, string>();
    for (const f of o.files) {
      copyFileSync(f, join(given, basename(f)));
      named.set(basename(f), f);
    }
    const out = join(root, "record");
    const env = { ...process.env };
    delete env["YARD_HUMAN_RUNS"];
    const r = await runFor(process.execPath, ["harness/bin/yard.ts", ...reader.args(given, out)], copy, env, o.timeoutMs ?? 30 * 60_000);
    // Paths in that build's report are its scratch copy's: each run is shown as the file it came from.
    const text = [...named].reduce((t, [b, f]) => t.split(relative(copy, join(given, b))).join(o.shown(f)).split(join(given, b)).join(o.shown(f)), `${r.out}${r.err}`).split(root).join(`<build ${o.commit}>`).trim();
    if (r.hung || r.code !== 0) return refuseAll(o, `its build, ${o.commit}, could not read it (${r.hung ? "its reader ran past its time" : `its reader exited ${r.code}`}): ${text.split("\n").slice(-2).join(" ")}`, text);
    const read: T[] = reader.collect(out).map((x) => ({ ...x, file: o.shown(named.get(basename(x.file)) ?? x.file) }));
    const readFiles = new Set(read.map((x) => x.file));
    // That build's report names each run it refused, by its file's name, with why in brackets ("r-x.jsonl (why); ..."):
    // the why is carried, so the reader's list says it.
    const why = (f: string): string | null => {
      const at = text.indexOf(`${basename(f)} (`);
      if (at < 0) return null;
      const rest = text.slice(at + basename(f).length + 2);
      const end = rest.search(/\)(; |\n|$)/);
      return (end < 0 ? rest : rest.slice(0, end)).trim() || null;
    };
    const refused = o.files
      .filter((f) => !readFiles.has(o.shown(f)))
      .map((f) => ({ file: o.shown(f), reason: `its build, ${o.commit}, refused it too${why(f) === null ? ", and its report does not say why" : `: ${why(f)}`}${not.map((n) => `; read with its own ${n.file}, not the mended one (${n.why})`).join("")}` }));
    return { commit: o.commit, read, refused, text };
  } finally {
    made.remove();
  }
}
