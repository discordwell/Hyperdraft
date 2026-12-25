// Building and running examples. Unit: protocol (U7).

import type { Game, Sim } from "../rules.ts";
import type { ForcedRoll, GameState, RunState } from "../state.ts";
import { SCHEMA } from "../state.ts";
import { cloneState } from "../engine/clone.ts";
import type { EventBlock, LogEntry } from "../events.ts";
import type { Action } from "../actions.ts";
import type { CardUid } from "../ids.ts";
import { seed } from "../ids.ts";
import type { ActNo } from "../content.ts";
import type { RngKey } from "../rng-keys.ts";
import { encounterKey, rngKeys } from "../rng-keys.ts";
import { contentHash } from "../rng.ts";
import { caseDef, deckCards, encSim } from "../engine/lookup.ts";
import { startEncounter } from "../engine/encounter.ts";
import { actionKey, finishEndedEncounters, legalAction, step } from "../engine/step.ts";
import { payloadForecast } from "../engine/forecast.ts";
import { initialRun } from "../run/new-run.ts";
import { ensureMap, mapRulesOf, playSceneAct, standOnStop } from "../run/map.ts";
import { createLog } from "../engine/log.ts";
import { foldEventsUntilLast, projectView } from "../view.ts";
import { statusTableOf } from "../statuses.ts";
import { observe } from "../observe.ts";
import type { Json, MechEvent, Mechanic, MechanicId } from "../mechanic.ts";
import { initRunMech, modulesOf, observeMech, payloadsOf } from "../mechanic.ts";
import type { Check, ExampleAction, ExampleSetup, MechAction, MechCheck, ModuleExample, RunCheck } from "./types.ts";
import { OBSERVED_CHECKS, examplePayload, isMechCheck, payloadOfLabels } from "./types.ts";
import type { Labels } from "./checks.ts";
import { cardLabel, enemyLabel, failsCheck, labelsOf, quietLog } from "./checks.ts";

export * from "./run-level.ts";

export type ExampleFailure = {
  /** Index into the script. */
  readonly at: number;
  readonly check: Check | RunCheck | MechCheck | null;
  /** What was found instead, or the rejection / error message. */
  readonly actual: string;
};

export type ExampleReport = {
  readonly id: string;
  readonly ok: boolean;
  readonly failures: readonly ExampleFailure[];
  readonly events: readonly EventBlock[];
};

/** The game for the start of an example whose enemies have been in the room a turn (`ExampleSetup.acting`). */
export function alreadyActing(game: Game): Game {
  const { firstInWait: _waits, ...tuning } = game.content.tuning;
  return { ...game, content: { ...game.content, tuning } };
}

/**
 * The example's starting state: initialRun with the setup's deck (each card at its `tier` where given), HP, gold,
 * relics and flags; forced rolls from `shuffles` (rngKeys.shuffle(enc, i+1)), `picks` (rngKeys.statedIntent), `coins`
 * and a module's own `rolls` (each an `index`); the run in the setup's `act`, each module's run state as `mech` states
 * it; then encounter.startEncounter on the case.
 */
