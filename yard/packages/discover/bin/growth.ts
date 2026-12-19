// pnpm discover:growth --game <id>|<module>#<export> [--regular] [--runs N] [--seeds dev|confirm] [--from N] [--per N]
//                      [--workers N] [--census FILE] [--out FILE] [--cache DIR] [--no-cache] [--summary FILE] [--progress FILE]
//                      [--full] [--was <module>#<export>]
//
// Whether taking cards pays (ledger LN75, LN77; src/growth.ts): whole runs by the game's strongest player that take no
// card, every first offer, one of each offer at random, and by a table of worths, each against taking none by the read
// act's boss; what the starter's next cards cost, dead and live; where the starter's engine meets, by act. The table
// is the census's pay (`--census`, default the census beside FILE, when it read this content). Writes FILE (default
// <runs>/<game>/lab/growth.json for a game id, packages/discover/out/<export>-growth.json otherwise) and FILE with .md.
// Chunks are kept in the cache folder (default beside FILE); the result is stale when the content, the engine or the
// players' code changes. Where it is while it runs: FILE with .progress.json (or --progress; sim progress.ts), and a
// chunk stuck far past its fellows ends the tool with exit 3 and the command that plays it alone. Changed only, as the
// census is (bin/census.ts; src/standing.ts): an arm of the result at FILE whose cards and shared content stand is kept.
// Breadth first on a budget, as the census is (bin/census.ts; src/breadth.ts): `--first N`, `--budget H`, `--no-budget`,
// `--estimate`; the result is written whole after every pass, and a drafter not settled is listed, never a fault.

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CardDef, Difficulty, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { ArmStander, MeasureBudget, budgetLine, packStamped, DiskCache, GROWTH_SIZES, Pool, censusDeck, censusJobOf, contentParts, growthAgainst, measureGrowth, measureOn, engineOf, gameRefOf, growthArms, judgeCensus, judgeGrowth, liveCards, loadGame, renderGrowth, rewardPool, runsPlayed, startOf, wasOf } from "../src/index.ts";
import type { BudgetRead, CensusMeasured, GrowthMeasured, Sampled } from "../src/index.ts";
import { engineHash } from "../src/strength.ts";
import { chunk, progressPath, seedsOf } from "@yard/sim";
import { playerHash, unpackArms } from "../src/census.ts";
import { censusLine, censusPlayers } from "./players.ts";
import { wasFromHistory } from "./was.ts";
import { budgetKey, budgetSeconds, chunkSalt, estimate, firstRuns, keyByArm, writeWhole } from "./budgeted.ts";
import { LIMITS } from "../../../harness/targets.ts";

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
const out = resolve(flag("--out") ?? (isId ? join(YARD, "runs", gameArg, "lab", "growth.json") : join(YARD, "packages", "discover", "out", `${ref.export}-growth.json`)));
const cacheDir = flag("--cache") ?? join(dirname(out), "growth-cache");
const censusFile = resolve(flag("--census") ?? join(dirname(out), "census.json"));

