// `pnpm yard read-runs`: reads each run a person played soon after it is logged, whether or not they say so, and writes
// a short plain page about it to a folder outside the repository.
//
//   pnpm yard read-runs [--from DIR]... [--out DIR] [--beside strongest,habits|none] [--once] [--quiet MIN] [--every SEC]
//                       [--since DATE] [--run ID]... [--again] [--workers N]
//
// It watches folders of run logs. A run is read when its log is new or has grown since it was last read, and it has
// ended or its log has not changed for ten minutes. The page says how the run ended and where; its health by fight; what
// was offered, taken and passed; the rests and hard fights; a card held and looked at and never played; a choice still
// open where the run was left; the longest pauses before a choice (packages/sim/src/run-page.ts). It is written at once,
// and again as each test player ends its run from the same start on the same build (packages/sim/bin/play-build.ts).
//
// Each run is replayed on the build that wrote it, in a scratch copy of its commit (run/on-build.ts), by today's reader
// laid in that copy (packages/sim/src/run-facts.ts). A commit this repository does not hold is read on another build of the
// same content when one of the logs names it, and is asked of origin when none does. A run that cannot be read has
// a page that says why, and is tried again after an hour, then two, then four.
//
// The folder of pages holds index.md, a page a run, runs/<run>.json (what was read, whole) and rows/ (the test players'
// rows). A watch that was stopped goes on from there.
//
// --from DIR      a folder of run logs (*.jsonl); repeatable. Default: where fetch-runs.sh puts the site's runs
//                 ($YARD_HOSTED_RUNS, else ~/.yard/hosted-runs) and its runlogs/
// --out DIR       where the pages go, with index.md over them. Default: ~/.yard/run-pages. Refused inside a checkout:
//                 the repository is public, and a person's play is theirs
// --beside NAMES  the test players set beside each run, or none. Default: strongest,habits. One run of one of them takes
//                 minutes; the newest run's go first, and reading never waits for them
// --since DATE    leave runs that began before this day alone (2026-12-20)
// --once          read what is ready, and stop
// --quiet MIN     how long a run with no end must have been still (default 10)
// --every SEC     how often the folders are looked at (default 60)
// --run ID        only this run (its id or the start of it), ready or not; repeatable
// --again         read runs that were read before too
// --workers N     runs read at once, and test players at once (default 2)

import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { RunLog } from "../../packages/protocol/src/index.ts";
import { RunLogError, readRunLog } from "../../packages/protocol/src/index.ts";
import type { KitRow } from "../../packages/sim/src/kit-row.ts";
import { readRows } from "../../packages/sim/src/kit-row.ts";
import type { Facts, PlayedGame, RunFacts } from "../../packages/sim/src/run-facts.ts";
import type { Beside } from "../../packages/sim/src/run-page.ts";
import { runPage } from "../../packages/sim/src/run-page.ts";
import { removeDir, tempDir } from "../../packages/tmp/src/index.ts";
import { gitTry, topOf } from "../run/lanes.ts";
import { type Wrote, commitOf, copyBuild, holdsCommit, mendReaders, standIns } from "../run/on-build.ts";
import { BUILDS_FILE, hostedRuns } from "./runs.ts";

export const about = "each run a person played, read soon after it is logged: a short page, with the test players beside it";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

// ---- what is ready to read ---------------------------------------------------------------------------------------------

/** A run that was read, as it is kept beside its page (runs/<run>.json): the page is made from this alone. */
export type Kept = {
  readonly run: string;
  readonly startedAt: string | null;
  /** How much of the log there was, and when it was read. */
  readonly actions: number;
  readonly ended: boolean;
  readonly readAt: string;
  readonly page: string;
  readonly read: Read;
  /** How many times in a row it could not be read. */
  readonly failed: number;
  /** The test players set beside it, by the name they are asked for; null: still to play. */
  readonly beside: Readonly<Record<string, Played | null>>;
};

