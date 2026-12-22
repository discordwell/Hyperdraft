// `pnpm yard owner-runs`: every person's run on disk, read back (BUILD.md Q5; DESIGN 4.6; BRIEF 5.13, the owner: "I
// finally beat a run. Can you see what I did?"). It runs after every session the owner plays and at every stop, and
// prints its count first.
//
//   pnpm yard owner-runs [--game ID] [--from DIR]... [--players expert,...] [--lab PATH|none]
//                        [--strategy FILE] [--workers N] [--runs DIR]
//
// For each run: what the person drafted, upgraded and removed; what they played most and for what; how their deck
// differs from the search's best, and their line from each player's on the same start (the reference first); whether
// their final deck beats the search's best in the lab on held-out shuffles. Then C0 (DESIGN 4.4): each act's boss,
// reached by the people and by each player on the same starts.
//
// A run of a game the shell draws names that game in its header and is read through the game's own engine
// (packages/shell/node/runs.ts): the count first, then each run, how it ended and how far, and the command that tells
// it action by action. With no --game, the first game's runs are read as above and every other run as the game its
// header names; with --game naming a game the shell draws, only that game's runs.
//
// What it acts on (DESIGN 4.6):
//   - a deck that beats the search's best reopens discovery and is saved as a regression case,
//     `<runs>/<game>/players/cases/<run>.json`;
//   - a card used, or an upgrade taken, in a way `games/<game>/players/strategy.json` does not hold is a claim for the lab;
//   - under `cert.c0-runs` human runs C0 is "n = k, not a measurement" and moves no flag.
// All of it is recorded in `<runs>/<game>/players/owner-runs.json`. With no person's run on disk it prints one line and
// writes nothing.
//
// A run whose build is not this tree's (its content or schema moved since) is read on the build that wrote it: a
// scratch copy of the commit its header names, made under the disk plan's floor and removed after, runs that build's
// own reader (run/on-build.ts). The report says which build each run was read on; only a run whose commit this
// repository does not hold, or whose build is older than the reader, stays refused.
//
// --from DIR      also read this folder (repeatable); YARD_HUMAN_RUNS, a list split by ":", adds folders the same way
// --players a,b   who plays each person's start: sim skills (expert, mid, newcomer, careless, greedy) or a bot kind
//                 (random, greedy, t2); the first is the reference. Default: expert
// --lab PATH      the lab report whose best build is the search's best (report.json, or a folder holding one); default:
//                 the newest under packages/discover/out for this game; `none` reads no lab
// --strategy F    the strategy file (default games/<game>/players/strategy.json, in the gameplay lane: `strategyPath`)
// --workers N     lab threads, 0 on this thread (default 2)
// --runs DIR      where the record and the regression cases go (default yard/runs)

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Game } from "../../packages/core/src/index.ts";
import type { C0Pair, C0Reading, Claim, HumanRunRead, HumanRunsRead, LabReading, PlayerLine, ReadRun, Shape, StrategyHeld } from "../../packages/sim/src/index.ts";
import { LIMITS } from "../targets.ts";
import { DEFAULT_GAME } from "../../packages/core/src/manifest.ts";
import { gameIds, pathIn, readManifest } from "../../packages/core/node/manifest.ts";
import { shellGameIds } from "../../packages/shell/node/load.ts";
import { readShellRuns, shellRunsText, splitRuns } from "../../packages/shell/node/runs.ts";
import { loadGame } from "./check.ts";
import { type OnBuild, commitOf, readOnBuild } from "../run/on-build.ts";
import { topOf } from "../run/lanes.ts";

export const about = "every person's run on disk read back: the count first, the deck, the line, the lab, C0";

const HARNESS = fileURLToPath(new URL("..", import.meta.url));
const YARD = resolve(HARNESS, "..");

