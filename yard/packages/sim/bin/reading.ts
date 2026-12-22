// Reads one build of a game: both test players play it for a stated time, and a page of at most ten plain lines says
// what they found (src/reading.ts the facts, src/reading-words.ts the lines, src/reading-plan.ts which runs).
//
//   node packages/sim/bin/reading.ts --game ID [--commit SHA | --tree] [--before SHA|none] [--minutes 35] [--workers W] --rows DIR --to DIR [--last FILE.json]
//
//   --commit SHA    the build (default: the one origin/main hosts); --tree: this checkout as it stands
//   --before SHA    the build to say what changed since, played on the same seeds (default: the one the game's page was
//                   read on, if it was hosted before this one, else the one origin/main hosted just before it; none: say
//                   nothing of it). A rows folder keeps to the one it was begun with
//   --minutes M     the time it plays for, all told, from its first worker slot (default 35). 0: read the rows that are there and play nothing
//   --workers W     runs at once, at most (default: the machine's worker slots): fewer while other jobs want theirs
//   --rows DIR      where the rows go. A reading stopped half way goes on from them, with the time it had left. Rows that
//                   an earlier version of the test players left there are set aside, in earlier-N, and the build is played
//                   again; with --minutes 0 they are read, and the page says whose they are
//   --to DIR        writes DIR/ID.md, the page, and DIR/ID.json, its facts
//   --last FILE     the facts of the game's page as it stands (default: DIR/ID.json as it was). Where it is that build's
//                   page, by the same players, the runs it kept are not played again, and where the new build plays the
//                   same, it stands. Its words are the .md beside it (FILE.md for FILE.json), if there is one. A reading
//                   too short to say anything leaves that page as it is, under a line that names this build

import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Game } from "@yard/core";
import { keptBuild } from "../../../harness/run/build-cache.ts";
import { git, gitTry } from "../../../harness/run/lanes.ts";
import type { Lease } from "../../lock/src/index.ts";
import { capacity, lease } from "../../lock/src/index.ts";
import { atEnd } from "../../tmp/src/index.ts";
import { kitHash } from "../src/kit.ts";
import { readRows } from "../src/kit-row.ts";
import type { Before, BySeed, DeckKind, Facts, Failed, Pilot, Played, Who } from "../src/reading.ts";
import { alike, enoughDecks, factsOf, gaveUp, kitOf, knownFrom, pilotOf } from "../src/reading.ts";
import type { Ask, Chunk, Design } from "../src/reading-plan.ts";
import { SHAPE, deckKinds, design, fitting, flagsOf, inTurn, next } from "../src/reading-plan.ts";
import { asThisKit, bySeed, joined, kitsIn } from "../src/reading-since.ts";
import { filed, page } from "../src/reading-words.ts";
import { brought, hostedEarlier, judgedOtherwise, readOn } from "../src/readings-watch.ts";
import { SEED_POOLS } from "../src/seeds.ts";
import { flagsTakenUp } from "../src/strongest.ts";

const YARD = resolve(import.meta.dirname, "../../..");
const REPO = dirname(YARD);
const RUNNER = join(YARD, "packages/sim/bin/play-build.ts");

const TAKES = ["game", "commit", "before", "minutes", "workers", "rows", "to", "last"];
const args = new Map<string, string>();
for (let i = 2; i < process.argv.length; i++) {
  const name = process.argv[i]!.replace(/^--/, "");
  if (name === "tree") args.set(name, "");
  else if (TAKES.includes(name) && process.argv[i + 1] !== undefined) args.set(name, process.argv[++i]!);
  else throw new Error(`unknown flag, or one without its value: ${process.argv[i]}`);
}
const need = (name: string): string => {
  const v = args.get(name);
  if (v === undefined) throw new Error(`--${name} is needed; the flags are listed at the top of packages/sim/bin/reading.ts`);
  return v;
};
const game = need("game");
const rowsDir = resolve(need("rows"));
const to = resolve(need("to"));
const minutes = Number(args.get("minutes") ?? 35);
const workers = Number(args.get("workers") ?? capacity());
if (!(minutes >= 0) || !(workers >= 1)) throw new Error("--minutes and --workers take numbers");
mkdirSync(rowsDir, { recursive: true });

