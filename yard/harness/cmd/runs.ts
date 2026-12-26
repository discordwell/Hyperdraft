// `pnpm yard runs`: every run in the folders read back as the numbers a designer tunes from (docs/yard/site/DESIGN.md
// 5): the site's runs, as scripts/roguelike/fetch-runs.sh copies them, or any folder of run logs.
//
//   pnpm yard runs [--from DIR]... [--builds FILE]... [--least N] [--players expert|none] [--workers N] [--out DIR]
//   pnpm yard runs --digests DIR --to FILE [--players expert|none]
//
// Each run is replayed on the build that wrote it, through the game its header names (a game the shell draws by its
// manifest id, through its own engine; the first game by its content's name): this tree's runs here; another commit's
// in a scratch copy of that commit, by its own `yard runs --digests` (run/on-build.ts), removed after. Only a run that
// replays is counted: anyone can send a well-formed log, and only the replay checks one. A run that does not (a commit
// this repository does not hold, a build older than this reader, a game this checkout cannot replay, a log that names
// no commit or does not rebuild) is listed with its game and why, and the text counts them by game and reason.
//
// With the fetched builds.jsonl (the builds the site served), a run whose header names a build that is neither on it nor in a release.json of main is refused, and
// runs are handed only to those builds: a forged header cannot make this copy and install the builds it names. A run
// whose log has a hole (a chunk lost) is counted apart, never as a whole run. The same start and actions under two ids
// count once, folded among the runs that replayed.
//
// Then, for each game, tuning and difficulty (never pooled): runs by who, build and act reached; where runs end; each
// fight met, won and died in, with its health lost, turns and the cards played in it; each card and relic offered and
// taken, with win rates when taken and when passed and the reference player's pick rate on the same offers; the biggest
// turns; the time a run, a turn and a decision takes; the devices. Every number carries its count; a rate or a time
// from fewer than --least runs (default 10) is not printed.
//
// --from DIR      a folder of run logs (*.jsonl); repeatable. Default: the hosted runs' folder ($YARD_HOSTED_RUNS, else
//                 ~/.yard/hosted-runs) and its runlogs/
// --builds FILE   the builds the site served (the service's builds.jsonl); repeatable. Default: builds.jsonl in a --from
//                 folder or beside it. With none, every run is read on this build alone.
// --players NAME  the player whose picks are set beside the people's (a sim skill), or none. Default: expert
// --out DIR       where runs.txt, runs.json and runs.html go. Default: report/ beside the first --from
// --digests DIR   reads DIR's runs on this build alone and writes their digests to --to (what another build asks for)

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Game } from "../../packages/core/src/index.ts";
import type { Bot } from "../../packages/sim/src/index.ts";
import type { RunLog } from "../../packages/protocol/src/index.ts";
import { gameIds, readManifest } from "../../packages/core/node/manifest.ts";
import type { BuildReader, OnBuildOf, OnBuildOptions } from "../run/on-build.ts";
import { commitOf, runOnBuild, standIns } from "../run/on-build.ts";
import { gitTry, topOf } from "../run/lanes.ts";
import type { NotCounted, RunsRead, SiteDigest } from "../run/site-runs.ts";
import { corporaOf, runsHtml, runsText, shellDigest, siteDigest } from "../run/site-runs.ts";
import type { ShellClient } from "../../packages/shell/node/load.ts";
import { loadShellClient, shellGameIds } from "../../packages/shell/node/load.ts";
import { replayShellRun } from "../../packages/shell/node/replay.ts";
import { loadGame } from "../run/load-game.ts";
import { playerOf, shown } from "./owner-runs.ts";

export const about = "every run on disk read back as numbers, each on the build that wrote it (the site's runs)";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

/** Where fetch-runs.sh puts the site's runs when no folder is named. */
export const hostedRuns = (env: NodeJS.ProcessEnv = process.env): string => env["YARD_HOSTED_RUNS"] ?? join(homedir(), ".yard", "hosted-runs");