/** What reading a run gave: its facts and the commit it was read on, or why there are none and what its log says of it. */
export type Read = { readonly facts: RunFacts; readonly commit: string } | { readonly why: string; readonly log: Pick<RunLog, "header" | "footer"> };
type Played = { readonly row: KitRow } | { readonly why: string };

export type Found = { readonly file: string; readonly log: RunLog; readonly changedAt: number };

/** Every person's run in the folders, each once, as its longest log. A file that holds no run log is none. */
export function runsIn(folders: readonly string[], cache = new Map<string, { readonly key: string; readonly found: Found | null }>()): Found[] {
  const by = new Map<string, Found>();
  for (const dir of folders) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      if (!f.endsWith(".jsonl") || f === BUILDS_FILE) continue;
      const file = join(dir, f);
      const st = statSync(file);
      const key = `${st.size}/${st.mtimeMs}`;
      let had = cache.get(file);
      if (had?.key !== key) {
        const found = st.isFile() ? foundIn(file, st.mtimeMs) : null;
        // The same log copied here again has not changed, whatever its new time says.
        const again = had?.found?.log.actions.length === found?.log.actions.length;
        cache.set(file, (had = { key, found: found !== null && again ? { ...found, changedAt: had!.found!.changedAt } : found }));
      }
      const { found } = had;
      if (found === null) continue;
      const id = found.log.header.runId;
      if ((by.get(id)?.log.actions.length ?? -1) < found.log.actions.length) by.set(id, found);
    }
  }
  return [...by.values()].sort((a, b) => (b.log.header.startedAt ?? "").localeCompare(a.log.header.startedAt ?? ""));
}

function foundIn(file: string, changedAt: number): Found | null {
  try {
    const { log } = readRunLog(readFileSync(file, "utf8"));
    return log.header.who.kind === "human" ? { file, log, changedAt } : null;
  } catch (e) {
    if (e instanceof RunLogError) return null;
    throw e;
  }
}

const HOUR = 60 * 60_000;

/** Whether to read a run now: it is new or longer than when it was read, and it has ended or been still for `quietMs`. */
export function isReady({ log: { actions, footer }, changedAt }: Found, before: Pick<Kept, "actions" | "ended" | "readAt" | "failed"> | undefined, now: number, quietMs: number): boolean {
  if (actions.length === 0) return false;
  if (footer === null && now - changedAt < quietMs) return false;
  if (before === undefined || actions.length > before.actions || (footer !== null && !before.ended)) return true;
  return before.failed > 0 && now - Date.parse(before.readAt) >= HOUR * 2 ** (before.failed - 1);
}

// ---- reading on the build that wrote it --------------------------------------------------------------------------------

/** Today's reader, as it is laid in a build's copy: one folder in the build's sim, nothing of the build's written over. */
const READER = ["run-facts.ts", "kit-record.ts", "kit-row.ts"];

/** The game a log names, by its manifest's id or as the first game's logs do by its pack's export: from the build's manifests, else this tree's. */
function gameIn(yard: string, name: string): PlayedGame | null {
  for (const games of [join(yard, "games"), join(YARD, "games")])
    for (const id of existsSync(games) ? readdirSync(games) : []) {
      const file = join(games, id, "game.json");
      if (!existsSync(file)) continue;
      const m = JSON.parse(readFileSync(file, "utf8")) as PlayedGame;
      if (m.id === name || (m.pack.export === name && name !== "game")) return { id: m.id, title: m.title, pack: m.pack };
    }
  return null;
}

