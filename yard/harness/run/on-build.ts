// A person's run read on the build that wrote it (DESIGN 4.6; HA). A run log names the build that wrote it: its
// commit, its content's hash, its schema. A build whose content moved since cannot replay it, so `yard owner-runs`
// refused the owner's first two recorded runs, and the maintainer had to check the commit out by hand. This does it:
// the commit's yard folder is copied out of git into a scratch folder (only the code: no art, notes, runs or
// playtests), the build's own packages are linked to each other there, its own `yard owner-runs` reads the runs, and
// the folder is removed. Nothing is written to the repository: `git archive` reads it.
//
// Refused before anything is written: a commit this repository does not hold, and a copy the disk plan's floor does
// not leave room for. A build too old to have the reader says so.

import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative } from "node:path";
import { type Volume, fits, floorBytes, realVolume } from "./disk.ts";
import { GIT_ENV, gitTry } from "./lanes.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";

/** The commit a run's build names: "096dab53-dirty" was built from 096dab53 with changes not committed. */
export function commitOf(build: string | null): { readonly commit: string; readonly dirty: boolean } | null {
  if (build === null || !/^[0-9a-f]{7,40}(-dirty)?$/.test(build)) return null;
  return { commit: build.replace(/-dirty$/, ""), dirty: build.endsWith("-dirty") };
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

/**
 * A scratch copy of `commit`'s yard folder, its packages linked to each other and to the live yard folder's modules,
 * or why there is none: a commit this repository does not hold, a copy the disk plan's floor does not leave room for, a
 * copy that cannot be made. The caller removes it.
 */
export function copyBuild(o: Pick<OnBuildOptions, "repo" | "commit" | "yard" | "scratch" | "volume" | "floor">): BuildCopy | { readonly why: string } {
  if (gitTry(o.repo, ["cat-file", "-e", `${o.commit}^{commit}`]).code !== 0) return { why: `its build's commit ${o.commit} cannot be found in this repository` };
  const bytes = copyBytes(o.repo, o.commit);
  const base = o.scratch ?? tmpdir();
  mkdirSync(base, { recursive: true });
  const fit = fits(o.volume ?? realVolume(base), bytes, `a scratch copy of ${o.commit}`, o.floor ?? floorBytes());
  if (!fit.ok) return { why: `not read on its build: ${fit.lines.join("; ")}` };
  const root = tempDir(`yard-build-${o.commit.slice(0, 12)}-`, { under: base });
  const remove = () => removeDir(root);
  const tar = join(root, "build.tar");
  const pathspecs = ["yard", ...LEFT_OUT.map((p) => `:(exclude)${p}`)];
  // The art store's filters are turned off: a picture stays the small pointer git holds, and nothing is fetched.
  const a = spawnSync("git", ["-c", "filter.lfs.smudge=", "-c", "filter.lfs.process=", "-c", "filter.lfs.required=false", "archive", "--format=tar", "-o", tar, o.commit, "--", ...pathspecs], { cwd: o.repo, env: GIT_ENV(), encoding: "utf8" });
  if (a.status !== 0) {
    remove();
    return { why: `its build's commit ${o.commit} could not be copied out: ${(a.stderr ?? "").trim().split("\n").pop()}` };
  }
  const x = spawnSync("tar", ["-xf", tar, "-C", root], { encoding: "utf8" });
  rmSync(tar, { force: true });
  if (x.status !== 0) {
    remove();
    return { why: `the copy of ${o.commit} could not be unpacked: ${(x.stderr ?? "").trim().split("\n").pop()}` };
  }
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
      .map((f) => ({ file: o.shown(f), reason: `its build, ${o.commit}, refused it too${why(f) === null ? ", and its report does not say why" : `: ${why(f)}`}` }));
    return { commit: o.commit, read, refused, text };
  } finally {
    made.remove();
  }
}