// Started by another command (readings-watch.ts), it ends with it: a reading left behind would play beside the next.
if (process.send !== undefined) {
  process.on("disconnect", () => process.exit(1));
  // Listening for that alone would keep this process up for ever.
  process.channel?.unref();
}

const file = (name: string): string => join(rowsDir, name);
const readJson = <T>(name: string): T | null => (existsSync(file(name)) ? (JSON.parse(readFileSync(file(name), "utf8")) as T) : null);

// ---- the build -----------------------------------------------------------------------------------------------------

const tree = args.has("tree");
const HOSTED = "refs/remotes/origin/main";
function fail(why: string): never {
  throw new Error(why);
}
const asked = tree ? "HEAD" : (args.get("commit") ?? (JSON.parse(git(REPO, ["show", `${HOSTED}:yard/games/${game}/release.json`])) as { commit: string }).commit);
const commit = brought(REPO, "origin", asked) ?? fail(`no commit ${asked} here or at origin`);
const whose = readJson<{ readonly game: string; readonly commit: string; readonly before?: string; /** Who played the rows. */ readonly by?: string }>("of.json");
if (whose !== null && !tree && (whose.game !== game || whose.commit !== commit)) throw new Error(`${need("rows")} holds rows of ${whose.game} ${whose.commit.slice(0, 9)}: give this build a folder of its own`);
const lastFile = args.get("last") ?? join(to, `${game}.json`);
const words = (json: string): string => json.replace(/\.json$/, ".md");
/** The game's page as it stood when this reading began, kept with the rows: the file it came from may by now hold this build's own. Where that is still the page of that build, its words may have been put right since. */
const [keptLast, newLast] = [readJson<Facts>("last.json"), existsSync(lastFile) ? (JSON.parse(readFileSync(lastFile, "utf8")) as Facts) : null];
const fromKept = keptLast !== null && newLast?.commit !== keptLast.commit;
const last = fromKept ? keptLast : newLast;
const lastMd = fromKept ? file("last.md") : words(lastFile);
const lastWords = last !== null && existsSync(lastMd) ? readFileSync(lastMd, "utf8") : null;
/** The builds hosted before this one. The page before is of the last of them, but where builds came faster than they were read: then what its reader wants told is what changed since that page. */
const earlier = hostedEarlier(REPO, HOSTED, game, commit);
const lastRead = readOn(REPO, "origin", { words: lastWords, facts: JSON.stringify(last) });
const beforeAsked = whose?.before ?? args.get("before") ?? (lastRead !== null && earlier.includes(lastRead) ? lastRead : earlier[0]) ?? "none";
// The runs of it that are there already were of the one they were begun with, whatever has been hosted since.
if (!beforeAsked.startsWith(args.get("before") ?? "")) console.error(`the rows there were begun beside ${beforeAsked.slice(0, 9)}, so the page says what changed since that one`);
const before = beforeAsked === "none" ? null : brought(REPO, "origin", beforeAsked);
/** What a test player holds this game's cards worth in a build, as far as the game says it itself; what is told about the list is no part of it. */
function cardList(c: string): string {
  const { code, out } = gitTry(REPO, ["show", `${c}:yard/games/${game}/players/run-policy.json`]);
  return code === 0 ? JSON.stringify({ ...(JSON.parse(out) as object), about: null }) : "";
}
const otherList = before !== null && cardList(commit) !== cardList(before);
const judged = before === null ? [] : judgedOtherwise(REPO, game, before, commit);
const kept = tree ? { yard: YARD } : keptBuild({ repo: REPO, commit, yard: YARD });
if ("why" in kept) throw new Error(kept.why);
const at = (...path: string[]): string => join(kept.yard, ...path);
const load = async (file: string): Promise<Record<string, unknown>> => (await import(pathToFileURL(file).href)) as Record<string, unknown>;

