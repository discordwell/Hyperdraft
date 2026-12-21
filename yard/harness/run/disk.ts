// The disk plan (DESIGN 2.5 "Disk", 2.3 "Sim output is pruned ... by the disk plan", 2.4's kept builds).
//
// This volume had about 12 GB free on 2026-12-07, and a lane's full checkout carries 2.7 GB of tracked art. So:
//
//   - The plan. What a game will write: its pictures (each held twice, in the tree and in the art store), the kept
//     builds, its four lanes' checkouts and modules at most, sim output. A new game does not start, and a lane is not
//     made (run/game-lanes.ts, at the game's first stage that needs it), unless the volume holds what it will write
//     plus the floor (`disk.floor`, 5 GiB†). A job checks the floor before it starts and before every chunk.
//   - Sparse lanes. A game's lane holds `yard/` and `docs/yard/`, and its graphics lane the game's own art run.
//   - Pruning by rule, never by hand: a job's chunks keep the last two rounds of each stage; the play copy keeps three
//     kinds of build (the last stop's, the latest, any a run in progress started on); a cache keeps what was written
//     within its age.
//   - The temp sweep. A temp folder of ours goes with its test file or its process (packages/tmp); one a process
//     killed outside any test run left stays. The sweep finds the prefixes the repository's code gives `mkdtemp` and
//     packages/tmp, and removes the folders of those prefixes older than a stated age, and only those, and only
//     directly inside the OS temp folder.
//
// A volume is read through `Volume`, so a test can give a small made-up one: `testVolume(root, bytes)` is a volume
// of that size whose used space is what lies under `root`.

import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, rmSync, statfsSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { basename, join, relative, resolve, sep } from "node:path";
import { type Lane, stageOf } from "../graph.ts";
import { LIMITS } from "../targets.ts";
import { GIT_ENV, git, gitTry, refuseNever, sha } from "./lanes.ts";

export const GiB = 1024 ** 3;
export const MB = 1e6;

export const bytesText = (n: number): string => (Math.abs(n) >= 1e9 ? `${(n / GiB).toFixed(1)} GiB` : Math.abs(n) >= MB ? `${Math.round(n / MB)} MB` : `${Math.round(n / 1000)} kB`);

/** The floor a run keeps free above its plan (2.5). */
export const floorBytes = (): number => LIMITS["disk.floor"].value * GiB;

// ---- volumes -------------------------------------------------------------------------------------------------------

export type Volume = { readonly what: string; free(): number };

/** The volume that holds `path`: its space free to this user. */
export function realVolume(path: string): Volume {
  return {
    what: "this volume",
    free: () => {
      const s = statfsSync(path);
      return s.bavail * s.bsize;
    },
  };
}

/** A made-up volume of `bytes`, whose used space is everything under `root`. For tests only. */
export function testVolume(root: string, bytes: number): Volume {
  return { what: `a made-up volume of ${bytesText(bytes)}`, free: () => bytes - duBytes(root) };
}

/**
 * The volume for `path`. `YARD_TEST_VOLUME_BYTES` and `YARD_TEST_VOLUME_ROOT` together make it a made-up volume (a
 * test drives a command through them); otherwise the real one.
 */
export function volumeAt(path: string, env: NodeJS.ProcessEnv = process.env): Volume {
  const bytes = Number(env["YARD_TEST_VOLUME_BYTES"] ?? "");
  const root = env["YARD_TEST_VOLUME_ROOT"];
  return Number.isFinite(bytes) && bytes > 0 && root ? testVolume(root, bytes) : realVolume(path);
}

/** The bytes of the files under `path` (their sizes; links are not followed). */
export function duBytes(path: string): number {
  let st;
  try {
    st = lstatSync(path);
  } catch {
    return 0;
  }
  if (!st.isDirectory()) return st.size;
  let n = 0;
  let names: string[];
  try {
    names = readdirSync(path);
  } catch {
    return 0;
  }
  for (const e of names) n += duBytes(join(path, e));
  return n;
}