/** The game of a content name on this tree, games with a client first; null when this tree has none. */
function gamesByContent(): (contentName: string) => Promise<Game | null> {
  const ids = gameIds().sort((a, b) => Number(readManifest(b).client !== undefined) - Number(readManifest(a).client !== undefined));
  const loaded = new Map<string, Game | null>();
  return async (name) => {
    for (const id of ids) {
      if (!loaded.has(id)) loaded.set(id, await loadGame(id).catch(() => null));
      const g = loaded.get(id)!;
      if (g !== null && g.content.name === name) return g;
    }
    return null;
  };
}

/** Every run log in the folders, each once: each `*.jsonl` but the service's builds.jsonl, which names builds, not a run. */
function runFiles(folders: readonly string[]): string[] {
  const out = new Set<string>();
  for (const dir of folders) if (existsSync(dir) && statSync(dir).isDirectory()) for (const f of readdirSync(dir).sort()) if (f.endsWith(".jsonl") && f !== BUILDS_FILE) out.add(join(dir, f));
  return [...out];
}

/** The service's list of the builds the site served (tools/play-server/hosted.ts `noteBuilds`). */
export const BUILDS_FILE = "builds.jsonl";

/** Where the fetched runs' builds.jsonl is: in a --from folder or beside it (fetch-runs.sh writes DIR/builds.jsonl and DIR/runlogs/). */
export function buildsFilesBeside(folders: readonly string[]): string[] {
  const out = new Set<string>();
  for (const dir of folders) for (const f of [join(dir, BUILDS_FILE), join(dirname(dir), BUILDS_FILE)]) if (existsSync(f)) out.add(f);
  return [...out];
}

/**
 * The build the site served a game with that content on, the newest where there are several, or null. A page the browser had kept, or that
 * was opened as a build moved, trusts no `build.json` beside it and records no commit (packages/shell `main.tsx`), but it knows its content.
 */
export function servedAs(files: readonly string[], game: string, contentHash: string): string | null {
  let last: string | null = null;
  for (const f of files)
    for (const line of readFileSync(f, "utf8").split("\n")) {
      try {
        const b = JSON.parse(line) as { game?: unknown; commit?: unknown; contentHash?: unknown };
        if (b.game === game && b.contentHash === contentHash && typeof b.commit === "string" && b.commit !== "") last = b.commit.toLowerCase();
      } catch {
        // An empty line, or one cut short, names no build.
      }
    }
  return last;
}

/** The commits the builds.jsonl files name (each line's `commit`, as a run's header names its build), or null with no file. */
export function servedBuilds(files: readonly string[]): string[] | null {
  if (files.length === 0) return null;
  const out = new Set<string>();
  for (const f of files)
    for (const line of readFileSync(f, "utf8").split("\n")) {
      if (line.trim() === "") continue;
      try {
        const c = (JSON.parse(line) as { commit?: unknown }).commit;
        if (typeof c === "string" && c !== "") out.add(c.toLowerCase());
      } catch {
        // A line cut short names no build.
      }
    }
  return [...out].sort();
}

/**
 * The builds main's release.json files have named, in full and as a run's header names them (its first eight letters). The service writes
 * builds.jsonl when it starts, so a build that went live after that is not on it, and the runs played on it were refused (2026-12-26).
 */
export function releasedBuilds(repo: string): string[] {
  const { out } = gitTry(repo, ["log", "--format=", "-p", "origin/main", "--", "yard/games/*/release.json"]);
  return [...new Set([...out.matchAll(/^\+\s*"commit": "([0-9a-f]{40})"/gm)].flatMap(([, c]) => [c!, c!.slice(0, 8)]))];
}

/** Why a run is not read on the build its header names, when the site never served that build; null when it did, or when no builds.jsonl says. */
export function notServed(served: readonly string[] | null, built: string | null): string | null {
  if (served === null || (built !== null && served.includes(built.toLowerCase()))) return null;
  return built === null ? "it names no build, and builds.jsonl names every build the site served" : `its build, ${built}, is not one the site served`;
}

