// A census of pairs on a hosted build, on any commit, or on this tree: every two things a run can own together, tried in
// fights with one foe and at the bosses, for the pairs that do together what neither does alone (pairs-census.ts says what
// is looked for and how). Two lists come out: the pairs that play themselves, and those that are absurd and fun.
//
//   node packages/sim/bin/pairs.ts --game ID [--commit SHA | --tree] --out FILE.jsonl [--page FILE.md]
//   node packages/sim/bin/pairs.ts --read FILE.jsonl [--beside FILE,...] [--page FILE.md]
//   node packages/sim/bin/pairs.ts --tell FILE.jsonl [--show "card:ID + relic:ID"]
//   node packages/sim/bin/pairs.ts --game ID [--commit SHA | --tree] --show "card:ID + relic:ID" --case ID [--base start|N] [--who quick|patient|eager]
//
//   --game ID        the game, by its manifest's id
//   --commit SHA     the build; --tree: this checkout as it stands. With neither, the build origin/main hosts
//   --out FILE       the fights, a line for each pair in each round, written as they are played. A stopped command goes on
//                    where it was
//   --page FILE      the two lists, for the game's builders
//   --beside FILE,.. the same census on other shuffles, ended: the page says of each pair in how many of them it was found
//   --shuffles N     other shuffles with another number (default 0): the same command on others says how sure a list is
//   --with ID,...    only the pairs with at least one of these in them, for a build that changed these: a card's or a relic's
//                    id, or card:ID and relic:ID where the two share one
//   --rows FILE,...  rows of bin/play-build.ts on the game: the health a run comes to a hard fight with is read from them
//                    (without: four fifths of it)
//   --workers W      processes at once (default: the machine's worker slots)
//   --read FILE      the page of an ended census, played nowhere
//   --tell FILE      the fights an ended census watched, turn by turn: two of each pair it found, and its things alone
//                    on the same boards
//   --show A + B     one fight of a pair, turn by turn, and the same fight without it
//
// A build is copied out of git once into ~/.yard/builds (YARD_BUILDS names another folder) and kept.

import { createHash } from "node:crypto";
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { gitTry } from "../../../harness/run/lanes.ts";
import { keptBuild, treeBuild } from "../../../harness/run/build-cache.ts";
import { capacity } from "../../lock/src/index.ts";
import { HELD, holdFile } from "../src/hold-file.ts";
import { mendBuild } from "../src/kit-mend.ts";
import { readRows } from "../src/kit-row.ts";
import { page } from "./pairs-page.ts";
import type { CaseSeen, Fight, FightJob, Thing, Who } from "./pairs-play.ts";
import { CannotPlay, Pool, layPairs, pairsHash } from "./pairs-pool.ts";
import type { Unit } from "./pairs-worker.ts";
import type { CensusResult, Play } from "./pairs-census.ts";
import { census, didIt } from "./pairs-census.ts";
import { seedsOf } from "../src/seeds.ts";

const YARD = resolve(import.meta.dirname, "../../..");
const REPO = dirname(YARD);
const HOSTED = "origin/main";

class Say extends Error {}

const TAKES = ["game", "commit", "out", "page", "shuffles", "with", "beside", "rows", "workers", "read", "tell", "show", "case", "base", "who", "turns", "long"];
type Args = Readonly<Record<string, string>>;

function argsOf(argv: readonly string[]): Args {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const name = argv[i]!.replace(/^--/, "");
    if (name === "tree" || name === "help") out[name] = "yes";
    else if (TAKES.includes(name) && argv[i]!.startsWith("--")) {
      const v = argv[++i];
      if (v === undefined) throw new Say(`--${name} needs a value`);
      out[name] = v;
    } else throw new Say(`unknown flag ${argv[i]}`);
  }
  return out;
}

function count(a: Args, k: string, otherwise: number, least = 0): number {
  const v = a[k];
  if (v === undefined) return otherwise;
  if (!/^\d+$/.test(v) || Number(v) < least) throw new Say(`--${k} needs a whole number of ${least} or more, not ${v}`);
  return Number(v);
}

type Build = { readonly commit: string; readonly yard: string; readonly dir: string };

function buildOf(a: Args, game: string): Build {
  if (a["tree"] !== undefined && a["commit"] !== undefined) throw new Say("--commit and --tree name two builds: give one");
  if (a["tree"] !== undefined) return { commit: treeBuild(REPO), yard: YARD, dir: import.meta.dirname };
  const hosted = gitTry(REPO, ["show", `${HOSTED}:yard/games/${game}/release.json`]);
  if (a["commit"] === undefined && hosted.code !== 0) throw new Say(`${HOSTED} hosts no game '${game}'; name a build with --commit or --tree`);
  const kept = keptBuild({ repo: REPO, commit: a["commit"] ?? (JSON.parse(hosted.out) as { commit: string }).commit, yard: YARD });
  if ("why" in kept) throw new Say(kept.why);
  mendBuild(kept.yard);
  return { ...kept, dir: layPairs(kept.yard) };
}