/** The game as a build has it, by the build's own files. */
async function gameIn(yard: string): Promise<{ readonly title: string; readonly content: Game }> {
  const manifest = JSON.parse(readFileSync(join(yard, "games", game, "game.json"), "utf8")) as { title: string; pack: { module: string; export: string } };
  return { title: manifest.title, content: (await load(join(yard, "..", manifest.pack.module)))[manifest.pack.export] as Game };
}
const { title, content } = await gameIn(kept.yard);
const paid = (content.content.economy as { readonly passPays?: unknown }).passPays !== undefined;
type Named = Readonly<Record<string, { readonly name: string }>>;
const cardName = (id: string): string => (content.content.cards as Named)[id]?.name ?? id;
const partName = (id: string): string => (content.content.relics as Named | undefined)?.[id]?.name ?? id;

/** The ids of all the fights another build of the game has. Null: it cannot be read. */
async function casesOf(c: string): Promise<string[] | null> {
  const its = keptBuild({ repo: REPO, commit: c, yard: YARD });
  if ("why" in its) return null;
  return gameIn(its.yard).then((g) => Object.keys(g.content.content.cases), () => null);
}

/** The kinds of deck the game's plan names (`archetypes` in games/ID/bible/plan.ts), or none. */
async function deckNames(): Promise<string[]> {
  const file = at("games", game, "bible/plan.ts");
  if (!existsSync(file)) return [];
  const plans = Object.values(await load(file)) as ({ readonly archetypes?: unknown } | null)[];
  return plans.flatMap((p) => (typeof p === "object" && p !== null && Array.isArray(p.archetypes) ? (p.archetypes as string[]) : []));
}
/** The files the game's cards are written in, for a game that names no kinds: its own way of sorting them. */
async function cardFiles(): Promise<DeckKind[]> {
  const dir = at("games", game, "content");
  const files = existsSync(dir) ? (readdirSync(dir, { recursive: true }) as string[]).filter((f) => f.endsWith(".ts")).sort() : [];
  return Promise.all(
    files.map(async (f) => {
      const lists = Object.values(await load(join(dir, f))).filter(Array.isArray) as { readonly id?: unknown }[][];
      return { name: basename(f, ".ts"), cards: [...new Set(lists.flat().flatMap((c) => (typeof c?.id === "string" ? [c.id] : [])))] };
    }),
  );
}
/** The kinds the build states itself, read by its own core: one from before there was such a field has no way to. */
const { deckKindsOf } = (await load(at("packages/core/src/index.ts"))) as { readonly deckKindsOf?: (g: Game) => readonly DeckKind[] };
const stated = (deckKindsOf?.(content) ?? []).map(({ name, cards }): DeckKind => ({ name, cards }));
const names = stated.length > 0 ? [] : await deckNames();
const kinds: readonly DeckKind[] = stated.length > 0 ? stated : (deckKinds(content, names, names.length > 0 ? [] : await cardFiles())?.kinds ?? []);
const turned = inTurn(kinds, commit);

// ---- what has been played ------------------------------------------------------------------------------------------

/** Whole or not at all: a reader never finds half a file. */
function writeWhole(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(`${path}.part`, text);
  renameSync(`${path}.part`, path);
}

const jsonLines = <T>(name: string): T[] =>
  existsSync(file(name))
    ? readFileSync(file(name), "utf8")
        .split("\n")
        .flatMap((l) => {
          try {
            return l === "" ? [] : [JSON.parse(l) as T];
          } catch {
            return [];
          }
        })
    : [];

