// The exam of the strongest test player: wherever a person has played, does it win at least as often, and does it find
// the decks the person won with. Where it does not, the page says whether its choosing or its playing is at fault.
//
//   node packages/sim/bin/exam.ts --runs DIR --out DIR [--game ID]... [--player P]... [--kinds FILE] [--deck-runs N] [--minutes M] [--limit M] [--workers W]
//   node packages/sim/bin/exam.ts --play DIR [--only TEXT]... [--minutes M] [--limit M] [--workers W]
//
//   --runs DIR      recorded runs of a person (*.jsonl, in it or in folders in it), outside any checkout. Each is replayed
//                   on the build that wrote it (harness/cmd/read-runs.ts)
//   --out DIR       where all of it goes, outside any checkout: a person's play is theirs, and the repository is public.
//                   EXAM.md is the page, more.md the numbers behind it, play/ what is played and its rows, and bare/ the
//                   part of that which may leave this machine (--play)
//   --game ID       only this game; repeatable
//   --player P      a player to examine: any of play-build.ts (--player="--bot t2" for one that begins with a flag), or
//                   told: the strongest, told what each card is worth on that build by a table that some 400 quick runs
//                   make; or kind: the strongest, held to the one of the game's kinds of deck (Game.deckKinds) that wins
//                   most on seeds of its own. Repeatable (default: all three)
//   --kinds FILE    kinds of deck for games that name none: {"<game>": [{"id", "name", "cards": [card ids]}]}
//   --deck-runs N   runs of each player on each build, about: each start is played as often as that takes (default 40)
//   --minutes M     for all of it. When the time is up it says what it has, and how much of the exam that is. Run again,
//                   it goes on from its rows. 0 plays nothing (default: until it is done)
//   --limit M       give a run up after this many minutes by the clock (default 30). On a machine that others fill, a
//                   long run is a slow one, and the long runs are the ones that are won: give it more there
//   --workers W     processes at once (default: the machine's worker slots)
//   --play DIR      only plays: DIR is a bare/ folder, copied to another machine. It has builds, seeds, and lists of the
//                   game's own kinds of deck. Nothing in it is a person's but the seeds they played, and those are not
//                   marked: the runs told their cards, and those from a start that needs more said of it than its seed,
//                   are played by the first form alone. Add the lines of its rows/ to those of play/rows/, and run the
//                   first form again
//   --only TEXT     only jobs whose name holds TEXT (a game, ".hard.plain"); repeatable. Jobs are named in jobs.json
//
// What the numbers mean is said once in src/exam.ts, and what is played, in what order, in src/exam-plan.ts.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import type { Kept } from "../../../harness/cmd/read-runs.ts";
import { Watch, inCheckout, runsIn } from "../../../harness/cmd/read-runs.ts";
import { keptBuild } from "../../../harness/run/build-cache.ts";
import { topOf } from "../../../harness/run/lanes.ts";
import type { Lease } from "../../lock/src/index.ts";
import { capacity, lease } from "../../lock/src/index.ts";
import { atEnd } from "../../tmp/src/index.ts";
import { page } from "../src/exam-page.ts";
import type { KindTried } from "../src/exam-page.ts";
import type { Job, Kind, Plan, Sat } from "../src/exam-plan.ts";
import { KIND, TOLD, TRY, isList, planOf, startId, toSend } from "../src/exam-plan.ts";
import { PLAYED, bestKind } from "../src/exam.ts";
import { FIND, worthsOf } from "../src/find-cards.ts";
import { holdFile } from "../src/hold-file.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";
import { nameOf } from "../src/kit-runner.ts";

const YARD = resolve(import.meta.dirname, "../../..");
const RUNNER = join(YARD, "packages/sim/bin/play-build.ts");
class Say extends Error {}

const rowsIn = (file: string): KitRow[] => (existsSync(file) ? readRows(readFileSync(file, "utf8")) : []);
const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, "utf8")) as T;

/** Whole or not at all: a reader never finds half a file. */
function put(file: string, text: string): void {
  writeFileSync(`${file}.${process.pid}`, text);
  renameSync(`${file}.${process.pid}`, file);
}

// ---- the person's runs ----------------------------------------------------------------------------------------------

/** Folders of run logs: the one named and those in it. */
const foldersIn = (dir: string): string[] => [dir, ...readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? [join(dir, d.name)] : []))];

