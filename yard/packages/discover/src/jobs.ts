// What a worker runs: plain JSON in and out.

import type { Game } from "@yard/core";
import type { Bot } from "@yard/sim";
import { makeBot } from "@yard/sim";
import { loadGame } from "./game.ts";
import { fightSeed, gauntletSize, playFight } from "./lab.ts";
import { shapeKey, shaped, withMasks } from "./shape.ts";
import type { FightOut, LabJob } from "./types.ts";
import type { HarvestJob, RunRecord } from "./harvest.ts";
import { harvestRuns } from "./harvest.ts";
import type { RegretJob, RegretRow } from "./regret.ts";
import { regretJob } from "./regret.ts";
import type { CensusChunk, CensusJob } from "./census.ts";
import { censusJob } from "./census.ts";
import type { BoardRead, BossJob } from "./boss.ts";
import { bossJob } from "./boss.ts";
import type { SeenJob, SeenRun } from "./pool-seen.ts";
import { seenJob } from "./pool-seen.ts";
import type { CauseJob } from "./cause-job.ts";
import { causeJob } from "./cause-job.ts";

export type JobMap = {
  lab: [LabJob, FightOut[]];
  harvest: [HarvestJob, RunRecord[]];
  regret: [RegretJob, RegretRow[]];
  census: [CensusJob, CensusChunk];
  boss: [BossJob, BoardRead[]];
  seen: [SeenJob, SeenRun[]];
  cause: [CauseJob, CensusChunk];
};
export type JobKind = keyof JobMap;
export type Job = { [K in JobKind]: { readonly kind: K; readonly input: JobMap[K][0] } }[JobKind];

const games = new Map<string, Game>();
const bots = new Map<string, Bot>();

/** The game a job plays (shaped, once per thread) and its pilot's bot. A pilot's rules are masks on top of the job's shape. */
export async function gameAndBot(ref: LabJob["game"], shape: LabJob["shape"], pilot: LabJob["pilot"]): Promise<{ game: Game; bot: Bot }> {
  const full = withMasks(shape, pilot.rules);
  const gk = `${ref.module}#${ref.export}|${shapeKey(full)}`;
  let game = games.get(gk);
  if (game === undefined) games.set(gk, (game = shaped(await loadGame(ref), full)));
  const bk = `${gk}|${JSON.stringify(pilot.bot)}`;
  let bot = bots.get(bk);
  if (bot === undefined) bots.set(bk, (bot = makeBot(game, pilot.bot)));
  // Bound the caches: a search arm makes many shapes.
  if (games.size > 64) games.clear();
  if (bots.size > 64) bots.clear();
  return { game, bot };
}

export async function labJob(job: LabJob): Promise<FightOut[]> {
  const { game, bot } = await gameAndBot(job.game, job.shape, job.pilot);
  const g = job.gauntlet;
  const which = job.only ?? Array.from({ length: gauntletSize(g) }, (_, i) => i);
  return which.map((idx) => {
    const i = Math.floor(idx / g.shuffles);
    const k = idx % g.shuffles;
    return playFight(game, bot, job.build, g.fights[i]!, fightSeed(g, i, k));
  });
}

export function runJob(job: Job): Promise<unknown> {
  switch (job.kind) {
    case "lab":
      return labJob(job.input);
    case "harvest":
      return harvestRuns(job.input);
    case "regret":
      return regretJob(job.input);
    case "census":
      return censusJob(job.input);
    case "boss":
      return bossJob(job.input);
    case "seen":
      return seenJob(job.input);
    case "cause":
      return causeJob(job.input);
  }
}