function openPool(a: Args, game: string, build: Build): Pool {
  const manifest = manifestOf(build.yard, game);
  if (manifest === undefined) throw new Say(`the build has no game '${game}'`);
  const { pack } = JSON.parse(readFileSync(manifest, "utf8")) as { pack: { module: string; export: string } };
  const table = join("games", game, "players/run-policy.json");
  const quick = ["--game", game, "--bot", "greedy"];
  const flags = [...(existsSync(join(build.yard, table)) ? [[...quick, "--policy", table]] : []), [...quick, "--policy", "prior"], quick];
  return new Pool({ yard: build.yard, dir: build.dir, pack, flags, workers: count(a, "workers", capacity(), 1) });
}

/** The runs whose decks are the usual ones. */
const USUAL_RUNS = 6;
const usualSeeds = (shuffles: number): readonly number[] => seedsOf("dev", USUAL_RUNS, USUAL_RUNS * shuffles);

/** The middle share of its health a run came to a hard fight or a boss with, by act; a row's own player played it. */
function healthOf(files: readonly string[]): Record<number, number> {
  const by = new Map<number, number[]>();
  for (const f of files) for (const r of readRows(readFileSync(f, "utf8"))) for (const x of r.fights) if (x.tier !== "normal") by.set(x.act, [...(by.get(x.act) ?? []), x.hpIn / x.maxHp]);
  return Object.fromEntries([...by].map(([act, xs]) => [act, Math.round(100 * xs.sort((p, q) => p - q)[Math.floor(xs.length / 2)]!) / 100]));
}

type Row =
  | { readonly v: 1; readonly row: "census"; readonly game: string; readonly commit: string; readonly pairs: string; readonly shuffles: number; readonly with?: readonly string[] }
  | { readonly v: 1; readonly row: "unit"; readonly round: string; readonly key: string; readonly pair: readonly string[]; /** Where each was fought and by whom; the first round's are all alike and are left out. */ readonly jobs?: readonly FightJob[]; readonly fights: readonly Fight[]; /** Seconds the census had taken by then, in all its goes. */ readonly t?: number }
  /** What the page needs of the game besides the fights. */
  | { readonly v: 1; readonly row: "game"; readonly title: string; readonly workers: number; readonly things: readonly Thing[]; readonly cases: readonly CaseSeen[]; /** The health its fights are begun with: kept, so that a census taken up again fights the same ones. */ readonly health?: Readonly<Record<number, number>> }
  | { readonly v: 1; readonly row: "done"; readonly seconds: number; readonly result: CensusResult };

type Ended = { readonly head: Row & { readonly row: "census" }; readonly rows: readonly Row[]; readonly done: Row & { readonly row: "done" } };

function ended(file: string): Ended {
  const rows = readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Row);
  const [head, done] = [rows[0]!, rows.at(-1)!];
  if (head.row !== "census") throw new Say(`${file} is no census of pairs`);
  if (done.row !== "done") throw new Say(`${file} has not ended`);
  return { head, rows, done };
}

/** The page of an ended census, from its rows alone. */
function read(a: Args): void {
  const { head, rows, done } = ended(a["read"]!);
  const of = rows.find((r) => r.row === "game")!;
  const beside = (a["beside"]?.split(",") ?? []).map((f) => {
    const other = ended(f);
    if (other.head.game !== head.game || other.head.commit !== head.commit) throw new Say(`${f} is no census of ${head.game} ${head.commit}`);
    return other.done.result;
  });
  const text = page({ ...of, commit: head.commit, result: done.result, seconds: done.seconds, beside, ...(head.with === undefined ? {} : { having: head.with }) });
  if (a["page"] !== undefined) writeFileSync(resolve(a["page"]), text);
  else console.log(text);
}

const manifestOf = (yard: string, game: string): string | undefined => [yard, YARD].map((y) => join(y, "games", game, "game.json")).find(existsSync);
const titleOf = (build: Build, game: string): string => (JSON.parse(readFileSync(manifestOf(build.yard, game)!, "utf8")) as { title: string }).title;

const unitKey = (round: string, u: Unit): string => `${round}/${u.pair.join("+")}/${createHash("sha256").update(JSON.stringify(u.jobs)).digest("hex").slice(0, 12)}`;