type Core = { readonly newRun: (pack: Pack, setup: { readonly seed: number; readonly difficulty: string }) => { readonly run: { readonly coldOpen: string } } };
type Pack = { readonly content: { readonly name: string; readonly cards: Readonly<Record<string, unknown>> }; readonly deckKinds?: readonly Kind[]; readonly tunings?: { readonly list: readonly { readonly name: string }[] } };

async function packAt(yard: string, pack: { readonly module: string; readonly export: string }): Promise<Pack> {
  return ((await import(pathToFileURL(join(yard, "..", pack.module)).href)) as Record<string, Pack>)[pack.export]!;
}

type BuildSays = {
  /** In full. */
  readonly commit: string;
  /** Its name for its own content. */
  readonly content: string;
  readonly cards: ReadonlySet<string>;
  /** The tuning a run is under that names none. */
  readonly tuning: string | null;
  /** The fight that a seed alone opens on. */
  readonly opens: (seed: number, difficulty: string) => string;
};

async function buildOf(game: string, asked: string): Promise<BuildSays> {
  const kept = keptBuild({ repo: topOf(YARD), commit: asked, yard: YARD });
  if ("why" in kept) throw new Say(kept.why);
  const file = [kept.yard, YARD].map((y) => join(y, "games", game, "game.json")).find(existsSync);
  if (file === undefined) throw new Say(`the build ${asked} has no game '${game}'`);
  const { pack } = readJson<{ readonly pack: { readonly module: string; readonly export: string } }>(file);
  const its = await packAt(kept.yard, pack);
  const core = (await import(pathToFileURL(join(kept.yard, "packages/core/src/index.ts")).href)) as Core;
  return { commit: kept.commit, content: its.content.name, cards: new Set(Object.keys(its.content.cards)), tuning: its.tunings?.list[0]?.name ?? null, opens: (seed, difficulty) => core.newRun(its, { seed, difficulty }).run.coldOpen };
}

/** A kind of deck that fewer of its cards than this are left of on a build is not one there. */
const LEFT = 3;

/** The game's kinds of deck as it names them today, or as a file names them, of the cards that a build has. */
async function kindsOf(game: string, cards: ReadonlySet<string>, said: Readonly<Record<string, readonly Kind[]>>): Promise<Kind[]> {
  const file = join(YARD, "games", game, "game.json");
  const today = existsSync(file) ? (await packAt(YARD, readJson<{ readonly pack: { readonly module: string; readonly export: string } }>(file).pack)).deckKinds : undefined;
  const its = (said[game] ?? today ?? []).map((k) => ({ id: k.id, name: k.name, cards: k.cards.filter((id) => cards.has(id)) })).filter((k) => k.cards.length >= LEFT);
  // One kind alone is no choice.
  return its.length < 2 ? [] : its;
}

type ReadRuns = { readonly sat: readonly Sat[]; /** Runs opened and hardly played, and runs that could not be read. */ readonly short: readonly Sat[]; readonly none: number; readonly unread: { readonly runs: number; readonly won: number }; readonly titles: Readonly<Record<string, string>>; readonly names: Readonly<Record<string, string>> };

/** What the game is called today. */
function titleOf(game: string): string | null {
  const file = join(YARD, "games", game, "game.json");
  return existsSync(file) ? readJson<{ readonly title: string }>(file).title : null;
}