/** The test players as they are now: a newer kit mends what an older one did wrong, and what the strongest was measured to win more by makes it another. */
const KIT = kitHash();
const players = [KIT, ...flagsTakenUp(YARD, game)].join(" ");
/** What a folder keeps when the build is played again: the page it is set beside. */
const STAYS = ["of.json", "last.json", "last.md"];
/** Runs of two versions of the players say nothing together, so where the rows there are of an earlier one they are set aside. */
function setAside(): void {
  const there = readdirSync(rowsDir, { withFileTypes: true }).flatMap((f) => (f.isFile() && !STAYS.includes(f.name) ? [f.name] : []));
  const rows = jsonLines<Chunk>("given.jsonl").flatMap((c) => (existsSync(file(`${c.file}.jsonl`)) ? readRows(readFileSync(file(`${c.file}.jsonl`), "utf8")) : []));
  const theirs = whose?.by === undefined ? rows.some((r) => r.kit !== KIT) : whose.by !== players;
  if (!theirs || there.length === 0) return;
  const to = `earlier-${1 + readdirSync(rowsDir).filter((f) => f.startsWith("earlier-")).length}`;
  mkdirSync(file(to));
  for (const f of there) renameSync(file(f), join(file(to), f));
  console.error(`the ${rows.length} runs there were played by an earlier version of the test players: they are set aside in ${to}, and the build is played again`);
}
if (minutes > 0) {
  setAside();
  writeWhole(file("of.json"), JSON.stringify({ game, commit, before: whose?.before ?? before ?? beforeAsked, by: players }));
} else if (whose?.before === undefined) writeWhole(file("of.json"), JSON.stringify({ game, commit, before: before ?? beforeAsked }));

const given: Chunk[] = jsonLines<Chunk>("given.jsonl");
let pilot: Pilot | null = readJson<Pilot>("pilot.json");
const settledBefore = readJson<Design>("design.json");
/** What the set runs try. Where nothing drawn named a card it is asked anew: a reading begun again with more time has more to draw. */
let settled: Design | null = settledBefore?.cards.length === 0 ? null : settledBefore;
const builtOn = (c: string): string => git(REPO, ["log", "-1", "--format=%cs", c]).trim();
if (last !== null && last.commit !== commit) {
  writeWhole(file("last.json"), JSON.stringify(last));
  if (lastWords !== null) writeWhole(file("last.md"), lastWords);
}
/** That page, where it is the one of the build before and can be set beside this one's. */
const pageBefore = last !== null && last.v === 2 && last.commit === before && !otherList ? last : null;
/** The runs that page kept: none need be played again that the same player played in the same form, by a kit that does the same. */
const lastSeeds: readonly BySeed[] = pageBefore?.seeds ?? [];
const seedsOf = (arm: "plain" | "before"): BySeed[] => bySeed(allPlayed().filter((p) => p.arm.arm === arm), allFailed().filter((f) => f.arm.arm === arm));
const replayed = (): BySeed[] => seedsOf("before");
const knownRuns = (who: Who, quick: boolean): number => {
  const kit = kitOf(allPlayed().filter((p) => p.arm.arm === "plain" && p.arm.who === who && p.arm.quick === quick));
  return asThisKit(lastSeeds, lastSeeds, replayed()).find((s) => s.who === who && s.quick === quick && s.kit === kit)?.runs.length ?? 0;
};
/** What it says, if the players of this one made it. */
const known = (): Before | null => (pageBefore === null || pilot === null ? null : knownFrom(pageBefore, { kit: kitOf(allPlayed()), quick: pilot.quick }, SHAPE.plainLeast));
/** Why the build before cannot be played by these players; then nothing is said of what changed. */
let beforeCannot: string | null = readJson<string>("before-cannot.json");
const refused = new Map<Who, string>(readJson<[Who, string][]>("refused.json") ?? []);

/** The runs that were given up and played once more (`longOnes`), as "CHUNK SEED", and the file each went to. */
const again = new Set<string>(readJson<string[]>("again.json") ?? []);
const secondTry = (c: Chunk, seed: number): string => `${c.file}-bounded-${seed}.jsonl`;
/** A chunk's runs that ended, and those that failed: a run that failed once and ended the next time ended. */
function resultsOf(c: Chunk): { readonly played: Played[]; readonly failed: Failed[] } {
  const tried = [...again].flatMap((x) => (x.startsWith(`${c.file} `) ? [secondTry(c, Number(x.split(" ").at(-1)))] : []));
  const rows = [`${c.file}.jsonl`, ...tried].flatMap((name) => (existsSync(file(name)) ? readRows(readFileSync(file(name), "utf8")) : []));
  const ended = new Set(rows.map((r) => r.seed));
  const bad = new Map(jsonLines<{ seed: number; why: string }>(`${c.file}.jsonl.bad`).map((b) => [b.seed, b.why]));
  return { played: rows.map((row) => ({ arm: c.arm, row })), failed: [...bad].filter(([seed]) => !ended.has(seed)).map(([seed, why]) => ({ arm: c.arm, seed, why })) };
}
const results = new Map(given.map((c) => [c.file, resultsOf(c)]));
const allPlayed = (): Played[] => [...results.values()].flatMap((r) => r.played);
const allFailed = (): Failed[] => [...results.values()].flatMap((r) => r.failed);
const whole = (c: Chunk): boolean => {
  const r = results.get(c.file);
  return r !== undefined && r.played.length + r.failed.length >= c.runs;
};