export function buildExampleState(game: Game, setup: ExampleSetup): GameState {
  const labels = labelsOf(setup);
  const def = caseDef(game.content, setup.case);
  // An unstated act is act 1, where every run starts; only a stated act is looked up in the game's acts.
  const act: ActNo = setup.act ?? 1;
  if (setup.act !== undefined && !game.content.acts.some((a) => a.act === act)) throw new Error(`the game has no act ${act}`);
  // A street case is keyed by act and day (rule 122); the run starts on day 1.
  const street = def.street ? { act, day: 1 } : null;
  const enc = encounterKey(setup.case, street);

  const forced: Partial<Record<RngKey, ForcedRoll>> = {};
  // The case's own cards (CaseDef `shuffledIn`) are made after the deck's, and lie under the stated order of the first draw pile.
  const lent = (def.shuffledIn ?? []).map((_, i) => (setup.deck.length + i + 1) as CardUid);
  setup.shuffles.forEach((order, i) => {
    forced[rngKeys.shuffle(enc, i + 1)] = { forced: "order", uids: [...order.map((l) => cardLabel(labels, l)), ...(i === 0 ? lent : [])] };
  });
  for (const pick of setup.picks) {
    const who = pick.actor === "scene" ? ({ actor: "scene" } as const) : ({ actor: "enemy", uid: enemyLabel(labels, pick.actor) } as const);
    forced[rngKeys.statedIntent(enc, who, pick.turn)] = { forced: "pick", action: pick.action };
  }
  for (const coin of setup.coins ?? []) forced[rngKeys.coin(enc, coin.wave)] = { forced: "index", index: coin.later ? 1 : 0 };
  // A module names its own streams (delve's noise rolls `noise/<encounter>/<turn>`), so its key is the module's text.
  for (const roll of setup.rolls ?? []) {
    const key = roll.key.replaceAll("{enc}", enc) as RngKey;
    if (forced[key] !== undefined) throw new Error(`the roll ${key} is stated twice`);
    forced[key] = { forced: "index", index: roll.index };
  }

  const run = initialRun(game, {
    seed: seed(0),
    difficulty: setup.difficulty,
    forced,
    deck: setup.deck.map((d) => (d.tier === undefined ? { card: d.card, upgraded: d.upgraded } : { card: d.card, upgraded: d.upgraded, tier: d.tier })),
    hp: setup.hp,
    gold: setup.gold,
    relics: setup.relics,
    flags: setup.flags,
  });
  const built = deckCards(run);
  if (built.length !== setup.deck.length || built.some((c, i) => c.uid !== i + 1 || c.card !== setup.deck[i]!.card)) {
    throw new Error("initialRun did not give the example's deck uids 1..n in order");
  }
  if (setup.act !== undefined || setup.mech !== undefined) placeRun(game, run, act, setup.mech ?? {});

  if (setup.kit !== undefined) run.kit = setup.kit.map((f) => ({ ...f, from: "carried" as const, elite: false }));
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game: setup.acting === true ? alreadyActing(game) : game, state, log: quietLog };
  startEncounter(sim, { caseId: setup.case, soured: false, street });
  finishEndedEncounters(sim);
  return state;
}

/**
 * The run in `act`, each module's run state as `mech` states it and the others' as their `run.init` makes it in that act:
 * a module that keys its run state by the act (delve's noise) reads the act it is in. Throws for a stated module that is
 * not the game's or keeps no run state.
 */
function placeRun(game: Game, run: RunState, act: ActNo, mech: Readonly<Record<MechanicId, Json>>): void {
  const keeps = new Set(modulesOf(game).filter((m) => m.run !== undefined).map((m) => m.id));
  for (const id of Object.keys(mech)) if (!keeps.has(id)) throw new Error(`the setup states run state for ${id}, which is no module of the game that keeps one`);
  run.act = act;
  // A copy, so a run never writes into the example's own setup.
  const next: Record<MechanicId, Json> = { ...initRunMech(game, run), ...(JSON.parse(JSON.stringify(mech)) as Record<MechanicId, Json>) };
  if (Object.keys(next).length > 0) run.mech = next;
}

/** A module action the step takes (MechAction `hub`, `choose`); `stop` and `scene` are played beside it (`betweenFights`). */
type StepMechAction = Exclude<MechAction, { readonly do: "stop" | "scene" }>;

function toAction(labels: Labels, a: ExampleAction | StepMechAction): Action {
  switch (a.do) {
    case "play":
      return { t: "play", card: cardLabel(labels, a.card), target: a.target === null ? null : enemyLabel(labels, a.target) };
    case "endTurn":
      return { t: "endTurn", payload: examplePayload(a, (l) => cardLabel(labels, l)) };
    case "scry":
      return { t: "scryPlace", window: a.keep.map((l) => cardLabel(labels, l)) };
    case "hub":
      return { t: "mech", id: a.id, payload: payloadOfLabels(a.payload, (l) => cardLabel(labels, l)) };
    case "choose":
      return { t: "chooseCard", card: cardLabel(labels, a.card) };
  }
}

/**
 * A move of an example between fights that is no action of the step (MechAction `stop`, `scene`; last-train A1): played on
 * a copy as the run's own path plays it (run/map.ts `standOnStop`, `playSceneAct`), its events logged in a block of the
 * day as a board action's are, and a fight it starts settled as the step settles one. What was wrong instead, as text.
 */