export type Fit = { readonly ok: boolean; readonly free: number; readonly need: number; readonly lines: readonly string[] };

/** Whether `volume` holds `bytes` more and the floor above them. */
export function fits(volume: Volume, bytes: number, what: string, floor = floorBytes()): Fit {
  const free = volume.free();
  const need = bytes + floor;
  const ok = free >= need;
  const line = `${what}: ${bytesText(bytes)} and the floor of ${bytesText(floor)} need ${bytesText(need)}; ${volume.what} has ${bytesText(free)} free`;
  return { ok, free, need, lines: [ok ? line : `${line}: refused, ${bytesText(need - free)} short`] };
}

// ---- the plan --------------------------------------------------------------------------------------------------------

export type PlanItem = { readonly what: string; readonly bytes: number; readonly how: string };
export type DiskPlan = { readonly game: string; readonly items: readonly PlanItem[]; readonly total: number; readonly floor: number };

/** What the plan is counted from. Each figure says where it came from (`how`). */
export type PlanInputs = {
  /** Pictures the art plan counts (7.2). */
  readonly pictures: number;
  /** The art run's bytes for one finished picture: the run's whole folder (raw, styles, reviews) over its finals. */
  readonly bytesPerPicture: number;
  /** One client build (2.4: 45 to 91 MB). */
  readonly buildBytes: number;
  /** A sparse lane's checkout, without the art run. */
  readonly laneCheckout: number;
  /** One worktree's modules (an upper bound: pnpm clones share blocks). */
  readonly laneModules: number;
  /** Lanes that hold the art run (the graphics lane). */
  readonly artLanes: number;
  /** Sim output kept: the last two rounds of every job's chunks. */
  readonly simOutput: number;
  readonly how: Readonly<Partial<Record<keyof Omit<PlanInputs, "how">, string>>>;
};

/** The builds the play copy keeps (2.4): the last stop's, the latest, and one a run in progress started on. */
export const KEPT_BUILDS = 3;

export function planFor(game: string, i: PlanInputs): DiskPlan {
  const art = i.pictures * i.bytesPerPicture;
  const items: PlanItem[] = [
    { what: `the pictures, ${i.pictures} of them, held twice (the tree and the art store)`, bytes: 2 * art, how: i.how.bytesPerPicture ?? `${bytesText(i.bytesPerPicture)} a picture` },
    { what: `the art run in ${i.artLanes} lane${i.artLanes === 1 ? "" : "s"} that hold${i.artLanes === 1 ? "s" : ""} it`, bytes: i.artLanes * art, how: "the same run, checked out" },
    { what: `the kept builds, ${KEPT_BUILDS} of them`, bytes: KEPT_BUILDS * i.buildBytes, how: i.how.buildBytes ?? `${bytesText(i.buildBytes)} a build` },
    { what: "its four lanes' checkouts at most, sparse, each made when its first stage needs it", bytes: 4 * i.laneCheckout, how: i.how.laneCheckout ?? `${bytesText(i.laneCheckout)} a lane` },
    { what: "its four lanes' modules at most", bytes: 4 * i.laneModules, how: i.how.laneModules ?? `${bytesText(i.laneModules)} a lane, at most` },
    { what: "sim output, the last two rounds of every job", bytes: i.simOutput, how: i.how.simOutput ?? "estimate" },
  ];
  return { game, items, total: items.reduce((a, x) => a + x.bytes, 0), floor: floorBytes() };
}

export function planLines(p: DiskPlan): readonly string[] {
  return [`the disk plan for ${p.game}:`, ...p.items.map((x) => `  ${bytesText(x.bytes).padStart(9)}  ${x.what} (${x.how})`), `  ${bytesText(p.total).padStart(9)}  in all, and the floor of ${bytesText(p.floor)} above it`];
}

