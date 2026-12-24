// pnpm discover:routes --game <id>|<module>#<export> [--regular] [--out FILE] [--scales <module>#<export>] [--tier N|reached]
//                      [--workers N] [--runs N] [--fights N] [--quick N] [--shortlist N] [--partners N] [--hands N] [--seed N] [--line X] [--cache DIR]
//
// The scaling measure (BRIEF 5.24; src/routes.ts): every scaler in the pool read alone, with the partners that feed it
// best and among filler (hand by hand, the share of hands that start it beside the hands pooled), on every boss and
// elite of the game on Hard, by the lab's pilot; then the routes, and each
// one's share of the strongest player's whole runs (the reference, or a line drafted by the lab's card values when that
// wins more). Writes FILE (default <runs>/<game>/lab/routes.json for a game id, packages/discover/out/<export>-routes.json
// otherwise), the raw readings a check reads, and FILE with .md: the judgement at the line, scaler by scaler.
//
// A module's card is a scaler only when its module states what it reads (the contract member `scales`). Until the game's
// module carries it, --scales names a function of the same shape to read in its place; with neither, the module's cards
// are listed as unread. --runs 0 skips the whole runs (no shares, no sameness). Results are kept in the cache folder
// (default beside FILE), so a stopped measure starts again where it was.
//
// --tier reads every deck at a tier: the starter raised to it and every card added at it (asks delve T3-routes-tier,
// A3-scaler-as-run-plays: a scaler that counts raises reads dead in the starter as dealt). `reached` is the highest tier
// the strongest player's runs reach by the act `growth.act` names (src/tiers.ts `tiersReached`, as discover:tiers reads
// strength); give it its own --out (routes-tier.json beside the measure) so the plain reading stays.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { CardDef, Difficulty, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { LIMITS, TARGETS } from "../../../harness/targets.ts";
import { progressPath } from "@yard/sim";
import type { Fight, Gauntlet, Guide, ModuleScales, Pilot, RoutesMeasured, RunRecord } from "../src/index.ts";
import { DiskCache, Lab, Pool, ROUTE_SHAPE, measureOn, add, bossesOf, describeCards, drawGrowsWithDeck, gameRefOf, judge, loadGame, measureScalers, moduleScalesOf, rewardPool, runsRead, scalersOf, startOf, touching, valuesIn } from "../src/index.ts";
import { renderRoutes } from "../src/routes-report.ts";
import { raised, tiersReached } from "../src/tiers.ts";
import { censusPlayers } from "./players.ts";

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
const runsEach = Number(flag("--runs") ?? 40);
const seed = Number(flag("--seed") ?? 1);
const shape = { ...ROUTE_SHAPE, fights: Number(flag("--fights") ?? ROUTE_SHAPE.fights), quick: Number(flag("--quick") ?? ROUTE_SHAPE.quick), shortlist: Number(flag("--shortlist") ?? ROUTE_SHAPE.shortlist), partners: Number(flag("--partners") ?? ROUTE_SHAPE.partners), hands: Number(flag("--hands") ?? ROUTE_SHAPE.hands) };
const line = Number(flag("--line") ?? TARGETS["routes.line"].value);
const startsShare = TARGETS["bold.spike-proved"].value;
const LEAST = LIMITS["routes.least-decks"].value;
const out = resolve(flag("--out") ?? (isId ? join("runs", gameArg, "lab", "routes.json") : join("packages", "discover", "out", `${ref.export}-routes.json`)));
const cacheDir = flag("--cache") ?? join(dirname(out), "routes-cache");

const game: Game = await loadGame(ref);
let scales: ModuleScales | null = moduleScalesOf(game);
const scalesArg = flag("--scales");
if (scalesArg !== undefined) {
  const at = scalesArg.indexOf("#");
  const mod = (await import(pathToFileURL(resolve(scalesArg.slice(0, at))).href)) as Record<string, unknown>;
  const f = mod[scalesArg.slice(at + 1)];
  if (typeof f !== "function") throw new Error(`--scales ${scalesArg}: no function exported as ${scalesArg.slice(at + 1)}`);
  scales = f as ModuleScales;
}