/**
 * Where people's runs are kept under a yard folder: the play copy's logs (`tools/play-server --logs`, notes/runlog),
 * the saves the older build's send-run page wrote, and the client's dev server. V1 moves the play copy's logs to a
 * folder outside git; name it in YARD_HUMAN_RUNS.
 */
export const HUMAN_RUN_DIRS = ["playtests/owner-runs/logs", "playtests/owner-runs", "packages/client/.runlog"] as const;

export function humanRunFolders(root: string, env: NodeJS.ProcessEnv = process.env): string[] {
  const extra = (env["YARD_HUMAN_RUNS"] ?? "").split(":").filter((x) => x !== "");
  return [...HUMAN_RUN_DIRS.map((d) => join(root, d)), ...extra.map((d) => resolve(root, d))];
}

/** A path as printed and recorded: relative to the yard folder when under it, else with the home folder as "~", so no account's name is written. */
export function shown(root: string, p: string): string {
  const r = relative(root, p);
  if (r === "") return ".";
  if (!r.startsWith("..") && !isAbsolute(r)) return r;
  const home = homedir();
  return p === home || p.startsWith(`${home}/`) ? `~${p.slice(home.length)}` : p;
}

export type Player = { readonly name: string; readonly make: () => import("../../packages/sim/src/index.ts").Bot };

/** A player by name: a sim skill (its flags) or one of the engine's bot kinds. */
export async function playerOf(game: Game, name: string): Promise<Player> {
  const sim = await import("../../packages/sim/src/index.ts");
  const spec = Object.hasOwn(sim.SKILLS, name)
    ? sim.parseFlags(sim.splitFlags(sim.SKILLS[name as keyof typeof sim.SKILLS].flags)).spec
    : ["random", "greedy", "t2", "c3", "p4"].includes(name)
      ? { bot: name as "random" }
      : null;
  if (spec === null) throw new Error(`no player '${name}': a sim skill (${Object.keys(sim.SKILLS).join(", ")}) or a bot kind (random, greedy, t2, c3, p4)`);
  return { name, make: () => sim.makeBot(game, spec) };
}

export type HumanRuns = {
  readonly runs: readonly { readonly run: ReadRun; readonly from: string }[];
  readonly refused: readonly { readonly file: string; readonly reason: string; readonly shape: Shape | null }[];
  readonly folders: readonly { readonly dir: string; readonly found: number }[];
  /** Files that hold a run already read from another file (the play copy's log of a run that was also sent as a save). */
  readonly same: readonly string[];
  /**
   * Refused runs written by another commit than this tree's, by that commit: each is read on its own build next. A
   * run refused for anything else (a torn log, this very commit built with changes) is not here.
   */
  readonly otherBuilds: ReadonlyMap<string, readonly { readonly path: string; readonly file: string }[]>;
};

/** Whether `a` is `b` or the start of it: the same start, and `b`'s actions begin with `a`'s. */
function partOf(a: ReadRun, b: ReadRun): boolean {
  if (a.log.header.start !== b.log.header.start || a.log.actions.length > b.log.actions.length) return false;
  return a.log.actions.every((x, i) => x.key === b.log.actions[i]!.key);
}

/**
 * Every person's run in the folders, replayed through this build. A save is a person's (the client keeps it); a log is
 * one when its header says so. A run this build cannot replay is refused with the reason, the schema and the tuning it
 * names. A run read twice (a log and the save of the same run, or a save of it made earlier) counts once, as its
 * longest record. Files that hold no run are passed over.
 */
