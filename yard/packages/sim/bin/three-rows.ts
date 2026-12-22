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
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import type { Game } from "@yard/core";
import { buildsDir, keptBuild, treeBuild } from "../../../harness/run/build-cache.ts";
import { git } from "../../../harness/run/lanes.ts";
import { capacity } from "../../lock/src/index.ts";
import { atEnd } from "../../tmp/src/index.ts";
import { CardStore } from "../src/card-store.ts";
import { FIND, TAKE, cardsHash } from "../src/find-cards.ts";
import { HELD, isHeld } from "../src/hold-file.ts";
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
/** How often a command looks whether there are runs enough, or a file it waits for is free. */
const LOOK_MS = 2000;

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

/** How a command of play-build.ts ended: every run was tried, or there were enough; or it stopped short, and why. */
type Ended = { readonly how: "whole" } | { readonly how: "cannot" | "broke"; readonly why: string };

/**
 * Plays runs into `out` with play-build.ts until all were tried or there are `enough`. Where another command writes that
 * file it is playing the same runs: this one waits for it, and plays what it left.
 */
async function playBuild(build: Build, args: readonly string[], runs: number, out: string, workers: number, enough: () => boolean): Promise<Ended> {
  for (let waited = false; !enough(); waited = true) {
    const ended = await playOnce(build, args, runs, out, workers, enough);
    if (ended.how !== "broke" || !ended.why.includes(HELD)) return ended;
    if (!waited) console.error(`${ended.why}: waiting for it`);
    while (isHeld(out) && !enough()) await sleep(LOOK_MS);
  }
  return { how: "whole" };
}

