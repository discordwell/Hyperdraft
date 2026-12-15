// pnpm discover:boss --game <id>|<module>#<export> [--regular] [--runs N] [--shuffles N] [--workers N] [--out FILE] [--summary FILE]
//                    [--cache DIR] [--no-cache] [--progress FILE]
//
// What each boss and elite does on its turns (ledger LN74; src/boss.ts): the boards the strongest player's whole runs
// met each boss and elite on (confirm seeds) and those people's recorded runs met, each played again on a few shuffles
// by the same player, and each fight people played as they played it, every foe turn read for what it cost the player
// who was there (src/boss.ts); a boss no run reached is fought in the lab. Writes FILE (default
// <runs>/<game>/lab/boss.json for a game id, packages/discover/out/<export>-boss.json otherwise) and FILE with .md: each
// boss's turns that did nothing after its set-up, what its turns did, and how often a route felled it on the first
// turn. The fights are played on the pool's threads, each holding a slot of the worker lock. The result is stale when
// the content, the engine or the players' code changes.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Difficulty, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import type { Overrides } from "@yard/sim";
import { DiskCache, Pool, contentParts, gameRefOf, loadGame, measureOn, wholeMaking, wholeWasOf } from "../src/index.ts";
import { progressPath } from "@yard/sim";
import type { BossMeasured } from "../src/boss.ts";
import { BOSS_READING, harvestBoss, judgeBoss, measureBoss, renderBoss } from "../src/boss.ts";
import { withSlots } from "../../lock/src/index.ts";
import { engineHash } from "../src/strength.ts";
import { playerHash } from "../src/census.ts";
import { bossLine, censusPlayers } from "./players.ts";
import { LIMITS } from "../../../harness/targets.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const gameArg = flag("--game") ?? "";
const ref = gameRefOf(gameArg);
const isId = !gameArg.includes("#");
const difficulty: Difficulty = argv.includes("--regular") ? "regular" : "hard";
const workers = Number(flag("--workers") ?? 2);
const runs = Number(flag("--runs") ?? LIMITS["fights.read-runs"].value);
const shuffles = Number(flag("--shuffles") ?? LIMITS["fights.read-shuffles"].value);
const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const out = resolve(flag("--out") ?? (isId ? join(YARD, "runs", gameArg, "lab", "boss.json") : join(YARD, "packages", "discover", "out", `${ref.export}-boss.json`)));

const game: Game = await loadGame(ref);
const [strongest] = await censusPlayers(isId ? gameArg : null);
const overrides: Overrides = { tuning: [], content: [] };
const t0 = performance.now();
console.log(`boss: ${isId ? gameArg : ref.export} on ${difficulty}; the boards of ${runs} runs of ${strongest!.name} (${strongest!.what}), each played ${shuffles} times; ${workers} workers`);
// A game's people's recorded runs (a game the shell draws): the boards of fights the player's own runs never reach, and
// each fight as the person played it.
const recorded = isId ? await (async () => {
  const { recordedBoards } = await import("../../../harness/checks/fights/run.ts");
  const { readManifest } = await import("../../core/node/manifest.ts");
  const r = await recordedBoards(game, readManifest(gameArg), YARD, { people: true });
  console.log(`boss: ${r.boards.length} boards from people's recorded runs, ${r.people.length} fights as they played them`);
  return r;
})() : { boards: [], people: [] };
// The player's whole runs, on this thread under one slot of the worker lock, before the pool takes its slots.
const harvested = await withSlots(1, () => harvestBoss({ ref, spec: strongest!.spec, difficulty, overrides, runs }), { what: "boss harvest" });
// Its boards' reads are kept in the cache folder (default beside FILE), so a measure stopped, or brought back from
// another machine, plays only what it lacks; the harvest above is played again whole.
const gameDir = isId ? join(YARD, "games", gameArg) : null;
const cache = argv.includes("--no-cache") ? null : new DiskCache(flag("--cache") ?? join(dirname(out), "boss-cache"));
const pool = new Pool(workers, cache, `boss|${contentHash(game.content)}|${engineHash(YARD, gameDir)}|${playerHash(YARD, gameDir)}`, { file: progressPath(flag("--progress"), out), tool: "discover:boss", game: isId ? gameArg : ref.export });
const gameName = isId ? gameArg : `${ref.module}#${ref.export}`;
const was = wholeWasOf(out, "discover:boss", gameName);
const read = await measureOn(pool, measureBoss({ game, ref, spec: strongest!.spec, difficulty, overrides, runs, shuffles, pool, recorded: recorded.boards, people: recorded.people, harvested }));
await pool.close();
console.log(`boss: ${read.fights} fights read`);
// Changed only (harness unit HZ-b; src/standing.ts): the boards it reads are where whole runs that draft from every card
// met each boss, so it is kept whole only while nothing changed (its chunks read from the cache), else made again whole.
const parts = contentParts(game);
const making = wholeMaking("boss", "fight", read.cases.map((c) => c.case), argv.includes("--full") ? "full" : "changed", was, { parts, engine: engineHash(YARD, gameDir), players: playerHash(YARD, gameDir) });
for (const l of making.lines) console.log(l);
const result: BossMeasured = {
  tool: "discover:boss",
  reading: BOSS_READING,
  game: gameName,
  contentHash: contentHash(game.content),
  engineHash: engineHash(YARD, isId ? join(YARD, "games", gameArg) : null),
  playerHash: playerHash(YARD, isId ? join(YARD, "games", gameArg) : null),
  difficulty,
  players: [{ name: strongest!.name, what: strongest!.what }],
  seeds: { pool: "confirm", from: 0, runs },
  shuffles,
  cases: read.cases,
  unread: read.unread,
  spent: { fights: read.fights, threadHours: Math.round(((performance.now() - t0) / 3_600_000) * workers * 1000) / 1000 },
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify({ ...result, print: parts.print, making, at: new Date().toISOString() })}\n`);
const line = bossLine();
const reads = judgeBoss(result, line);
writeFileSync(out.replace(/\.json$/, ".md"), renderBoss(result, reads, line));
const summary = flag("--summary");
if (summary !== undefined) writeFileSync(summary, `${JSON.stringify({ tool: "discover:boss", file: out, idle: reads.filter((r) => r.fails).map((r) => r.case), unread: result.unread, making })}\n`);
console.log(`boss: wrote ${out} and its .md; ${((performance.now() - t0) / 1000).toFixed(0)} s`);
process.exit(0);