// ---- playing -------------------------------------------------------------------------------------------------------

const limit = minutes * 60_000;
type Spent = { readonly ms: number; readonly took?: readonly (readonly [quick: boolean, ms: number[]])[] };
const spentBefore = readJson<Spent>("spent.json")?.ms ?? 0;
/** When it held its first worker slot: waiting for one is no part of its time. */
let began: number | null = null;
const spent = (): number => spentBefore + (began === null ? 0 : Date.now() - began);

/** This build's sim cannot set a player's cards: only the plain runs are played. */
let plainOnly = false;

/** Once the quick player is chosen, a run of the slow one that is still out has nothing left to tell, and holds a slot for as long as the longest take. */
const moot = (c: Chunk): boolean => pilot?.quick === true && !c.arm.quick;

/** Chunks a stopped reading left unfinished are finished first, so no run is dropped for having been a long one. */
const left = given.filter((c) => !whole(c));
/**
 * Runs given up are the long ones, and leaving them out would make the count of wins wrong: each is played once more, by the
 * same player with its search bounded. What keeps such a run from ending is a decision or two that the search never
 * finishes, so it does the same but for those, and ends.
 */
const BOUNDED = " --max-steps 5000";
/** That player drafts as it did: by itself, though one so bounded be measured to win more by trials (strongest.ts). */
const AS_IT_DID = ["--draft", "own"];
type Job = { readonly chunk: Chunk; /** The seed of the one run of it that is played with the search bounded. */ readonly bounded?: number };
function longOnes(): Job | null {
  if (limit - spent() < Math.min(SHORTEST * 60_000, limit / 2)) return null;
  for (const chunk of given) {
    if (moot(chunk)) continue;
    const long = results.get(chunk.file)?.failed.find((f) => gaveUp(f) && !again.has(`${chunk.file} ${f.seed}`));
    if (long === undefined) continue;
    again.add(`${chunk.file} ${long.seed}`);
    writeWhole(file("again.json"), JSON.stringify([...again]));
    return { chunk, bounded: long.seed };
  }
  return null;
}
/** Whether this build plays as the one before did: then that one's page stands. */
function sameAsBefore(): Ask["alike"] {
  if (pageBefore === null) return { is: "no" };
  // A page that kept its runs has them for one form of the player at least; for one that did not, the old build is played too, by the quick player.
  const [most] = lastSeeds.filter((s) => s.who === "strongest").sort((x, y) => y.runs.length - x.runs.length);
  const both = most === undefined;
  if (both && (beforeCannot !== null || pilot?.runs === 0)) return { is: "no" };
  const { same } = alike(seedsOf("plain"), joined([...lastSeeds, ...replayed()]));
  return same === null ? { is: "ask", quick: most?.quick ?? true, both } : { is: same ? "same" : "no" };
}
/** The kinds of deck left to play where that page stands: none, if it has them by these players. */
const kindsLeft = (): readonly DeckKind[] => (pageBefore !== null && enoughDecks(pageBefore.decks) !== null && kitsIn(pageBefore.kit) === KIT && JSON.stringify(pageBefore.kinds) === JSON.stringify(kinds) ? [] : turned);
function take(): Job | null {
  while (left.length > 0 && moot(left[0]!)) left.shift();
  if (left.length > 0) {
    const c = left.shift()!;
    const had = results.get(c.file)!;
    return fits(c, c.runs - had.played.length - had.failed.length) === 0 ? null : { chunk: c };
  }
  const twin = sameAsBefore();
  const long = twin.is === "same" ? null : longOnes();
  if (long !== null) return long;
  if (twin.is === "same" && pilot === null) {
    pilot = pageBefore?.pilot ?? { quick: false, runs: 0, strongestAlone: 0, quickAlone: 0, times: 0 };
    writeWhole(file("pilot.json"), JSON.stringify(pilot));
  }
  const whos = (["strongest", "habits"] as const).filter((w) => !refused.has(w));
  const ask = () => next({ whos, kinds: plainOnly ? [] : twin.is === "same" ? kindsLeft() : turned, given, played: allPlayed(), pilot, alike: twin, own: twin.is === "same" ? lastSeeds : [], before: before !== null && beforeCannot === null && (known() === null || lastSeeds.length > 0) && !(plainOnly && otherList), known: knownRuns, byDrawn: otherList, design: settled, gone: spent() / limit, fits: roomFor(pilot?.quick ?? false) });
  let c = ask();
  if (c === "pilot") {
    pilot = pilotOf(allPlayed());
    writeWhole(file("pilot.json"), JSON.stringify(pilot));
    children.forEach((its, child) => moot(its) && child.kill("SIGTERM"));
    c = ask();
  }
  if (c === "design") {
    settled = plainOnly ? { who: whos[0]!, cards: [], size: 1 } : design({ whos, played: allPlayed(), pilot });
    writeWhole(file("design.json"), JSON.stringify(settled));
    c = ask();
  }
  if (c === null || typeof c === "string" || (plainOnly && c.arm.arm !== "plain" && c.arm.arm !== "before")) return null;
  const most = fits(c, c.runs);
  // The set runs are laid out by a table, so many at a time and no fewer.
  if (most === 0 || (most < c.runs && c.arm.arm === "set")) return null;
  c = { ...c, runs: most };
  given.push(c);
  appendFileSync(file("given.jsonl"), `${JSON.stringify(c)}\n`);
  return { chunk: c };
}