function betweenFights(game: Game, state: GameState, a: Extract<MechAction, { readonly do: "stop" | "scene" }>): { readonly state: GameState; readonly events: readonly EventBlock[] } | string {
  const screen = state.screen.screen;
  if (screen === "encounter" || screen === "over") return `${a.do} plays between fights, and the run is on the ${screen} screen`;
  if (a.do === "stop" && state.run.lastEncounter?.result !== "victory") return "stop plays after the example's fight is won";
  const rules = mapRulesOf(game);
  if (rules === null) return `${a.do} needs a run on a map, and the game has none`;
  const scene = a.do === "scene" ? (rules.scenes ?? []).find((x) => x.id === a.id) : undefined;
  if (a.do === "scene" && scene === undefined) return `the map has no row scene ${a.id}`;
  if (scene !== undefined && scene.act !== state.run.act) return `the row scene ${scene.id} plays in act ${scene.act}, and the run is in act ${state.run.act}`;
  const sim: Sim = { game, state: cloneState(state), log: createLog(true) };
  sim.log.open("day", a.do);
  if (a.do === "stop") standOnStop(sim, a.kind);
  else if (scene !== undefined) {
    // It shows as it plays, until the next action (MapState.scenes), as on the day its row is reached.
    ensureMap(sim).scenes = [scene.id];
    playSceneAct(sim, scene);
  }
  sim.log.close();
  finishEndedEncounters(sim);
  return { state: sim.state, events: sim.log.take() };
}

// ---------------------------------------------------------------------------
// Module checks

/** JSON as one text, each object's keys in order, so two values compare by what they hold. */
function canonical(j: Json | undefined): string {
  if (j === undefined) return "null";
  if (j === null || typeof j !== "object") return JSON.stringify(j);
  if (Array.isArray(j)) return `[${(j as readonly Json[]).map(canonical).join(",")}]`;
  const o = j as { readonly [key: string]: Json };
  return `{${Object.keys(o)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map((k) => `${JSON.stringify(k)}:${canonical(o[k])}`)
    .join(",")}}`;
}

/** The value at a dotted path into JSON ("blocks.2.stands.name"; "" for the whole), or null where the path reaches nothing. */
function jsonAt(j: Json, path: string): Json {
  if (path === "") return j;
  let at: Json | undefined = j;
  for (const part of path.split(".")) {
    if (at === null || at === undefined || typeof at !== "object") return null;
    // An array's place is a whole number written plainly: "2", never "02" or "2.0".
    if (Array.isArray(at)) at = String(Number(part)) === part ? (at as readonly Json[])[Number(part)] : undefined;
    else at = Object.hasOwn(at, part) ? (at as { readonly [key: string]: Json })[part] : undefined;
  }
  return at ?? null;
}

/** A module's public events in a list of event blocks, in order. */
function mechEventsBy(entries: readonly LogEntry[], by: MechanicId, out: MechEvent[] = []): MechEvent[] {
  for (const x of entries) {
    if (!("e" in x)) mechEventsBy(x.children, by, out);
    else if (x.e === "mech" && x.by === by) out.push(x.about === undefined ? { by, ev: x.ev, n: x.n } : { by, ev: x.ev, n: x.n, about: x.about });
  }
  return out;
}

/** A module event as a check writes it: `ev:n`, then `@block` and `/Label` where its `about` names them. */
function writtenEvent(e: MechEvent, name: (uid: CardUid) => string): string {
  const block = e.about?.block === undefined ? "" : `@${e.about.block}`;
  const card = e.about?.card === undefined ? "" : `/${name(e.about.card)}`;
  return `${e.ev}:${e.n}${block}${card}`;
}

/**
 * Null when a module check holds, or what was found instead. `last` is the last action's events, null before the first
 * action. The checks of a fight (`observed`, `forecast`, `refused`) read it on the encounter's own state: an observation
 * and a forecast read only what the player sees, and change nothing.
 */