async function readRuns(runs: string, out: string, games: readonly string[], workers: number): Promise<ReadRuns> {
  const at = join(out, "read");
  const watch = new Watch({ folders: foldersIn(runs), out: at, beside: [], quietMs: 0, workers, say: () => {} });
  const { found, not } = await watch.look();
  if (found === 0) throw new Say(`${runs} holds no run of a person`);
  const kept = readdirSync(join(at, "runs")).filter((f) => f.endsWith(".json")).map((f) => readJson<Kept>(join(at, "runs", f)));
  const sat: Sat[] = [];
  const short: Sat[] = [];
  const [titles, names]: [Record<string, string>, Record<string, string>] = [{}, {}];
  const unread = { runs: not, won: 0 };
  const none = runsIn(foldersIn(runs)).filter(({ log }) => log.actions.length === 0 && (games.length === 0 || games.includes(log.header.game))).length;
  for (const k of kept) {
    if ("why" in k.read) {
      console.error(`run ${k.run.slice(0, 10)} is left out: ${k.read.why}`);
      continue;
    }
    if ("own" in k.read) {
      console.error(`run ${k.run.slice(0, 10)} is left out: no test player can begin where a run of ${k.read.own.title} did`);
      continue;
    }
    const { facts: f, commit: on } = k.read;
    if (games.length > 0 && !games.includes(f.game)) continue;
    const { commit, content, tuning, opens } = await buildOf(f.game, on);
    titles[f.game] ??= titleOf(f.game) ?? f.title;
    Object.assign(names, f.names);
    if (f.opening === null) {
      unread.runs++;
      unread.won += Number(f.result === "won");
      continue;
    }
    const start = { game: f.game, commit, seed: f.seed, difficulty: f.difficulty };
    const run: Sat = { ...start, start: startId(start), opening: opens(f.seed, f.difficulty) === f.opening ? null : f.opening, tuning: f.tuning === tuning ? null : f.tuning, content, acts: f.acts, actions: f.actions, won: f.result === "won", left: f.result === "abandoned" || f.result === "unfinished", cards: f.row.cards, plays: f.plays };
    (f.actions >= PLAYED ? sat : short).push(run);
  }
  return { sat, short, none, unread, titles, names };
}

// ---- playing --------------------------------------------------------------------------------------------------------

/** The folder holds this plan's starts and lists, and no earlier one's. */
function layOut(dir: string, plan: Plan): void {
  rmSync(join(dir, "starts"), { recursive: true, force: true });
  for (const d of ["starts", "cards", "rows"]) mkdirSync(join(dir, d), { recursive: true });
  for (const [name, starts] of Object.entries(plan.starts)) {
    mkdirSync(join(dir, "starts", name));
    for (const s of starts) writeFileSync(join(dir, "starts", name, `${s.runId}.jsonl`), `${JSON.stringify(s)}\n`);
  }
  for (const old of readdirSync(join(dir, "cards"))) if (isList(old) && !(old in plan.cards)) rmSync(join(dir, "cards", old));
  for (const [name, table] of Object.entries(plan.cards)) put(join(dir, "cards", name), JSON.stringify(table));
  put(join(dir, "jobs.json"), JSON.stringify(plan.jobs, null, 1));
}

const children = new Set<ReturnType<typeof spawn>>();
atEnd(() => children.forEach((c) => c.kill("SIGTERM")));

type Ended = "done" | "stopped" | { readonly cannot: string };

/** The machine's slots an exam plays on, held from its first job to its last: a job that asked for its own would wait behind everybody again. */
type Slots = Pick<Lease, "held" | "env"> & { /** A run still going after this many minutes is given up. */ readonly limit: number };

/** One command of play-build.ts, stopped at `until` or once `enough` says so. */
function playBuild(args: readonly string[], slots: Slots, until: number, enough: () => boolean = () => false): Promise<Ended> {
  const child = spawn(process.execPath, [RUNNER, ...args, "--workers", String(slots.held), "--limit", String(slots.limit)], { cwd: YARD, stdio: ["ignore", "ignore", "pipe"], env: { ...process.env, ...slots.env } });
  children.add(child);
  let said = "";
  let stopped = false;
  child.stderr.on("data", (b: Buffer) => void (said = `${said}${b.toString("utf8")}`.slice(-4000)));
  const watch = setInterval(() => {
    if (stopped || (Date.now() < until && !enough())) return;
    stopped = true;
    child.kill("SIGTERM");
  }, 500);
  return new Promise((done, fail) => {
    child.on("error", fail);
    child.on("close", (code) => {
      children.delete(child);
      clearInterval(watch);
      const cannot = /^this build cannot play it: (.*)/m.exec(said)?.[1];
      if (cannot !== undefined) return done({ cannot });
      if (code !== 0 && !stopped) console.error(`  ${said.trim().split("\n").at(-1) ?? "stopped"}`);
      done(stopped ? "stopped" : "done");
    });
  });
}

const buildArgs = (j: Job): string[] => ["--game", j.game, "--commit", j.commit];