/** Minutes after which a run is given up at the most, and at the least. */
const LONGEST = 15;
const SHORTEST = 5;
/** Three times the slowest run of its kind so far, that none is given up for being a long one. */
function patience(c: Chunk): number {
  const s = allPlayed().flatMap((p) => (p.arm.who === c.arm.who && p.arm.quick === c.arm.quick ? [p.row.seconds] : []));
  return s.length < 5 ? LONGEST : Math.max(SHORTEST, Math.min(LONGEST, Math.ceil((3 * Math.max(...s)) / 60)));
}

const children = new Map<ReturnType<typeof spawn>, Chunk>();
atEnd(() => children.forEach((_, c) => c.kill("SIGTERM")));
/** How long each run took by the clock, by the player's form. A machine that is shared takes many times what a run is worth. */
const took = new Map(readJson<Spent>("spent.json")?.took ?? [true, false].map((quick): [boolean, number[]] => [quick, []]));
/** How many of a chunk's runs still fit; by a guess, until one is done. */
const fits = (c: Chunk, runs: number): number => fitting(runs, limit - spent(), took.get(c.arm.quick)!.length > 0 ? took.get(c.arm.quick)! : [Math.min(20_000, limit / 4)]);
/** How many runs of a player's form end in the time that is left, about, on the slots it has, beside those that are out. */
function roomFor(quick: boolean): number {
  const its = took.get(quick)!;
  if (its.length === 0) return Infinity;
  const out = [...children.values()].reduce((s, c) => s + Math.max(0, c.runs - (results.get(c.file)?.played.length ?? 0) - (results.get(c.file)?.failed.length ?? 0)), 0);
  return Math.floor((slotsHeld * (limit - spent()) * its.length) / its.reduce((s, x) => s + x, 0)) - out;
}
/** Notes what the runs of a chunk took: together `ms`, each its share by the work it was. */
function timed(c: Chunk, had: ReadonlySet<number>, ms: number): void {
  const its = results.get(c.file)!.played.flatMap((p) => (had.has(p.row.seed) ? [] : [p.row.seconds]));
  const all = its.reduce((s, x) => s + x, 0);
  took.get(c.arm.quick)!.push(...its.map((x) => (all > 0 ? (ms * x) / all : ms / its.length)));
}

