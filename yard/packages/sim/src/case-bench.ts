// The case bench (tune-attrition, 2026-12-05): ordinary cases one at a time, from the boards a preset met them on.
// `harvestBoards` plays a preset's whole runs and keeps, for every ordinary case they followed, the board it was
// followed from and the follow; a cold open keeps only the run's seed, since its board is the new run. `replayBoards`
// plays each board again, the same deck into the same case, on `samples` shuffles: the run seed is changed before the
// follow (a cold open's run is started on another seed with the same cold open), so every shuffle and roll of the fight
// differs and nothing else. The game it is given may carry content overrides, so a case is changed and its boards stay:
// a probe reads a change to a case on the decks that really met it, without the run-level divergence of whole runs.
// Every replay is booked by the fight log (fight-log.ts), so the fight table's lines read the result, and each board's
// shuffles are kept together for the draw's spread.

import type { Action, CaseId, CaseTier, Difficulty, Game, GameState } from "@yard/core";
import { caseDef, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "./bots.ts";
import { FightLog } from "./fight-log.ts";
import type { FightRow } from "./fight-log.ts";
import type { StepSeen } from "./harness.ts";
import { mix, publicModel } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { applyOverrides } from "./overrides.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { loadGame, makeBot } from "./task.ts";

/** One ordinary case a run followed: the board it was followed from and the follow, or for the cold open no board. */
export type CaseBoard = {
  readonly seed: number;
  readonly day: number;
  readonly caseId: string;
  /** The state about to follow the lead; null for day 1's cold open, which the new run starts in. */
  readonly board: GameState | null;
  readonly follow: Action | null;
};

/** One board played again on each of its shuffles: a fight log row per shuffle, in order. */
export type CaseReplay = { readonly seed: number; readonly day: number; readonly caseId: string; readonly fights: readonly FightRow[] };

export type CaseHarvestJob = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly seeds: readonly number[];
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  /** The tiers whose boards are kept (tune-fights, 2026-12-06: elites and the boss are read on their boards too); ordinary by default. */
  readonly tiers?: readonly CaseTier[];
};

export type CaseReplayJob = {
  readonly game: GameRef;
  readonly spec: BotSpec;
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  readonly boards: readonly CaseBoard[];
  readonly samples: number;
  /** The HP each board is played again at, in place of the HP it was met with (an elite taken hurt or whole); absent keeps it. */
  readonly hp?: number;
};

/** The fight loop's cap on decisions, as fights.ts caps a fight. */
const FIGHT_CAP = 5000;

function decide(game: Game, state: GameState, bot: Bot): Action {
  const obs = observe(game, state);
  const d = bot.decide(obs, publicModel(game, state));
  const legal = legalAction(game, state, d.key);
  if (legal === null) throw new Error(`${bot.name} chose ${d.key}, which is not legal`);
  return legal.action;
}

/** Plays whole runs with `bot` and keeps the board of every case of `tiers` they met (a lead followed, or the boss's day), the cold open's as its seed. */
export function harvestBoards(game: Game, bot: Bot, seeds: readonly number[], difficulty: Difficulty, tiers: readonly CaseTier[] = ["normal"]): CaseBoard[] {
  const out: CaseBoard[] = [];
  const kept = (id: CaseId): boolean => tiers.includes(caseDef(game.content, id).tier);
  for (const s of seeds) {
    let state = newRun(game, { seed: seed(s), difficulty });
    bot.reset();
    if (state.screen.screen === "encounter" && kept(state.screen.enc.caseId)) out.push({ seed: s, day: state.run.day, caseId: state.screen.enc.caseId, board: null, follow: null });
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const action = decide(game, state, bot);
      const r = step(game, state, action, { events: false });
      if (!r.ok) throw new Error("case bench: a legal action was rejected");
      // A lead followed, or the boss's case, which the step after the act's last day starts with no lead.
      if (state.screen.screen !== "encounter" && r.state.screen.screen === "encounter") {
        const id = r.state.screen.enc.caseId;
        if (kept(id) && (action.t === "follow" || caseDef(game.content, id).tier === "boss")) out.push({ seed: s, day: state.run.day, caseId: id, board: state, follow: action });
      }
      state = r.state;
    }
  }
  return out;
}