/** Plays the quick runs whose cards are drawn at random, and writes what they say each card is worth. */
async function draw(dir: string, j: Job, slots: Slots, until: number): Promise<Ended> {
  const file = join(dir, "rows", `${j.rows}.jsonl`);
  const have = (): number => rowsIn(file).length;
  const seeds = (player: string, from: number, runs: number): string[] => [...buildArgs(j), "--player", player, "--draft", j.draft!, "--seeds", "dev", "--from", String(from), "--runs", String(runs), ...(j.difficulty === "regular" ? ["--regular"] : []), "--out", file];
  if (have() < FIND.first) {
    const ended = await playBuild(seeds(FIND.player, FIND.from, FIND.first), slots, until);
    if (ended !== "done") return ended;
  }
  const first = rowsIn(file).slice(0, FIND.first);
  const dear = first.reduce((s, r) => s + r.seconds, 0) / Math.max(1, first.length) > FIND.dear;
  let ended: Ended = "done";
  const rest = (player: string): Promise<Ended> => playBuild(seeds(player, FIND.from + FIND.first, FIND.runs - FIND.first), slots, until, () => have() >= FIND.runs);
  if (have() < FIND.runs) {
    ended = await rest(dear ? FIND.narrow : FIND.player);
    // A build from before the search took a limit of steps.
    if (typeof ended === "object" && dear) ended = await rest(FIND.narrow.replace(/ --max-steps \d+/, ""));
  }
  const rows = rowsIn(file);
  if (rows.length >= FIND.least) {
    const { content } = await buildOf(j.game, j.commit);
    put(join(dir, "cards", j.cards!), JSON.stringify(worthsOf(content, rows), null, 1));
  }
  return typeof ended === "object" ? ended : rows.length >= FIND.runs ? "done" : "stopped";
}

const startsAt = (dir: string, name: string): string[] => readdirSync(join(dir, "starts", name)).map((f) => f.replace(/\.jsonl$/, ""));

/** How a row's player is named that a file of cards is laid on; null while the file is not made. */
function toldBy(dir: string, file: string): string | null {
  const at = join(dir, "cards", file);
  return existsSync(at) ? nameOf({ player: "", laid: { cards: at } }) : null;
}

/** The rows of a job among those of its file: its starts, played by its player. */
export function rowsOf(dir: string, j: Job): KitRow[] {
  const rows = rowsIn(join(dir, "rows", `${j.rows}.jsonl`));
  if (j.what === "drawn") return rows;
  const starts = new Set(startsAt(dir, j.starts));
  const told = j.cards === undefined ? "" : toldBy(dir, j.cards);
  return told === null ? [] : rows.filter((r) => starts.has(r.start ?? "") && r.salt < j.salts && r.player.includes(told));
}

/** Runs of a job's file that were given up and have no row. */
function lostOf(dir: string, rows: string): number {
  const file = join(dir, "rows", `${rows}.jsonl`);
  if (!existsSync(`${file}.bad`)) return 0;
  const key = (r: Pick<KitRow, "player" | "seed" | "salt">): string => [r.player, r.seed, r.salt].join("|");
  const there = new Set(rowsIn(file).map(key));
  const lines = readFileSync(`${file}.bad`, "utf8").split("\n").filter((l) => l !== "");
  return new Set(lines.map((l) => key(JSON.parse(l) as KitRow)).filter((k) => !there.has(k))).size;
}

const wanted = (dir: string, j: Job): number => (j.what === "drawn" ? FIND.runs : startsAt(dir, j.starts).length * j.salts);

/** Whether a job has runs to play yet, or its table to make. */
const isOpen = (dir: string, j: Job): boolean => rowsOf(dir, j).length < wanted(dir, j) || (j.what === "drawn" && !existsSync(join(dir, "cards", j.cards!)));

/** The kinds of deck a job is to have the best of, by their files, with the runs each was tried in. */
const triedOf = (dir: string, j: Job): { readonly name: string; readonly rows: KitRow[] }[] => {
  const rows = rowsIn(join(dir, "rows", `${j.best!.tried}.jsonl`));
  return j.best!.of.map((name) => ({ name, rows: rows.filter((r) => r.player.includes(toldBy(dir, name)!)) }));
};

/** Once every kind has been tried in most of its runs, the best one's list becomes the job's. */
function choose(dir: string, j: Job): void {
  const best = bestKind(triedOf(dir, j), TRY.runs / 2);
  if (best !== null) put(join(dir, "cards", j.cards!), readFileSync(join(dir, "cards", best.name), "utf8"));
}