/** Whether so much is played that it is worth finishing, though a newer build be hosted: half of its plain runs, or of its time. */
const half = (): boolean => 2 * spent() >= limit || allPlayed().filter((p) => p.arm.arm === "plain").length >= SHAPE.plainLeast;

function run({ chunk: c, bounded }: Job, slots: Lease): Promise<void> {
  const from = Date.now();
  const asked = flagsOf(c.arm, kinds);
  const flags = bounded === undefined ? asked : [...asked.map((f, i) => (asked[i - 1] === "--player" ? `${f}${BOUNDED}` : f)), ...(asked.includes("--draft") ? [] : AS_IT_DID)];
  const its = bounded === undefined ? { from: c.from, runs: c.runs, limit: patience(c), out: `${c.file}.jsonl` } : { from: SEED_POOLS[c.seeds].indexOf(bounded), runs: 1, limit: SHORTEST, out: secondTry(c, bounded) };
  const build = c.arm.arm === "before" ? ["--commit", before!] : tree ? ["--tree"] : ["--commit", commit];
  const child = spawn(process.execPath, [RUNNER, "--game", game, ...build, ...flags, "--seeds", c.seeds, "--from", String(its.from), "--runs", String(its.runs), "--workers", "1", "--limit", String(its.limit), "--out", file(its.out)], {
    cwd: YARD,
    stdio: ["ignore", "ignore", "pipe"],
    env: { ...process.env, ...slots.env },
  });
  children.set(child, c);
  let said = "";
  child.stderr.on("data", (b: Buffer) => void (said = `${said}${b.toString("utf8")}`.slice(-4000)));
  return new Promise((done, fail) => {
    child.on("error", fail);
    child.on("close", (code, signal) => {
      children.delete(child);
      const had = new Set(results.get(c.file)?.played.map((p) => p.row.seed));
      results.set(c.file, resultsOf(c));
      if (half()) process.send?.("half");
      if (signal === null && code !== null) timed(c, had, Date.now() - from);
      writeWhole(file("spent.json"), JSON.stringify({ ms: spent(), took: [...took] } satisfies Spent));
      // A second try that comes to nothing leaves the run as it was: given up. And one of the slow player is let go of once the quick one is chosen.
      if (bounded !== undefined || moot(c)) return done();
      const cannot = /^this build cannot play it: (.*)/m.exec(said)?.[1];
      if (c.arm.arm === "before" && !stopping && !whole(c)) {
        beforeCannot = cannot ?? said.trim().split("\n").at(-1) ?? "";
        writeWhole(file("before-cannot.json"), JSON.stringify(beforeCannot));
        console.error(`${c.file}: the build before is left out: ${beforeCannot}`);
      } else if (cannot !== undefined && c.arm.quick) {
        pilot = { quick: false, runs: 0, strongestAlone: 0, quickAlone: 0, times: 0 };
        writeWhole(file("pilot.json"), JSON.stringify(pilot));
        console.error(`${c.file}: no quick player on this build: ${cannot}`);
      } else if (cannot !== undefined && c.arm.arm === "plain") {
        refused.set(c.arm.who, cannot);
        writeWhole(file("refused.json"), JSON.stringify([...refused]));
      } else if (cannot !== undefined) {
        plainOnly = true;
        console.error(`${c.file}: ${cannot}`);
      } else if (code !== 0 && !stopping && !whole(c)) return fail(new Error(`the runner gave up on ${c.file}: ${said.trim().split("\n").slice(-3).join(" ")}`));
      done();
    });
  });
}

let stopping = false;
let slotsHeld = 1;
/**
 * Plays chunks on as many worker slots as the machine gives it, up to `workers`, and gives back one it holds above its
 * share as a chunk ends. It holds them as one job from first to last: asking anew for each chunk, it stood behind every
 * other job each time and played nothing on a full machine.
 */
