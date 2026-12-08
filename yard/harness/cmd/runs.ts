// `pnpm yard runs`: every run in the folders read back as the numbers a designer tunes from (docs/yard/site/DESIGN.md
// 5): the site's runs, as scripts/roguelike/fetch-runs.sh copies them, or any folder of run logs.
//
//   pnpm yard runs [--from DIR]... [--least N] [--players expert|none] [--workers N] [--out DIR]
//   pnpm yard runs --digests DIR --to FILE [--players expert|none]
//
// Each run is replayed on the build that wrote it: this tree's runs here; another commit's in a scratch copy of that
// commit, by its own `yard runs --digests` (run/on-build.ts), removed after. Only a run that replays is counted: anyone
// can send a well-formed log, and only the replay checks one. A run that does not (a commit this repository does not
// hold, a build older than this reader, a log that names no commit or does not rebuild) is listed with why. The same
// start and actions under two ids count once.
//
// Then, for each game and tuning (never pooled): runs by build, difficulty and act reached; where runs end; each card
// and relic offered and taken, with win rates when taken and when passed and the reference player's pick rate on the
// same offers; the biggest turns; the time a run, a turn and a decision takes; the devices. Every number carries its
// count; a rate or a time from fewer than --least runs (default 10) is not printed.
//
// --from DIR      a folder of run logs (*.jsonl); repeatable. Default: the hosted runs' folder ($YARD_HOSTED_RUNS, else
//                 ~/.yard/hosted-runs) and its runlogs/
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
import { commitOf, runOnBuild } from "../run/on-build.ts";
import { topOf } from "../run/lanes.ts";
import type { RunsRead, SiteDigest } from "../run/site-runs.ts";
import { corporaOf, runsHtml, runsText, siteDigest } from "../run/site-runs.ts";
import { loadGame } from "./check.ts";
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

/** Every .jsonl in the folders, each once. */
function runFiles(folders: readonly string[]): string[] {
  const out = new Set<string>();
  for (const dir of folders) if (existsSync(dir) && statSync(dir).isDirectory()) for (const f of readdirSync(dir).sort()) if (f.endsWith(".jsonl")) out.add(join(dir, f));
  return [...out];
}

/** Whether `a` is `b` or the start of it: the same start, and `b`'s actions begin with `a`'s. */
const partOf = (a: RunLog, b: RunLog): boolean => a.header.start === b.header.start && a.actions.length <= b.actions.length && a.actions.every((x, i) => x.key === b.actions[i]!.key);

type Raw = { readonly path: string; readonly log: RunLog };

/** Each file's log as far as it reads; what holds no log is refused. */
async function rawLogs(files: readonly string[], root: string): Promise<{ readonly logs: Raw[]; readonly refused: { file: string; reason: string }[] }> {
  const { readRunLog } = await import("../../packages/protocol/src/index.ts");
  const logs: Raw[] = [];
  const refused: { file: string; reason: string }[] = [];
  for (const path of files) {
    try {
      logs.push({ path, log: readRunLog(readFileSync(path, "utf8")).log });
    } catch (e) {
      refused.push({ file: shown(root, path), reason: e instanceof Error ? e.message : String(e) });
    }
  }
  return { logs, refused };
}

/** The digests of the runs that replay on this tree, and the rest with why (each named by its commit when it has one). */
export async function digestsHere(logs: readonly Raw[], root: string, reference: string | null): Promise<{ readonly digests: SiteDigest[]; readonly refused: { file: string; reason: string; commit: string | null }[] }> {
  const sim = await import("../../packages/sim/src/index.ts");
  const { refusalText } = await import("../../packages/protocol/src/index.ts");
  const here = sim.gitCommit();
  const gameOf = gamesByContent();
  const bots = new Map<Game, Bot>();
  const digests: SiteDigest[] = [];
  const refused: { file: string; reason: string; commit: string | null }[] = [];
  for (const l of logs) {
    const file = shown(root, l.path);
    const commit = commitOf(l.log.header.build.commit)?.commit ?? null;
    const game = await gameOf(l.log.header.game);
    if (game === null) {
      refused.push({ file, reason: `it names the game ${JSON.stringify(l.log.header.game)}, which this build does not have`, commit });
      continue;
    }
    const r = sim.readRun(game, { file: l.path, log: l.log, converted: false }, here);
    if (!r.ok) {
      refused.push({ file, reason: refusalText(r.refusal), commit });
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
export function digestsReader(reference: string | null): BuildReader<SiteDigest> {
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
  /** Reads runs on another commit's build (default: a scratch copy of it, run/on-build.ts). */
  readonly onBuild?: (commit: string, files: readonly string[]) => Promise<OnBuildOf<SiteDigest>>;
};

/** Every run in the folders, read on the build that wrote it, and the tables over them. */
export async function readRuns(o: ReadRunsOptions): Promise<RunsRead> {
  const files = runFiles(o.folders);
  const raw = await rawLogs(files, o.root);
  const longest = [...raw.logs].sort((a, b) => b.log.actions.length - a.log.actions.length);
  const kept = longest.filter((x, i) => !longest.slice(0, i).some((y) => partOf(x.log, y.log)));
  const same = longest.filter((x) => !kept.includes(x)).map((x) => shown(o.root, x.path));
  const keptInOrder = raw.logs.filter((x) => kept.includes(x));
  const here = await digestsHere(keptInOrder, o.root, o.reference);
  const sim = await import("../../packages/sim/src/index.ts");
  const thisCommit = commitOf(sim.gitCommit())?.commit ?? null;
  const notReplayed = [...raw.refused];
  const others = new Map<string, string[]>();
  for (const r of here.refused) {
    if (r.commit !== null && r.commit !== thisCommit) others.set(r.commit, [...(others.get(r.commit) ?? []), keptInOrder.find((x) => shown(o.root, x.path) === r.file)!.path]);
    else notReplayed.push({ file: r.file, reason: r.commit === null ? `${r.reason}; it names no build, so no other build can read it` : r.reason });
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
    notReplayed.push(...b.refused);
  }
  return { corpora: corporaOf(digests), read: digests.length, same, notReplayed, least: o.least };
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      from: { type: "string", multiple: true, default: [] },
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
    console.error("usage: pnpm yard runs [--from DIR]... [--least N] [--players expert|none] [--workers N] [--out DIR]\n       pnpm yard runs --digests DIR --to FILE [--players expert|none]");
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
  const r = await readRuns({ folders, root: YARD, least, reference, workers });
  const out = resolve(values.out ?? join(folders[0]!, "report"));
  mkdirSync(out, { recursive: true });
  const text = runsText(r);
  writeFileSync(join(out, "runs.txt"), `${text}\n`);
  writeFileSync(join(out, "runs.json"), `${JSON.stringify(r, null, 1)}\n`);
  writeFileSync(join(out, "runs.html"), runsHtml(r));
  console.log(`${text}\n\nWritten: ${shown(YARD, join(out, "runs.txt"))}, runs.json, runs.html`);
  return 0;
}