/** Plays what is still to be played, one job after another, until the time is up. */
async function playAll(dir: string, asked: readonly Job[], { workers, limit, until }: { readonly workers: number; readonly limit: number; readonly until: number }): Promise<void> {
  const jobs = asked.filter((j) => isOpen(dir, j));
  if (Date.now() >= until || jobs.length === 0) return;
  const slots = lease(workers, { what: "exam" });
  try {
    await Promise.race([slots.ready(), new Promise((up) => until < Infinity && setTimeout(up, until - Date.now()).unref())]);
    slots.setWant(slots.held);
    await playEach(dir, jobs, slots, limit, until);
  } finally {
    slots.release();
  }
}

async function playEach(dir: string, jobs: readonly Job[], lease: Lease, limit: number, until: number): Promise<void> {
  const cannot = join(dir, "cannot.json");
  const not: Record<string, string> = existsSync(cannot) ? readJson(cannot) : {};
  for (const j of jobs) {
    if (Date.now() >= until) return;
    if (lease.excess > 0 && lease.held > 1) lease.give(1);
    const slots: Slots = { held: lease.held, env: lease.env, limit };
    if (j.rows in not || !isOpen(dir, j)) continue;
    if (j.best !== undefined && !existsSync(join(dir, "cards", j.cards!))) choose(dir, j);
    if (j.what === "runs" && j.cards !== undefined && !existsSync(join(dir, "cards", j.cards))) {
      console.error(`${j.rows}: left out, ${j.best === undefined ? "its table is not made yet" : "the kinds of deck have not been tried yet"}`);
      continue;
    }
    console.error(`${new Date().toISOString().slice(11, 16)} ${j.rows}, ${j.starts.split(".").at(-1)}: ${rowsOf(dir, j).length} of ${wanted(dir, j)} runs are there`);
    const ended =
      j.what === "drawn"
        ? await draw(dir, j, slots, until)
        : await playBuild([...buildArgs(j), "--player", j.player, "--starts", join(dir, "starts", j.starts), "--salts", String(j.salts), ...(j.cards === undefined ? [] : ["--cards", join(dir, "cards", j.cards)]), ...(j.draft === undefined ? [] : ["--draft", j.draft]), "--out", join(dir, "rows", `${j.rows}.jsonl`)], slots, until);
    if (typeof ended === "object") {
      not[j.rows] = ended.cannot;
      put(cannot, JSON.stringify(not, null, 1));
      console.error(`  this build cannot play it: ${ended.cannot}`);
    }
  }
}

const doneOf = (dir: string, jobs: readonly Job[]): { readonly played: number; readonly of: number } => {
  // Jobs on the same starts, one for the first time round and one for all, count once.
  const last = new Map(jobs.map((j) => [`${j.rows}|${j.starts}|${j.cards ?? ""}`, j]));
  return [...last.values()].reduce((s, j) => ({ played: s.played + Math.min(rowsOf(dir, j).length, wanted(dir, j)), of: s.of + wanted(dir, j) }), { played: 0, of: 0 });
};

// ---- the command ----------------------------------------------------------------------------------------------------

