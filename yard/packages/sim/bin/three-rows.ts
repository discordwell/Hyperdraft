// What a change to a game did to the people who play it: three players on the same seeds, before the change and after it,
// in one small table (packages/sim/THREE-ROWS.md says how to read it).
//
//   node packages/sim/bin/three-rows.ts --game ID [--commit SHA | --tree] [--was SHA | --was hosted] [--runs 40] [--workers N] [--good a,b,c] [--out DIR]
//
//   --commit SHA    the build with the change; --tree: this checkout as it stands. With neither, the build origin/main hosts
//   --was SHA       the build before it. hosted (the default): the one origin/main hosted before that build, or, where it
//                   never hosted that build, the one it hosts now
//   --runs N        runs of each player on each build (default: 40, or as many as fit in about five minutes)
//   --workers N     processes at once (default: the machine's worker slots)
//   --good a,b,c    the good cards, by id or name, for the player who knows them. Default: found by playing, once for these
//                   cards, and kept beside the copies of past builds
//   --out DIR       where the rows go and are looked for (default: beside the copies of past builds)

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Game } from "@yard/core";
import { buildsDir, keptBuild, treeBuild } from "../../../harness/run/build-cache.ts";
import { git } from "../../../harness/run/lanes.ts";
import { capacity } from "../../lock/src/index.ts";
import { atEnd } from "../../tmp/src/index.ts";
import { FIND, TAKE, cardsHash, worthsOf } from "../src/find-cards.ts";
import type { KitRow } from "../src/kit-row.ts";
import { readRows } from "../src/kit-row.ts";
import { kitHash } from "../src/kit.ts";
import { brought, hostedBefore } from "../src/readings-watch.ts";
import { seedsOf } from "../src/seeds.ts";
import type { Played } from "../src/three-rows.ts";
import { shared, tableOf } from "../src/three-rows.ts";

const YARD = resolve(import.meta.dirname, "../../..");
const REPO = dirname(YARD);
const RUNNER = join(YARD, "packages/sim/bin/play-build.ts");

/** Runs of each player where nobody says how many, and the minutes they may take. */
const RUNS = 40;
const MINUTES = 5;
/** Seeds played first, to see what a run costs. */
const FIRST = 8;

class Say extends Error {}

const TAKES = ["game", "commit", "was", "runs", "workers", "good", "out"];
function argsOf(argv: readonly string[]): Map<string, string> {
  const out = new Map<string, string>();
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i]!.replace(/^--/, "");
    if (name === "tree" || name === "help") out.set(name, "");
    else if (TAKES.includes(name) && argv[i + 1] !== undefined) out.set(name, argv[++i]!);
    else throw new Say(`unknown flag, or one without its value: ${argv[i]}`);
  }
  return out;
}

// ---- the two builds ------------------------------------------------------------------------------------------------

type Build = { readonly commit: string; readonly tree: boolean; readonly game: Game };

/** The commit in full, fetched if it is not here. */
function commitOf(asked: string): string {
  const commit = brought(REPO, "origin", asked);
  if (commit === null) throw new Say(`no commit ${asked} here or at origin`);
  return commit;
}

async function buildOf(game: string, asked: string | null): Promise<Build> {
  const kept = asked === null ? { commit: treeBuild(REPO), yard: YARD } : keptBuild({ repo: REPO, commit: commitOf(asked), yard: YARD });
  if ("why" in kept) throw new Say(kept.why);
  const file = join(kept.yard, "games", game, "game.json");
  if (!existsSync(file)) throw new Say(`the build ${short(kept.commit)} has no game '${game}'`);
  const { pack } = JSON.parse(readFileSync(file, "utf8")) as { pack: { module: string; export: string } };
  const content = ((await import(pathToFileURL(join(kept.yard, "..", pack.module)).href)) as Record<string, Game>)[pack.export]!;
  return { commit: kept.commit, tree: asked === null, game: content };
}

const short = (commit: string): string => commit.replace(/^([0-9a-f]{9})[0-9a-f]*/, "$1");

// ---- playing -------------------------------------------------------------------------------------------------------

const children = new Set<ReturnType<typeof spawn>>();
atEnd(() => children.forEach((c) => c.kill("SIGTERM")));

