// The kinds of job the worker pool runs (pool.ts), each plain JSON in and out.

import type { FightJob, FightResult, FightStart, HarvestJob } from "./fights.ts";
import { fightJob, harvestJob } from "./fights.ts";
import type { ForkJob, ForkResult } from "./forks.ts";
import { forkJob } from "./forks.ts";
import type { FightLogResult } from "./fight-log.ts";
import { fightLogJob } from "./fight-log.ts";
import type { ForkArmResult } from "./fork-meter.ts";
import { forkArmJob } from "./fork-meter.ts";
import type { LabelJob, LabelRecord } from "./labels.ts";
import { labelJob } from "./labels.ts";
import type { Task, TaskResult } from "./task.ts";
import { runTask } from "./task.ts";

/** Each kind's input and result. */
export type JobMap = {
  runs: [Task, TaskResult];
  harvest: [HarvestJob, FightStart[]];
  fights: [FightJob, FightResult[]];
  labels: [LabelJob, LabelRecord[]];
  forks: [ForkJob, ForkResult];
  forkArms: [Task, ForkArmResult];
  fightLog: [Task, FightLogResult];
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
    case "labels":
      return labelJob(job.input);
    case "forks":
      return forkJob(job.input);
    case "forkArms":
      return forkArmJob(job.input);
    case "fightLog":
      return fightLogJob(job.input);
  }
}