function failsMechCheck(game: Game, check: MechCheck, state: GameState, labels: Labels, last: readonly EventBlock[] | null): string | null {
  const differs = (found: string, want: string) => (found === want ? null : found);
  const name = (uid: CardUid) => labels.cardOf.get(uid) ?? `#${uid}`;
  const moduleOf = (id: MechanicId): Mechanic | undefined => modulesOf(game).find((m) => m.id === id);
  switch (check.check) {
    case "tier": {
      const card = state.run.deck[cardLabel(labels, check.card)];
      if (card === undefined) return `${check.card} is not in the deck`;
      return differs(`tier ${check.card} ${card.tier}`, `tier ${check.card} ${check.is}`);
    }
    case "carried":
      if (moduleOf(check.id) === undefined) return `the game has no module ${check.id}`;
      return differs(`carried ${check.id}.${check.at} ${canonical(jsonAt(state.run.mech?.[check.id] ?? null, check.at))}`, `carried ${check.id}.${check.at} ${canonical(check.is)}`);
    case "events": {
      const m = moduleOf(check.id);
      if (m === undefined) return `the game has no module ${check.id}`;
      if (last === null) return "events needs an action before it";
      const found = mechEventsBy(last, check.id).filter((e) => m.marks?.has(e.ev) !== true).map((e) => writtenEvent(e, name));
      return differs(`events ${check.id} [${found.join(", ")}]`, `events ${check.id} [${check.are.join(", ")}]`);
    }
    case "can": {
      // Legal as the step judges it: listed, or a scry's answer or an end of the turn the module takes off its menu.
      if (check.do.do === "stop" || check.do.do === "scene") return `can judges an action the step takes, and ${check.do.do} is played beside it`;
      const key = actionKey(toAction(labels, check.do));
      const legal = legalAction(game, state, key) !== null;
      return differs(`can ${key} ${legal}`, `can ${key} ${check.is}`);
    }
    case "offered": {
      // The page's list of the modules' offers (observe's `hub`), on whatever screen lists them.
      const screen = observe(game, state).screen;
      const names = screen.view === "board" || screen.view === "reward" ? (screen.hub ?? []).map((h) => h.name) : [];
      return differs(`offered [${names.join(", ")}]`, `offered [${check.are.join(", ")}]`);
    }
    case "inDeck":
      return differs(`inDeck ${check.card} ${state.run.deck[cardLabel(labels, check.card)] !== undefined}`, `inDeck ${check.card} ${check.is}`);
  }
  if (state.screen.screen !== "encounter") return "no encounter";
  const es = encSim({ game, state, log: quietLog });
  const payload = (text: string) => payloadOfLabels(text, (l) => cardLabel(labels, l));
  switch (check.check) {
    case "observed": {
      const m = moduleOf(check.id);
      if (m === undefined) return `the game has no module ${check.id}`;
      if (m.observe === undefined) return `the module ${check.id} shows nothing`;
      const shown = observeMech(es)?.[check.id] ?? null;
      return differs(`observed ${check.id}.${check.at} ${canonical(jsonAt(shown, check.at))}`, `observed ${check.id}.${check.at} ${canonical(check.is)}`);
    }
    case "forecast": {
      const fires = payloadForecast(es, payload(check.payload));
      if (fires === undefined) return `the defining module ${game.rules.mechanics.defining.id} forecasts nothing`;
      const found = fires === null ? ["refused"] : fires.map((f) => `${name(f.card)}@${f.at}:${f.tier}${f.times > 1 ? `x${f.times}` : ""}`);
      return differs(`forecast [${found.join(", ")}]`, `forecast [${check.fires.join(", ")}]`);
    }
    case "refused": {
      const why = payloadsOf(game).problem(es, payload(check.payload));
      return differs(`refused ${why ?? "none"}`, `refused ${check.is ?? "none"}`);
    }
  }
}

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/**
 * Runs every step through the real `step`, checking each `expect`. A rejected action is a failure; the run stops there.
 * A first-game `Example` is a `ModuleExample` with no module check or action.
 */
export function runExample(game: Game, example: ModuleExample): ExampleReport {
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
        let next: { readonly state: GameState; readonly events: readonly EventBlock[] };
        if (s.act.do === "stop" || s.act.do === "scene") {
          const moved = betweenFights(game, state, s.act);
          if (typeof moved === "string") {
            failures.push({ at, check: null, actual: moved });
            return report();
          }
          next = moved;
        } else {
          const result = step(game, state, toAction(labels, s.act));
          if (!result.ok) {
            const why = result.rejected.reason === "illegal" ? `rejected ${result.rejected.key}` : "rejected: the run is over";
            failures.push({ at, check: null, actual: why });
            return report();
          }
          next = result;
        }
        prior = state;
        state = next.state;
        lastEvents = next.events;
        events.push(...next.events);
      } else if ("expect" in s) {
        const view = projectView(state);
        // Only some checks need what the player sees.
        const obs = s.expect.some((c) => !isMechCheck(c) && OBSERVED_CHECKS.has(c.check)) ? observe(game, state) : null;
        for (const check of s.expect) {
          const actual = isMechCheck(check) ? failsMechCheck(game, check, state, labels, prior === null ? null : lastEvents) : failsCheck(check, view, state, labels, obs);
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