/** One command of play-build.ts, stopped once `enough` says so; or why the build cannot make the player. Runs that failed are left out and said. */
function playBuild(build: Build, args: readonly string[], runs: number, out: string, workers: number, enough?: () => boolean): Promise<string | null> {
  const child = spawn(process.execPath, [RUNNER, "--game", gameId, ...(build.tree ? ["--tree"] : ["--commit", build.commit]), ...args, "--runs", String(runs), "--workers", String(workers), "--limit", "15", "--out", out], {
    cwd: YARD,
    stdio: ["ignore", "ignore", "pipe"],
    // The commands of one table share its workers by the machine's worker lock.
    env: { ...process.env, YARD_LOCK_SLOTS: String(Math.max(workers, capacity())) },
  });
  children.add(child);
  let said = "";
  let stopped = false;
  const watch = enough === undefined ? undefined : setInterval(() => {
    if (!enough()) return;
    stopped = true;
    child.kill("SIGTERM");
  }, 2000);
  child.stderr.on("data", (b: Buffer) => void (said = `${said}${b.toString("utf8")}`.slice(-4000)));
  return new Promise((done, fail) => {
    child.on("error", fail);
    child.on("close", (code) => {
      children.delete(child);
      clearInterval(watch);
      const cannot = /^this build cannot play it: (.*)/m.exec(said)?.[1];
      if (cannot !== undefined) return done(cannot);
      if (code !== 0 && !stopped) console.error(`${out}: ${said.trim().split("\n").at(-1) ?? "stopped"}`);
      done(null);
    });
  });
}

const rowsIn = (file: string): KitRow[] => (existsSync(file) ? readRows(readFileSync(file, "utf8")) : []);
const hashOf = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 8);

/** Says every half minute how many runs there are of those wanted, for as long as `work` goes on. */
async function watched<T>(there: () => number, wanted: number, work: Promise<T>): Promise<T> {
  const tick = setInterval(() => console.error(`  ${there()} of ${wanted} runs`), 30_000);
  try {
    return await work;
  } finally {
    clearInterval(tick);
  }
}

/** Plays the runs that say what a build's cards are worth into `file`; or why it cannot. Those that are there count, runs of these cards from elsewhere too (a reading of the build draws them). */
async function drawRuns(build: Build, file: string, workers: number, until: number): Promise<string | null> {
  const enough = (): boolean => rowsIn(file).length >= FIND.runs || (Date.now() > until && rowsIn(file).length >= FIND.least);
  const draw = (player: string, from: number, runs: number): Promise<string | null> => playBuild(build, ["--player", player, "--draft", `random:${TAKE}`, "--seeds", "dev", "--from", String(from)], runs, file, workers, enough);
  const why = enough() ? null : await draw(FIND.player, FIND.from, FIND.first);
  if (why !== null || enough()) return why;
  const first = new Set(seedsOf("dev", FIND.first, FIND.from));
  const dear = secondsOf(rowsIn(file).filter((r) => first.has(r.seed))) > FIND.dear;
  return draw(dear ? FIND.narrow : FIND.player, FIND.from + FIND.first, FIND.runs - FIND.first);
}

/** The files of worths of these builds' cards, found now where nobody has: one a build, or the same one where the cards are the same. */
async function knownCards(builds: readonly Build[], workers: number): Promise<string[]> {
  const dir = join(dirname(buildsDir()), "cards");
  mkdirSync(dir, { recursive: true });
  const names = builds.map((b) => `${gameId}-${cardsHash(b.game.content)}`);
  const drawn = (name: string): string => join(dir, `${name}.drawn.jsonl`);
  const missing = [...new Set(names)].filter((n) => !existsSync(join(dir, `${n}.json`)));
  if (missing.length > 0) {
    const of = (n: string): Build => builds[names.indexOf(n)]!;
    const until = Date.now() + missing.length * FIND.minutes * 60_000;
    console.error(`finding out which cards are good on ${missing.map((n) => short(of(n).commit)).join(" and ")}, once for these cards: runs whose cards are drawn at random, for ${missing.length * FIND.minutes} minutes at most`);
    const there = (): number => missing.reduce((s, n) => s + Math.min(FIND.runs, rowsIn(drawn(n)).length), 0);
    const why = (await watched(there, FIND.runs * missing.length, Promise.all(missing.map((n) => drawRuns(of(n), drawn(n), workers, until))))).find((w) => w !== null);
    if (why !== undefined) throw new Say(`the cards' worths cannot be found on this build: ${why}. Name the good ones with --good`);
    for (const n of missing) {
      const rows = rowsIn(drawn(n));
      if (rows.length < FIND.least / 2) throw new Say(`only ${rows.length} runs ended: ${drawn(n)}.bad says why. Run the command again, or name the good cards with --good`);
      writeWhole(join(dir, `${n}.json`), JSON.stringify(worthsOf(of(n).game.content.name, rows), null, 1));
      console.error(`  ${short(of(n).commit)}: found from ${rows.length} runs`);
    }
  }
  return names.map((n) => join(dir, `${n}.json`));
}