async function run(a: Args): Promise<void> {
  const [game, file] = [a["game"], a["out"]];
  if (game === undefined || file === undefined) throw new Say("--game and --out are needed; the flags are listed at the top of packages/sim/bin/pairs.ts");
  const began = performance.now();
  const out = resolve(file);
  const build = buildOf(a, game);
  const shuffles = count(a, "shuffles", 0);
  const named = a["with"]?.split(",").map((s) => s.trim()).filter((s) => s !== "");
  const head: Row = { v: 1, row: "census", game, commit: build.commit, pairs: pairsHash(), shuffles, ...(named === undefined ? {} : { with: named }) };
  mkdirSync(dirname(out), { recursive: true });
  const holds = holdFile(out);
  if (holds !== null) throw new Say(`${out} ${HELD} (process ${holds.heldBy})`);
  const played = new Map<string, readonly Fight[]>();
  let earlier = 0;
  let known: (Row & { readonly row: "game" }) | null = null;
  const before = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (before === "") appendFileSync(out, `${JSON.stringify(head)}\n`);
  else {
    if (!before.endsWith("\n")) appendFileSync(out, "\n");
    before.split("\n").forEach((line, i) => {
      let row: Row;
      try {
        row = JSON.parse(line) as Row;
      } catch {
        return;
      }
      if (i === 0 && JSON.stringify(row) !== JSON.stringify(head)) throw new Say(`${file} holds another census (${line.slice(0, 200)}): write to a new file`);
      if (row.row === "game") known = row;
      if (row.row !== "unit") return;
      played.set(row.key, row.fights);
      earlier = Math.max(earlier, row.t ?? 0);
    });
  }
  const seconds = (): number => earlier + Math.round((performance.now() - began) / 1000);
  const say = (line: string): void => console.error(`${seconds()} s: ${line}`);
  const workers = count(a, "workers", capacity(), 1);
  const pool = openPool(a, game, build);
  try {
    const cases = await pool.open();
    const usual = await pool.usualRuns(usualSeeds(shuffles));
    say(`${game} ${build.commit.slice(0, 9)}: ${usual.length} usual decks`);
    const things = await pool.things(usual);
    const health = (known as (Row & { readonly row: "game" }) | null)?.health ?? (a["rows"] === undefined ? {} : healthOf(a["rows"].split(",")));
    if (known === null) appendFileSync(out, `${JSON.stringify({ v: 1, row: "game", title: titleOf(build, game), workers, things, cases, health } satisfies Row)}\n`);
    const play: Play = async (round, units) => {
      const keys = units.map((u) => unitKey(round, u));
      const todo = units.flatMap((u, i) => (played.has(keys[i]!) ? [] : [{ u, key: keys[i]! }]));
      let n = 0;
      await pool.play(todo.map((t) => t.u), (i, fights) => {
        const { key, u } = todo[i]!;
        played.set(key, fights);
        const jobs = round === "every" ? {} : { jobs: u.jobs.map(({ rote: _, ...j }) => j) };
        appendFileSync(out, `${JSON.stringify({ v: 1, row: "unit", round, key, pair: u.pair, ...jobs, fights, t: seconds() } satisfies Row)}\n`);
        if (++n % 2000 === 0) say(`${round}: ${n} of ${todo.length}`);
      });
      say(`${round}: ${units.length} played, ${Math.round(units.reduce((s, _, i) => s + played.get(keys[i]!)!.reduce((x, f) => x + f.seconds, 0), 0))} s of one processor`);
      return keys.map((k) => played.get(k)!);
    };
    const having = named?.flatMap((id) => {
      const of = things.filter((t) => t.key === id || t.key.slice(t.key.indexOf(":") + 1) === id).map((t) => t.key);
      if (of.length === 0) throw new Say(`nothing that can be owned in ${game} is called ${id}`);
      return of;
    });
    const result = await census({ things, ...(having === undefined ? {} : { having }), cases, usual, health, salt: shuffles, say }, play);
    appendFileSync(out, `${JSON.stringify({ v: 1, row: "done", seconds: seconds(), result } satisfies Row)}\n`);
    read({ ...a, read: out });
    say("done");
  } finally {
    pool.close();
  }
}