/** `yard new`'s refusal (2.5): the run does not start under its plan plus the floor. */
export const planFits = (p: DiskPlan, volume: Volume): Fit => fits(volume, p.total, `${p.game}'s disk plan`, p.floor);

/** The tracked bytes under `paths` at `rev`, with an LFS pointer counted at the size of the file it points to. */
export function trackedBytes(repo: string, rev: string, paths: readonly string[]): number {
  const out = git(repo, ["ls-tree", "-r", "-l", "--full-tree", rev, "--", ...paths]);
  let n = 0;
  const small: string[] = [];
  for (const l of out.split("\n")) {
    const m = /^\d+ blob ([0-9a-f]+)\s+(\d+)\t/.exec(l);
    if (m === null) continue;
    const size = Number(m[2]);
    if (size < 200) small.push(m[1]!);
    else n += size;
  }
  if (small.length > 0) {
    // One `cat-file --batch` for every small blob: "<id> blob <size>\n<contents>\n" each.
    refuseNever(["cat-file", "--batch"]);
    const r = spawnSync("git", ["cat-file", "--batch"], { cwd: repo, input: `${small.join("\n")}\n`, maxBuffer: 1 << 28, env: GIT_ENV() });
    const buf = r.stdout ?? Buffer.alloc(0);
    for (let at = 0; at < buf.length; ) {
      const nl = buf.indexOf(10, at);
      if (nl < 0) break;
      const size = Number(buf.subarray(at, nl).toString("utf8").split(" ")[2] ?? 0);
      const text = buf.subarray(nl + 1, nl + 1 + size).toString("utf8");
      const lfs = /^version https:\/\/git-lfs[^\n]*\n(?:[^\n]*\n)*?size (\d+)/.exec(text);
      n += lfs ? Number(lfs[1]) : size;
      at = nl + 1 + size + 1;
    }
  }
  return n;
}

/** The plan's inputs measured from this repository where they can be, the rest from the first game's figures. */
export function measuredInputs(repo: string, game: string, o: { readonly pictures?: number; readonly artRun?: string | null; readonly runs?: string } = {}): PlanInputs {
  const how: Record<string, string> = {};
  // Four Dollars, 2026-12-07: art-runs/yard-noir held 4.06 GB for 458 finished pictures in final/B.
  let bytesPerPicture = 4.06e9 / 458;
  let pictures = o.pictures ?? 458;
  how["bytesPerPicture"] = "Four Dollars' art run: 4.06 GB for 458 finished pictures";
  const art = o.artRun ?? null;
  if (art !== null && existsSync(join(art, "final"))) {
    const finals = readdirSync(join(art, "final")).map((d) => join(art, "final", d)).filter((d) => lstatSync(d).isDirectory());
    const count = Math.max(0, ...finals.map((d) => readdirSync(d).filter((f) => /\.(webp|png|jpe?g)$/i.test(f)).length));
    if (count > 0) {
      bytesPerPicture = duBytes(art) / count;
      if (o.pictures === undefined) pictures = count;
      how["bytesPerPicture"] = `measured: the art run's ${bytesText(duBytes(art))} over ${count} finished pictures`;
    }
  }
  const dist = join(repo, "yard", "packages", "client", "dist");
  const buildBytes = existsSync(dist) ? duBytes(dist) : 91 * MB;
  how["buildBytes"] = existsSync(dist) ? "measured: packages/client/dist" : "DESIGN 2.4's largest build";
  const head = sha(repo, "HEAD") ?? "HEAD";
  const laneCheckout = trackedBytes(repo, head, LANE_PATHS);
  how["laneCheckout"] = `measured: tracked bytes under ${LANE_PATHS.join(", ")}`;
  const mods = join(repo, "yard", "node_modules");
  const laneModules = existsSync(mods) ? duBytes(mods) : 350 * MB;
  how["laneModules"] = existsSync(mods) ? "measured: yard/node_modules, counted whole" : "estimate";
  const jobs = o.runs ? join(o.runs, game, "jobs") : null;
  const simOutput = jobs !== null && existsSync(jobs) ? Math.max(duBytes(jobs), 50 * MB) : 50 * MB;
  how["simOutput"] = jobs !== null && existsSync(jobs) ? "measured, at least 50 MB" : "estimate: 50 MB";
  return { pictures, bytesPerPicture, buildBytes, laneCheckout, laneModules, artLanes: 1, simOutput, how };
}

