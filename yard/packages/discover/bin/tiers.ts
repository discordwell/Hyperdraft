// pnpm discover:tiers --game <id>|<module>#<export> [--regular] [--out FILE] [--workers N] [--seed N] [--fights N] [--runs N] [--act N]
//
// The strength measure at the tiers a run reaches (ledger LN70; ask T5-strength-tier; src/tiers.ts): every card a player
// can hold, read in the starter raised to each tier the strongest player's whole runs hold by the second act's boss
// (--act, --runs: the act and the confirm runs read for it), the card itself at that tier, against the game's dead card
// in its place, on every case entered at full health, on Hard, by the lab's pilot (the strength measure's gauntlet and
// pilot). Writes FILE (default <runs>/<game>/lab/strength-tiers.json for a game id) and FILE with .md, which
// `bold.far-stronger` reads beside the strength measure. Each arm holds its slots of the worker lock; results are kept in
// the cache folder beside FILE.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { CardDef, Difficulty, Game } from "@yard/core";
import { contentHash, starterTier, topTier } from "@yard/core";
import type { Fight, Gauntlet, Pilot } from "../src/index.ts";
import { DiskCache, Lab, Pool, gameRefOf, loadGame, measureOn, rewardPool, startOf } from "../src/index.ts";
import { progressPath } from "@yard/sim";
import { STRENGTH_SHAPE, engineHash, strengthSalt, strengthSeedBase } from "../src/strength.ts";
import type { StrengthTiers } from "../src/tiers.ts";
import { judgeTiers, measureTiers, tiersReached } from "../src/tiers.ts";
import { renderTiers } from "../src/tiers-report.ts";
import { contentParts, fightKeyOf, fightMaking, fightStamps, fightWasOf } from "../src/index.ts";
import { censusPlayers } from "./players.ts";
import { LIMITS } from "../../../harness/targets.ts";
import { withSlots } from "../../lock/src/index.ts";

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
const seed = Number(flag("--seed") ?? 1);
const fightsWanted = Number(flag("--fights") ?? STRENGTH_SHAPE.fights);
const runs = Number(flag("--runs") ?? LIMITS["fights.read-runs"].value);
const act = Number(flag("--act") ?? LIMITS["growth.act"].value);
const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const out = resolve(flag("--out") ?? (isId ? join(YARD, "runs", gameArg, "lab", "strength-tiers.json") : join(YARD, "packages", "discover", "out", `${ref.export}-strength-tiers.json`)));
const t0 = performance.now();

const game: Game = await loadGame(ref);
const start = startOf(game, difficulty);
const pool = rewardPool(game);
const defs = game.content.cards as Record<string, CardDef>;
const starterIds = [...new Set(start.build.deck.map(([c]) => c))].filter((c) => defs[c]?.type !== "junk");
const ids = [...new Set([...starterIds, ...pool])];
const cases = Object.values(game.content.cases as Record<string, { readonly id: string; readonly act: number }>).sort((a, b) => a.act - b.act || a.id.localeCompare(b.id)).map((c) => c.id);
const fights: Fight[] = cases.map((c) => ({ case: c, difficulty, hp: start.hp }));
const shuffles = Math.max(1, Math.floor(fightsWanted / Math.max(1, fights.length)));
const gauntlet: Gauntlet = { fights, shuffles, seedBase: strengthSeedBase(seed, shuffles), death: Math.round(start.hp * STRENGTH_SHAPE.death) };
const pilot: Pilot = { bot: { bot: "t2" }, rules: [] };
const hash = contentHash(game.content);
const engine = engineHash(YARD, isId ? join(YARD, "games", gameArg) : null);
const junk = (game.content as { readonly hardJunk?: string }).hardJunk ?? Object.values(defs).find((c) => c.type === "junk")?.id;
if (junk === undefined) throw new Error("tiers: the game has no junk card to stand in a card's slot (content.hardJunk)");

