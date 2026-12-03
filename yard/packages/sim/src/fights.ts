// Fights: encounter-level self-play. The state at the start of every
// encounter of whole runs is harvested once, then played again by another bot
// from that very state. A change to how a bot fights is then compared on the
// same fights (paired), without the run-level divergence of picks and leads;
// bin/tune-eval.ts tunes EVAL_WEIGHTS this way. The fighting bot still sees
// only the observation and public samples; the harvested state is the truth
// the harness steps.

import { readFileSync } from "node:fs";
import type { Difficulty, Game, GameState } from "@yard/core";
import { caseDef, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import { flat } from "./bot.ts";
import { hpAfterFight } from "./harness.ts";
import { publicModel } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { applyOverrides } from "./overrides.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

export type FightStart = { readonly seed: number; readonly caseId: string; readonly tier: string; readonly state: GameState };

export type HarvestJob = { readonly game: GameRef; readonly spec: BotSpec; readonly seeds: readonly number[]; readonly difficulty: Difficulty; readonly overrides: Overrides };

/** Fights `from..to` of a harvest file, played by `spec`. */
export type FightJob = { readonly game: GameRef; readonly spec: BotSpec; readonly overrides: Overrides; readonly file: string; readonly from: number; readonly to: number };

/** HP when the fight ended, before the case's heal (rule 96). */
export type FightResult = { readonly caseId: string; readonly won: boolean; readonly hpStart: number; readonly hpEnd: number; readonly actions: number };

/** Actions before a fight counts as lost. */
const FIGHT_CAP = 5000;

function decideStep(game: Game, state: GameState, bot: Bot, events: boolean): ReturnType<typeof step> {
  const obs = observe(game, state);
  const d = bot.decide(obs, publicModel(game, state));
  const legal = obs.legal.find((l) => l.key === d.key);
  if (legal === undefined) throw new Error(`${bot.name} chose ${d.key}, which is not legal`);
  return step(game, state, legal.action, { events });
}

/** Plays whole runs with `bot` and keeps the state at the start of each encounter. */
export function harvestStarts(game: Game, bot: Bot, seeds: readonly number[], difficulty: Difficulty): FightStart[] {
  const out: FightStart[] = [];
  for (const s of seeds) {
    let state = newRun(game, { seed: seed(s), difficulty });
    bot.reset();
    let wasIn = false;
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const isIn = state.screen.screen === "encounter";
      if (isIn && !wasIn && state.screen.screen === "encounter") {
        const id = state.screen.enc.caseId;
        out.push({ seed: s, caseId: id, tier: caseDef(game.content, id).tier, state });
      }
      wasIn = isIn;
      const r = decideStep(game, state, bot, false);
      if (!r.ok) throw new Error("harvest: a legal action was rejected");
      state = r.state;
    }
  }
  return out;
}

/** Plays one fight from its start to its end; a fight past the cap counts as lost. */
export function playFight(game: Game, start: GameState, bot: Bot): FightResult {
  if (start.screen.screen !== "encounter") throw new Error("playFight: not an encounter");
  const caseId = start.screen.enc.caseId;
  bot.reset();
  let state = start;
  for (let i = 0; i < FIGHT_CAP; i++) {
    const r = decideStep(game, state, bot, true);
    if (!r.ok) throw new Error("fight: a legal action was rejected");
    if (r.state.screen.screen !== "encounter") {
      const won = r.state.run.lastEncounter?.result === "victory";
      return { caseId, won, hpStart: start.run.hp, hpEnd: won ? hpAfterFight(flat(r.events), state.run.hp) : 0, actions: i + 1 };
    }
    state = r.state;
  }
  return { caseId, won: false, hpStart: start.run.hp, hpEnd: 0, actions: FIGHT_CAP };
}

/** A fight's score: the HP it ended on, or `-death` for a loss. */
export function fightScore(r: FightResult, death: number): number {
  return r.won ? r.hpEnd : -death;
}

const files = new Map<string, readonly FightStart[]>();

/** A harvest file's fights, read once per thread. */
export function loadStarts(file: string): readonly FightStart[] {
  const known = files.get(file);
  if (known !== undefined) return known;
  const starts = JSON.parse(readFileSync(file, "utf8")) as FightStart[];
  files.set(file, starts);
  return starts;
}

export async function harvestJob(job: HarvestJob): Promise<FightStart[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  return harvestStarts(game, makeBot(game, job.spec), job.seeds, job.difficulty);
}

export async function fightJob(job: FightJob): Promise<FightResult[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const bot = makeBot(game, job.spec);
  return loadStarts(job.file).slice(job.from, job.to).map((f) => playFight(game, f.state, bot));
}