/** The fight from `start` (in its encounter, or about to follow into it) to its end, booked by a fresh fight log. */
function replayOne(game: Game, b: CaseBoard, k: number, bot: Bot, difficulty: Difficulty, hp?: number): FightRow | null {
  const log = new FightLog(game);
  log.begin();
  bot.reset();
  let state: GameState;
  if (b.board === null || b.follow === null) {
    state = newRun(game, { seed: seed(mix(b.seed, b.day, k + 1)), difficulty, coldOpen: b.caseId as CaseId });
  } else {
    const before: GameState = { ...b.board, run: { ...b.board.run, seed: seed(mix(b.seed, b.day, k + 1)), ...(hp === undefined ? {} : { hp: Math.min(hp, game.content.economy.maxHp) }) } };
    const r = step(game, before, b.follow, { events: true });
    if (!r.ok) throw new Error(`case bench: the follow into ${b.caseId} was rejected`);
    log.onStep({ before, action: b.follow, after: r.state, events: r.events, decision: null } as unknown as StepSeen);
    state = r.state;
  }
  for (let i = 0; i < FIGHT_CAP && state.screen.screen === "encounter"; i++) {
    const action = decide(game, state, bot);
    const r = step(game, state, action, { events: true });
    if (!r.ok) throw new Error("case bench: a legal action was rejected");
    log.onStep({ before: state, action, after: r.state, events: r.events, decision: null } as unknown as StepSeen);
    state = r.state;
  }
  const row = log.finish({ seed: b.seed, result: state.screen.screen === "over" ? state.screen.result : "capped", act: state.run.act, day: state.run.day, encounters: 1, hpCurve: [], fightHp: [], bossHp: null, botSeconds: 0, seconds: 0 });
  // The fight the follow started: the board's own case, or another under a content override that chooses the case
  // (the boss's form, rule 107).
  return row.fights[0] ?? null;
}

/** Each board played again on `samples` shuffles. */
export function replayBoards(game: Game, spec: BotSpec, boards: readonly CaseBoard[], samples: number, difficulty: Difficulty, hp?: number): CaseReplay[] {
  const bot = makeBot(game, spec);
  return boards.map((b) => ({
    seed: b.seed, day: b.day, caseId: b.caseId,
    fights: Array.from({ length: samples }, (_, k) => replayOne(game, b, k, bot, difficulty, hp)).filter((f): f is FightRow => f !== null),
  }));
}

export async function caseHarvestJob(job: CaseHarvestJob): Promise<CaseBoard[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  return harvestBoards(game, makeBot(game, job.spec), job.seeds, job.difficulty, job.tiers);
}

export async function caseReplayJob(job: CaseReplayJob): Promise<CaseReplay[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  return replayBoards(game, job.spec, job.boards, job.samples, job.difficulty, job.hp);
}

/**
 * The draw's spread over replays (act1-rulings: "for one deck in one case, the spread across shuffles is wide"): per
 * board, the SD of the HP its shuffles cost and its best to worst; averaged over boards, beside the SD of the boards'
 * means (between fights), and the share of boards with a clean shuffle (0-1 HP) and a costly one (5+).
 */
export type DrawSpread = { readonly boards: number; readonly within: number; readonly range: number; readonly between: number; readonly both: number };

export function drawSpread(rs: readonly CaseReplay[]): DrawSpread {
  const lost = (f: FightRow) => Math.max(0, f.hpStart - f.hpEnd);
  const kept = rs.filter((r) => r.fights.length >= 2);
  const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const sd = (xs: readonly number[]) => {
    const m = mean(xs);
    return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, xs.length - 1));
  };
  const hps = kept.map((r) => r.fights.map(lost));
  return {
    boards: kept.length,
    within: mean(hps.map(sd)),
    range: mean(hps.map((h) => Math.max(...h) - Math.min(...h))),
    between: sd(hps.map(mean)),
    both: hps.filter((h) => h.some((x) => x <= 1) && h.some((x) => x >= 5)).length / Math.max(1, kept.length),
  };
}