type Got = { readonly facts: RunFacts; readonly commit: string } | { readonly why: string };
type Ran = { readonly code: number | null; readonly out: string; readonly err: string };
const runNode = (args: readonly string[], cwd: string, limitMs: number): Promise<Ran> =>
  new Promise((done) => {
    const p = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", ...args], { cwd, stdio: ["ignore", "pipe", "pipe"], timeout: limitMs, killSignal: "SIGKILL" });
    let out = "";
    let err = "";
    p.stdout.on("data", (b: Buffer) => void (out += b.toString("utf8")));
    p.stderr.on("data", (b: Buffer) => void (err = `${err}${b.toString("utf8")}`.slice(-4000)));
    // A watch that is stopped takes with it what it started: a player left playing would hold its file of rows.
    const stop = (): void => void p.kill();
    process.on("exit", stop);
    p.on("close", (code) => (process.off("exit", stop), done({ code, out, err })));
  });

/** Reads runs of one build in a scratch copy of it, removed after. */
async function readOnBuild(commit: string, runs: readonly Found[], workers: number, onRead: (f: Found, r: Got) => void): Promise<void> {
  const copy = copyBuild({ repo: topOf(YARD), commit, yard: YARD });
  if ("why" in copy) {
    for (const f of runs) onRead(f, { why: copy.why });
    return;
  }
  try {
    const { not } = mendReaders(copy.yard, YARD);
    const at = join(copy.yard, "packages/sim/read");
    mkdirSync(at, { recursive: true });
    for (const f of READER) copyFileSync(join(YARD, "packages/sim/src", f), join(at, f));
    const queue = [...runs];
    const work = async (): Promise<void> => {
      for (let f = queue.shift(); f !== undefined; f = queue.shift()) {
        const game = gameIn(copy.yard, f.log.header.game);
        if (game === null) {
          onRead(f, { why: `neither its build nor this one has a game "${f.log.header.game}"` });
          continue;
        }
        const r = await runNode([join(at, "run-facts.ts"), f.file, JSON.stringify(game)], copy.yard, 15 * 60_000);
        onRead(f, readOf(r, commit, not.map((n) => `; its own ${n.file} read it, not the mended one (${n.why})`).join("")));
      }
    };
    await Promise.all(Array.from({ length: Math.min(workers, runs.length) }, work));
  } finally {
    copy.remove();
  }
}

function readOf(r: Ran, commit: string, also: string): Got {
  let facts: Facts;
  try {
    facts = JSON.parse(r.out.trim().split("\n").at(-1)!) as Facts;
  } catch {
    return { why: `the reader ended with no answer (${r.code === null ? "stopped after 15 minutes" : `code ${r.code}`}): ${r.err.trim().split("\n").slice(-3).join(" ")}` };
  }
  return facts.ok ? { facts: facts.facts, commit } : { why: `${facts.why.split("\n")[0]}${also}` };
}

// ---- the test players --------------------------------------------------------------------------------------------------

/** Plays a test player from a run's start on the run's build, its row in a file of the run's own: a row that is there is not played again. */
async function playFrom(player: string, log: string, { facts: { run, game }, commit }: { readonly facts: RunFacts; readonly commit: string }, rows: string): Promise<Played> {
  const starts = tempDir("yard-start-");
  try {
    copyFileSync(log, join(starts, basename(log)));
    const out = join(rows, `${run}.${player.replace(/[^a-z0-9]+/gi, "-")}.jsonl`);
    const r = await runNode([join(YARD, "packages/sim/bin/play-build.ts"), "--game", game, "--commit", commit, "--player", player, "--starts", starts, "--out", out, "--workers", "1"], YARD, 3 * HOUR);
    const row = existsSync(out) ? readRows(readFileSync(out, "utf8")).find((x) => x.start === run) : undefined;
    return row !== undefined ? { row } : { why: `did not play it (${lastSaid(r.err) ?? `code ${r.code}`})` };
  } finally {
    removeDir(starts);
  }
}

/** The last thing a command said on its way out that is neither its progress nor a line of a stack. */
const lastSaid = (err: string): string | undefined => err.split("\n").filter((l) => l.trim() !== "" && !/^\s+at |^\d+ of \d+$/.test(l)).at(-1);

const NAMES: Readonly<Record<string, string>> = { strongest: "the strongest player", habits: "the player with habits", expert: "the expert" };