export async function loadHumanRuns(game: Game, root: string, folders: readonly string[]): Promise<HumanRuns> {
  const sim = await import("../../packages/sim/src/index.ts");
  const { refusalText } = await import("../../packages/protocol/src/index.ts");
  const commit = sim.gitCommit();
  const runs: { run: ReadRun; from: string }[] = [];
  const refused: { file: string; reason: string; shape: Shape | null }[] = [];
  const found: { dir: string; found: number }[] = [];
  const here = commitOf(commit)?.commit ?? null;
  const otherBuilds = new Map<string, { path: string; file: string }[]>();
  for (const dir of folders) {
    const before = runs.length + refused.length;
    if (existsSync(dir) && statSync(dir).isDirectory()) {
      // A run of a game the shell draws is read through that game's own engine (shellOwnerRuns), not as this one.
      const { logs, skipped } = sim.loadLogs(game, splitRuns([dir]).others, { commit: null });
      for (const s of skipped) if (s.reason.startsWith("a save ")) refused.push({ file: shown(root, s.file), reason: s.reason, shape: s.shape ?? null });
      for (const l of logs) {
        if (!sim.isHuman(l.log)) continue;
        const r = sim.readRun(game, l, commit);
        if (r.ok) runs.push({ run: { ...r.run, file: shown(root, l.file) }, from: shown(root, dir) });
        else {
          refused.push({ file: shown(root, l.file), reason: refusalText(r.refusal), shape: sim.shapeOfLog(l.log) });
          const wrote = commitOf(r.refusal.wants.commit)?.commit ?? null;
          if (wrote !== null && wrote !== here) otherBuilds.set(wrote, [...(otherBuilds.get(wrote) ?? []), { path: l.file, file: shown(root, l.file) }]);
        }
      }
    }
    found.push({ dir: shown(root, dir), found: runs.length + refused.length - before });
  }
  const longest = [...runs].sort((a, b) => b.run.log.actions.length - a.run.log.actions.length);
  const kept = longest.filter((x, i) => !longest.slice(0, i).some((y) => partOf(x.run, y.run)));
  const same = runs.filter((x) => !kept.includes(x)).map((x) => x.run.file);
  return { runs: runs.filter((x) => kept.includes(x)), refused, folders: found, same, otherBuilds };
}

/**
 * The runs of other builds, each read on its own (run/on-build.ts), one build at a time. What a build read leaves the
 * refused list; what it could not read stays there with that build's reason.
 */
export async function readOtherBuilds(found: HumanRuns, o: { readonly gameId: string; readonly root: string; readonly players: readonly string[]; readonly workers: number }): Promise<{ readonly builds: readonly OnBuild[]; readonly refused: HumanRuns["refused"] }> {
  if (found.otherBuilds.size === 0) return { builds: [], refused: found.refused };
  const repo = topOf(o.root);
  const builds: OnBuild[] = [];
  for (const [commit, files] of found.otherBuilds)
    builds.push(await readOnBuild({ repo, commit, gameId: o.gameId, files: files.map((f) => f.path), shown: (p) => shown(o.root, p), players: o.players, workers: o.workers, yard: o.root }));
  const readThere = new Set(builds.flatMap((b) => b.read.map((r) => r.file)));
  const why = new Map(builds.flatMap((b) => b.refused.map((r) => [r.file, r.reason] as const)));
  const refused = found.refused.filter((r) => !readThere.has(r.file)).map((r) => (why.has(r.file) ? { ...r, reason: `${why.get(r.file)!}; ${r.reason}` } : r));
  return { builds, refused };
}

/** Which build each run was read on, and each other build's own report. */
export function otherBuildsText(builds: readonly OnBuild[], here: string | null): string {
  if (builds.length === 0) return "";
  const out: string[] = ["", `Read on the build that wrote them (a scratch copy of each commit, removed after; this tree is ${here ?? "an unknown commit"}):`];
  for (const b of builds) {
    out.push(`  ${b.commit}: ${b.read.length} read${b.read.length ? ` (${b.read.map((r) => `${r.run}, ${r.result ?? "?"} at act ${r.act ?? "?"} day ${r.day ?? "?"}`).join("; ")})` : ""}${b.refused.length ? `, ${b.refused.length} not read: ${b.refused[0]!.reason}` : ""}`);
  }
  for (const b of builds.filter((x) => x.text !== "")) out.push("", `---- the report of build ${b.commit}, by its own reader ----`, b.text);
  return out.join("\n");
}