/** Whether `a` is `b` or the start of it: the same start, and `b`'s actions begin with `a`'s. */
const partOf = (a: RunLog, b: RunLog): boolean => a.header.start === b.header.start && a.actions.length <= b.actions.length && a.actions.every((x, i) => x.key === b.actions[i]!.key);

/** A file's log as far as it reads, and what kept it from being whole (a hole: a chunk lost; a line cut short). */
type Raw = { readonly path: string; readonly log: RunLog; readonly problems: readonly string[] };

/** Each file's log as far as it reads; what holds no log is refused. */
async function rawLogs(files: readonly string[], root: string): Promise<{ readonly logs: Raw[]; readonly refused: NotCounted[] }> {
  const { readRunLog } = await import("../../packages/protocol/src/index.ts");
  const logs: Raw[] = [];
  const refused: NotCounted[] = [];
  for (const path of files) {
    try {
      const r = readRunLog(readFileSync(path, "utf8"));
      logs.push({ path, log: r.log, problems: r.problems });
    } catch (e) {
      refused.push({ file: shown(root, path), game: null, reason: e instanceof Error ? e.message : String(e) });
    }
  }
  return { logs, refused };
}

type Refused = NotCounted & { readonly commit: string | null };

/**
 * The digests of the runs that replay on this tree, and the rest with why (each named by its commit when it has one).
 * A run names its game in its header: a game the shell draws by its manifest id, replayed through that game's own
 * engine (packages/shell/node/replay.ts, as `pnpm sim:runlog` does); any other by its content's name, on the chassis.
 */
export async function digestsHere(logs: readonly { readonly path: string; readonly log: RunLog }[], root: string, reference: string | null): Promise<{ readonly digests: SiteDigest[]; readonly refused: Refused[] }> {
  const sim = await import("../../packages/sim/src/index.ts");
  const { refusalText } = await import("../../packages/protocol/src/index.ts");
  const here = sim.gitCommit();
  const gameOf = gamesByContent();
  const shellIds = new Set(shellGameIds());
  const clients = new Map<string, ShellClient | string>();
  const bots = new Map<Game, Bot>();
  const digests: SiteDigest[] = [];
  const refused: Refused[] = [];
  for (const l of logs) {
    const file = shown(root, l.path);
    const commit = commitOf(l.log.header.build.commit)?.commit ?? null;
    const name = l.log.header.game;
    if (shellIds.has(name)) {
      if (!clients.has(name))
        clients.set(
          name,
          await loadShellClient(readManifest(name)).catch((e: unknown) => `this build cannot load ${name}'s client (${e instanceof Error ? e.message : String(e)})`),
        );
      const client = clients.get(name)!;
      if (typeof client === "string") {
        refused.push({ file, game: name, reason: client, commit });
        continue;
      }
      const r = replayShellRun(client, l.log, here);
      if (!r.ok) refused.push({ file, game: name, reason: refusalText(r.refusal), commit });
      else digests.push(shellDigest(r.run, file, client.engine.marks !== undefined));
      continue;
    }
    const game = await gameOf(name);
    if (game === null) {
      refused.push({ file, game: name, reason: `it names the game ${JSON.stringify(name)}, which this build does not have`, commit });
      continue;
    }
    const r = sim.readRun(game, { file: l.path, log: l.log, converted: false }, here);
    if (!r.ok) {
      refused.push({ file, game: name, reason: refusalText(r.refusal), commit });
      continue;
    }
    let bot: Bot | null = null;
    if (reference !== null) {
      if (!bots.has(game)) bots.set(game, (await playerOf(game, reference)).make());
      bot = bots.get(game)!;
    }
    digests.push(siteDigest({ ...r.run, file }, bot));
  }
  return { digests, refused };
}

/** This command's `--digests` as a build's reader (run/on-build.ts). */
function digestsReader(reference: string | null): BuildReader<SiteDigest> {
  return {
    needs: "harness/cmd/runs.ts",
    name: "the site's run reader (harness/cmd/runs.ts)",
    args: (given, out) => ["runs", "--digests", given, "--to", join(out, "digests.json"), "--players", reference ?? "none"],
    collect: (out) => {
      const f = join(out, "digests.json");
      return existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as { digests: SiteDigest[] }).digests : [];
    },
  };
}