// ---- sparse lanes ----------------------------------------------------------------------------------------------------

/** What every lane holds (cone mode): the yard and its documents. Everything else of the repository stays out. */
export const LANE_PATHS: readonly string[] = ["yard", "docs/yard"];

/** A stage needs the art run when it works in the graphics lane or runs an art batch. */
export function stageNeedsArt(stage: string): boolean {
  if (stage.startsWith("harness:")) return false;
  const s = stageOf(stage);
  return s.lanes.includes("graphics" as Lane) || s.work.includes("art-batch");
}

/** The cones a lane holds while `stage` holds it: the lane paths, and the game's art run when the stage needs it. */
export function laneCones(stage: string | null, artRun: string): readonly string[] {
  return stage !== null && stageNeedsArt(stage) ? [...LANE_PATHS, artRun] : LANE_PATHS;
}

/**
 * Makes a lane: a worktree at `rev` that holds only `cones`. Refused, with nothing made, when the volume does not hold
 * the lane's tracked bytes and its modules plus the floor.
 */
export function makeSparseLane(repo: string, path: string, rev: string, o: { readonly cones?: readonly string[]; readonly volume?: Volume; readonly modules?: number; readonly floor?: number } = {}): Fit {
  const cones = o.cones ?? LANE_PATHS;
  const bytes = trackedBytes(repo, rev, cones) + (o.modules ?? 0);
  const fit = fits(o.volume ?? realVolume(repo), bytes, `the lane at ${basename(path)}`, o.floor ?? floorBytes());
  if (!fit.ok) return fit;
  git(repo, ["worktree", "add", "--no-checkout", "--detach", path, rev]);
  git(path, ["sparse-checkout", "set", "--cone", ...cones]);
  git(path, ["checkout", "--detach", rev]);
  return fit;
}

/** Sets the cones a lane holds (a stage that needs art adds the art run; the next stage without it drops it).
 * Adding is refused when the volume does not hold what it adds plus the floor. */
export function setLaneCones(worktree: string, cones: readonly string[], o: { readonly volume?: Volume; readonly floor?: number } = {}): Fit {
  const now = gitTry(worktree, ["sparse-checkout", "list"]).out.split("\n").filter(Boolean);
  const added = cones.filter((c) => !now.includes(c));
  const bytes = added.length === 0 ? 0 : trackedBytes(worktree, "HEAD", added);
  const fit = fits(o.volume ?? realVolume(worktree), bytes, `the cones ${added.join(", ") || "(none added)"}`, o.floor ?? floorBytes());
  if (!fit.ok) return fit;
  git(worktree, ["sparse-checkout", "set", "--cone", ...cones]);
  return fit;
}

// ---- pruning by rule -------------------------------------------------------------------------------------------------

export type Pruned = { readonly removed: readonly { readonly path: string; readonly bytes: number }[]; readonly kept: readonly string[]; readonly lines: readonly string[] };

function remove(paths: readonly string[], dryRun: boolean): { path: string; bytes: number }[] {
  return paths.map((p) => {
    const bytes = duBytes(p);
    if (!dryRun) rmSync(p, { recursive: true, force: true });
    return { path: p, bytes };
  });
}

