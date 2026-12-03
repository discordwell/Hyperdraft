// Lookahead labels: whole runs played by a bot (the cheap run scorer, as the
// volume bot plays), and at each run decision P4 makes by lookahead, every
// option's value on the same resampled futures (lookahead.ts), next to the
// cheap scorer's score. bin/run-labels.ts writes them, measures how often the
// two agree, and fits RUN_WEIGHTS to the labels without playing again.

import type { ActionKey, Difficulty, Game, GameState, Observation } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import type { BotOptions } from "./bots.ts";
import type { LookaheadParams, RunKind } from "./lookahead.ts";
import { lookaheadOptions, optionValues, rolloutBot, runKind } from "./lookahead.ts";
import { publicModel } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";
import { runChoice } from "./run-policy.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { botOptions, loadGame, lookaheadParams, makeBot } from "./task.ts";

export type LabelJob = {
  readonly game: GameRef;
  /** The bot that plays the runs; its run weights and variant score the options. */
  readonly spec: BotSpec;
  readonly lookahead: Partial<LookaheadParams>;
  readonly seeds: readonly number[];
  readonly difficulty: Difficulty;
  readonly overrides?: Overrides;
};

export type LabelOption = { readonly key: ActionKey; readonly cheap: number; readonly values: readonly number[] };

export type LabelRecord = {
  readonly seed: number;
  readonly act: number;
  readonly day: number;
  readonly kind: RunKind;
  readonly obs: Observation;
  /** In the cheap scorer's order, best first. */
  readonly options: readonly LabelOption[];
};

/** Labels for every lookahead decision of runs on `seeds`. */
export function labelRuns(game: Game, spec: BotSpec, over: Partial<LookaheadParams>, seeds: readonly number[], difficulty: Difficulty): LabelRecord[] {
  // A label values every option (bar Fence removals past the first), not only the scorer's best few, or agreement would be measured among the scorer's own picks.
  const p = lookaheadParams({ options: Number.MAX_SAFE_INTEGER, ...over });
  const o: BotOptions = botOptions(spec);
  const player = makeBot(game, spec);
  const rollouts = rolloutBot(game, o, p);
  const out: LabelRecord[] = [];
  for (const s of seeds) {
    let state: GameState = newRun(game, { seed: seed(s), difficulty });
    player.reset();
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const obs = observe(game, state);
      const model = publicModel(game, state);
      const kind = runKind(obs);
      if (kind !== null && p.kinds.includes(kind)) {
        const ranked = lookaheadOptions(runChoice(game, obs, o.run, o.variant), p);
        if (ranked.length >= 2) {
          const values = optionValues(game, model, ranked.map((r) => r.legal.action), rollouts, p);
          // A choice with no consequence (after the act's last boss) is no label: every option has every sample's value.
          const moot = values.every((v) => v.values.every((x, k) => x === values[0]!.values[k]));
          if (!moot) out.push({
            seed: s,
            act: state.run.act,
            day: state.run.day,
            kind,
            obs,
            options: ranked.map((r, j) => ({ key: r.legal.key, cheap: r.score, values: values[j]!.values })),
          });
        }
      }
      const d = player.decide(obs, model);
      const legal = obs.legal.find((l) => l.key === d.key);
      if (legal === undefined) throw new Error(`labels: ${d.key} is not legal`);
      const r = step(game, state, legal.action, { events: false });
      if (!r.ok) throw new Error("labels: a legal action was rejected");
      state = r.state;
    }
  }
  return out;
}

export async function labelJob(job: LabelJob): Promise<LabelRecord[]> {
  const game = applyOverrides(await loadGame(job.game), job.overrides ?? NO_OVERRIDES);
  return labelRuns(game, job.spec, job.lookahead, job.seeds, job.difficulty);
}
