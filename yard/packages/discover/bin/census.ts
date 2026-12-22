// pnpm discover:census --game <id>|<module>#<export> [--regular] [--runs N] [--seeds dev|confirm] [--from N] [--per N]
//                      [--workers N] [--cards a,b] [--players strongest,expert] [--out FILE] [--cache DIR] [--no-cache]
//                      [--parts FILE] [--routes FILE] [--summary FILE] [--full] [--was <module>#<export>]
//
// The dud census (ledger LN79, LN81, LN85, LN86, LN88; src/census-read.ts): every card a player can be offered, read in
// whole runs by the game's strongest player and by the shipped expert, each arm on the same seeds: the starter; the
// starter and the card; the starter and a card that is never played. Then every card a rule that deals cards first
// reached, dealt as any other card. Writes FILE (default <runs>/<game>/lab/census.json for a game id,
// packages/discover/out/<export>-census.json otherwise), the runs a check reads, and FILE with .md: the judgement at the
// line in targets.ts, card by card, with why each card that fails does, as measured. A card that fails is read again in
// each part its game states (src/census.ts CensusParts: games/<id>/players/census.ts, or --parts FILE); every card a
// route holds is read in that route's deck (the routes the same file states as `censusRoutes`, and the routes measure's
// result beside FILE, or --routes FILE, when it read this content). Each arm holds its slots of the
// machine's worker lock; chunks are kept in the cache folder (default beside FILE), so a stopped census starts again
// where it was. The result is stale when the game's content, its engine or the players' code changes.
//
// Changed only (harness unit HZ-b, LN378; src/standing.ts): each arm of the result at FILE whose own cards and what
// every run meets are unchanged is kept, not played; one whose own cards changed is played again; where only what
// every run meets changed, a paired sample decides, unless `--full` (a stage's first round, LN377), when none stands
// on it. The engine or the players changed: every arm is played. `--was` names the content an earlier result that names
// nothing it rests on was read on. The result, its page and the summary say how each arm was come by (`making`).
//
// Breadth first, on a budget (harness unit IB; src/breadth.ts): every arm gets a first pass of `--first N` runs
// (LIMITS `measure.first-pass`), then the arms not settled at their line are widened pass by pass up to the full sample,
// until the budget (`--budget H` thread-hours, LIMITS `measure.budget`; `--no-budget` lifts it) is spent. The result,
// its page, the lift table and the summary are written whole after every pass, each arm with its runs and interval, so a
// stop at any point leaves a result to read; what a start spent is kept beside the cache (budget.json) and the next start
// of the same measure goes on from it. An arm not settled at the end is listed for tuning and faulted nowhere. A chunk is
// kept under the code its runs load, read as a run reads it (src/code-stamp.ts), and the content its arm plays.
// `--estimate` prints, as one line of JSON, what a start would spend now, and plays nothing.

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { CardDef, Difficulty, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { chunk, progressPath, seedsOf } from "@yard/sim";
import { ArmStander, MeasureBudget, budgetLine, packStamped, DiskCache, Pool, censusAgainst, censusDeck, contentParts, measureOn, gameRefOf, judge as judgeRoutes, loadGame, moduleScalesOf, rewardPool, runsPlayed, scalersOf, startOf, statedRoutesOf, wasOf } from "../src/index.ts";
import type { BudgetRead, RoutesMeasured, Sampled } from "../src/index.ts";
import { engineHash } from "../src/strength.ts";
import type { CensusPart, CensusParts } from "../src/census.ts";
import { playerHash } from "../src/census.ts";
import type { CensusInput, CensusMeasured, CensusPlayer, CensusRoute } from "../src/census-read.ts";
import { censusJobOf, censusWants, engineOf, judgeCensus, liftTable, measureCensus, renderCensus } from "../src/census-read.ts";
import { budgetKey, budgetSeconds, chunkSalt, estimate, firstRuns, keyByArm, writeWhole } from "./budgeted.ts";
import { censusLine, censusPlayers } from "./players.ts";
import { wasFromHistory } from "./was.ts";
import { LIMITS, TARGETS } from "../../../harness/targets.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const has = (name: string): boolean => argv.includes(name);
const gameArg = flag("--game") ?? "";
const ref = gameRefOf(gameArg);
const isId = !gameArg.includes("#");
const difficulty: Difficulty = has("--regular") ? "regular" : "hard";
const workers = Number(flag("--workers") ?? 2);
const runs = Number(flag("--runs") ?? LIMITS["census.runs"].value);
const seedPool = flag("--seeds") === "confirm" ? "confirm" : "dev";
const from = Number(flag("--from") ?? 0);
const per = Number(flag("--per") ?? 10);
const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const out = resolve(flag("--out") ?? (isId ? join(YARD, "runs", gameArg, "lab", "census.json") : join(YARD, "packages", "discover", "out", `${ref.export}-census.json`)));
const cacheDir = flag("--cache") ?? join(dirname(out), "census-cache");

const game: Game = await loadGame(ref);
const defs = game.content.cards as Readonly<Record<string, CardDef>>;
const start = startOf(game, difficulty);
const starter = [...new Set(start.build.deck.map(([c]) => c))].filter((c) => defs[c]?.type !== "junk");
const only = flag("--cards")?.split(",") ?? null;
const cards = rewardPool(game).filter((c) => only === null || only.includes(c));
const players: CensusPlayer[] = (await censusPlayers(isId ? gameArg : null)).filter((p) => flag("--players") === undefined || flag("--players")!.split(",").includes(p.name));
const hash = contentHash(game.content);
const gameDir = isId ? join(YARD, "games", gameArg) : null;
const engine = engineHash(YARD, gameDir);
const players_ = playerHash(YARD, gameDir);
const parts_ = contentParts(game);
// A chunk rests on the code its runs load, as a run reads it, and on the content its arm plays (harness unit IB, item 3).
// The parts the game states for a card that does not pay.
const partsFile = flag("--parts") === undefined ? (isId ? join(YARD, "games", gameArg, "players", "census.ts") : null) : resolve(flag("--parts")!);
const salt = chunkSalt("census", YARD, ref, partsFile, players.map((p) => p.spec), game);
const first = firstRuns(argv);
const pool = new Pool(has("--estimate") ? 0 : workers, has("--no-cache") ? null : new DiskCache(cacheDir), salt, has("--estimate") ? null : { file: progressPath(flag("--progress"), out), tool: "discover:census", game: isId ? gameArg : ref.export });
keyByArm(pool, parts_);
const asked = { difficulty, players: players.map((p) => p.spec), cards, seeds: { pool: seedPool, from, runs }, per, first };
const budgetFile = join(cacheDir, "budget.json");
const key = budgetKey({ tool: "discover:census", salt, contentHash: hash, asked });
const limit = budgetSeconds(argv, "census");
const estimating = has("--estimate");
const log = (l: string): void => (estimating ? undefined : console.log(l));
const t0 = performance.now();
const gameName = isId ? gameArg : `${ref.module}#${ref.export}`;
// An earlier result made before changed-only measures names nothing it rests on: its content is given (`--was`), or
// looked for in the checkout's history (bin/was.ts), so its arms are stamped from it and not all made again.
const earlier = wasOf(out, "discover:census", gameName);
const unstamped = earlier !== null && earlier.arms.some((a) => a.rests === undefined) && earlier.contentHash !== contentHash(game.content);
const found = has("--was") || !unstamped || !isId || estimating ? null : await wasFromHistory(YARD, gameArg, earlier.contentHash, join(dirname(out), "was-cache"));
if (found !== null) log(`census: the earlier result's content ${earlier!.contentHash} is the pack at commit ${found.commit.slice(0, 12)}: its arms are stamped from it`);
else if (unstamped && !has("--was")) log(`census: the earlier result's content ${earlier!.contentHash} was not found in the last commits of the game's folder: every arm is made again`);
const was = has("--was") ? await loadGame(gameRefOf(flag("--was")!)) : (found?.game ?? null);
const stand = new ArmStander({ tool: "census", mode: has("--full") ? "full" : "changed", parts: parts_, engine, players: players_, was: earlier, ...(was === null ? {} : { wasParts: contentParts(was) }), against: censusAgainst, now: new Date().toISOString() });
log(`census: ${isId ? gameArg : ref.export} on ${difficulty}; ${cards.length} cards a player can be offered; ${first} runs an arm first, up to ${runs} on ${seedPool} seeds from ${from}; players ${players.map((p) => `${p.name} (${p.what})`).join(", ")}; ${workers} workers; budget ${limit === null ? "none" : `${(limit / 3600).toFixed(2)} thread-hours (${(MeasureBudget.spentOf(budgetFile, key) / 3600).toFixed(2)} spent by earlier starts)`}`);
const engineCards = engineOf(game, starter);
const statedFile = partsFile !== null && existsSync(partsFile) ? ((await import(pathToFileURL(partsFile).href)) as { readonly censusParts?: CensusParts; readonly censusRoutes?: readonly CensusRoute[] }) : null;
const stated = statedFile?.censusParts;
const parts = stated === undefined ? undefined : { file: partsFile!, names: (["beside", "silent"] as const).filter((n): n is CensusPart => typeof stated[n] === "function") };
log(`census: the game states ${parts === undefined || parts.names.length === 0 ? "no parts" : `the parts ${parts.names.join(", ")}`} for a card that does not pay`);
// The decks a card is meant for: each route the routes measure found on this content, its scalers and their partners.
const routesFile = resolve(flag("--routes") ?? join(dirname(out), "routes.json"));
const routesRead = existsSync(routesFile) ? (JSON.parse(readFileSync(routesFile, "utf8")) as RoutesMeasured) : null;
const measuredRoutes: CensusRoute[] =
  routesRead === null || routesRead.contentHash !== hash
    ? []
    : judgeRoutes(routesRead, TARGETS["routes.line"].value, LIMITS["routes.least-decks"].value, TARGETS["bold.spike-proved"].value).routes.map((r) => ({ id: r.id, cards: [...new Set([...r.scalers, ...r.partners])] }));
// The game's own route decks (harness unit HY-b, gap 4): `censusRoutes` in its players/census.ts, each a route's id and
// its cards (the cards its deck adds to the starter). A route the game states stands before one the measure found.
const statedRoutes = statedRoutesOf(statedFile?.censusRoutes, defs);
const routes: CensusRoute[] = [...statedRoutes, ...measuredRoutes.filter((r) => !statedRoutes.some((x) => x.id === r.id))];
const scalers = scalersOf(game, cards, moduleScalesOf(game)).scalers.filter((x) => x.kind === "card").map((x) => x.id);
log(`census: ${routes.length === 0 ? "no route decks (the game states none and no routes measure read this content): a failing card is read again in the deck the census's table drafter grows" : `${routes.length} route decks (${statedRoutes.length} the game states, ${routes.length - statedRoutes.length} the routes measure found), each the deck its cards are meant for, and the deck the census's table drafter grows`}`);
const input: CensusInput = { pool, ref, game, difficulty, players, cards, runs, seedPool, from, per, engine: engineCards, payLine: censusLine().pay, ...(parts === undefined ? {} : { parts }), ...(routes.length === 0 ? {} : { routes }), stand, first, log };

// The job's estimate (harness unit IB, item 4): what a start would spend now, one line of JSON, and nothing played.
if (estimating) {
  const seeds = seedsOf(seedPool, runs, from);
  const jobs = censusWants(input, first, new Map()).flatMap((w) => chunk(seeds, Math.max(1, per)).map((s) => censusJobOf(input, w, s)));
  console.log(JSON.stringify({ tool: "discover:census", ...estimate({ budget: limit, file: budgetFile, key, cacheDir, pool, jobs }) }));
  process.exit(0);
}

const line = censusLine();
const liftOut = /census\.json$/.test(out) ? out.replace(/census\.json$/, "lift.json") : out.replace(/\.json$/, "-lift.json");
const summary = flag("--summary");
/** The result as it stands, written whole: after every pass and at the end, so a census stopped at any point is read as far as it went. */
const write = (arms: readonly Sampled[], read: BudgetRead): void => {
  const making = stand.making("arm");
  const result: CensusMeasured = {
    tool: "discover:census",
    game: gameName,
    contentHash: hash,
    engineHash: engine,
    playerHash: players_,
    difficulty,
    players,
    seeds: { pool: seedPool, from, runs },
    starter,
    deck: censusDeck(game, difficulty, []).map((c) => c.card),
    cards: cards.map((c) => ({ card: c, name: defs[c]?.name ?? c })),
    names: Object.fromEntries(Object.values(defs).map((d) => [d.id, d.name] as const)),
    engine: engineCards,
    routes,
    scalers,
    arms,
    spent: { runs: runsPlayed(arms, making), threadHours: Math.round((pool.threadSeconds() / 3600) * 1000) / 1000 },
    making,
    budget: read,
  };
  mkdirSync(dirname(out), { recursive: true });
  writeWhole(out, `${JSON.stringify({ ...result, arms: packStamped(result.arms) })}\n`);
  const judged = judgeCensus(result, line);
  writeWhole(out.replace(/\.json$/, ".md"), renderCensus(result, judged, line));
  // A stage's job (harness/jobs/T5.job.ts) folds what a chunk writes: where the result is, and what it fails.
  if (summary !== undefined) writeWhole(summary, `${JSON.stringify({ tool: "discover:census", file: out, threadHours: result.spent.threadHours, duds: judged.duds.map((c) => c.card), open: judged.open.map((c) => c.card), rules: judged.rules.filter((r) => r.lowers).map((r) => r.card), flips: judged.flips.map((f) => f.card), making, budget: read })}\n`);
  // The selective drafter's table (the sim's LiftTable), beside the result: lift.json beside census.json.
  writeWhole(liftOut, `${JSON.stringify(liftTable(result, game.content.economy.maxHp))}\n`);
};
const budget = limit === null ? null : new MeasureBudget(has("--no-cache") ? null : budgetFile, key, limit);
pool.onPlayed = (_kind, ms) => budget?.charge(ms);
let last: BudgetRead | null = null;
await measureOn(pool, measureCensus({ ...input, budget, onPass: (arms, read) => {
  write(arms, read);
  last = read;
} }));
for (const l of stand.making("arm").lines) log(l);
const end = last as BudgetRead | null;
log(`census: wrote ${out} and its .md; ${end === null ? "" : `${budgetLine(end)} `}${((performance.now() - t0) / 1000).toFixed(0)} s`);
await pool.close();
process.exit(0);
