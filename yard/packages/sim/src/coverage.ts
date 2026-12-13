// What fired: every card played or spent, every trigger that fired, every
// enemy and Scene action shown, every lead offered, case started and flag set,
// and every relic held as an encounter started. Read from the actions taken and
// the events `step` returns, and summed like the other tables (metrics.ts), so
// a census over thousands of encounters and runs can list what never happened
// (bible part 3 section 4: "every card, relic and enemy action fires").

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Action, Game, GameState, LogEntry, Manifest } from "@yard/core";
import { payloadsOf } from "@yard/core";
import { flat } from "./bot.ts";
import type { BotSpec } from "./task.ts";

/**
 * The census's searching player: T2, drafting by the run policy the pilot stage fitted for the game
 * (`games/<id>/players/run-policy.json`, as the harness's jobs read it) where one exists, else by the sim's own table.
 * By the first game's table, which weighs none of a later game's cards, T2 skipped every reward: the second game's
 * census laid no reward card in 800 whole runs (2026-12-12, the A3 r1 fixer).
 */
export function censusT2(m: Pick<Manifest, "id" | "root">): BotSpec {
  const own = join(m.root, "yard", "games", m.id, "players", "run-policy.json");
  return existsSync(own) ? { bot: "t2", policy: own } : { bot: "t2" };
}

export type Coverage = {
  /** Card id -> times played: from the hand, or taken by the turn's end (laid on a row, spent on a step). */
  played: Record<string, number>;
  /** Card id -> times the turn's end took it (the defining module's payload). */
  spent: Record<string, number>;
  /** Relic id, Habit card id or enemy id -> times one of its triggers fired. */
  triggered: Record<string, number>;
  /** `enemyId:actionId`, or `scene:caseId:actionId` -> times shown as an intent. */
  intents: Record<string, number>;
  /** Lead id -> times it joined the board. */
  leads: Record<string, number>;
  /** Case id -> encounters started. */
  cases: Record<string, number>;
  /** Flag id -> times set. */
  flags: Record<string, number>;
  /** Relic id -> encounters started holding it. */
  held: Record<string, number>;
};

export function newCoverage(): Coverage {
  return { played: {}, spent: {}, triggered: {}, intents: {}, leads: {}, cases: {}, flags: {}, held: {} };
}

const bump = (t: Record<string, number>, k: string): void => {
  t[k] = (t[k] ?? 0) + 1;
};

export function mergeCoverage(into: Coverage, from: Coverage): void {
  for (const key of Object.keys(from) as (keyof Coverage)[]) {
    for (const [k, v] of Object.entries(from[key])) into[key][k] = (into[key][k] ?? 0) + v;
  }
}

/** Adds one step: `before` and `after` are the states around `action`, whose events are `entries`. */
export function recordStep(cov: Coverage, game: Game, before: GameState, action: Action, after: GameState, entries: readonly LogEntry[]): void {
  const cardOf = (uid: number): string => before.run.deck[uid as never]?.card ?? after.run.deck[uid as never]?.card ?? "?";
  if (action.t === "play") bump(cov.played, cardOf(action.card));
  // A card the turn's end takes (the defining module's payload: a card laid on a row, a card spent on a step) is played
  // as much as one played from the hand, as the pilot's job reads it (27bbb81bf). The second game lays every card
  // through its turn's end, and the census read all 102 of its cards as never played, and as never read at all, while
  // its runs laid them (ask A3-coverage-laid, 2026-12-12).
  if (action.t === "endTurn")
    for (const uid of payloadsOf(game).cards(action.payload)) {
      bump(cov.played, cardOf(uid));
      bump(cov.spent, cardOf(uid));
    }
  recordEvents(cov, before, after, entries);
}