/** Whole or not at all: a reader never finds half a file. */
function writeWhole(path: string, text: string): void {
  writeFileSync(`${path}.${process.pid}`, text);
  renameSync(`${path}.${process.pid}`, path);
}

/** The cards named, by id: those this build has. One that neither build has is refused. */
function goodCards(named: string, builds: readonly Build[]): string[][] {
  const asked = named.split(",").map((x) => x.trim()).filter((x) => x !== "");
  const idIn = (b: Build, x: string): string | undefined => Object.values(b.game.content.cards).find((c) => c.id === x || c.name.toLowerCase() === x.toLowerCase())?.id;
  const lost = asked.filter((x) => builds.every((b) => idIn(b, x) === undefined));
  if (lost.length > 0) throw new Say(`no card of ${gameId} is called ${lost.join(", ")}`);
  return builds.map((b) => asked.flatMap((x) => idIn(b, x) ?? []));
}

const PLAYERS = ["blind", "habits", "careful"] as const;
type Player = (typeof PLAYERS)[number];
type Arm = { readonly player: Player; readonly build: Build; readonly args: readonly string[]; readonly file: string; why: string | null };

const secondsOf = (rows: readonly KitRow[]): number => rows.reduce((s, r) => s + r.seconds, 0) / Math.max(1, rows.length);

async function playArms(arms: readonly Arm[], runs: Readonly<Record<Player, number>>, workers: number): Promise<void> {
  const able = arms.filter((a) => a.why === null);
  const wanted = (): number => able.reduce((s, a) => s + Math.min(runs[a.player], rowsIn(a.file).length), 0);
  await watched(wanted, able.reduce((s, a) => s + runs[a.player], 0), Promise.all(able.map(async (a) => void (a.why = await playBuild(a.build, [...a.args, "--seeds", "dev", "--from", "0"], runs[a.player], a.file, workers)))));
}

// ---- the command ---------------------------------------------------------------------------------------------------

let gameId = "";

