// What ending the turn now costs you, up to the start of your next turn (core's `EndTurnPlan.lost`), and what takes it: the hits
// that get past your Block, and then your Bleeding, which Block does not stop.

import type { GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { endTurnPlan, gameForRun, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { Lantern, WickView } from "../mechanics/wick.ts";
import { lanternOf, wickOf } from "../mechanics/wick.ts";

export type TurnEnd = {
  readonly lost: number; readonly falls: boolean; readonly hits: number; readonly bleeds: number;
  /** Ending it wins the fight, the last foe going under before the next turn: what the lantern is left with, or null in it where that is never lit. */
  readonly wins?: { readonly lantern: WickView["won"] };
  /** The Block that comes to you before the first blow does, by what you hold: 39 against 15 was read as a mistake where 4 got through (a new player, 2026-12-28). */
  readonly guards?: number;
  /** The cards of the hand that foes take as it ends, and how: they are marked while there is still time to play them (marked.tsx). */
  readonly takes?: readonly Took[];
};

/** `by`: the sign of what takes it, a foe's own rule. */
export type Took = { readonly card: number; readonly by: "foe-thief" | "foe-buries" };

export const flat = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
export const unseen = (e: GameEvent): boolean => e.e === "shuffled" || (e.e === "cardMoved" && (e.from === "unseen" || e.to === "revealed"));

/** What the lantern is left with after a fight that is won, and by the events of the step that won it on what energy. */
export function leftBy({ lit, last, gave = 0, healed = 0 }: Lantern, events: readonly GameEvent[] = []): WickView["won"] {
  const on = events.flatMap((e) => (e.e === "mech" && e.by === "wick" && e.ev === "after" ? [e.n] : [])).at(-1);
  return last === null ? null : { lit, last, pays: 0, gave, heals: healed, ...(on === undefined ? {} : { on }) };
}

/** The same of a step that wins the fight, and what the dark it leaves would cost: that the run does not keep, and the fight tells it (a new player, 2026-12-28). */
export function wonOf(g: ReturnType<typeof gameForRun>, before: GameState, after: GameState, events: readonly GameEvent[]): WickView["won"] {
  const left = leftBy(lanternOf(after.run), events), fight = observe(g, before).screen, wins = fight.view === "encounter" ? wickOf(fight)?.wins ?? null : null;
  const told = left === null || wins === null ? undefined : [wins.none, wins.one, wins.more].find((w) => w.last === left.last);
  return left === null || told === undefined ? left : { ...told, ...left, pays: told.pays };
}

/** The turn's end, played out. */
function endedOf(g: ReturnType<typeof gameForRun>, state: GameState) {
  const end = legalActions(g, state).find((l) => l.action.t === "endTurn" && l.action.payload === ""), r = end === undefined ? null : step(g, state, end.action);
  return r === null || !r.ok ? null : r;
}

/** The energy your next turn starts with, played out: where that is not what every turn starts with (Owe the Ferryman). Null where the turn's end ends the fight. */
export function nextEnergyOf(state: GameState): number | null {
  const r = endedOf(gameForRun(game, state.run), state);
  return r === null || r.state.screen.screen !== "encounter" || r.state.screen.enc.outcome !== null ? null : r.state.screen.enc.player.energy;
}

export function turnEndOf(state: GameState): TurnEnd | null {
  const g = gameForRun(game, state.run);
  const plan = state.screen.screen === "encounter" && state.screen.enc.outcome === null ? endTurnPlan(g, state, "") : null;
  if (plan === null) return null;
  const r = endedOf(g, state), events = r === null ? [] : flat(r.events), hand = state.screen.screen === "encounter" ? state.screen.enc.piles.hand.map((h) => h.uid as unknown as number) : [];
  // Nothing after a card not seen yet comes up is known.
  const end = events.findIndex(unseen), sure = end < 0 ? events : events.slice(0, end);
  const wins = sure.some((e) => e.e === "encounterEnded" && e.result === "victory");
  const takes = sure.flatMap((e) => (e.e === "mech" && e.by === "foes" && (e.ev === "steals" || e.ev === "buries") && e.about?.card !== undefined ? [{ card: e.about.card as unknown as number, by: e.ev === "steals" ? "foe-thief" as const : "foe-buries" as const }] : [])).filter(({ card }) => hand.includes(card));
  const blow = sure.findIndex((e) => e.e === "hit" && e.target.unit === "player"), guards = sure.slice(0, Math.max(0, blow)).reduce((n, e) => (e.e === "block" && e.unit.unit === "player" && e.delta > 0 ? n + e.delta : n), 0);
  return { lost: plan.lost, falls: plan.falls, hits: plan.afterBlock, bleeds: plan.bleedNext, ...(wins ? { wins: { lantern: wonOf(g, state, r!.state, events) } } : {}), ...(guards > 0 ? { guards } : {}), ...(takes.length === 0 ? {} : { takes }) };
}