/** Sim output (2.3): a job's chunks under `<jobs>/<stage>/r<n>/` keep the last `keep` rounds of each stage. */
export function pruneRounds(jobs: string, o: { readonly keep?: number; readonly dryRun?: boolean } = {}): Pruned {
  const keep = o.keep ?? 2;
  const doomed: string[] = [];
  const kept: string[] = [];
  if (existsSync(jobs))
    for (const stage of readdirSync(jobs)) {
      const dir = join(jobs, stage);
      if (!lstatSync(dir).isDirectory()) continue;
      const rounds = readdirSync(dir)
        .map((r) => ({ r, n: /^r(\d+)$/.exec(r) }))
        .filter((x): x is { r: string; n: RegExpExecArray } => x.n !== null)
        .sort((a, b) => Number(b.n[1]) - Number(a.n[1]));
      rounds.slice(0, keep).forEach((x) => kept.push(join(dir, x.r)));
      rounds.slice(keep).forEach((x) => doomed.push(join(dir, x.r)));
    }
  const removed = remove(doomed, o.dryRun ?? false);
  return { removed, kept, lines: summary("sim output", removed, kept, o.dryRun ?? false, jobs) };
}

/**
 * The play copy's builds (2.4), under `<builds>/<commit>/`: kept are the build `latest` links to, the one `stop` names
 * (the last stop's), and every build a run in progress names in `runs/<id>.json` (`{"build": "<commit>"}`). Any other
 * build is removed. This is the layout the play server (N4b) writes.
 */
export function buildsToKeep(builds: string): ReadonlyMap<string, string> {
  const keep = new Map<string, string>();
  const latest = join(builds, "latest");
  if (existsSync(latest) && lstatSync(latest).isSymbolicLink()) keep.set(basename(readlinkSync(latest)), "latest");
  const stop = join(builds, "stop");
  if (existsSync(stop)) {
    const c = readFileSync(stop, "utf8").trim();
    if (c !== "") keep.set(c, keep.has(c) ? `${keep.get(c)}, the last stop's` : "the last stop's");
  }
  const runs = join(builds, "runs");
  if (existsSync(runs))
    for (const f of readdirSync(runs).filter((x) => x.endsWith(".json"))) {
      try {
        const b = (JSON.parse(readFileSync(join(runs, f), "utf8")) as { build?: unknown }).build;
        if (typeof b === "string" && b !== "") keep.set(b, keep.has(b) ? `${keep.get(b)}, a run in progress` : "a run in progress");
      } catch {
        // a run file half written: its build is kept by the next prune that reads it
      }
    }
  return keep;
}

export const BUILD_NAME = /^[0-9a-f]{7,40}$/;

export function pruneBuilds(builds: string, o: { readonly dryRun?: boolean } = {}): Pruned {
  const keep = buildsToKeep(builds);
  const doomed: string[] = [];
  const kept: string[] = [];
  if (existsSync(builds))
    for (const name of readdirSync(builds)) {
      const p = join(builds, name);
      if (!BUILD_NAME.test(name) || !lstatSync(p).isDirectory()) continue;
      (keep.has(name) ? kept : doomed).push(p);
    }
  const removed = remove(doomed, o.dryRun ?? false);
  return { removed, kept, lines: [...summary("builds", removed, kept, o.dryRun ?? false, builds), ...kept.map((k) => `  kept ${basename(k)}: ${keep.get(basename(k))}`)] };
}

/** A cache keeps the files written within `maxAgeMs`; older files go (the facts cache's old keys, S1's open item). */
export function pruneByAge(dir: string, maxAgeMs: number, o: { readonly dryRun?: boolean; readonly now?: number } = {}): Pruned {
  const cut = (o.now ?? Date.now()) - maxAgeMs;
  const doomed: string[] = [];
  const kept: string[] = [];
  if (existsSync(dir))
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      (lstatSync(p).mtimeMs < cut ? doomed : kept).push(p);
    }
  const removed = remove(doomed, o.dryRun ?? false);
  return { removed, kept, lines: summary(`files older than ${Math.round(maxAgeMs / 86_400_000)} days`, removed, kept, o.dryRun ?? false, dir) };
}

