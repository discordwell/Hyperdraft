// The offers a run makes, a file each, for a reader who drafts through them one at a time (tools/lead/offers.md):
//
//   pnpm sim:offers --game X --deal DIR [--runs 3] [--each 10] [--seed 1] [--skill greedy]
//
// Plays whole runs and writes DIR/run-<n>/deck.md, the deck a run starts with, and DIR/run-<n>/<k>.md, its k-th offer of
// cards: where it came, and each card as the page prints it, with what its upgrade says. Nothing says what the player
// took. DIR/words.md is the game's glossary, and DIR/pool.md every card a run can offer, to be read after the draft. A run
// that made fewer than `--each` offers is played again on the next seed.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import type { CardDef, CardFaceView, Difficulty, Game, GameState, PrintedFace } from "@yard/core";
import { cardTextAt, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { SkillName } from "../src/index.ts";
import { SKILLS, gameRefOf, loadGame, makeBot, manifestOf, parseFlags, splitFlags } from "../src/index.ts";
import { publicModel } from "../src/model.ts";
import { loadTerms } from "../../wiki/src/load-terms.ts";

const { values: v } = parseArgs({
  options: { game: { type: "string" }, deal: { type: "string" }, runs: { type: "string", default: "3" }, each: { type: "string", default: "10" }, seed: { type: "string", default: "1" }, skill: { type: "string", default: "greedy" }, difficulty: { type: "string", default: "regular" } },
});
if (v.game === undefined || v.deal === undefined) throw new Error("usage: pnpm sim:offers --game X --deal DIR [--runs 3] [--each 10] [--seed 1] [--skill greedy]");
if (!Object.hasOwn(SKILLS, v.skill)) throw new Error(`--skill takes ${Object.keys(SKILLS).join(", ")}`);
const game: Game = await loadGame(gameRefOf(manifestOf(v.game)));
const spec = parseFlags(splitFlags(SKILLS[v.skill as SkillName].flags)).spec;

/** A card as the page prints it, then its upgrade. */
function shown(c: CardFaceView): string {
  const at = (f: PrintedFace): string => `${f.cost === null ? "" : `costs ${f.cost}. `}${f.text}`;
  return `- **${c.name}** (${c.rarity} ${c.type}): ${at(c)}${c.upgrade === null ? "" : `\n  - upgraded: ${at(c.upgrade.to)}`}`;
}

type Offer = { readonly where: string; readonly cards: readonly string[] };
function offersOf(runSeed: number): { readonly deck: readonly string[]; readonly offers: readonly Offer[]; readonly end: string } {
  const bot = makeBot(game, spec);
  bot.reset();
  let state: GameState = newRun(game, { seed: seed(runSeed), difficulty: v.difficulty as Difficulty });
  const deck = observe(game, state).run.deck.map(shown);
  const offers: Offer[] = [];
  let fights = 0;
  for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
    const obs = observe(game, state);
    const s = obs.screen;
    const { key } = bot.decide(obs, publicModel(game, state));
    const legal = legalAction(game, state, key);
    if (legal === null) throw new Error(`${bot.name} chose ${key}, which is not legal`);
    if (s.view === "reward" && s.choice.choice === "card" && (legal.action.t === "takeCard" || legal.action.t === "skipCard"))
      offers.push({ where: `Act ${state.run.act}, after ${fights} fight${fights === 1 ? "" : "s"}`, cards: s.choice.options.map(shown) });
    const next = step(game, state, legal.action, { events: true });
    if (!next.ok) throw new Error(`the game refused ${key}, which it had listed`);
    if (state.screen.screen !== "encounter" && next.state.screen.screen === "encounter") fights++;
    state = next.state;
  }
  return { deck, offers, end: `${state.screen.screen === "over" ? state.screen.result : "cut"} in Act ${state.run.act}` };
}

const out = resolve(v.deal);
mkdirSync(out, { recursive: true });
const pool = Object.values(game.content.cards).filter((c) => c.rarity !== "starter" && c.rarity !== "special");
const terms = await loadTerms(manifestOf(v.game));
if (terms !== null) writeFileSync(join(out, "words.md"), `# The game's words\n\n${terms.terms.map((x) => `- **${x.name}**: ${x.short}`).join("\n")}\n`);
const line = (c: CardDef): string => `- **${c.name}** (${c.type}, ${c.type === "junk" ? "no cost" : (c.base.cost ?? "no cost")}): ${cardTextAt({ game, combat: null }, c, 0)}`;
writeFileSync(join(out, "pool.md"), `# Every card a run can offer\n${[...new Set(pool.map((c) => c.rarity))].map((r) => `\n## ${r}\n\n${pool.filter((c) => c.rarity === r).map(line).join("\n")}\n`).join("")}`);
const [runs, each] = [Number(v.runs), Number(v.each)];
let at = Number(v.seed);
for (let n = 1, tried = 0; n <= runs && tried < runs * 20; tried++, at++) {
  const run = offersOf(at);
  if (run.offers.length < each) {
    console.log(`seed ${at}: ${run.end} after ${run.offers.length} offers, too few`);
    continue;
  }
  const dir = join(out, `run-${n}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "deck.md"), `# The deck run ${n} starts with\n\n${[...new Set(run.deck)].map((c) => `${c.replace("- **", `- ${run.deck.filter((x) => x === c).length} x **`)}`).join("\n")}\n`);
  run.offers.slice(0, each).forEach((o, k) => writeFileSync(join(dir, `${String(k + 1).padStart(2, "0")}.md`), `# Run ${n}, offer ${k + 1} of ${each}: ${o.where}\n\n${o.cards.join("\n")}\n`));
  console.log(`run ${n}: seed ${at}, ${run.offers.length} offers, ${run.end}`);
  n++;
}