const dealt = startOf(game, difficulty);
// The tier the decks are read at: the starter's own, a tier given, or the highest a run reaches by the act's boss.
const tierArg = flag("--tier");
let readAt: { readonly tier: number; readonly from: string } | null = null;
if (tierArg === "reached") {
  const [strongest] = await censusPlayers(isId ? gameArg : null);
  const act = Math.min(LIMITS["growth.act"].value, game.content.acts.length);
  const r = await tiersReached({ game, ref, spec: strongest!.spec, difficulty, overrides: { tuning: [], content: [] }, runs: LIMITS["census.runs"].value, act });
  const top = r.tiers.at(-1);
  if (top !== undefined) readAt = { tier: top, from: `the highest tier the strongest player's decks hold at act ${act}'s boss (${JSON.stringify(r.from)})` };
} else if (tierArg !== undefined) readAt = { tier: Number(tierArg), from: "given" };
const start = readAt === null ? dealt : { ...dealt, build: raised(game, dealt.build, readAt.tier) };
const pool = rewardPool(game);
const starterCards = start.build.deck.map(([c]) => c);
const census = scalersOf(game, [...pool, ...starterCards], scales);
const cases = Object.values(game.content.cases as Record<string, { readonly id: string; readonly tier: string }>);
const fightIds = [...new Set([...game.content.acts.flatMap((a) => bossesOf(game, a.act)), ...cases.filter((c) => c.tier === "elite").map((c) => c.id)])].sort();
/** The fights as they stand, or read to `turns` and entered at the health of the measure's stress. */
const fights = (turns?: number): Fight[] => fightIds.map((c) => ({ case: c, difficulty, ...(turns === undefined ? { hp: start.hp } : { hp: start.hp * shape.stress, turns }) }));
const shuffles = (n: number): number => Math.max(1, Math.ceil(n / Math.max(1, fightIds.length)));
const full: Gauntlet = { fights: fights(shape.late[1]), shuffles: shuffles(shape.fights), seedBase: 6_100_000 + 1000 * seed, death: 0 };
// The search's first look: `quick` fights, one a case, the cases spread evenly over the list (every case, shuffled
// again, when there are fewer cases than that).
const spread = (all: readonly Fight[], n: number): Fight[] => (n >= all.length ? [...all] : Array.from({ length: n }, (_, i) => all[Math.floor((i * all.length) / n)]!));
const quick: Gauntlet = { fights: spread(fights(shape.late[1]), shape.quick), shuffles: shuffles(shape.quick), seedBase: 6_300_000 + 1000 * seed, death: 0 };
const plainG: Gauntlet = { fights: fights(), shuffles: shuffles(shape.fights), seedBase: 6_500_000 + 1000 * seed, death: Math.round(start.hp * 0.4) };
const pilot: Pilot = { bot: { bot: "t2" }, rules: [] };
const runPool = new Pool(workers, has("--no-cache") ? null : new DiskCache(cacheDir), contentHash(game.content), { file: progressPath(flag("--progress"), out), tool: "discover:routes", game: isId ? gameArg : ref.export });
const stressed = new Lab(runPool, ref, full, pilot, shape.stress);
const plain = new Lab(runPool, ref, plainG, pilot);
const tier = (game.content.tuning.starterTier ?? 0) > 0;
const log = (l: string): void => console.log(l);

if (readAt !== null) log(`routes: every deck read at tier ${readAt.tier}: ${readAt.from}`);
log(`routes: ${ref.export} on ${difficulty}; ${census.scalers.length} scalers (${census.scalers.map((s) => s.id).join(", ")}); ${census.unread.length} module cards unread; fights ${fightIds.join(" ")}; the line ${line}`);
if (census.unread.length > 0) log(`routes: no module statement reaches ${census.unread.join(", ")}: their effects are the module's data, which the lab cannot read (the contract member \`scales\`)`);