const [strongest] = await censusPlayers(isId ? gameArg : null);
// The player's whole runs, on this thread under one slot of the worker lock, before the pool takes its slots.
const reached = await withSlots(1, () => tiersReached({ game, ref, spec: strongest!.spec, difficulty, overrides: { tuning: [], content: [] }, runs, act }), { what: "tiers harvest" });
console.log(`tiers: ${ref.export}; the starter's tier ${starterTier(game)}, the top ${topTier(game)}; read at ${reached.tiers.length === 0 ? "no tier above the starter's" : reached.tiers.join(", ")} (${reached.from.from === "runs" ? `the decks at act ${act}'s boss, ${reached.from.boards} boards of ${runs} runs` : reached.from.from === "one-up" ? "the one tier above the starter's, which any upgrade reaches" : `every tier to the top: no run reached act ${act}'s boss`}); ${ids.length} cards; ${cases.length} cases x ${shuffles}`);
// Each fight keyed by its own cards and case (Pool.fightContent; changed-only, src/fight-standing.ts), not by the whole
// content, so after a fix round only the changed cards' and cases' fights are played. `--full` changes nothing.
const runPool = new Pool(workers, new DiskCache(join(dirname(out), "strength-tiers-cache")), strengthSalt("by-fight", engine), { file: progressPath(flag("--progress"), out), tool: "discover:tiers", game: isId ? gameArg : ref.export });
const parts = contentParts(game);
runPool.fightContent = fightKeyOf(parts);
const gameName = isId ? gameArg : `${ref.module}#${ref.export}`;
const was = fightWasOf(out, "discover:strength-tiers", gameName);
const lab = new Lab(runPool, ref, gauntlet, pilot);
const tiers = await measureOn(runPool, measureTiers({ game, lab, gauntlet, starter: { deck: start.build.deck, relics: [] }, dead: junk, cards: ids.map((c) => ({ card: c, name: defs[c]?.name ?? c, kind: defs[c]?.type ?? "?", rarity: defs[c]?.rarity ?? "?" })), tiers: reached.tiers, log: (l) => console.log(l) }));
const stamps = fightStamps(parts, engine, { pilot: pilot.bot, shuffles, seed, difficulty, dead: junk, tiers: reached.tiers }, starterIds, ids, cases);
const making = fightMaking("tiers", argv.includes("--full") ? "full" : "changed", was, stamps, runPool.fights, runPool.cached);
for (const l of making.lines) console.log(l);
const result: StrengthTiers = {
  tool: "discover:strength-tiers",
  game: gameName,
  contentHash: hash,
  engineHash: engine,
  difficulty,
  starterTier: starterTier(game),
  topTier: topTier(game),
  from: reached.from,
  hp: start.hp,
  fights: cases.length * shuffles,
  tiers,
  spent: { fights: runPool.fights, threadHours: Math.round((((performance.now() - t0) / 3_600_000) * workers) * 1000) / 1000 },
  stamps,
  making,
  at: new Date().toISOString(),
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(result)}\n`);
const line = { times: LIMITS["strength.times"].value, bound: LIMITS["strength.bound"].value, share: LIMITS["strength.share"].value, group: LIMITS["strength.group"].value, work: LIMITS["strength.work"].value };
writeFileSync(out.replace(/\.json$/, ".md"), renderTiers(result, judgeTiers(result, line)));
const summary = flag("--summary");
if (summary !== undefined) writeFileSync(summary, `${JSON.stringify({ tool: "discover:strength-tiers", file: out, tiers: reached.tiers, carries: judgeTiers(result, line).flatMap((t) => t.judged.carries.map((c) => ({ tier: t.tier, card: c }))), making })}\n`);
console.log(`tiers: wrote ${out} and its .md; ${runPool.fights} fights; ${((performance.now() - t0) / 1000).toFixed(0)} s`);
await runPool.close();
process.exit(0);