function summary(what: string, removed: readonly { path: string; bytes: number }[], kept: readonly string[], dryRun: boolean, where: string): string[] {
  const b = removed.reduce((a, r) => a + r.bytes, 0);
  return [`${what} in ${plainPath(where)}: ${dryRun ? "would remove" : "removed"} ${removed.length} (${bytesText(b)}), kept ${kept.length}`, ...removed.map((r) => `  ${dryRun ? "would remove" : "removed"} ${plainPath(r.path)} (${bytesText(r.bytes)})`)];
}

/** A path as it may be printed: the home folder as `~`. */
export const plainPath = (p: string): string => p.split(homedir()).join("~");

// ---- the temp sweep --------------------------------------------------------------------------------------------------

/** One prefix the repository's code hands to `mkdtemp` in the OS temp folder, and the files that do. */
export type Prefix = { readonly prefix: string; readonly files: readonly string[]; readonly suffix: RegExp };

const NODE_SUFFIX = /^[A-Za-z0-9]{6}$/; // Node's mkdtemp
const PY_SUFFIX = /^[a-z0-9_]{8}$/; // Python's tempfile.mkdtemp

const SKIP_DIRS = new Set(["node_modules", "dist", ".cache", "out", "notes", ".git", "public", "play-build", "test-results", "playwright-report"]);

/**
 * Every prefix the code under `root` gives a temp folder: `mkdtemp(join(tmpdir(), "<p>"))`, packages/tmp's
 * `testDir("<p>")`, `tempDir("<p>")` and `makeDir("<p>")`, and Python's `mkdtemp(prefix="<p>")`.
 */
