// @yard/core: the deterministic engine. No dependencies, no DOM, no Node.
//
// The public contract is step, legalActions and observe over (Game, GameState).
// Everything else is exported for the mechanics package, content packages,
// protocol and tests.

export * from "./ids.ts";
export * from "./symbols.ts";
export * from "./statuses.ts";
export * from "./math.ts";
export * from "./ops.ts";
export * from "./content.ts";
export * from "./query.ts";
export * from "./loops.ts";
export * from "./state.ts";
export * from "./actions.ts";
export * from "./events.ts";
export * from "./rules.ts";
export * from "./deck-kinds.ts";
export * from "./mechanic.ts";
export * from "./chassis.ts";
export * from "./tunings.ts";
export * from "./variant.ts";
export * from "./deals.ts";
export * from "./rng-keys.ts";
export * from "./rng.ts";
export * from "./todo.ts";
export * from "./wiki.ts";

export * from "./engine/step.ts";
export * from "./engine/clone.ts";
export * from "./engine/log.ts";
export * from "./engine/lookup.ts";
export * from "./engine/encounter.ts";
export * from "./engine/answer.ts";
export * from "./engine/second.ts";
export * from "./engine/deals.ts";
export * from "./engine/held.ts";
export * from "./engine/down.ts";
export * from "./engine/favors.ts";
export * from "./engine/deeds.ts";
export * from "./engine/taken.ts";
export * from "./engine/lives.ts";
export * from "./engine/turn.ts";
export * from "./engine/enemy-turn.ts";
export * from "./engine/damage.ts";
export * from "./engine/statuses.ts";
export * from "./engine/intents.ts";
export { swingAt } from "./ops/turnAround.ts";
export { turned } from "./ops/playsYours.ts";
export { nextToTag, tieTag } from "./ops/tag.ts";
export * from "./engine/triggers.ts";
export * from "./engine/interpreter.ts";
export * from "./engine/zones.ts";
export * from "./engine/scry.ts";
export * from "./engine/pairs.ts";
export * from "./engine/drunk.ts";
export * from "./engine/forks.ts";
export * from "./engine/choose.ts";
export * from "./engine/energy.ts";
export * from "./engine/later.ts";
export * from "./engine/public-sample.ts";
export * from "./engine/staging.ts";
export { calledWaves, callWave, onInAt, toldWave, waveSlots } from "./engine/waves.ts";
export { forecastTurn, payloadForecast } from "./engine/forecast.ts";
export type { FoeThen, ForecastOpts, PlanUnknown, TurnForecast } from "./engine/forecast.ts";
export { UNHURT, realHp } from "./engine/unhurt.ts";

export { coreOps } from "./ops/index.ts";
export { hesitate, resume, showAgain, showMove } from "./ops/changeIntent.ts";
export { attackNow } from "./ops/attack.ts";
export { tradedHealth } from "./ops/trade.ts";
export { grantText } from "./ops/reward.ts";
export * from "./text/grammar.ts";
export * from "./text/render.ts";
export { partsInHand, partsNow } from "./text/hand.ts";
export * from "./text/words.ts";
export * from "./text/things.ts";

export * from "./run/new-run.ts";
export * from "./run/days.ts";
export * from "./run/leads.ts";
export * from "./run/deal.ts";
export * from "./run/jobs.ts";
export * from "./run/callers.ts";
export * from "./run/door.ts";
export { nobodyComes, runStatics } from "./run/worn.ts";
export * from "./run/difficulty.ts";
export * from "./run/rewards.ts";
export * from "./run/fence.ts";
export * from "./run/off-duty.ts";
export * from "./run/look.ts";
export * from "./run/flags.ts";
export * from "./run/economy.ts";
export * from "./run/save.ts";
export * from "./run/map.ts";
export * from "./run/kit.ts";
export * from "./run/most-health.ts";

export * from "./observe.ts";
export * from "./parts.ts";
export * from "./stage.ts";
export * from "./plan.ts";
export * from "./waste.ts";
export * from "./view.ts";
export * from "./examples/types.ts";
export * from "./examples/run.ts";
export * from "./examples/rules-file.ts";
export * from "./manifest.ts";