// ---- the watch ---------------------------------------------------------------------------------------------------------

export type WatchOptions = {
  readonly folders: readonly string[];
  readonly out: string;
  readonly beside: readonly string[];
  readonly quietMs: number;
  /** Runs that began before this are left alone (ISO). */
  readonly since?: string;
  /** Only these runs, by the start of their ids, ready or not. */
  readonly only?: readonly string[];
  readonly again?: boolean;
  readonly workers: number;
  readonly now?: () => number;
  readonly say?: (line: string) => void;
  /** Reads runs of one build, and plays a test player from a run's start; given by a test alone. */
  readonly readOn?: typeof readOnBuild;
  readonly play?: typeof playFrom;
};

/** Reads the runs that are ready and writes their pages, and plays the test players beside them meanwhile. What it knows is what its folder holds. */
export class Watch {
  private readonly o: Required<Pick<WatchOptions, "now" | "say" | "readOn" | "play">> & WatchOptions;
  private readonly cache: Parameters<typeof runsIn>[1] = new Map();
  private readonly kept = new Map<string, Kept>();
  /** Read by this watch: `again` and `only` ask for a run once. */
  private readonly done = new Set<string>();
  private readonly playing = new Map<string, Promise<void>>();

  constructor(o: WatchOptions) {
    this.o = { now: Date.now, say: console.log, readOn: readOnBuild, play: playFrom, ...o };
    for (const d of ["runs", "rows"]) mkdirSync(join(o.out, d), { recursive: true });
    for (const f of readdirSync(join(o.out, "runs")).filter((x) => x.endsWith(".json"))) {
      const k = JSON.parse(readFileSync(join(o.out, "runs", f), "utf8")) as Kept;
      this.kept.set(k.run, k);
    }
  }

  /** One look at the folders: reads what is ready, and starts test players up to `workers` at once. */
  async look(): Promise<void> {
    const { only, since, again, now, quietMs } = this.o;
    const all = runsIn(this.o.folders, this.cache);
    const mine = all.filter(({ log: { header: h } }) => (only === undefined || only.some((x) => h.runId.startsWith(x))) && (since === undefined || (h.startedAt ?? "") >= since));
    const ready = mine.filter((f) => {
      const id = f.log.header.runId;
      const first = !this.done.has(id);
      return (first && only !== undefined) || isReady(f, first && again === true ? undefined : this.kept.get(id), now(), quietMs);
    });
    if (ready.length > 0) await this.read(ready, all);
    this.playNext(mine);
  }

  /** Waits for a test player to end; false when none plays. */
  async played(): Promise<boolean> {
    if (this.playing.size === 0) return false;
    await Promise.race(this.playing.values());
    return true;
  }

  private async read(ready: readonly Found[], all: readonly Found[]): Promise<void> {
    const repo = topOf(YARD);
    const own = (f: Found): string | undefined => commitOf(f.log.header.build.commit)?.commit;
    const wrote = all.flatMap((f): Wrote[] => {
      const { game, build } = f.log.header;
      const commit = own(f);
      return commit === undefined ? [] : [{ game, commit, contentHash: build.contentHash, schema: build.schema }];
    });
    const instead = standIns(repo, wrote);
    if (ready.some((f) => own(f) !== undefined && !instead.has(own(f)!) && !holdsCommit(repo, own(f)!))) gitTry(repo, ["fetch", "--quiet", "--no-auto-maintenance", "--no-write-fetch-head", "origin"]);
    const by = new Map<string, Found[]>();
    for (const f of ready) {
      const its = own(f);
      if (its === undefined) this.onRead(f, { why: "its log names no commit, so no build can replay it" });
      else {
        const commit = instead.get(its) ?? its;
        by.set(commit, [...(by.get(commit) ?? []), f]);
      }
    }
    for (const [commit, runs] of by) await this.o.readOn(commit, runs, this.o.workers, (f, r) => this.onRead(f, r));
  }

