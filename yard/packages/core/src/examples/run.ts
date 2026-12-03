// Building and running examples. Unit: protocol (U7).

import type { Game, EventLog } from "../rules.ts";
import type { ForcedRoll, GameState } from "../state.ts";
import { SCHEMA } from "../state.ts";
import type { EventBlock } from "../events.ts";
import type { Action } from "../actions.ts";
import type { CardUid, EnemyUid } from "../ids.ts";
import { cardUid, enemyUid, seed } from "../ids.ts";
import type { RngKey } from "../rng-keys.ts";
import { encounterKey, rngKeys } from "../rng-keys.ts";
import { contentHash } from "../rng.ts";
import { caseDef, deckCards } from "../engine/lookup.ts";
import { startEncounter } from "../engine/encounter.ts";
import { finishEndedEncounters, step } from "../engine/step.ts";
import { initialRun } from "../run/new-run.ts";
import type { View } from "../view.ts";
import { foldEventsUntilLast, projectView } from "../view.ts";
import type { Observation } from "../observe.ts";
import { observe } from "../observe.ts";
import type { CardLabel, Check, EnemyLabel, Example, ExampleAction, ExampleSetup, StepCheck } from "./types.ts";
import { OBSERVED_CHECKS } from "./types.ts";

export type ExampleFailure = {
  /** Index into the script. */
  readonly at: number;
  readonly check: Check | null;
  /** What was found instead, or the rejection / error message. */
  readonly actual: string;
};

export type ExampleReport = {
  readonly id: string;
  readonly ok: boolean;
  readonly failures: readonly ExampleFailure[];
  readonly events: readonly EventBlock[];
};

/** A log that records nothing: building an example's start needs no events. */
const quietLog: EventLog = {
  enabled: false,
  emit() {},
  open() {},
  close() {},
  take: () => [],
};

/** Label -> uid. Deck labels are uids 1..n in the listed order (initialRun's contract). */
type Labels = {
  readonly cards: ReadonlyMap<CardLabel, CardUid>;
  readonly enemies: ReadonlyMap<EnemyLabel, EnemyUid>;
  readonly cardOf: ReadonlyMap<number, CardLabel>;
  readonly enemyOf: ReadonlyMap<number, EnemyLabel>;
};

function labelsOf(setup: ExampleSetup): Labels {
  const cards = new Map<CardLabel, CardUid>();
  setup.deck.forEach((d, i) => {
    if (cards.has(d.label)) throw new Error(`example deck repeats the label ${d.label}`);
    cards.set(d.label, cardUid(i + 1));
  });
  const enemies = new Map<EnemyLabel, EnemyUid>();
  for (const [label, n] of Object.entries(setup.enemies)) enemies.set(label, enemyUid(n));
  const flip = <K, V>(m: ReadonlyMap<K, V>) => new Map([...m].map(([k, v]) => [v, k] as const));
  return { cards, enemies, cardOf: flip(cards), enemyOf: flip(enemies) };
}

function cardLabel(labels: Labels, label: CardLabel): CardUid {
  const uid = labels.cards.get(label);
  if (uid === undefined) throw new Error(`unknown card label ${label}`);
  return uid;
}

function enemyLabel(labels: Labels, label: EnemyLabel): EnemyUid {
  const uid = labels.enemies.get(label);
  if (uid === undefined) throw new Error(`unknown enemy label ${label}`);
  return uid;
}