function recordEvents(cov: Coverage, before: GameState, after: GameState, entries: readonly LogEntry[]): void {
  const cardOf = (uid: number): string => before.run.deck[uid as never]?.card ?? after.run.deck[uid as never]?.card ?? "?";
  // Enemy uids to their types: those on the board around the step, and those that arrived in it.
  const enemyOf = new Map<number, string>();
  for (const s of [before, after]) if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) enemyOf.set(e.uid, e.enemy);
  const events = flat(entries);
  for (const e of events) if (e.e === "arrived") enemyOf.set(e.enemy, e.def);
  const caseId = after.screen.screen === "encounter" ? after.screen.enc.caseId : before.screen.screen === "encounter" ? before.screen.enc.caseId : null;
  for (const e of events) {
    switch (e.e) {
      case "triggered":
        bump(cov.triggered, e.by.src === "relic" ? e.by.relic : e.by.src === "habit" ? cardOf(e.by.card) : (enemyOf.get(e.by.enemy) ?? "?"));
        break;
      case "intent":
        if (e.hesitate) break;
        bump(cov.intents, e.actor === null ? `scene:${caseId ?? "?"}:${e.action}` : `${enemyOf.get(e.actor) ?? "?"}:${e.action}`);
        break;
      case "leadArrived":
        bump(cov.leads, e.lead);
        break;
      case "encounterStarted":
        bump(cov.cases, e.case);
        for (const r of after.run.relics) bump(cov.held, r);
        break;
      case "flag":
        bump(cov.flags, e.flag);
        break;
      default:
        break;
    }
  }
}

/**
 * An encounter started outside `step` (a sampled encounter, a run's cold
 * open): its case, the relics held, the first intents, and what its start's
 * events (`entries`, when the start was logged) show fired.
 */
export function recordStart(cov: Coverage, state: GameState, entries: readonly LogEntry[] = []): void {
  if (state.screen.screen !== "encounter") return;
  if (entries.length > 0) {
    recordEvents(cov, state, state, entries);
    return;
  }
  bump(cov.cases, state.screen.enc.caseId);
  for (const r of state.run.relics) bump(cov.held, r);
  for (const e of state.screen.enc.enemies) if (e.intent !== null && !e.intent.hesitate) bump(cov.intents, `${e.enemy}:${e.intent.action}`);
  const scene = state.screen.enc.scene.intent;
  if (scene !== null && !scene.hesitate) bump(cov.intents, `scene:${state.screen.enc.caseId}:${scene.action}`);
}

/** Everything the content holds that `cov` never saw, by kind. Trigger relics count when a trigger fired; static-only relics when held. */
export function neverFired(game: Game, cov: Coverage): {
  readonly cardsNeverPlayed: string[];
  readonly relicsNeverFired: string[];
  readonly habitsNeverFired: string[];
  readonly enemyActionsNeverShown: string[];
  readonly sceneActionsNeverShown: string[];
  readonly leadsNeverOffered: string[];
  readonly casesNeverStarted: string[];
  readonly flagsNeverSet: string[];
} {
  const c = game.content;
  const seen = (t: Record<string, number>, k: string) => (t[k] ?? 0) > 0;
  return {
    cardsNeverPlayed: Object.values(c.cards).filter((d) => d.type !== "junk" && !seen(cov.played, d.id)).map((d) => d.id),
    relicsNeverFired: Object.values(c.relics)
      .filter((r) => (r.passives.triggers.length > 0 ? !seen(cov.triggered, r.id) : !seen(cov.held, r.id)))
      .map((r) => r.id),
    habitsNeverFired: Object.values(c.cards)
      .filter((d) => d.type === "habit" && d.base.passives.triggers.length > 0 && !seen(cov.triggered, d.id))
      .map((d) => d.id),
    enemyActionsNeverShown: Object.values(c.enemies).flatMap((e) => e.pattern.actions.filter((a) => !seen(cov.intents, `${e.id}:${a.id}`)).map((a) => `${e.id}:${a.id}`)),
    sceneActionsNeverShown: Object.values(c.cases).flatMap((k) => (k.scene.pattern?.actions ?? []).filter((a) => !seen(cov.intents, `scene:${k.id}:${a.id}`)).map((a) => `${k.id}:${a.id}`)),
    leadsNeverOffered: Object.keys(c.leads).filter((id) => !seen(cov.leads, id)),
    casesNeverStarted: Object.keys(c.cases).filter((id) => !seen(cov.cases, id)),
    flagsNeverSet: Object.keys(c.flags).filter((id) => !seen(cov.flags, id)),
  };
}