export function suitePrefixes(root: string): readonly Prefix[] {
  const found = new Map<string, { files: Set<string>; suffix: RegExp }>();
  const node = /mkdtemp(?:Sync)?\(\s*(?:path\.)?join\(\s*(?:os\.)?tmpdir\(\)\s*,\s*(["'`])([A-Za-z0-9._-]+)\1\s*\)/g;
  const helper = /\b(?:testDir|tempDir|makeDir)\(\s*(["'`])([A-Za-z0-9._-]+)\1\s*[),]/g;
  const py = /mkdtemp\(\s*prefix\s*=\s*(["'])([A-Za-z0-9._-]+)\1/g;
  const walk = (d: string): void => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name)) walk(join(d, e.name));
        continue;
      }
      if (!/\.(ts|tsx|js|mjs|py)$/.test(e.name)) continue;
      const file = join(d, e.name);
      const text = readFileSync(file, "utf8");
      for (const [re, suffix] of [
        [node, NODE_SUFFIX],
        [helper, NODE_SUFFIX],
        [py, PY_SUFFIX],
      ] as const)
        for (const m of text.matchAll(re)) {
          const p = m[2]!;
          const f = found.get(p) ?? { files: new Set<string>(), suffix };
          f.files.add(relative(root, file));
          found.set(p, f);
        }
    }
  };
  walk(root);
  return [...found.entries()].map(([prefix, f]) => ({ prefix, files: [...f.files].sort(), suffix: f.suffix })).sort((a, b) => b.prefix.length - a.prefix.length);
}

export type SweepRow = { readonly prefix: string; readonly files: readonly string[]; readonly count: number; readonly bytes: number; readonly oldest: number | null };
export type Sweep = { readonly rows: readonly SweepRow[]; readonly removed: number; readonly bytes: number; readonly lines: readonly string[] };

/**
 * The folders directly inside `tmp` that this suite left: a known prefix and its suffix exactly, older than
 * `olderThanMs` by their own time. A prefix that does not start with `yard` is shared with the world, so its folder
 * counts only when every name in it appears in the file that made it. Nothing outside `tmp` is ever removed.
 */
export function sweepTemp(o: { readonly root: string; readonly olderThanMs: number; readonly tmp?: string; readonly dryRun?: boolean; readonly now?: number }): Sweep {
  const tmp = realpathSync(o.tmp ?? tmpdir());
  const prefixes = suitePrefixes(o.root);
  const cut = (o.now ?? Date.now()) - o.olderThanMs;
  const texts = new Map<string, string>();
  const textOf = (f: string): string => {
    let t = texts.get(f);
    if (t === undefined) texts.set(f, (t = readFileSync(join(o.root, f), "utf8")));
    return t;
  };
  const rows = new Map<string, { count: number; bytes: number; oldest: number | null }>();
  let removed = 0;
  let bytes = 0;
  for (const name of readdirSync(tmp)) {
    const pre = prefixes.find((p) => name.startsWith(p.prefix) && p.suffix.test(name.slice(p.prefix.length)));
    if (pre === undefined) continue;
    const path = join(tmp, name);
    let st;
    try {
      st = lstatSync(path);
    } catch {
      continue;
    }
    if (!st.isDirectory() || st.mtimeMs >= cut) continue;
    if (!pre.prefix.startsWith("yard")) {
      const inside = readdirSync(path);
      if (inside.length === 0 || !inside.every((e) => pre.files.some((f) => textOf(f).includes(e)))) continue;
    }
    // Directly inside the temp folder, by its real path: nothing else is ever removed.
    if (resolve(realpathSync(path), "..") !== tmp || !realpathSync(path).startsWith(tmp + sep)) continue;
    const b = duBytes(path);
    if (!o.dryRun) rmSync(path, { recursive: true, force: true });
    const r = rows.get(pre.prefix) ?? { count: 0, bytes: 0, oldest: null };
    r.count++;
    r.bytes += b;
    r.oldest = r.oldest === null ? st.mtimeMs : Math.min(r.oldest, st.mtimeMs);
    rows.set(pre.prefix, r);
    removed++;
    bytes += b;
  }
  const out: SweepRow[] = prefixes.filter((p) => rows.has(p.prefix)).map((p) => ({ prefix: p.prefix, files: p.files, ...rows.get(p.prefix)! })).sort((a, b) => b.count - a.count);
  const age = (ms: number | null): string => (ms === null ? "" : `, oldest ${Math.round(((o.now ?? Date.now()) - ms) / 86_400_000)} days`);
  const lines = [
    `the OS temp folder: ${o.dryRun ? "would remove" : "removed"} ${removed} of this suite's folders older than ${ageText(o.olderThanMs)} (${bytesText(bytes)}), from ${prefixes.length} prefixes the code uses`,
    ...out.map((r) => `  ${String(r.count).padStart(6)}  ${bytesText(r.bytes).padStart(9)}  ${r.prefix}*  ${r.files.join(", ")}${age(r.oldest)}`),
  ];
  return { rows: out, removed, bytes, lines };
}

/** An age as `parseAge` reads it: whole days, else hours, minutes or seconds. */
export const ageText = (ms: number): string => (ms >= 86_400_000 && ms % 86_400_000 === 0 ? `${ms / 86_400_000}d` : ms >= 3_600_000 && ms % 3_600_000 === 0 ? `${ms / 3_600_000}h` : ms >= 60_000 && ms % 60_000 === 0 ? `${ms / 60_000}m` : `${Math.round(ms / 1000)}s`);

/** `2d`, `36h`, `90m`, `45s` as milliseconds. */
export function parseAge(text: string): number {
  const m = /^(\d+(?:\.\d+)?)\s*([smhd])$/.exec(text.trim());
  if (m === null) throw new Error(`'${text}' is not an age: write 2d, 36h, 90m or 45s`);
  return Number(m[1]) * { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[m[2] as "s" | "m" | "h" | "d"];
}

/** Makes a folder for a job's chunks, refusing when the volume does not hold `bytes` plus the floor. */
export function ensureRoom(dir: string, bytes: number, volume: Volume = volumeAt(dir), what = "this job's output"): Fit {
  mkdirSync(dir, { recursive: true });
  return fits(volume, bytes, what);
}