/** The certificate's recorded C0 gap (Z2 writes `<runs>/<game>/cert.json` with `c0.gap`), or null with none. */
export function certGap(runs: string, gameId: string): number | null {
  const f = join(runs, gameId, "cert.json");
  if (!existsSync(f)) return null;
  try {
    const gap = (JSON.parse(readFileSync(f, "utf8")) as { readonly c0?: { readonly gap?: unknown } }).c0?.gap;
    return typeof gap === "number" ? gap : null;
  } catch {
    return null;
  }
}

/** Each player's line on each run's start, and C0's reading over them. The first player is the reference. */
export async function c0Of(runs: readonly ReadRun[], players: readonly Player[], gapAtCert: number | null): Promise<{ readonly c0: C0Reading; readonly lines: readonly (readonly ReadRun[])[] }> {
  const sim = await import("../../packages/sim/src/index.ts");
  const lines = runs.map((run) => players.map((b) => sim.botLineOn(run, b)));
  const pairs: C0Pair[] = runs.map((run, i) => ({ run: run.log.header.runId, human: sim.reachOf(run.summary), players: Object.fromEntries(players.map((b, j) => [b.name, sim.reachOf(lines[i]![j]!.summary)])) }));
  const c0 = sim.c0Reading(pairs, { least: LIMITS["cert.c0-runs"].value, reference: players[0]!.name, gapAtCert });
  return { c0, lines };
}

/** The lab report this run reads the search's best from: the path given, a report.json in it, or the newest for this game. */
export function findLabReport(root: string, contentName: string, given: string | null): { readonly path: string } | { readonly why: string } {
  if (given === "none") return { why: "not asked for (--lab none)" };
  if (given !== null) {
    const p = resolve(given);
    const file = existsSync(p) && statSync(p).isDirectory() ? join(p, "report.json") : p;
    return existsSync(file) ? { path: file } : { why: `${given} holds no report.json` };
  }
  const out = join(root, "packages", "discover", "out");
  const found: { path: string; at: number }[] = [];
  const walk = (dir: string, depth: number) => {
    if (!existsSync(dir) || depth > 3) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) walk(p, depth + 1);
      else if (e.name === "report.json") {
        try {
          if ((JSON.parse(readFileSync(p, "utf8")) as { readonly game?: unknown }).game === contentName) found.push({ path: p, at: statSync(p).mtimeMs });
        } catch {
          // a report being written: passed over
        }
      }
    }
  };
  walk(out, 0);
  const newest = found.sort((a, b) => b.at - a.at)[0];
  return newest === undefined ? { why: `no lab report for ${contentName} under ${shown(root, out)}` } : { path: newest.path };
}

/** Fresh shuffles for a held-out reading: neither the search's working or confirming fights nor a `discover:look`'s. */
const HELD_OUT = 41_000_000;

type Report = import("../../packages/discover/src/index.ts").Report;

/** A lab open on a report: `read` puts a deck against the report's best build; `close` ends its threads. */
export type OpenLab = { read(deck: readonly string[], relics: readonly string[]): Promise<LabReading>; close(): Promise<void> };

/**
 * The lab on held-out shuffles of a report's gauntlet, by the report's pilot, at least `lab.fights-per-arm` fights an
 * arm. A deck is read against the report's best build fight by fight; the best's arm is played once for every deck.
 */