  private onRead({ log }: Found, r: Got): void {
    const { header: h, actions, footer } = log;
    this.done.add(h.runId);
    const before = this.kept.get(h.runId);
    const at = new Date(this.o.now()).toISOString();
    const k: Kept = {
      run: h.runId,
      startedAt: h.startedAt,
      actions: actions.length,
      ended: footer !== null,
      readAt: at,
      page: before?.page ?? `${(h.startedAt ?? at).slice(0, 16).replace(/[-:]/g, "").replace("T", "-")}-${h.game}-${h.runId.slice(0, 10)}.md`,
      read: "why" in r ? { why: r.why, log: { header: h, footer } } : r,
      failed: "why" in r ? (before?.failed ?? 0) + 1 : 0,
      // The start is the same however far the run went on: a row that is there stays.
      beside: this.o.again === true ? {} : (before?.beside ?? {}),
    };
    this.keep(k);
    this.o.say(`${at.slice(0, 16).replace("T", " ")} ${titleOf(k)}: ${join(this.o.out, k.page)}`);
  }

  private playNext(mine: readonly Found[]): void {
    for (const f of mine)
      for (const player of this.o.beside) {
        const run = f.log.header.runId;
        const k = this.kept.get(run);
        const id = `${run} ${player}`;
        if (this.playing.size >= this.o.workers) return;
        if (k === undefined || "why" in k.read || (k.beside[player] ?? null) !== null || this.playing.has(id)) continue;
        const read = k.read;
        const play = async (): Promise<void> => {
          const got = await this.o.play(player, f.file, read, join(this.o.out, "rows")).catch((e: unknown): Played => ({ why: `did not play it (${e instanceof Error ? e.message : String(e)})` }));
          const now = this.kept.get(run)!;
          this.keep({ ...now, beside: { ...now.beside, [player]: got } });
          this.o.say(`${run.slice(0, 10)}, ${NAMES[player] ?? player}: ${"row" in got ? got.row.result : got.why}`);
        };
        this.playing.set(id, play().finally(() => this.playing.delete(id)));
      }
  }

  /** Keeps what is known of a run, and writes its page and the list of pages from it. */
  private keep(k: Kept): void {
    this.kept.set(k.run, k);
    this.put(join("runs", `${k.run}.json`), `${JSON.stringify(k)}\n`);
    this.put(k.page, pageOf(k, this.o.beside));
    const newest = [...this.kept.values()].sort((a, b) => b.page.localeCompare(a.page));
    this.put("index.md", `# Runs read\n\n${newest.map((x) => `- ${(x.startedAt ?? x.readAt).slice(0, 16).replace("T", " ")} [${titleOf(x)}](${x.page})`).join("\n")}\n`);
  }

  /** A file is there whole or not at all, whenever the watch is stopped. */
  private put(file: string, text: string): void {
    const at = join(this.o.out, file);
    writeFileSync(`${at}.new`, text);
    renameSync(`${at}.new`, at);
  }
}

function pageOf(k: Kept, players: readonly string[]): string {
  if ("why" in k.read) return unreadPage(k, k.read);
  const beside = [...new Set([...players, ...Object.keys(k.beside)])].map((p): Beside => ({ name: NAMES[p] ?? p, ...(k.beside[p] ?? { why: "still to play" }) }));
  return runPage(k.read.facts, beside, k.readAt);
}

