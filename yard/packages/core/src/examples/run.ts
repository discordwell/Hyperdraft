// Building and running examples. Unit: protocol (U7).

import type { Game } from "../rules.ts";
import type { ForcedRoll, GameState } from "../state.ts";
import { SCHEMA } from "../state.ts";
import type { EventBlock } from "../events.ts";
import type { Action } from "../actions.ts";
import { seed } from "../ids.ts";
import type { RngKey } from "../rng-keys.ts";
import { encounterKey, rngKeys } from "../rng-keys.ts";
import { contentHash } from "../rng.ts";
import { caseDef, deckCards } from "../engine/lookup.ts";
import { startEncounter } from "../engine/encounter.ts";
import { finishEndedEncounters, step } from "../engine/step.ts";
import { initialRun } from "../run/new-run.ts";
import { foldEventsUntilLast, projectView } from "../view.ts";
import { statusTableOf } from "../statuses.ts";
import { observe } from "../observe.ts";
import type { Check, Example, ExampleAction, ExampleSetup, RunCheck } from "./types.ts";
import { OBSERVED_CHECKS, examplePayload } from "./types.ts";
import type { Labels } from "./checks.ts";
import { cardLabel, enemyLabel, failsCheck, labelsOf, quietLog } from "./checks.ts";

export * from "./run-level.ts";

export type ExampleFailure = {
  /** Index into the script. */
  readonly at: number;
  readonly check: Check | RunCheck | null;
  /** What was found instead, or the rejection / error message. */
  readonly actual: string;
};

export type ExampleReport = {
  readonly id: string;
  readonly ok: boolean;
  readonly failures: readonly ExampleFailure[];
  readonly events: readonly EventBlock[];
};

/**
 * The example's starting state: initialRun with the setup's deck, HP, gold,
 * relics and flags; forced rolls from `shuffles` (rngKeys.shuffle(enc, i+1))
 * and `picks` (rngKeys.statedIntent); then encounter.startEncounter on the case.
 */
export function buildExampleState(game: Game, setup: ExampleSetup): GameState {
  const labels = labelsOf(setup);
  const def = caseDef(game.content, setup.case);
  // A street case is keyed by act and day (rule 122); the run starts on act 1, day 1.
  const street = def.street ? { act: 1 as const, day: 1 } : null;
  const enc = encounterKey(setup.case, street);

  const forced: Partial<Record<RngKey, ForcedRoll>> = {};
  setup.shuffles.forEach((order, i) => {
    forced[rngKeys.shuffle(enc, i + 1)] = { forced: "order", uids: order.map((l) => cardLabel(labels, l)) };
  });
  for (const pick of setup.picks) {
    const who = pick.actor === "scene" ? ({ actor: "scene" } as const) : ({ actor: "enemy", uid: enemyLabel(labels, pick.actor) } as const);
    forced[rngKeys.statedIntent(enc, who, pick.turn)] = { forced: "pick", action: pick.action };
  }
  for (const coin of setup.coins ?? []) forced[rngKeys.coin(enc, coin.wave)] = { forced: "index", index: coin.later ? 1 : 0 };

  const run = initialRun(game, {
    seed: seed(0),
    difficulty: setup.difficulty,
    forced,
    deck: setup.deck.map((d) => ({ card: d.card, upgraded: d.upgraded })),
    hp: setup.hp,
    gold: setup.gold,
    relics: setup.relics,
    flags: setup.flags,
  });
  const built = deckCards(run);
  if (built.length !== setup.deck.length || built.some((c, i) => c.uid !== i + 1 || c.card !== setup.deck[i]!.card)) {
    throw new Error("initialRun did not give the example's deck uids 1..n in order");
  }

  if (setup.kit !== undefined) run.kit = setup.kit.map((f) => ({ ...f, from: "carried" as const, elite: false }));
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: quietLog };
  startEncounter(sim, { caseId: setup.case, soured: false, street });
  finishEndedEncounters(sim);
  return state;
}

function toAction(labels: Labels, a: ExampleAction): Action {
  switch (a.do) {
    case "play":
      return { t: "play", card: cardLabel(labels, a.card), target: a.target === null ? null : enemyLabel(labels, a.target) };
    case "endTurn":
      return { t: "endTurn", payload: examplePayload(a, (l) => cardLabel(labels, l)) };
    case "scry":
      return { t: "scryPlace", window: a.keep.map((l) => cardLabel(labels, l)) };
  }
}

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/** Runs every step through the real `step`, checking each `expect`. A rejected action is a failure; the run stops there. */
export function runExample(game: Game, example: Example): ExampleReport {
  const failures: ExampleFailure[] = [];
  const events: EventBlock[] = [];
  const report = (): ExampleReport => ({ id: example.id, ok: failures.length === 0, failures, events });

  let labels: Labels;
  let state: GameState;
  try {
    labels = labelsOf(example.setup);
    state = buildExampleState(game, example.setup);
  } catch (err) {
    failures.push({ at: -1, check: null, actual: `setup failed: ${message(err)}` });
    return report();
  }
  let prior: GameState | null = null;
  let lastEvents: readonly EventBlock[] = [];

  for (let at = 0; at < example.script.length; at++) {
    const s = example.script[at]!;
    try {
      if ("act" in s) {
        const action = toAction(labels, s.act);
        const result = step(game, state, action);
        if (!result.ok) {
          const why = result.rejected.reason === "illegal" ? `rejected ${result.rejected.key}` : "rejected: the run is over";
          failures.push({ at, check: null, actual: why });
          return report();
        }
        prior = state;
        state = result.state;
        lastEvents = result.events;
        events.push(...result.events);
      } else if ("expect" in s) {
        const view = projectView(state);
        // Only some checks need what the player sees.
        const obs = s.expect.some((c) => OBSERVED_CHECKS.has(c.check)) ? observe(game, state) : null;
        for (const check of s.expect) {
          const actual = failsCheck(check, view, state, labels, obs);
          if (actual !== null) failures.push({ at, check, actual });
        }
      } else {
        if (prior === null) {
          failures.push({ at, check: null, actual: "afterEnemyTurn needs an action before it" });
          continue;
        }
        const view = foldEventsUntilLast(projectView(prior), lastEvents, "turnStart", statusTableOf(game));
        for (const check of s.afterEnemyTurn) {
          const actual = failsCheck(check, view, state, labels, null);
          if (actual !== null) failures.push({ at, check, actual });
        }
      }
    } catch (err) {
      failures.push({ at, check: null, actual: `error: ${message(err)}` });
      return report();
    }
  }
  return report();
}