export type ReadRunsOptions = {
  readonly folders: readonly string[];
  readonly root: string;
  readonly least: number;
  readonly reference: string | null;
  readonly workers: number;
  /**
   * The builds the site served (builds.jsonl's commits): a run is read only when its header names one of them, and is
   * handed to no other build. Null (no builds.jsonl): every run is read on this build, and none is handed out.
   */
  readonly builds: readonly string[] | null;
  /** Reads runs on another commit's build (default: a scratch copy of it, run/on-build.ts). */
  readonly onBuild?: (commit: string, files: readonly string[]) => Promise<OnBuildOf<SiteDigest>>;
};

/**
 * Every run in the folders, read on the build that wrote it, and the tables over them. In order: a run whose log has a
 * hole is counted apart; with builds.jsonl, a run naming a build the site never served is refused; the rest are read
 * here, or on their own build when it is one the site served; and only then are runs held twice folded into one,
 * among the runs that replayed (site check, 2026-12-08: folded before, a longer forged copy of a real run displaced
 * it, and the real run was lost when the copy failed its replay).
 */
export async function readRuns(o: ReadRunsOptions): Promise<RunsRead> {
  const files = runFiles(o.folders);
  const raw = await rawLogs(files, o.root);
  const sim = await import("../../packages/sim/src/index.ts");
  const thisCommit = commitOf(sim.gitCommit())?.commit ?? null;
  const notReplayed: NotCounted[] = [...raw.refused];
  const short: NotCounted[] = [];
  const served = o.builds === null ? null : [...new Set(o.builds.map((b) => b.toLowerCase()))];
  const toRead: Raw[] = [];
  for (const x of raw.logs) {
    const file = shown(o.root, x.path);
    const game = x.log.header.game;
    if (x.problems.length > 0) {
      short.push({ file, game, reason: x.problems.join("; ") });
      continue;
    }
    const unserved = notServed(served, x.log.header.build.commit);
    if (unserved !== null) {
      notReplayed.push({ file, game, reason: x.log.header.build.commit === null ? unserved : `${unserved} (builds.jsonl names ${served!.join(", ") || "none"})` });
      continue;
    }
    toRead.push(x);
  }
  const here = await digestsHere(toRead, o.root, o.reference);
  const others = new Map<string, string[]>();
  // A run whose build's commit is not in the repository goes to another served build with the same content.
  const instead = standIns(
    topOf(o.root),
    toRead.flatMap((x) => {
      const { game, build } = x.log.header;
      const commit = commitOf(build.commit)?.commit;
      return commit === undefined ? [] : [{ game, commit, contentHash: build.contentHash, schema: build.schema }];
    }),
  );
  const pathOf = new Map(toRead.map((x) => [shown(o.root, x.path), x.path]));
  const gameOfFile = new Map(raw.logs.map((x) => [shown(o.root, x.path), x.log.header.game]));
  for (const r of here.refused) {
    if (r.commit !== null && r.commit !== thisCommit && served !== null) {
      const commit = instead.get(r.commit) ?? r.commit;
      others.set(commit, [...(others.get(commit) ?? []), pathOf.get(r.file)!]);
    } else
      notReplayed.push({
        file: r.file,
        game: r.game,
        reason: r.commit === null ? `${r.reason}; it names no build, so no other build can read it` : r.commit !== thisCommit ? `${r.reason}; no builds.jsonl names the builds the site served, so no other build is asked (fetch the runs with fetch-runs.sh, or name the file with --builds)` : r.reason,
      });
  }
  const digests = [...here.digests];
  const onBuild =
    o.onBuild ??
    ((commit: string, fs: readonly string[]) => {
      const base: OnBuildOptions = { repo: topOf(o.root), commit, gameId: "", files: fs, shown: (p) => shown(o.root, p), players: [o.reference ?? "none"], workers: o.workers, yard: o.root };
      return runOnBuild(base, digestsReader(o.reference));
    });
  for (const [commit, fs] of others) {
    const b = await onBuild(commit, fs);
    digests.push(...b.read);
    notReplayed.push(...b.refused.map((x) => ({ ...x, game: gameOfFile.get(x.file) ?? null })));
  }
  // One run once, among the runs that replayed: the longest kept, each run it holds the start of counted once.
  const logOf = new Map(toRead.map((x) => [shown(o.root, x.path), x.log]));
  const longest = [...digests].sort((a, b) => (logOf.get(b.file)?.actions.length ?? 0) - (logOf.get(a.file)?.actions.length ?? 0));
  const kept = new Set<SiteDigest>();
  const same: string[] = [];
  for (const d of longest) {
    const l = logOf.get(d.file);
    if (l !== undefined && [...kept].some((k) => logOf.has(k.file) && partOf(l, logOf.get(k.file)!))) same.push(d.file);
    else kept.add(d);
  }
  const counted = digests.filter((d) => kept.has(d));
  return { corpora: corporaOf(counted), read: counted.length, same: same.sort(), notReplayed, short, builds: o.builds, least: o.least };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      from: { type: "string", multiple: true, default: [] },
      builds: { type: "string", multiple: true, default: [] },
      least: { type: "string", default: "10" },
      players: { type: "string", default: "expert" },
      workers: { type: "string", default: "2" },
      out: { type: "string" },
      digests: { type: "string" },
      to: { type: "string" },
    },
  });
  const least = Number(values.least);
  const workers = Number(values.workers);
  const reference = values.players === "none" ? null : values.players;
  if (!Number.isInteger(least) || least < 1 || !Number.isInteger(workers) || workers < 0 || (values.digests !== undefined && values.to === undefined)) {
    console.error("usage: pnpm yard runs [--from DIR]... [--builds FILE]... [--least N] [--players expert|none] [--workers N] [--out DIR]\n       pnpm yard runs --digests DIR --to FILE [--players expert|none]");
    return 2;
  }
  if (values.digests !== undefined) {
    const raw = await rawLogs(runFiles([resolve(values.digests)]), YARD);
    const r = await digestsHere(raw.logs, YARD, reference);
    mkdirSync(dirname(resolve(values.to!)), { recursive: true });
    writeFileSync(resolve(values.to!), `${JSON.stringify({ digests: r.digests, refused: [...raw.refused, ...r.refused] })}\n`);
    console.log(`digests: ${r.digests.length} read on this build; ${raw.refused.length + r.refused.length} not: ${[...raw.refused, ...r.refused].map((x) => `${basename(x.file)} (${x.reason})`).join("; ") || "none"}`);
    return 0;
  }
  const hosted = hostedRuns();
  const folders = values.from.length > 0 ? values.from.map((d) => resolve(d)) : [hosted, join(hosted, "runlogs")];
  const given = values.builds.map((f) => resolve(f));
  const missing = given.filter((f) => !existsSync(f));
  if (missing.length > 0) {
    console.error(`yard runs: no such builds file: ${missing.join(", ")}`);
    return 2;
  }
  const served = servedBuilds(given.length > 0 ? given : buildsFilesBeside(folders));
  const r = await readRuns({ folders, root: YARD, least, reference, workers, builds: served === null ? null : [...served, ...releasedBuilds(topOf(YARD))] });
  const out = resolve(values.out ?? join(folders[0]!, "report"));
  mkdirSync(out, { recursive: true });
  const text = runsText(r);
  writeFileSync(join(out, "runs.txt"), `${text}\n`);
  writeFileSync(join(out, "runs.json"), `${JSON.stringify(r, null, 1)}\n`);
  writeFileSync(join(out, "runs.html"), runsHtml(r));
  console.log(`${text}\n\nWritten: ${shown(YARD, join(out, "runs.txt"))}, runs.json, runs.html`);
  return 0;
}