/**
 * The example's starting state: initialRun with the setup's deck, HP, gold,
 * relics and flags; forced rolls from `shuffles` (rngKeys.shuffle(enc, i+1))
 * and `picks` (rngKeys.intent); then encounter.startEncounter on the case.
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
    forced[rngKeys.intent(enc, who, pick.turn)] = { forced: "pick", action: pick.action };
  }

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
    case "endTurn": {
      const spend = a.spend.map((l) => cardLabel(labels, l)).sort((x, y) => x - y);
      return { t: "endTurn", spend, optionalFirst: a.optionalFirst };
    }
    case "scry":
      return { t: "scryPlace", at: a.at };
  }
}

function showStep(c: StepCheck): string {
  return c === "done" ? "done" : `${c[0]}/${c[1]}`;
}

/** Returns null when the check holds, or what was found instead. `obs` is what the player sees, when the step can show it (`expect` only). */
function failsCheck(check: Check, view: View, state: GameState, labels: Labels, obs: Observation | null): string | null {
  const enc = view.encounter;
  const ended = state.run.lastEncounter;
  const cardNames = (uids: readonly CardUid[]) => uids.map((u) => labels.cardOf.get(u) ?? `#${u}`).join(", ");
  const differs = (found: string, want: string) => (found === want ? null : found);
  switch (check.check) {
    case "hp":
      return differs(`hp ${view.hp}`, `hp ${check.is}`);
    case "gold":
      return differs(`gold ${view.gold}`, `gold ${check.is}`);
    case "ended":
      if (state.screen.screen === "encounter" || ended === null) return "the encounter has not ended";
      return differs(`ended ${ended.result}`, `ended ${check.result}`);
    case "turn":
      if (enc !== null) return differs(`turn ${enc.turn}`, `turn ${check.is}`);
      if (ended === null) return "no encounter";
      return differs(`turn ${ended.turns}`, `turn ${check.is}`);
  }
  if (enc === null) return "no encounter";
  if (OBSERVED_CHECKS.has(check.check) && obs === null) return `${check.check} checks need the state, so they go in an expect`;
  const screen = obs?.screen;
  if (OBSERVED_CHECKS.has(check.check) && screen?.view !== "encounter") return "no encounter";
  const seen = screen?.view === "encounter" ? screen : null;
  const enemyIn = (label: EnemyLabel) => enc.enemies.find((e) => e.uid === enemyLabel(labels, label));
  switch (check.check) {
    case "incoming":
      return differs(`incoming ${seen!.incoming.total}`, `incoming ${check.is}`);
    case "intent": {
      const shown = check.actor === "scene" ? seen!.scene.intent : seen!.enemies.find((e) => e.uid === enemyLabel(labels, check.actor))?.intent;
      return differs(`intent ${shown?.text ?? "none"}`, `intent ${check.is}`);
    }
    case "canPlay": {
      const uid = cardLabel(labels, check.card);
      const playable = obs!.legal.some((l) => l.action.t === "play" && l.action.card === uid);
      return differs(`canPlay ${check.card} ${playable}`, `canPlay ${check.card} ${check.is}`);
    }
    case "spendLimit":
      return differs(`spendLimit ${seen!.spendLimit}`, `spendLimit ${check.is}`);
    case "optional": {
      const o = seen!.optional;
      if (o === null) return "no optional step";
      return differs(`optional ${o.filled ? "done" : `${o.placed}/${o.size ?? "-"}`}`, `optional ${showStep(check.is)}`);
    }
    case "enemyHp": {
      const e = enemyIn(check.enemy);
      return e === undefined ? `${check.enemy} is not on the board` : differs(`${check.enemy} hp ${e.hp}`, `${check.enemy} hp ${check.is}`);
    }
    case "enemyBlock": {
      const e = enemyIn(check.enemy);
      return e === undefined ? `${check.enemy} is not on the board` : differs(`${check.enemy} block ${e.block}`, `${check.enemy} block ${check.is}`);
    }
    case "pile": {
      const uids = check.pile === "draw" ? [...enc.window, ...enc.unseen] : enc[check.pile];
      return differs(`${check.pile} [${cardNames(uids)}]`, `${check.pile} [${cardNames(check.is.map((l) => cardLabel(labels, l)))}]`);
    }
    case "meter":
      return enc.meter === null ? "no rival" : differs(`meter ${enc.meter}`, `meter ${check.is}`);
    case "status": {
      const statuses = check.unit === "player" ? enc.statuses : enemyIn(check.unit)?.statuses;
      if (statuses === undefined) return `${check.unit} is not on the board`;
      return differs(`${check.status} ${statuses[check.status]}`, `${check.status} ${check.is}`);
    }
    case "block":
      return differs(`block ${enc.block}`, `block ${check.is}`);
    case "drunk":
      return differs(`drunk ${enc.drunk}`, `drunk ${check.is}`);
    case "energy":
      return differs(`energy ${enc.energy}`, `energy ${check.is}`);
    case "case": {
      const found = enc.steps.map((s) => (s.filled ? "done" : `${s.placed}/${s.size ?? "-"}`)).join(", ");
      return differs(`case [${found}]`, `case [${check.steps.map(showStep).join(", ")}]`);
    }
    case "enemies": {
      const found = enc.enemies.map((e) => labels.enemyOf.get(e.uid) ?? `e${e.uid}`).join(", ");
      const want = check.are.map((l) => labels.enemyOf.get(enemyLabel(labels, l))).join(", ");
      return differs(`enemies [${found}]`, `enemies [${want}]`);
    }
    case "paired": {
      const found = enc.hand.filter((h) => h.paired).map((h) => h.uid).sort((a, b) => a - b);
      const want = check.are.map((l) => cardLabel(labels, l)).sort((a, b) => a - b);
      return differs(`paired {${cardNames(found)}}`, `paired {${cardNames(want)}}`);
    }
    case "hand":
      return differs(`hand [${cardNames(enc.hand.map((h) => h.uid))}]`, `hand [${cardNames(check.is.map((l) => cardLabel(labels, l)))}]`);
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
        const view = foldEventsUntilLast(projectView(prior), lastEvents, "turnStart");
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