export async function openLab(o: { readonly game: Game; readonly gameId: string; readonly report: string; readonly root: string; readonly workers: number }): Promise<OpenLab> {
  const d = await import("../../packages/discover/src/index.ts");
  const { contentHash } = await import("../../packages/core/src/index.ts");
  const m = readManifest(o.gameId);
  const r = JSON.parse(readFileSync(o.report, "utf8")) as Report;
  const g = r.gauntlet;
  const perArm = LIMITS["lab.fights-per-arm"].value;
  const held = { ...g, shuffles: Math.max(g.shuffles, Math.ceil(perArm / g.fights.length)), seedBase: g.seedBase + HELD_OUT };
  const pool = new d.Pool(o.workers, null, contentHash(o.game.content));
  const lab = new d.Lab(pool, { module: pathIn(m, m.pack.module), export: m.pack.export }, held, r.pilot, r.stress);
  return {
    async read(deck, relics) {
      const build = { deck: deck.map((c): readonly [string, boolean] => [c.replace(/\+$/, ""), c.endsWith("+")]), relics };
      const est = d.paired(await lab.values(build), await lab.values(r.best.build));
      return { against: shown(o.root, o.report), act: r.act, fights: est.n, pilot: JSON.stringify(r.pilot.bot), mean: est.mean, lo: est.lo, hi: est.hi, beats: est.lo > 0 };
    },
    close: () => pool.close(),
  };
}

/**
 * The people's runs of the games the shell draws (`only`: one of them; null: every one), each through its own engine:
 * the count first, then each run. Each game's runs are recorded in `<runs>/<game>/players/owner-runs.json`. Nothing is
 * printed or written when no such run is on disk, unless `only` names the game.
 */
export async function shellOwnerRuns(o: { readonly only: string | null; readonly root: string; readonly folders: readonly string[]; readonly runs: string }): Promise<OwnerRuns> {
  const sim = await import("../../packages/sim/src/index.ts");
  const dirs = o.folders.filter((d) => existsSync(d) && statSync(d).isDirectory());
  const split = splitRuns(dirs, o.only);
  if (split.shell.length === 0) return { text: o.only === null ? "" : sim.noHumanRunsLine(o.folders.map((f) => shown(o.root, f))).replace("Human runs:", `Human runs of ${o.only}:`), n: 0, read: null, record: null };
  const { read, refused } = await readShellRuns(split.shell, sim.gitCommit());
  const show = (f: string) => shown(o.root, f);
  const records: string[] = [];
  for (const id of [...new Set(split.shell.map((l) => l.log.header.game))].sort()) {
    const mine = read.filter((r) => r.run.log.header.game === id);
    const dir = join(o.runs, id, "players");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "owner-runs.json");
    const record = { at: new Date().toISOString(), game: id, n: mine.length, refused: refused.filter((x) => split.shell.some((l) => l.file === x.file && l.log.header.game === id)).length, runs: mine.map((r) => ({ run: r.run.log.header.runId, file: show(r.file), build: r.run.log.header.build.commit, result: r.run.result, actions: r.run.steps.length })) };
    writeFileSync(file, `${JSON.stringify(record, null, 1)}\n`);
    records.push(show(file));
  }
  return { text: `${shellRunsText(read, refused, show)}\nRecorded: ${records.join(", ")}`, n: read.length, read: null, record: records[0] ?? null };
}

export type OwnerRunsOptions = {
  readonly gameId: string;
  readonly root: string;
  readonly folders: readonly string[];
  readonly players: readonly string[];
  readonly lab: string | null;
  readonly strategy: string;
  readonly workers: number;
  readonly runs: string;
};

export type OwnerRuns = { readonly text: string; readonly n: number; readonly read: HumanRunsRead | null; readonly record: string | null };