const titleOf = (k: Kept): string => pageOf(k, []).split("\n")[0]!.replace(/^# /, "");

/** The page of a run that could not be replayed: why, and what its log says of itself. */
function unreadPage(k: Kept, { why, log: { header: h, footer } }: Extract<Read, { readonly why: string }>): string {
  const s = footer?.summary;
  const says = s === undefined ? "The log has no end." : `Its own log says: ${s.result}${typeof s.act === "number" ? `, Act ${s.act}, day ${s.day}, ${s.hp} of ${s.maxHp} health` : ""}.`;
  return `# ${h.game}, ${h.setup.difficulty}: not read\n\nRun ${k.run.slice(0, 10)}, build ${h.build.commit ?? "unknown"}, ${k.actions} actions. Tried ${k.readAt.slice(0, 16).replace("T", " ")} UTC.\n\nIt could not be replayed: ${why}.\n\n${says}\n`;
}

/** Whether a folder, or the nearest one above it that exists, is in a git checkout. */
export function inCheckout(dir: string): boolean {
  let at = resolve(dir);
  while (!existsSync(at)) at = dirname(at);
  return gitTry(at, ["rev-parse", "--is-inside-work-tree"]).out.trim() === "true";
}

/** One watch at a time writes a folder. Returns why not, or null when it is this process's. */
function holdFolder(out: string): string | null {
  const lock = join(out, "watch.lock");
  if (existsSync(lock)) {
    const pid = Number(readFileSync(lock, "utf8"));
    try {
      process.kill(pid, 0);
      return `another watch (process ${pid}) writes to ${out}`;
    } catch {
      rmSync(lock, { force: true });
    }
  }
  mkdirSync(out, { recursive: true });
  writeFileSync(lock, String(process.pid));
  process.on("exit", () => rmSync(lock, { force: true }));
  for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => process.exit(1));
  return null;
}

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v } = parseArgs({
    args: [...argv],
    options: {
      from: { type: "string", multiple: true, default: [] },
      out: { type: "string", default: join(homedir(), ".yard", "run-pages") },
      beside: { type: "string", default: "strongest,habits" },
      once: { type: "boolean", default: false },
      since: { type: "string" },
      quiet: { type: "string", default: "10" },
      every: { type: "string", default: "60" },
      run: { type: "string", multiple: true },
      again: { type: "boolean", default: false },
      workers: { type: "string", default: "2" },
    },
  });
  const [quiet, every, workers] = [v.quiet, v.every, v.workers].map(Number) as [number, number, number];
  if (!(quiet >= 0) || !(every >= 1) || !Number.isInteger(workers) || workers < 1 || (v.since !== undefined && Number.isNaN(Date.parse(v.since)))) {
    console.error("usage: pnpm yard read-runs [--from DIR]... [--out DIR] [--beside strongest,habits|none] [--once] [--quiet MIN] [--every SEC] [--since DATE] [--run ID]... [--again] [--workers N]");
    return 2;
  }
  const out = resolve(v.out);
  if (inCheckout(out)) {
    console.error(`yard read-runs: ${out} is inside a git checkout, and a person's play never goes there. Name a folder outside with --out.`);
    return 2;
  }
  const hosted = hostedRuns();
  const folders = v.from.length > 0 ? v.from.map((d) => resolve(d)) : [hosted, join(hosted, "runlogs")];
  const missing = folders.filter((d) => !existsSync(d));
  if (missing.length === folders.length) {
    console.error(`yard read-runs: no folder of run logs at ${missing.join(" or ")}`);
    return 2;
  }
  const held = holdFolder(out);
  if (held !== null) {
    console.error(`yard read-runs: ${held}`);
    return 2;
  }
  const once = v.once || v.run !== undefined;
  const beside = v.beside === "none" ? [] : v.beside.split(",").map((p) => p.trim()).filter((p) => p !== "");
  const watch = new Watch({ folders, out, beside, quietMs: quiet * 60_000, workers, again: v.again, ...(v.since === undefined ? {} : { since: new Date(v.since).toISOString() }), ...(v.run === undefined ? {} : { only: v.run }) });
  if (!once) console.log(`watching ${folders.join(" and ")}; pages go to ${out}`);
  for (;;) {
    await watch.look();
    if (once) {
      if (!(await watch.played())) return 0;
    } else await Promise.race([watch.played().then((any) => any || new Promise(() => {})), new Promise((next) => setTimeout(next, every * 1000))]);
  }
}