async function main(): Promise<void> {
  const { values: v } = parseArgs({
    options: {
      runs: { type: "string" },
      out: { type: "string" },
      game: { type: "string", multiple: true, default: [] },
      player: { type: "string", multiple: true, default: [] },
      kinds: { type: "string" },
      "deck-runs": { type: "string", default: "40" },
      minutes: { type: "string" },
      limit: { type: "string", default: "30" },
      workers: { type: "string", default: String(capacity()) },
      play: { type: "string" },
      only: { type: "string", multiple: true, default: [] },
      help: { type: "boolean", default: false },
    },
  });
  if (v.help) return console.log(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  const number = (name: string, text: string, least: number): number => {
    const n = Number(text);
    if (!Number.isFinite(n) || n < least) throw new Say(`--${name} needs a number of ${least} or more, not ${text}`);
    return n;
  };
  const from = Date.now();
  const workers = number("workers", v.workers, 1);
  const until = v.minutes === undefined ? Infinity : from + number("minutes", v.minutes, 0) * 60_000;
  const at = { workers, limit: number("limit", v.limit, 1), until };
  const mine = (jobs: readonly Job[]): Job[] => jobs.filter((j) => v.only.length === 0 || v.only.some((t) => `${j.rows}|${j.starts}`.includes(t)));
  const told = ({ played, of }: { readonly played: number; readonly of: number }): string => `${played} of ${of} runs are played${played < of ? `; the same command goes on from there` : ""}`;

  if (v.play !== undefined) {
    const dir = resolve(v.play);
    const jobs = mine(readJson<Job[]>(join(dir, "jobs.json")));
    if (jobs.length === 0) throw new Say(`no job there is named ${v.only.join(" or ")}`);
    await playAll(dir, jobs, at);
    return console.log(told(doneOf(dir, jobs)));
  }

  if (v.runs === undefined || v.out === undefined) throw new Say("--runs and --out are needed, or --play; the flags are listed at the top of packages/sim/bin/exam.ts");
  const [runs, out] = [resolve(v.runs), resolve(v.out)];
  for (const [flag, dir] of [["runs", runs], ["out", out]] as const) if (inCheckout(dir)) throw new Say(`--${flag} ${dir} is inside a git checkout, and a person's play never goes there: name a folder outside`);
  if (!existsSync(runs)) throw new Say(`there is no folder ${runs}`);
  mkdirSync(out, { recursive: true });
  const held = holdFile(join(out, "exam"));
  if (held !== null) throw new Say(`another exam is running in ${out} (process ${held.heldBy}): wait for it, or name another folder`);
  const read = await readRuns(runs, out, v.game, workers);
  if (read.sat.length === 0) throw new Say(`no run there has ${PLAYED} actions or more`);
  const players = v.player.length === 0 ? ["strongest", TOLD, KIND] : v.player;
  const said = v.kinds === undefined ? {} : readJson<Record<string, readonly Kind[]>>(resolve(v.kinds));
  const kinds: Record<string, Kind[]> = {};
  for (const s of read.sat) kinds[`${s.game}|${s.commit}`] ??= await kindsOf(s.game, (await buildOf(s.game, s.commit)).cards, said);
  const plan = planOf(read.sat, { players, deckRuns: number("deck-runs", v["deck-runs"], 1), kinds });
  const [dir, bare] = [join(out, "play"), join(out, "bare")];
  layOut(dir, plan);
  layOut(bare, toSend(plan));
  await playAll(dir, mine(plan.jobs), at);
  // The tables, and the choice of the best kind: found by playing the test pool's seeds.
  for (const file of new Set(toSend(plan).jobs.flatMap((j) => j.cards ?? []))) if (existsSync(join(dir, "cards", file))) put(join(bare, "cards", file), readFileSync(join(dir, "cards", file), "utf8"));
  const cannot = join(dir, "cannot.json");
  const done = doneOf(dir, plan.jobs);
  const textOf = (file: string): string => (existsSync(join(dir, "cards", file)) ? readFileSync(join(dir, "cards", file), "utf8") : "");
  const tried: Record<string, KindTried[]> = {};
  for (const j of plan.jobs)
    if (j.best !== undefined)
      tried[j.rows.slice(0, -KIND.length - 1)] = triedOf(dir, j).map(({ name, rows }) => ({ name: plan.kinds[name]!, won: rows.filter((r) => r.result === "won").length, runs: rows.length, best: textOf(name) === textOf(j.cards!) }));
  const { short, more } = page({ ...read, players, plan, tried, rows: new Map(plan.jobs.map((j) => [`${j.rows}|${j.starts}`, rowsOf(dir, j)])), cannot: existsSync(cannot) ? readJson(cannot) : {}, lost: Object.fromEntries([...new Set(plan.jobs.map((j) => j.rows))].flatMap((r) => (lostOf(dir, r) === 0 ? [] : [[r, lostOf(dir, r)]]))), done });
  put(join(out, "EXAM.md"), short);
  put(join(out, "more.md"), more);
  console.log(`${short}\n${told(done)}. The page is ${join(out, "EXAM.md")}, the numbers behind it ${join(out, "more.md")}`);
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === import.meta.filename)
  try {
    await main();
  } catch (e) {
    if (!(e instanceof Say || (e as { code?: string }).code?.startsWith("ERR_PARSE_ARGS") === true)) throw e;
    console.error((e as Error).message);
    process.exitCode = 1;
  }
