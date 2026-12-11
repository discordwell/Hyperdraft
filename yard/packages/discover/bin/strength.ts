// pnpm discover:strength --game <id>|<module>#<export> [--regular] [--out FILE] [--workers N] [--seed N]
//                        [--fights N] [--drafts N] [--draft-size N] [--keep N] [--beam N] [--cards a,b] [--cache DIR] [--no-cache]
//                        [--summary FILE]
//
// The strength measure (BRIEF 5.24, ledger LN70; src/strength.ts): every card a player can hold, the starter's
// included, read for what it is worth with nothing arranged, in the starter as dealt and in random drafts, on every
// case of every act entered at full health, on Hard, by the lab's pilot. Writes FILE (default
// <runs>/<game>/lab/strength.json for a game id, packages/discover/out/<export>-strength.json otherwise), the raw
// readings `bold.far-stronger` reads, and FILE with .md: the judgement at the line in targets.ts, card by card. Each
// arm holds its slots of the machine's worker lock; results are kept in the cache folder (default beside FILE), so a
// stopped measure starts again where it was. --seed picks the fights' shuffles and the drafts: 1 is the dev pool, 2 the
// confirm pool.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CardDef, Difficulty, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import type { Fight, Gauntlet, Pilot } from "../src/index.ts";
import { DiskCache, Lab, Pool, gameRefOf, loadGame, rewardPool, startOf } from "../src/index.ts";
import { makeBot } from "@yard/sim";
import { withSlots } from "../../lock/src/index.ts";
import { walkStep } from "../../../harness/stop/balance.ts";
import type { StrengthMeasured } from "../src/strength.ts";
import { STRENGTH_SHAPE, engineHash, judgeStrength, measureStrength, starterWork, strengthSalt, strengthSeedBase } from "../src/strength.ts";
import { renderStrength } from "../src/strength-report.ts";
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
const seed = Number(flag("--seed") ?? 1);
const shape = {
  ...STRENGTH_SHAPE,
  fights: Number(flag("--fights") ?? STRENGTH_SHAPE.fights),
  drafts: Number(flag("--drafts") ?? STRENGTH_SHAPE.drafts),
  draftSize: Number(flag("--draft-size") ?? STRENGTH_SHAPE.draftSize),
  keep: Number(flag("--keep") ?? STRENGTH_SHAPE.keep),
};
const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const out = resolve(flag("--out") ?? (isId ? join(YARD, "runs", gameArg, "lab", "strength.json") : join(YARD, "packages", "discover", "out", `${ref.export}-strength.json`)));
const cacheDir = flag("--cache") ?? join(dirname(out), "strength-cache");

const game: Game = await loadGame(ref);
const start = startOf(game, difficulty);
const pool = rewardPool(game);
const defs = game.content.cards as Record<string, CardDef>;
const starterIds = [...new Set(start.build.deck.map(([c]) => c))].filter((c) => defs[c]?.type !== "junk");
const only = flag("--cards")?.split(",") ?? null;
const ids = [...new Set([...starterIds, ...pool])].filter((c) => only === null || only.includes(c));
const cases = Object.values(game.content.cases as Record<string, { readonly id: string; readonly act: number }>)
  .sort((a, b) => a.act - b.act || a.id.localeCompare(b.id))
  .map((c) => c.id);
const fights: Fight[] = cases.map((c) => ({ case: c, difficulty, hp: start.hp }));
const death = Math.round(start.hp * shape.death);
const shuffles = Math.max(1, Math.floor(shape.fights / Math.max(1, fights.length)));
const gauntlet: Gauntlet = { fights, shuffles, seedBase: strengthSeedBase(seed, shuffles), death };
const beam = flag("--beam");
const pilot: Pilot = { bot: { bot: "t2", ...(beam === undefined ? {} : { t2: { beam: Number(beam) } }) }, rules: [] };
const hash = contentHash(game.content);
const gameDir = isId ? join(YARD, "games", gameArg) : null;
const engine = engineHash(YARD, gameDir);
const runPool = new Pool(workers, has("--no-cache") ? null : new DiskCache(cacheDir), strengthSalt(hash, engine));
const lab = new Lab(runPool, ref, gauntlet, pilot);
const log = (l: string): void => console.log(l);

log(`strength: ${ref.export} on ${difficulty}; ${ids.length} cards (${starterIds.length} the starter's, ${pool.length} the pool's); ${cases.length} cases x ${gauntlet.shuffles} = ${cases.length * gauntlet.shuffles} fights an arm; ${shape.drafts} drafts of ${shape.draftSize}; seed ${seed}; ${workers} workers`);
// The game's own dead card: its junk (the one Hard deals, else any), which a card's slot holds when the card is out.
const junk = (game.content as { readonly hardJunk?: string }).hardJunk ?? Object.values(defs).find((c) => c.type === "junk")?.id;
if (junk === undefined) throw new Error("strength: the game has no junk card to stand in a card's slot (content.hardJunk)");
const measured = await measureStrength({
  lab,
  gauntlet,
  starter: { deck: start.build.deck, relics: [] },
  pool,
  dead: junk,
  cards: ids.map((c) => ({ card: c, name: defs[c]?.name ?? c, kind: defs[c]?.type ?? "?", rarity: defs[c]?.rarity ?? "?" })),
  shape,
  seed,
  log,
});

// The starter's own work, its fights played here on one slot of the worker lock: who took the health off foes.
const work = await withSlots(1, () => starterWork({ game, bot: makeBot(game, pilot.bot), starter: { deck: start.build.deck, relics: [] }, gauntlet, credit: walkStep as never }), { what: "strength work" });
log(`strength: the starter's work read over ${work.fights} fights`);

const result: StrengthMeasured = {
  tool: "discover:strength",
  game: isId ? gameArg : `${ref.module}#${ref.export}`,
  contentHash: hash,
  engineHash: engine,
  difficulty,
  pilot: beam === undefined ? "t2" : `t2, beam ${beam}`,
  shape,
  seed,
  cases,
  hp: start.hp,
  starter: start.build.deck.map(([c]) => c),
  pool,
  drafts: measured.drafts,
  cards: measured.cards,
  work,
  spent: { fights: runPool.fights, threadHours: Math.round((runPool.threadSeconds() / 3600) * 1000) / 1000 },
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(result)}\n`);
const judged = judgeStrength(result, { times: LIMITS["strength.times"].value, bound: LIMITS["strength.bound"].value, share: LIMITS["strength.share"].value, group: LIMITS["strength.group"].value, work: LIMITS["strength.work"].value });
writeFileSync(out.replace(/\.json$/, ".md"), renderStrength(result, judged));
// A stage's job (harness/jobs/T5.job.ts) folds what a chunk writes: where the result is, and what it fails.
const summary = flag("--summary");
if (summary !== undefined) writeFileSync(summary, `${JSON.stringify({ tool: "discover:strength", file: out, seed, threadHours: result.spent.threadHours, carries: judged.fails.map((f) => ({ card: f.card, context: f.context, times: f.times })), work: judged.workFails.map((f) => ({ card: f.card, excess: f.excess })) })}\n`);
log(`strength: wrote ${out} and its .md; ${runPool.fights} fights played, ${runPool.cached} read from the cache; ${result.spent.threadHours} thread-hours`);
await runPool.close();
// A pool whose every arm was read from the cache may still wait on the lock for slots it never used: the result is
// written, so the command ends here rather than wait on a grant it no longer needs.
process.exit(0);
