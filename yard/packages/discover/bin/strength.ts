// pnpm discover:strength --game <id>|<module>#<export> [--regular] [--out FILE] [--workers N] [--seed N]
//                        [--fights N] [--drafts N] [--draft-size N] [--keep N] [--beam N] [--cards a,b] [--cache DIR] [--no-cache]
//                        [--summary FILE] [--cause FILE] [--cause-fights N] [--reward-fights N] [--no-reward-work] [--full]
//
// Each reward card is also read in the starter with one copy added, on the gauntlet's first --reward-fights fights (30
// by default), its work judged as a starter card's (HQ's not-built 1); --no-reward-work skips it.
//
// --cause FILE: whether the pilot is the cause of what the measure read (LN86, LN90; sim player-cause.ts): the starter's
// first N fights of the gauntlet (--cause-fights, 24 by default) played by the pilot, each turn it searched read again by
// a search five times as wide, and played again by that wider pilot, paired fight by fight. Written to FILE as JSON.
//
// The strength measure (BRIEF 5.24, ledger LN70; src/strength.ts): every card a player can hold, the starter's
// included, read for what it is worth with nothing arranged, in the starter as dealt and in random drafts, on every
// case of every act entered at full health, on Hard, by the lab's pilot. Writes FILE (default
// <runs>/<game>/lab/strength.json for a game id, packages/discover/out/<export>-strength.json otherwise), the raw
// readings `bold.far-stronger` reads, and FILE with .md: the judgement at the line in targets.ts, card by card. Each
// arm holds its slots of the machine's worker lock; results are kept in the cache folder (default beside FILE), so a
// stopped measure starts again where it was. --seed picks the fights' shuffles and the drafts: 1 is the dev pool, 2 the
// confirm pool.
//
// Changed only (harness unit HZ-b, LN378; src/fight-standing.ts): each fight is kept by the cards its deck holds and its
// case, not by the whole content, so after a fix round only the fights of the changed cards and cases are played; the
// result says which cards it made again and why (`making`). `--full` is taken and changes nothing: a kept fight is the
// same fight.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CardDef, Difficulty, Game } from "@yard/core";
import { contentHash } from "@yard/core";
import type { Fight, Gauntlet, Pilot } from "../src/index.ts";
import { DiskCache, Lab, Pool, contentParts, fightKeyOf, fightMaking, fightStamps, fightWasOf, gameRefOf, measureOn, loadGame, rewardPool, startOf } from "../src/index.ts";
import { makeBot, progressPath, readFightsCause } from "@yard/sim";
import { fightSeed, fightStart } from "../src/lab.ts";
import { withSlots } from "../../lock/src/index.ts";
import { walkStep } from "../../../harness/stop/balance.ts";
import type { StrengthMeasured } from "../src/strength.ts";
import { STRENGTH_SHAPE, engineHash, judgeStrength, measureStrength, rewardWorkOf, starterWork, strengthSalt, strengthSeedBase } from "../src/strength.ts";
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
// Each fight keyed by its own cards and case (Pool.fightContent), not by the whole content.
const runPool = new Pool(workers, has("--no-cache") ? null : new DiskCache(cacheDir), strengthSalt("by-fight", engine), { file: progressPath(flag("--progress"), out), tool: "discover:strength", game: isId ? gameArg : ref.export });
const parts = contentParts(game);
runPool.fightContent = fightKeyOf(parts);
const gameName = isId ? gameArg : `${ref.module}#${ref.export}`;
const was = fightWasOf(out, "discover:strength", gameName);
const lab = new Lab(runPool, ref, gauntlet, pilot);
const log = (l: string): void => console.log(l);

log(`strength: ${ref.export} on ${difficulty}; ${ids.length} cards (${starterIds.length} the starter's, ${pool.length} the pool's); ${cases.length} cases x ${gauntlet.shuffles} = ${cases.length * gauntlet.shuffles} fights an arm; ${shape.drafts} drafts of ${shape.draftSize}; seed ${seed}; ${workers} workers`);
// The game's own dead card: its junk (the one Hard deals, else any), which a card's slot holds when the card is out.
const junk = (game.content as { readonly hardJunk?: string }).hardJunk ?? Object.values(defs).find((c) => c.type === "junk")?.id;
if (junk === undefined) throw new Error("strength: the game has no junk card to stand in a card's slot (content.hardJunk)");
const measured = await measureOn(runPool, measureStrength({
  lab,
  gauntlet,
  starter: { deck: start.build.deck, relics: [] },
  pool,
  dead: junk,
  cards: ids.map((c) => ({ card: c, name: defs[c]?.name ?? c, kind: defs[c]?.type ?? "?", rarity: defs[c]?.rarity ?? "?" })),
  shape,
  seed,
  log,
}));