async function play(): Promise<void> {
  process.env["YARD_LOCK_SLOTS"] = String(Math.max(workers, capacity()));
  let wake = (): void => {};
  const slots = lease(workers, { what: "reading", onGrant: () => wake() });
  const tooLong = setTimeout(() => slots.release(), limit);
  try {
    await slots.ready();
  } catch {
    return;
  } finally {
    clearTimeout(tooLong);
  }
  began = Date.now();
  const running = new Set<Promise<void>>();
  const clock = setTimeout(() => {
    stopping = true;
    children.forEach((_, c) => c.kill("SIGTERM"));
    wake();
  }, Math.max(0, limit - spent()));
  const told = setInterval(() => console.error(`${Math.round(spent() / 60_000)} min: ${allPlayed().length} runs, ${allFailed().length} failed, ${running.size} at once, at ${given.at(-1)?.file ?? "nothing"}`), 60_000);
  try {
    for (let [over, stood] = [false, false]; ; ) {
      while (!over && running.size < slots.held) {
        slotsHeld = slots.held;
        const c = stopping ? null : take();
        if (c === null) [over, stood] = [true, sameAsBefore().is === "same"];
        else {
          const p: Promise<void> = run(c, slots).finally(() => {
            running.delete(p);
            if (slots.excess > 0 && slots.held > 1) slots.give(1);
          });
          running.add(p);
        }
      }
      if (over && running.size === 0) return;
      if (over) slots.setWant(running.size);
      await Promise.race([...running, new Promise<void>((ok) => (wake = ok))]);
      // It ended because the page before stands, and a run that was still out says that it does not: there is all to play.
      if (over && stood && sameAsBefore().is !== "same") {
        over = false;
        slots.setWant(workers);
      }
    }
  } finally {
    clearTimeout(clock);
    clearInterval(told);
    slots.release();
  }
}
if (limit > spent()) await play();

// ---- writing -------------------------------------------------------------------------------------------------------

if (allPlayed().length + allFailed().length + refused.size === 0) {
  // The machine was full, or the time too short. That is not a reading, and the next try has the whole time again.
  rmSync(file("spent.json"), { force: true });
  console.error("no run was played in the time: nothing is written");
  process.exit(1);
}

/** The run each unfinished chunk was at as the time ran out: a long one, as those given up are. */
const cutOff = given.filter((c) => !whole(c)).map((c): Failed => ({ arm: c.arm, seed: -1, why: "no end before the time was up" }));
const facts = factsOf({
  game,
  title,
  commit,
  built: builtOn(commit),
  read: new Date().toISOString().slice(0, 10),
  minutes: Math.max(1, Math.round((readJson<{ ms: number }>("spent.json")?.ms ?? 0) / 60_000)),
  played: allPlayed(),
  failed: [...allFailed(), ...cutOff],
  refused: [...refused].map(([who, why]) => ({ who, why })),
  pilot,
  before: before === null ? null : { commit: before, built: builtOn(before), known: known(), otherList, judged, between: Math.max(0, earlier.indexOf(before)), cases: sameAsBefore().is === "same" ? null : await casesOf(before) },
  last,
  paid,
  kit: KIT,
  kinds,
  stated: stated.length > 0,
  cardName,
  partName,
});
const { facts: its, text, stays } = filed(facts, last, lastWords);
/** A list or a record of plain values on one line: a run is a line, not eight. */
const listed = (text: string): string =>
  text.replace(/([[{])\s+((?:(?:"(?:[^"\\]|\\.)*": )?(?:"(?:[^"\\]|\\.)*"|[\w.+-]+),?\s+)+)([\]}])/g, (_all, open: string, its: string, shut: string) => `${open}${its.trim().replace(/,\n\s*/g, ", ")}${shut}`);
const inJson = (f: Facts): string => `${listed(JSON.stringify(f, null, 1))}\n`;
if (stays) {
  // What was found all the same is kept with its rows.
  writeWhole(file("few.json"), inJson(facts));
  writeWhole(file("few.md"), page(facts, lastWords));
  console.error(`only ${facts.runs} runs ended: the page of ${its.commit.slice(0, 9)} stays, with a line that says so`);
}
writeWhole(join(to, `${game}.json`), inJson(its));
writeWhole(join(to, `${game}.md`), text);
console.log(text);