/** One fight, turn by turn where it was watched and by the health at each turn's end where not. */
function told(job: FightJob, f: Fight, where: string, did?: string): string {
  const { board } = job;
  const base = board.base === "start" ? "the starting deck" : `usual deck ${board.base}`;
  return [
    `\n${job.things.join(" + ")} at ${where}, in ${base}, by the ${job.who} player${board.dealt === true ? ", dealt into the first hand" : ""}, foe ${f.foe} health times ${board.long}${board.least === undefined ? "" : ` or ${board.least} in all`}: ${f.end} on turn ${f.turns}, health ${f.hp0} to ${f.hp.at(-1)} of ${f.maxHp}, blows for ${f.swung} in all, ${f.healed} healed, a foe did something in ${f.acted} of ${f.foeTurns} turns${did === undefined ? "" : `: ${did}`}`,
    ...(f.log === undefined ? [`  health by turn: ${f.hp.join(" ")}`, `  damage by turn: ${f.dealt.join(" ")}`] : f.log.map((t, n) => `  ${n + 1}. ${t.did.join(", ")} | ${t.foes} | health ${t.hp}, foe ${t.left} (${t.good} of ${t.ways} ways as good)`)),
  ].join("\n");
}

/** The fights an ended census watched: each pair's of its lists (or of the one `--show` names), two of them, and its things alone on the same boards. */
function tell(a: Args): void {
  const { rows, done } = ended(a["tell"]!);
  const of = (round: string, pair: readonly string[]): { readonly job: FightJob; readonly f: Fight }[] =>
    rows.flatMap((r) => (r.row === "unit" && r.round === round && r.pair.join() === pair.join() ? r.fights.map((f, i) => ({ job: r.jobs![i]!, f })) : []));
  const same = (x: FightJob, y: FightJob): boolean => JSON.stringify(x.board) === JSON.stringify(y.board) && x.who === y.who;
  const named = a["show"]?.split("+ ").map((s) => s.trim()).sort().join();
  for (const found of [...done.result.alone, ...done.result.found].filter((x) => named === undefined || [...x.pair].sort().join() === named)) {
    const on = new Set(found.on.map((b) => JSON.stringify(b)));
    const watched = of("watch", found.pair).filter((x) => x.f.log !== undefined && x.job.things.length > 0 && x.job.who === found.who && on.has(JSON.stringify(x.job.board)));
    const did = (f: Fight): string => (didIt(found.kind, f) ? "did it" : "did not");
    console.log(`\n==== ${found.pair.join(" + ")}: ${found.kind}, on ${watched.filter((x) => didIt(found.kind, x.f)).length} of ${watched.length} boards watched`);
    const two = [watched.find((x) => x.job.board.base === "start"), watched.find((x) => x.job.board.base !== "start")].filter((x) => x !== undefined);
    for (const { job, f } of two) {
      console.log(told(job, f, job.board.case, did(f)));
      for (const alone of [...new Set(found.pair)].flatMap((k) => of("without", [k])).filter((x) => same(x.job, job))) console.log(told(alone.job, alone.f, alone.job.board.case, did(alone.f)));
    }
  }
}

async function show(a: Args): Promise<void> {
  const game = a["game"];
  if (game === undefined || a["case"] === undefined) throw new Say("--show needs --game and --case");
  const pair = a["show"]!.split("+ ").map((s) => s.trim());
  const build = buildOf(a, game);
  const pool = openPool({ ...a, workers: "1" }, game, build);
  try {
    const cases = await pool.open();
    const c = cases.find((x) => x.id === a["case"]);
    if (c === undefined) throw new Say(`the game has no fight ${a["case"]}`);
    const base = a["base"] === undefined || a["base"] === "start" ? "start" : count(a, "base", 0);
    const usual = base === "start" ? [] : await pool.usualRuns(usualSeeds(0));
    await pool.things(usual);
    const board = { case: c.id, act: c.act, base, seed: count(a, "shuffles", 1040), health: 0.8, long: count(a, "long", 4, 1), turns: count(a, "turns", 16, 1) } as const;
    const who = (a["who"] ?? "quick") as Who;
    const jobs = [pair, ...new Set(pair)].map((p): FightJob => ({ things: typeof p === "string" ? [p] : p, board, who, watch: true }));
    await pool.play([{ pair, jobs }], (_, fights) => {
      fights.forEach((f, i) => console.log(told(jobs[i]!, f, c.name)));
    });
  } finally {
    pool.close();
  }
}

try {
  const a = argsOf(process.argv.slice(2));
  if (a["tell"] !== undefined) tell(a);
  else if (a["read"] !== undefined) read(a);
  else if (a["help"] !== undefined) console.log(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  else if (a["show"] !== undefined) await show(a);
  else await run(a);
} catch (e) {
  if (!(e instanceof Say || e instanceof CannotPlay)) throw e;
  console.error(e instanceof CannotPlay ? `this build cannot be played: ${e.message}` : e.message);
  process.exitCode = 1;
}