// Whether the pilot is the cause (sim player-cause-fights.ts): the starter's first fights, on one slot of the worker lock.
const causeOut = flag("--cause");
if (causeOut !== undefined) {
  const n = Number(flag("--cause-fights") ?? 24);
  const starts = gauntlet.fights.flatMap((f, i) => Array.from({ length: gauntlet.shuffles }, (_, k) => fightStart(game, { deck: start.build.deck, relics: [] }, f, fightSeed(gauntlet, i, k)))).slice(0, n);
  const cause = await withSlots(1, () => readFightsCause({ game, gameId: isId ? gameArg : ref.export, arm: `the starter's first ${starts.length} fights of the strength gauntlet, ${difficulty}`, starts, spec: pilot.bot, death }), { what: "strength cause" });
  mkdirSync(dirname(resolve(causeOut)), { recursive: true });
  writeFileSync(resolve(causeOut), `${JSON.stringify(cause, null, 1)}\n`);
  log(`strength: the pilot as the cause: ${cause.verdict}; ${cause.turns.beaten} of ${cause.turns.read} turns beaten; ${cause.headline.name} ${cause.headline.diff.toFixed(2)} [${cause.headline.lo.toFixed(2)}, ${cause.headline.hi.toFixed(2)}] wider${cause.reasons.map((r) => `\n  ${r}`).join("")}`);
}

// The starter's own work, its fights played here on one slot of the worker lock: who took the health off foes.
const work = await withSlots(1, () => starterWork({ game, bot: makeBot(game, pilot.bot), starter: { deck: start.build.deck, relics: [] }, gauntlet, credit: walkStep as never }), { what: "strength work" });
log(`strength: the starter's work read over ${work.fights} fights`);
// Each reward card's work in the starter it joins (HQ's not-built 1), on the first fights of the gauntlet.
const rewardFights = Number(flag("--reward-fights") ?? 30);
const rewardWork = has("--no-reward-work")
  ? undefined
  : await withSlots(1, () => rewardWorkOf({ game, bot: makeBot(game, pilot.bot), starter: { deck: start.build.deck, relics: [] }, gauntlet, credit: walkStep as never, cards: pool, fights: rewardFights }), { what: "strength reward work" });
if (rewardWork !== undefined) log(`strength: ${rewardWork.length} reward cards' work read in the starter, ${rewardWork[0]?.work.fights ?? 0} fights each`);

const stamps = fightStamps(parts, engine, { pilot: pilot.bot, shape, seed, difficulty, dead: junk }, starterIds, ids, cases);
const making = fightMaking("strength", has("--full") ? "full" : "changed", was, stamps, runPool.fights, runPool.cached);
for (const l of making.lines) log(l);
const result: StrengthMeasured = {
  tool: "discover:strength",
  game: gameName,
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
  ...(rewardWork === undefined ? {} : { rewardWork }),
  spent: { fights: runPool.fights, threadHours: Math.round((runPool.threadSeconds() / 3600) * 1000) / 1000 },
  stamps,
  making,
  at: new Date().toISOString(),
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(result)}\n`);
const judged = judgeStrength(result, { times: LIMITS["strength.times"].value, bound: LIMITS["strength.bound"].value, share: LIMITS["strength.share"].value, group: LIMITS["strength.group"].value, work: LIMITS["strength.work"].value });
writeFileSync(out.replace(/\.json$/, ".md"), renderStrength(result, judged));
// A stage's job (harness/jobs/T5.job.ts) folds what a chunk writes: where the result is, and what it fails.
const summary = flag("--summary");
if (summary !== undefined) writeFileSync(summary, `${JSON.stringify({ tool: "discover:strength", file: out, seed, threadHours: result.spent.threadHours, carries: judged.fails.map((f) => ({ card: f.card, context: f.context, times: f.times })), work: judged.workFails.map((f) => ({ card: f.card, excess: f.excess })), making })}\n`);
log(`strength: wrote ${out} and its .md; ${runPool.fights} fights played, ${runPool.cached} read from the cache; ${result.spent.threadHours} thread-hours`);
await runPool.close();
// A pool whose every arm was read from the cache may still wait on the lock for slots it never used: the result is
// written, so the command ends here rather than wait on a grant it no longer needs.
process.exit(0);
