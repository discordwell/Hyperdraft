// The kinds of job the worker pool runs (pool.ts), each plain JSON in and out.

import type { FightJob, FightResult, FightStart, HarvestJob, SpreadJob, SpreadRow } from "./fights.ts";
import { fightJob, harvestJob, spreadJob } from "./fights.ts";
import type { ForkJob, ForkResult } from "./forks.ts";
import { forkJob } from "./forks.ts";
import type { FightLogResult } from "./fight-log.ts";
import { fightLogJob } from "./fight-log.ts";
import type { ForkArmResult } from "./fork-meter.ts";
import { forkArmJob } from "./fork-meter.ts";
import type { CensusJob, CensusSums, FitDecisionJob, FitDecisions, FitLabel, FitLabelJob } from "./fit.ts";
import { censusJob, fitDecisionJob, fitLabelJob } from "./fit.ts";
import type { BenchJob, BenchRow } from "./bench.ts";
import type { CaseBoard, CaseHarvestJob, CaseReplay, CaseReplayJob } from "./case-bench.ts";
import type { AnswerJob, AnswerProbe, AskFight, AskJob } from "./fight-asks.ts";
import { answerJob, askJob } from "./fight-asks.ts";
import { caseHarvestJob, caseReplayJob } from "./case-bench.ts";
import type { ArmJob, ArmRow, BoardRun, BoardRunJob } from "./added-cards.ts";
import { armJob, boardRunJob } from "./added-cards.ts";
import type { BuildFight, CensusRun, CensusRunsJob, FightBuildsJob } from "./damage-census.ts";
import { censusRunsJob, fightBuildsJob } from "./damage-census.ts";
import { benchJob } from "./bench.ts";
import type { Frame, FrameScanJob, FrameTakeJob, Tagged } from "./frames.ts";
import { frameScanJob, frameTakeJob } from "./frames.ts";
import type { TraceJob } from "./trace.ts";
import { traceJob } from "./trace.ts";
import type { Task, TaskResult } from "./task.ts";
import type { FightEndsReplay, FightEndsReplayJob, FightEndsRunsJob, FightTurns } from "./fight-ends-read.ts";
import { fightEndsReplayJob, fightEndsRunsJob } from "./fight-ends-read.ts";
import { runTask } from "./task.ts";
import type { DeckRun, DeckScore, DeckScoreJob, DeckStartsJob } from "./deck-score.ts";
import { deckScore, deckStarts } from "./deck-score.ts";
import type { CardPriceJob } from "./card-price.ts";
import { cardPrice } from "./card-price.ts";
import { readinessJob } from "./readiness.ts";

/** Each kind's input and result. */
export type JobMap = {
  runs: [Task, TaskResult];
  harvest: [HarvestJob, FightStart[]];
  fights: [FightJob, FightResult[]];
  fitDecisions: [FitDecisionJob, FitDecisions[]];
  fitLabel: [FitLabelJob, FitLabel | null];
  census: [CensusJob, CensusSums];
  forks: [ForkJob, ForkResult];
  forkArms: [Task, ForkArmResult];
  fightLog: [Task, FightLogResult];
  bench: [BenchJob, BenchRow[]];
  spread: [SpreadJob, SpreadRow[]];
  caseHarvest: [CaseHarvestJob, CaseBoard[]];
  caseReplay: [CaseReplayJob, CaseReplay[]];
  boardRun: [BoardRunJob, BoardRun];
  armRow: [ArmJob, ArmRow];
  asks: [AskJob, AskFight[]];
  answers: [AnswerJob, AnswerProbe[]];
  censusRuns: [CensusRunsJob, CensusRun[]];
  fightBuilds: [FightBuildsJob, BuildFight[]];
  trace: [TraceJob, string[]];
  frameScan: [FrameScanJob, Tagged[]];
  frameTake: [FrameTakeJob, Frame[]];
  fightEndsRuns: [FightEndsRunsJob, { readonly seed: number; readonly fights: readonly FightTurns[] }[]];
  fightEndsReplay: [FightEndsReplayJob, FightEndsReplay];
  deckStarts: [DeckStartsJob, DeckRun];
  deckScore: [DeckScoreJob, DeckScore & { readonly seconds: number }];
  cardPrice: [CardPriceJob, Awaited<ReturnType<typeof cardPrice>>];
  readiness: [DeckScoreJob, Awaited<ReturnType<typeof readinessJob>>];
};

export type JobKind = keyof JobMap;

export type Job = { [K in JobKind]: { readonly kind: K; readonly input: JobMap[K][0] } }[JobKind];

export function runJob(job: Job): Promise<unknown> {
  switch (job.kind) {
    case "runs":
      return runTask(job.input);
    case "harvest":
      return harvestJob(job.input);
    case "fights":
      return fightJob(job.input);
    case "fitDecisions":
      return fitDecisionJob(job.input);
    case "fitLabel":
      return fitLabelJob(job.input);
    case "census":
      return censusJob(job.input);
    case "forks":
      return forkJob(job.input);
    case "forkArms":
      return forkArmJob(job.input);
    case "fightLog":
      return fightLogJob(job.input);
    case "bench":
      return benchJob(job.input);
    case "spread":
      return spreadJob(job.input);
    case "caseHarvest":
      return caseHarvestJob(job.input);
    case "caseReplay":
      return caseReplayJob(job.input);
    case "boardRun":
      return boardRunJob(job.input);
    case "armRow":
      return armJob(job.input);
    case "asks":
      return askJob(job.input);
    case "answers":
      return answerJob(job.input);
    case "censusRuns":
      return censusRunsJob(job.input);
    case "fightBuilds":
      return fightBuildsJob(job.input);
    case "trace":
      return traceJob(job.input);
    case "frameScan":
      return frameScanJob(job.input);
    case "frameTake":
      return frameTakeJob(job.input);
    case "fightEndsRuns":
      return fightEndsRunsJob(job.input);
    case "fightEndsReplay":
      return fightEndsReplayJob(job.input);
    case "deckStarts":
      return deckStarts(job.input);
    case "deckScore":
      return deckScore(job.input);
    case "cardPrice":
      return cardPrice(job.input);
    case "readiness":
      return readinessJob(job.input);
  }
}