/** Reads every person's run, measures what needs the players and the lab, writes the record and the cases. */
export async function ownerRuns(o: OwnerRunsOptions): Promise<OwnerRuns> {
  if (shellGameIds().includes(o.gameId)) return shellOwnerRuns({ only: o.gameId, root: o.root, folders: o.folders, runs: o.runs });
  const sim = await import("../../packages/sim/src/index.ts");
  const game = await loadGame(o.gameId);
  const loaded = await loadHumanRuns(game, o.root, o.folders);
  if (loaded.runs.length === 0 && loaded.refused.length === 0) return { text: sim.noHumanRunsLine(loaded.folders.map((f) => f.dir)), n: 0, read: null, record: null };
  // A run another build wrote is read on that build; only what no build could read stays refused here.
  const other = await readOtherBuilds(loaded, o);
  const found: HumanRuns = { ...loaded, refused: other.refused };
  const elsewhere = other.builds.flatMap((b) => b.read.map((r) => ({ ...r, build: b.commit })));

  let held: StrategyHeld = sim.NOTHING_HELD;
  let strategy = `${shown(o.root, o.strategy)} is not on disk, so it holds nothing and every chosen use is a claim`;
  if (existsSync(o.strategy)) {
    const p = sim.parseStrategy(JSON.parse(readFileSync(o.strategy, "utf8")));
    held = p.held;
    strategy = `${shown(o.root, o.strategy)}: ${p.held.uses.length} uses and ${p.held.upgrades.length} upgrades held${p.faults.length > 0 ? `; skipped ${p.faults.join("; ")}` : ""}`;
  }
  const lab = findLabReport(o.root, game.content.name, o.lab);
  const best = "path" in lab ? (JSON.parse(readFileSync(lab.path, "utf8")) as Report) : null;
  const bestDeck = best === null ? null : best.best.build.deck.map(([c, u]) => `${c}${u ? "+" : ""}`);
  const bestFrom = "path" in lab ? `${shown(o.root, lab.path)} (act ${best!.act}, ${best!.difficulty}, seed ${best!.seed})` : lab.why;

  const runs = found.runs.map((x) => x.run);
  const players = await Promise.all(o.players.map((p) => playerOf(game, p)));
  const { c0, lines } = await c0Of(runs, players, certGap(o.runs, o.gameId));
  const playersDir = join(o.runs, o.gameId, "players");
  const opened = "path" in lab ? await openLab({ game, gameId: o.gameId, report: lab.path, root: o.root, workers: o.workers }) : null;
  const reads: HumanRunRead[] = [];
  try {
    for (const [i, run] of runs.entries()) {
      const acc = sim.runAccount(run);
      const work = sim.deckWork(acc);
      const uses = sim.cardUses(run, acc);
      // Each player's choice at each of the person's decisions, from the same observation (no rollouts: `pnpm sim:runlog` measures them).
      const lined: PlayerLine[] = players.map((p, j) => ({ name: p.name, line: lines[i]![j]!, agreement: sim.agreementOf(sim.compareRun(run, { makeBot: p.make, fightRollouts: 0, runRollouts: 0 })) }));
      const reading: LabReading | string = "why" in lab ? lab.why : await opened!.read(run.summary.deck, run.summary.relics);
      let saved: string | null = null;
      if (typeof reading !== "string" && reading.beats) {
        const file = join(playersDir, "cases", `${run.log.header.runId}.json`);
        mkdirSync(dirname(file), { recursive: true });
        const regression = {
          what: "A person's final deck that beat the search's best in the lab (DESIGN 4.6). Like C2: the search must find it or beat it.",
          game: o.gameId,
          content: run.log.header.build.contentHash,
          run: run.log.header.runId,
          file: run.file,
          tuning: sim.tuningOfLog(run.log),
          deck: run.summary.deck,
          relics: run.summary.relics,
          best: { report: reading.against, deck: bestDeck, relics: best!.best.build.relics },
          lab: reading,
        };
        writeFileSync(file, `${JSON.stringify(regression, null, 1)}\n`);
        saved = shown(o.root, file);
      }
      const claims: Claim[] = sim.claimsOf(run.log.header.runId, work, uses, held);
      reads.push({ run, work, uses, best: bestDeck, players: lined, lab: reading, claims, saved });
    }
  } finally {
    await opened?.close();
  }

  const read: HumanRunsRead = { folders: found.folders, runs: reads, refused: found.refused, same: found.same, c0, bestFrom, strategy };
  const here = sim.gitCommit();
  const reopened = reads.filter((x) => typeof x.lab !== "string" && x.lab.beats).map((x) => x.run.log.header.runId);
  const record = {
    at: new Date().toISOString(),
    game: o.gameId,
    n: c0.n + elsewhere.length,
    refused: found.refused.length,
    runs: [
      ...reads.map((x) => ({ run: x.run.log.header.runId, file: x.run.file, build: here, tuning: sim.tuningOfLog(x.run.log), schema: x.run.log.header.build.schema, result: x.run.summary.result, act: x.run.summary.act, day: x.run.summary.day, lab: x.lab, case: x.saved })),
      ...elsewhere.map((x) => ({ run: x.run, file: x.file, build: x.build, result: x.result, act: x.act, day: x.day, lab: "read on its own build, which reads no lab of this tree" })),
    ],
    discovery: reopened.length > 0 ? { reopened: true, by: reopened } : { reopened: false, by: [] },
    claims: reads.flatMap((x) => x.claims),
    c0: { line: c0.line, measured: c0.measured, gap: c0.gap, moves: c0.moves, acts: c0.acts, bosses: c0.bosses, ahead: c0.ahead.map((a) => ({ run: a.run, player: a.player })) },
  };
  mkdirSync(playersDir, { recursive: true });
  const recordFile = join(playersDir, "owner-runs.json");
  writeFileSync(recordFile, `${JSON.stringify(record, null, 1)}\n`);
  const head = elsewhere.length === 0 ? "" : `Human runs on disk: ${c0.n + elsewhere.length} read, ${c0.n} on this build and ${elsewhere.length} on the builds that wrote them; ${found.refused.length} refused.\n`;
  return { text: `${head}${sim.humanRunsReport(game, read)}${otherBuildsText(other.builds, here)}\nRecorded: ${shown(o.root, recordFile)}`, n: c0.n + elsewhere.length, read, record: recordFile };
}