const drawGrows = drawGrowsWithDeck(game, difficulty);
const baseWindow = game.rules.mechanics.defining.measures?.baseWindow;
const measured = await measureOn(runPool, measureScalers({
  game,
  gameId: gameArg,
  contentHash: contentHash(game.content),
  difficulty,
  stressed,
  plain,
  quick,
  starter: { deck: start.build.deck, relics: [] },
  tier,
  ...(readAt === null ? {} : { at: readAt.tier }),
  census,
  pool,
  // A core count's partners are the cards whose data touches it (what adds to it, what else reads it); a module's count
  // is read in no card's core data, so its partners are searched among the whole pool.
  candidates: (s) => (s.by === "module" ? [] : touching(game, pool, [...s.reads, ...s.adds], scales)),
  shape,
  line,
  startsShare,
  seed,
  log,
  // Ask T3-routes-size: a game whose hand grows with its deck reads each deck against a base of its own size.
  drawGrows,
  ...(baseWindow === undefined ? {} : { baseWindow }),
}));

// Whole runs: the reference, and a line drafted by the lab's card values in the starter, on fresh seeds; the stronger reads.
let runs: RoutesMeasured["runs"] = null;
if (runsEach > 0) {
  const guideOf = async (): Promise<Guide> => {
    const values = await valuesIn(plain, { deck: start.build.deck, relics: [] }, pool);
    log(`routes: the guide's values ${[...values].sort((a, b) => b.est.mean - a.est.mean).slice(0, 8).map((v) => `${v.card} ${v.est.mean.toFixed(1)}`).join(", ")}`);
    return { cards: Object.fromEntries(values.map((v) => [v.card, v.est.mean])), relics: {}, upgrades: {}, skipBelow: 0, maxCopies: 3 };
  };
  const seeds = Array.from({ length: runsEach }, (_, i) => 8_200_000 + 1000 * seed + i);
  const harvest = (g: Guide | null): Promise<RunRecord[]> =>
    runPool.all("harvest", seeds.map((s) => ({ game: ref, shape: { masks: [], stress: 1 }, bot: pilot.bot, rules: [], seeds: [s], difficulty, act: game.content.acts.length, force: [], guide: g, uses: false }))).then((p) => p.flat());
  // The reference first; the lab's values draft too when the reference wins too few runs to read, or takes no card.
  const reference = await harvest(null);
  const took = reference.some((r) => r.build.deck.length > starterCards.length);
  const players = [{ name: "the reference", records: reference }];
  if (!took || reference.filter((r) => r.survived).length < LEAST) players.push({ name: "the lab's values drafting", records: await harvest(await guideOf()) });
  const read = runsRead(players, starterCards, LEAST)!;
  runs = read;
  log(`routes: whole runs: ${read.players.map((p) => `${p.name} ${p.wins} of ${p.runs}`).join(", ")}; read ${read.decks.length} decks of ${read.player}`);
}

const result: RoutesMeasured = {
  tool: "discover:routes",
  game: isId ? gameArg : `${ref.module}#${ref.export}`,
  line,
  contentHash: contentHash(game.content),
  difficulty,
  shape,
  pilot: "t2",
  fights: fightIds,
  census,
  starter: starterCards,
  base: measured.base,
  reads: measured.reads,
  runs,
  stressBy: game.rules.mechanics.defining.atZero === "stays" ? "refill" : game.rules.mechanics.defining.measures?.stress === "named" ? "named" : "health",
  ...(drawGrows ? { sized: true as const } : {}),
  ...(baseWindow === undefined ? {} : { baseWindow }),
  ...(readAt === null ? {} : { tier: readAt }),
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(result, null, 1)}\n`);
writeFileSync(out.replace(/\.json$/, ".md"), renderRoutes(result, judge(result, line, LEAST, startsShare), { ...(game.content.relics as Record<string, { readonly name: string }>), ...(game.content.cards as Record<string, CardDef>) }));
log(`routes: wrote ${out} and its .md (${describeCards(starterCards)})`);
await runPool.close();
void add;