function playOnce(build: Build, args: readonly string[], runs: number, out: string, workers: number, enough: () => boolean): Promise<Ended> {
  const child = spawn(process.execPath, [RUNNER, "--game", gameId, ...(build.tree ? ["--tree"] : ["--commit", build.commit]), ...args, "--runs", String(runs), "--workers", String(workers), "--limit", "15", "--out", out], {
    cwd: YARD,
    stdio: ["ignore", "pipe", "pipe"],
    // The commands of one table share its workers by the machine's worker lock.
    env: { ...process.env, YARD_LOCK_SLOTS: String(Math.max(workers, capacity())) },
  });
  children.add(child);
  let said = "";
  let tally = "";
  let stopped = false;
  const watch = setInterval(() => {
    if (!enough()) return;
    stopped = true;
    child.kill("SIGTERM");
  }, LOOK_MS);
  child.stderr.on("data", (b: Buffer) => void (said = `${said}${b.toString("utf8")}`.slice(-4000)));
  child.stdout.on("data", (b: Buffer) => void (tally += b.toString("utf8")));
  return new Promise((done, fail) => {
    child.on("error", fail);
    child.on("close", () => {
      children.delete(child);
      clearInterval(watch);
      const cannot = /^this build cannot play it: (.*)/m.exec(said)?.[1];
      if (cannot !== undefined) return done({ how: "cannot", why: cannot });
      // It says what the runs came to once each was tried, those that failed too.
      done(stopped || tally !== "" ? { how: "whole" } : { how: "broke", why: said.trim().split("\n").at(-1) || "its process was stopped" });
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

/** The cards of a build whose worths are looked for, by the store's name for them. */
type Cards = { readonly name: string; readonly build: Build };

/** Plays the runs that say what these cards are worth until they are found, and writes the worths. Runs that are there count, runs of these cards from elsewhere too (a reading of the build draws them). */
async function findCards({ name, build }: Cards, store: CardStore, workers: number, until: number): Promise<void> {
  const file = store.drawnFile(name);
  const there = (): number => store.drawn(name).length;
  const enough = (): boolean => store.isFound(name) || (Date.now() > until && there() >= FIND.least);
  const draw = async (player: string, from: number, runs: number): Promise<void> => {
    const ended = await playBuild(build, ["--player", player, "--draft", `random:${TAKE}`, "--seeds", "dev", "--from", String(from)], runs, file, workers, enough);
    if (ended.how === "cannot") throw new Say(`the cards' worths cannot be found on this build: ${ended.why}. Name the good ones with --good`);
    if (ended.how === "broke") throw new Say(`finding the good cards of ${short(build.commit)} broke off after ${there()} runs: ${ended.why}. The same command goes on from there; --good names the cards instead`);
  };
  await draw(FIND.player, FIND.from, FIND.first);
  const first = new Set(seedsOf("dev", FIND.first, FIND.from));
  const dear = secondsOf(store.drawn(name).filter((r) => first.has(r.seed))) > FIND.dear;
  await draw(dear ? FIND.narrow : FIND.player, FIND.from + FIND.first, FIND.runs - FIND.first);
  if (there() < FIND.least) throw new Say(`only ${there()} of the runs that find the good cards of ${short(build.commit)} came to an end: ${file}.bad says why. The same command tries the others again; --good names the cards instead`);
  store.write(name, build.game.content.name, store.runsForAll([name]));
}

/** What each build's cards are worth, found now where nobody has: a file a build, all from the same number of runs. */
async function knownCards(builds: readonly Build[], workers: number): Promise<{ readonly files: readonly string[]; readonly runs: number }> {
  const store = new CardStore(join(dirname(buildsDir()), "cards"));
  const all = builds.map((build): Cards => ({ name: `${gameId}-${cardsHash(build.game.content)}`, build }));
  const missing = all.filter(({ name }, i) => all.findIndex((c) => c.name === name) === i && !store.isFound(name));
  if (missing.length > 0) {
    const minutes = missing.length * FIND.minutes;
    console.error(`finding out which cards are good on ${missing.map((c) => short(c.build.commit)).join(" and ")}, once for these cards: runs whose cards are drawn at random, for ${minutes} minutes at most`);
    const until = Date.now() + minutes * 60_000;
    const there = (): number => missing.reduce((s, c) => s + Math.min(FIND.runs, store.drawn(c.name).length), 0);
    await watched(there, FIND.runs * missing.length, Promise.all(missing.map((c) => findCards(c, store, workers, until))));
  }
  const runs = store.runsForAll(all.map((c) => c.name));
  return { files: all.map((c) => store.write(c.name, c.build.game.content.name, runs)), runs };
}

/** The cards named, by id: those this build has. One that neither build has is refused. */
function goodCards(named: string, builds: readonly Build[]): string[][] {
  const asked = named.split(",").map((x) => x.trim()).filter((x) => x !== "");
  if (asked.length === 0) throw new Say("--good names no card");
  const idIn = (b: Build, x: string): string | undefined => Object.values(b.game.content.cards).find((c) => c.id === x || c.name.toLowerCase() === x.toLowerCase())?.id;
  const lost = asked.filter((x) => builds.every((b) => idIn(b, x) === undefined));
  if (lost.length > 0) throw new Say(`no card of ${gameId} is called ${lost.join(", ")}`);
  return builds.map((b) => asked.flatMap((x) => idIn(b, x) ?? []));
}

const PLAYERS = ["blind", "habits", "careful"] as const;
type Player = (typeof PLAYERS)[number];
type Arm = { readonly player: Player; readonly build: Build; readonly args: readonly string[]; readonly file: string; why: string | null };

const secondsOf = (rows: readonly KitRow[]): number => rows.reduce((s, r) => s + r.seconds, 0) / Math.max(1, rows.length);

/** Plays each player's first `runs` seeds on both builds, but for those before `from`, which were tried already. */
async function playArms(arms: readonly Arm[], runs: Readonly<Record<Player, number>>, workers: number, from: Readonly<Record<Player, number>>): Promise<void> {
  const able = arms.filter((a) => a.why === null && runs[a.player] > from[a.player]);
  const wanted = (a: Arm): number[] => seedsOf("dev", runs[a.player] - from[a.player], from[a.player]);
  const there = (a: Arm): number => {
    const seeds = new Set(rowsIn(a.file).map((r) => r.seed));
    return wanted(a).filter((s) => seeds.has(s)).length;
  };
  const all = able.reduce((s, a) => s + wanted(a).length, 0);
  const play = async (a: Arm): Promise<void> => {
    const ended = await playBuild(a.build, [...a.args, "--seeds", "dev", "--from", String(from[a.player])], wanted(a).length, a.file, workers, () => there(a) === wanted(a).length);
    if (ended.how === "cannot") a.why = ended.why;
    if (ended.how === "broke") throw new Say(`${a.player} on ${short(a.build.commit)} broke off: ${ended.why}. The same command goes on from there`);
  };
  await watched(() => able.reduce((s, a) => s + there(a), 0), all, Promise.all(able.map(play)));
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
  const known = good === undefined ? await knownCards(builds, workers) : null;
  const careful = known === null ? goodCards(good!, builds).map((ids) => ["--player", ["strongest", ...ids.map((id) => `--prefer ${id}`)].join(" ")]) : known.files.map((f) => ["--player", "strongest", "--cards", f]);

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
  let tried = each(0);
  if (!a.has("runs")) {
    // A blind run searches nothing and costs under a second.
    runs = { blind: RUNS, habits: FIRST, careful: FIRST };
    await playArms(arms, runs, workers, tried);
    tried = runs;
    const cost = (["habits", "careful"] as const).map((p) => arms.filter((x) => x.player === p && x.why === null).reduce((s, x) => s + secondsOf(rowsIn(x.file)), 0));
    const more = shared(cost, MINUTES * 60 * workers - ((Date.now() - from) / 1000) * workers, RUNS - FIRST);
    runs = { blind: RUNS, habits: FIRST + more[0]!, careful: FIRST + more[1]! };
  }
  await playArms(arms, runs, workers, tried);

  const played = PLAYERS.map((player): Played => {
    const seeds = new Set(seedsOf("dev", runs[player]));
    const [b, c] = arms.filter((x) => x.player === player) as [Arm, Arm];
    const why = [b.why === null ? null : `before: ${b.why}`, c.why === null ? null : `after: ${c.why}`].filter((w) => w !== null).join("; ");
    const mine = (x: Arm): KitRow[] => rowsIn(x.file).filter((r) => seeds.has(r.seed));
    return why === "" ? { player, before: mine(b), after: mine(c), asked: runs[player] } : { player, before: [], after: [], why: `cannot play this game (${why})` };
  });
  const cut = PLAYERS.filter((p, i) => played[i]!.why === undefined && runs[p] < asked);
  console.log(`${gameId} on Hard, the same seeds before and after${cut.length === 0 ? "" : `. ${asked} runs of ${cut.join(" and ")} would have taken longer than ${MINUTES} minutes: --runs ${asked} plays them`}`);
  console.log(`before: ${short(before.commit)}   after: ${short(after.commit)}\n`);
  console.log(tableOf(played));
  if (known !== null) console.log(`careful was told what the cards are worth from ${known.runs} runs on each side${known.runs < FIND.runs ? `, where ${FIND.runs} are wanted: it knows them less well than it could, before and after alike` : ""}`);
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
  // What still plays or waits for the table ends with it.
  process.exit(1);
}