async function main(a: ReadonlyMap<string, string>): Promise<void> {
  gameId = a.get("game") ?? "";
  if (gameId === "") throw new Say("--game is needed; the flags are listed at the top of packages/sim/bin/three-rows.ts");
  if (a.has("tree") && a.has("commit")) throw new Say("--commit and --tree name two builds: give one");
  const number = (k: string, otherwise: number): number => {
    const v = a.get(k);
    if (v !== undefined && !/^[1-9]\d*$/.test(v)) throw new Say(`--${k} needs a whole number of 1 or more, not ${v}`);
    return v === undefined ? otherwise : Number(v);
  };
  const workers = number("workers", capacity());
  const asked = number("runs", RUNS);

  const hosted = (before: string): string | undefined => hostedBefore(REPO, "refs/remotes/origin/main", gameId, before) ?? undefined;
  const name = (k: string): string | undefined => {
    const v = a.get(k);
    return v === undefined || v === "hosted" ? undefined : commitOf(v);
  };
  const changed = a.has("tree") ? null : (name("commit") ?? hosted(""));
  if (changed === undefined) throw new Say(`origin/main hosts no game '${gameId}': name a build with --commit or --tree`);
  const was = name("was") ?? hosted(changed ?? "");
  if (was === undefined) throw new Say(`origin/main hosts no other build of '${gameId}': name the one before with --was`);
  const after = await buildOf(gameId, changed);
  const before = await buildOf(gameId, was);
  if (after.commit === before.commit) throw new Say(`both builds are ${short(after.commit)}: name another with --was`);

  const good = a.get("good");
  const builds = [before, after];
  const careful = good === undefined ? (await knownCards(builds, workers)).map((f) => ["--player", "strongest", "--cards", f]) : goodCards(good, builds).map((ids) => ["--player", ["strongest", ...ids.map((id) => `--prefer ${id}`)].join(" ")]);

  const out = resolve(a.get("out") ?? join(dirname(buildsDir()), "three-rows", gameId));
  mkdirSync(out, { recursive: true });
  const kit = kitHash();
  const arm = (player: Arm["player"], i: 0 | 1, args: readonly string[]): Arm => {
    const told = player !== "careful" ? "" : good === undefined ? `-${hashOf(readFileSync(args.at(-1)!, "utf8"))}` : `-${hashOf(args.join())}`;
    return { player, build: builds[i]!, args, file: join(out, `${short(builds[i]!.commit)}.${player}${told}.${kit}.jsonl`), why: null };
  };
  const arms = PLAYERS.flatMap((p) => ([0, 1] as const).map((i) => arm(p, i, p === "careful" ? careful[i]! : ["--player", p])));

  const from = Date.now();
  const each = (n: number): Record<Player, number> => ({ blind: n, habits: n, careful: n });
  let runs = each(asked);
  if (!a.has("runs")) {
    // A blind run searches nothing and costs under a second.
    runs = { blind: RUNS, habits: FIRST, careful: FIRST };
    await playArms(arms, runs, workers);
    const cost = (["habits", "careful"] as const).map((p) => arms.filter((x) => x.player === p && x.why === null).reduce((s, x) => s + secondsOf(rowsIn(x.file)), 0));
    const more = shared(cost, MINUTES * 60 * workers - ((Date.now() - from) / 1000) * workers, RUNS - FIRST);
    runs = { blind: RUNS, habits: FIRST + more[0]!, careful: FIRST + more[1]! };
  }
  await playArms(arms, runs, workers);

  const played = PLAYERS.map((player): Played => {
    const seeds = new Set(seedsOf("dev", runs[player]));
    const [b, c] = arms.filter((x) => x.player === player) as [Arm, Arm];
    const why = [b.why === null ? null : `before: ${b.why}`, c.why === null ? null : `after: ${c.why}`].filter((w) => w !== null).join("; ");
    const mine = (x: Arm): KitRow[] => rowsIn(x.file).filter((r) => seeds.has(r.seed));
    return why === "" ? { player, before: mine(b), after: mine(c) } : { player, before: [], after: [], why: `cannot play this game (${why})` };
  });
  const cut = PLAYERS.filter((p, i) => played[i]!.why === undefined && runs[p] < asked);
  console.log(`${gameId} on Hard, the same seeds before and after${cut.length === 0 ? "" : `. ${asked} runs of ${cut.join(" and ")} would have taken longer than ${MINUTES} minutes: --runs ${asked} plays them`}`);
  console.log(`before: ${short(before.commit)}   after: ${short(after.commit)}\n`);
  console.log(tableOf(played));
  if (!samePlayers(before, after)) console.log("\nThe two builds' own test players differ too (packages/sim), so part of a difference may be theirs. The blind player is the same.");
  const cost = (p: Arm["player"]): string => `${p} ${secondsOf(arms.flatMap((x) => (x.player === p ? rowsIn(x.file) : []))).toFixed(1)}`;
  console.error(`\n${Math.round((Date.now() - from) / 1000)} s; seconds a run: ${cost("blind")}, ${cost("habits")}, ${cost("careful")}. Rows: ${out}`);
}

/** Whether both builds play with the same sim. */
function samePlayers(a: Build, b: Build): boolean {
  const [x, y] = [a, b].sort((p, q) => Number(p.tree) - Number(q.tree)) as [Build, Build];
  return git(REPO, ["diff", "--name-only", x.commit, ...(y.tree ? [] : [y.commit]), "--", "yard/packages/sim/src"]).trim() === "";
}

try {
  const a = argsOf(process.argv.slice(2));
  if (a.has("help")) console.log(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  else await main(a);
} catch (e) {
  if (!(e instanceof Say)) throw e;
  console.error(e.message);
  process.exitCode = 1;
}
