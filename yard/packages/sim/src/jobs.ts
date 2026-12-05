// The kinds of job the worker pool runs (pool.ts), each plain JSON in and out.

import type { FightJob, FightResult, FightStart, HarvestJob, SpreadJob, SpreadRow } from "./fights.ts";
import { fightJob, harvestJob, spreadJob } from "./fights.ts";
import type { ForkJob, ForkResult } from "./forks.ts";
import { forkJob } from "./forks.ts";
import type { FightLogResult } from "./fight-log.ts";
import { fightLogJob } from "./fight-log.ts";
import type { ForkArmResult } from "./fork-meter.ts";
import { forkArmJob } from "./fork-meter.ts";
import type { CensusJob, CensusSums, FitLabel, FitLabelJob } from "./fit.ts";
import { censusJob, fitLabelJob } from "./fit.ts";
import type { BenchJob, BenchRow } from "./bench.ts";
import type { CaseBoard, CaseHarvestJob, CaseReplay, CaseReplayJob } from "./case-bench.ts";
import { caseHarvestJob, caseReplayJob } from "./case-bench.ts";
import { benchJob } from "./bench.ts";
import type { TraceJob } from "./trace.ts";
import { traceJob } from "./trace.ts";
import type { Task, TaskResult } from "./task.ts";
import { runTask } from "./task.ts";

/** Each kind's input and result. */
export type JobMap = {
  runs: [Task, TaskResult];
  harvest: [HarvestJob, FightStart[]];
  fights: [FightJob, FightResult[]];
  fitLabels: [FitLabelJob, FitLabel[]];
  census: [CensusJob, CensusSums];
  forks: [ForkJob, ForkResult];
  forkArms: [Task, ForkArmResult];
  fightLog: [Task, FightLogResult];
  bench: [BenchJob, BenchRow[]];
  spread: [SpreadJob, SpreadRow[]];
  caseHarvest: [CaseHarvestJob, CaseBoard[]];
  caseReplay: [CaseReplayJob, CaseReplay[]];
  trace: [TraceJob, string[]];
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
    case "fitLabels":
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
    case "trace":
      return traceJob(job.input);
  }
}
