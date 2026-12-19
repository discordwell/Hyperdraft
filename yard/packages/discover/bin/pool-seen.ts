// pnpm discover:pool-seen --game <id>|<module>#<export> [--regular] [--runs N] [--seeds dev|confirm] [--from N] [--per N]
//                         [--bot greedy] [--floor F] [--fight-turns N] [--workers N] [--out FILE] [--cache DIR]
//                         [--no-cache] [--progress FILE] [--summary FILE]
//
// What a run shows of its pool (ledger LN332 to LN335, LN340, LN233 to LN235; src/pool-seen.ts): whole runs on Hard on
// the game's own offers, each card and relic shown counted, by rarity and relic kind: the pool, offers a run by source,
// different ones a run shows, the chance a given one is shown in a run and by the end of Act 1, beside an even draw's
// chance at the same offers, repeats, runs shown one twice, two runs alike, and the smallest pool that reaches the line
// and the reference game's chance; named slots apart. Writes FILE (default <runs>/<game>/lab/pool-seen.json for a game
// id, packages/discover/out/<export>-pool-seen.json otherwise) and FILE with .md. Chunks are kept in the cache folder
// (default beside FILE). The player is the ladder's greedy rung: it fights one card at a time, and picks its route, days
// off, shops and cards by the sim's run policy, the one the expert plays by; the route is what sets a run's offers.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Game } from "@yard/core";
import { contentHash } from "@yard/core";
import { parseFlags, progressPath, seedsOf } from "@yard/sim";
import { DiskCache, Pool, contentParts, gameRefOf, loadGame, measureOn, readSeen, wholeMaking, wholeWasOf } from "../src/index.ts";
import type { SeenJob, SeenRun } from "../src/index.ts";
import { engineHash } from "../src/strength.ts";
import { playerHash } from "../src/census.ts";
import { renderPoolSeen } from "../src/pool-seen-report.ts";
import { LIMITS, POOL_REFERENCE } from "../../../harness/targets.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const has = (name: string): boolean => argv.includes(name);
const gameArg = flag("--game") ?? "";
const ref = gameRefOf(gameArg);
const isId = !gameArg.includes("#");
const difficulty = has("--regular") ? "regular" : "hard";
const workers = Number(flag("--workers") ?? 2);
const runs = Number(flag("--runs") ?? LIMITS["pool-seen.runs"].value);
const seedPool = flag("--seeds") === "confirm" ? "confirm" : "dev";
const from = Number(flag("--from") ?? 0);
const per = Number(flag("--per") ?? 10);
const floor = Number(flag("--floor") ?? LIMITS["pool-seen.floor"].value);
const fightTurns = Number(flag("--fight-turns") ?? LIMITS["pool-seen.fight-turns"].value);
const botName = flag("--bot") ?? "greedy";
const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const out = resolve(flag("--out") ?? (isId ? join(YARD, "runs", gameArg, "lab", "pool-seen.json") : join(YARD, "packages", "discover", "out", `${ref.export}-pool-seen.json`)));
const cacheDir = flag("--cache") ?? join(dirname(out), "pool-seen-cache");

const game: Game = await loadGame(ref);
const hash = contentHash(game.content);
const gameDir = isId ? join(YARD, "games", gameArg) : null;
const engine = engineHash(YARD, gameDir);
const players = playerHash(YARD, gameDir);
const bot = parseFlags(["--bot", botName]).spec;
const pool = new Pool(workers, has("--no-cache") ? null : new DiskCache(cacheDir), `pool-seen|${hash}|${engine}|${players}`, { file: progressPath(flag("--progress"), out), tool: "discover:pool-seen", game: isId ? gameArg : ref.export });
const t0 = performance.now();
const seeds = seedsOf(seedPool, runs, from);
console.log(`pool-seen: ${isId ? gameArg : ref.export} on ${difficulty}; ${runs} whole runs on ${seedPool} seeds from ${from} by the ${botName} rung, carried at ${floor} of its top, fights closed at turn ${fightTurns}; ${workers} workers`);
const chunks: SeenJob[] = [];
for (let i = 0; i < seeds.length; i += per) chunks.push({ game: ref, bot, difficulty, seeds: seeds.slice(i, i + per), floor, fightTurns });
const gameName = isId ? gameArg : `${ref.module}#${ref.export}`;
const was = wholeWasOf(out, "discover:pool-seen", gameName);
const played: SeenRun[] = (await measureOn(pool, pool.all("seen", chunks))).flat();
// Changed only (harness unit HZ-b; src/standing.ts): its runs draft from every card, so it is kept whole only while
// nothing changed (its chunks read from the cache) and made whole again otherwise; `making` says which, and why.
const parts = contentParts(game);
const making = wholeMaking("pool-seen", "run", [`${runs} runs`], argv.includes("--full") ? "full" : "changed", was, { parts, engine, players });
for (const l of making.lines) console.log(l);
const line = LIMITS["pool.count-on-line"].value;
const upper = (x: readonly [number, number]): number => x[1];
const result = readSeen(
  game,
  played,
  {
    tool: "discover:pool-seen",
    game: gameName,
    contentHash: hash,
    engineHash: engine,
    playerHash: players,
    difficulty,
    players: [{ name: botName, what: `the ladder's ${botName} rung (--bot ${botName}): its route, days off, shops and picks by the sim's run policy` }],
    seeds: { pool: seedPool, from, runs },
    floor,
    fightTurns,
    threadHours: Math.round((pool.threadSeconds() / 3600) * 1000) / 1000,
  },
  line,
  {
    cards: { common: upper(POOL_REFERENCE.cards.common.chance), uncommon: upper(POOL_REFERENCE.cards.uncommon.chance), rare: upper(POOL_REFERENCE.cards.rare.chance) },
    relics: { other: upper(POOL_REFERENCE.relics.other.chance), boss: upper(POOL_REFERENCE.relics.boss.chance) },
  },
);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({ ...result, print: parts.print, making, at: new Date().toISOString() })}\n`);
writeFileSync(out.replace(/\.json$/, ".md"), renderPoolSeen(result, line));
const summary = flag("--summary");
if (summary !== undefined) writeFileSync(summary, `${JSON.stringify({ tool: "discover:pool-seen", file: out, threadHours: result.spent.threadHours, whole: result.whole, making })}\n`);
console.log(`pool-seen: wrote ${out} and its .md; ${result.whole} whole runs of ${played.length}, ${result.spent.threadHours} thread-hours, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
await pool.close();
process.exit(0);