const game: Game = await loadGame(ref);
const defs = game.content.cards as Readonly<Record<string, CardDef>>;
const starter = [...new Set(startOf(game, difficulty).build.deck.map(([c]) => c))].filter((c) => defs[c]?.type !== "junk");
const [strongest] = await censusPlayers(isId ? gameArg : null);
const hash = contentHash(game.content);
// The table drafter's worths: the census's pay for the strongest player, when it read this content.
let table: Record<string, number> = {};
let tableSaid = "none: no census of this content, so the table drafter takes nothing";
if (existsSync(censusFile)) {
  const raw = JSON.parse(readFileSync(censusFile, "utf8")) as CensusMeasured;
  const c: CensusMeasured = { ...raw, arms: unpackArms(raw.arms) };
  if (c.contentHash === hash) {
    const j = judgeCensus(c, censusLine());
    table = Object.fromEntries(j.cards.filter((x) => x.player === c.players[0]!.name).map((x) => [x.card, x.pay.mean] as const));
    tableSaid = `the census's pay for ${c.players[0]!.name}, ${relative(YARD, censusFile)}`;
  } else tableSaid = `none: the census at ${relative(YARD, censusFile)} read other content`;
}
const gameDir = isId ? join(YARD, "games", gameArg) : null;
const engine = engineHash(YARD, gameDir);
const players_ = playerHash(YARD, gameDir);
const parts_ = contentParts(game);
// A chunk rests on the code its runs load, as a run reads it, and on the content its arm plays (harness unit IB, item 3).
const salt = chunkSalt("growth", YARD, ref, null, [strongest!.spec], game);
const first = firstRuns(argv);
const estimating = has("--estimate");
const pool = new Pool(estimating ? 0 : workers, has("--no-cache") ? null : new DiskCache(cacheDir), salt, estimating ? null : { file: progressPath(flag("--progress"), out), tool: "discover:growth", game: isId ? gameArg : ref.export });
keyByArm(pool, parts_);
const live = liveCards(rewardPool(game), 17, Math.max(...GROWTH_SIZES));
const act = Math.min(LIMITS["growth.act"].value, game.content.acts.length);
const engineCards = engineOf(game, starter);
const arms0 = growthArms(strongest!.name, table, live);
const asked = { difficulty, player: strongest!.spec, arms: arms0, seeds: { pool: seedPool, from, runs }, per, first, act };
const budgetFile = join(cacheDir, "budget.json");
const key = budgetKey({ tool: "discover:growth", salt, contentHash: hash, asked });
const limit = budgetSeconds(argv, "growth");
const log = (l: string): void => (estimating ? undefined : console.log(l));
// The job's estimate (harness unit IB, item 4): what a start would spend now, one line of JSON, and nothing played.
if (estimating) {
  const seeds = seedsOf(seedPool, runs, from);
  const x = { ref, difficulty, engine: engineCards };
  const jobs = arms0.flatMap((arm) => chunk(seeds, Math.max(1, per)).map((s) => censusJobOf(x, { arm, bot: strongest!.spec }, s)));
  console.log(JSON.stringify({ tool: "discover:growth", ...estimate({ budget: limit, file: budgetFile, key, cacheDir, pool, jobs }) }));
  process.exit(0);
}
const t0 = performance.now();
log(`growth: ${isId ? gameArg : ref.export} on ${difficulty}; ${first} runs an arm first, up to ${runs} on ${seedPool} seeds from ${from}; ${strongest!.name} (${strongest!.what}); act ${act}'s boss read; table: ${tableSaid}; ${workers} workers; budget ${limit === null ? "none" : `${(limit / 3600).toFixed(2)} thread-hours (${(MeasureBudget.spentOf(budgetFile, key) / 3600).toFixed(2)} spent by earlier starts)`}`);
const gameName = isId ? gameArg : `${ref.module}#${ref.export}`;
// An earlier result made before changed-only measures names nothing it rests on: its content is given (`--was`), or
// looked for in the checkout's history (bin/was.ts), so its arms are stamped from it and not all made again.
const earlier = wasOf(out, "discover:growth", gameName);
const unstamped = earlier !== null && earlier.arms.some((a) => a.rests === undefined) && earlier.contentHash !== contentHash(game.content);
const found = has("--was") || !unstamped || !isId ? null : await wasFromHistory(YARD, gameArg, earlier.contentHash, join(dirname(out), "was-cache"));
if (found !== null) log(`growth: the earlier result's content ${earlier!.contentHash} is the pack at commit ${found.commit.slice(0, 12)}: its arms are stamped from it`);
else if (unstamped && !has("--was")) log(`growth: the earlier result's content ${earlier!.contentHash} was not found in the last commits of the game's folder: every arm is made again`);
const was = has("--was") ? await loadGame(gameRefOf(flag("--was")!)) : (found?.game ?? null);
const stand = new ArmStander({ tool: "growth", mode: has("--full") ? "full" : "changed", parts: parts_, engine, players: players_, was: earlier, ...(was === null ? {} : { wasParts: contentParts(was) }), against: growthAgainst, now: new Date().toISOString() });
const summary = flag("--summary");
/** The result as it stands, written whole after every pass and at the end. */
const write = (arms: readonly Sampled[], read: BudgetRead): void => {
  const making = stand.making("arm");
  const result: GrowthMeasured = {
    tool: "discover:growth",
    game: gameName,
    contentHash: hash,
    engineHash: engine,
    playerHash: players_,
    difficulty,
    players: [strongest!],
    seeds: { pool: seedPool, from, runs },
    deck: censusDeck(game, difficulty, []).map((c) => c.card),
    act,
    table: tableSaid,
    live,
    engine: engineCards,
    arms,
    spent: { runs: runsPlayed(arms, making), threadHours: Math.round((pool.threadSeconds() / 3600) * 1000) / 1000 },
    making,
    budget: read,
  };
  mkdirSync(dirname(out), { recursive: true });
  writeWhole(out, `${JSON.stringify({ ...result, arms: packStamped(result.arms) })}\n`);
  const judged = judgeGrowth(result);
  writeWhole(out.replace(/\.json$/, ".md"), renderGrowth(result, judged));
  if (summary !== undefined) writeWhole(summary, `${JSON.stringify({ tool: "discover:growth", file: out, threadHours: result.spent.threadHours, pays: !judged.fails, beats: judged.drafters.filter((d) => d.beats).map((d) => d.drafter), open: judged.open, making, budget: read })}\n`);
};
const budget = limit === null ? null : new MeasureBudget(has("--no-cache") ? null : budgetFile, key, limit);
pool.onPlayed = (_kind, ms) => budget?.charge(ms);
let last: BudgetRead | null = null;
await measureOn(pool, measureGrowth({ pool, ref, difficulty, runs, seedPool, from, per, engine: engineCards, stand, first, budget, player: strongest!, table, live, act, log, onPass: (arms, read) => {
  write(arms, read);
  last = read;
} }));
for (const l of stand.making("arm").lines) log(l);
const end = last as BudgetRead | null;
log(`growth: wrote ${out} and its .md; ${end === null ? "" : `${budgetLine(end)} `}${((performance.now() - t0) / 1000).toFixed(0)} s`);
await pool.close();
process.exit(0);