/**
 * A game's strategy file, from its yard/ folder: in its `players/` folder, which the gameplay lane writes (run/lanes.ts),
 * so the getting-good stage that writes it can end with it. It was `games/<game>/strategy.json`, outside every lane.
 */
export const strategyPath = (yard: string, game: string): string => join(yard, "games", game, "players", "strategy.json");

export async function main(argv: readonly string[]): Promise<number> {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      game: { type: "string" },
      from: { type: "string", multiple: true, default: [] },
      players: { type: "string", default: "expert" },
      lab: { type: "string" },
      strategy: { type: "string" },
      workers: { type: "string", default: "2" },
      runs: { type: "string" },
    },
  });
  const workers = Number(values.workers);
  const players = values.players.split(",").filter((x) => x !== "");
  // With no --game: the first game's runs, and every other run as the game its header names.
  const gameId = values.game ?? DEFAULT_GAME;
  if (!gameIds().includes(gameId) || !Number.isInteger(workers) || workers < 0 || players.length === 0) {
    console.error(`usage: pnpm yard owner-runs [--game ${gameIds().join("|")}] [--from DIR]... [--players expert,...] [--lab PATH|none] [--strategy FILE] [--workers N] [--runs DIR]`);
    return 2;
  }
  const shell = shellGameIds().includes(gameId);
  try {
    if (!shell) {
      const game = await loadGame(gameId);
      for (const p of players) await playerOf(game, p);
    }
  } catch (e) {
    console.error(`yard owner-runs: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
  const folders = [...humanRunFolders(YARD), ...values.from.map((d) => resolve(d))];
  const runs = resolve(values.runs ?? join(YARD, "runs"));
  const r = await ownerRuns({ gameId, root: YARD, folders, players, lab: values.lab ?? null, strategy: resolve(values.strategy ?? strategyPath(YARD, gameId)), workers, runs });
  console.log(r.text);
  if (values.game === undefined) {
    const others = await shellOwnerRuns({ only: null, root: YARD, folders, runs });
    if (others.text !== "") console.log(`\n${others.text}`);
  }
  return 0;
}
