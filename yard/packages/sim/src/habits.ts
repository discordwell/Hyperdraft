// The bold player (2026-12-22): any player of the sim with three habits of a strong person laid on top, so a game can be
// tuned for the person who plays it. A searching player weighs these three by its own table, and may heal at nearly every
// rest or go round every hard fight. Logged play does the opposite, and the shares below are sized to it:
//
//   rest  at a stop that offers a heal or better cards, it makes cards better (94 of 114 rests)
//   hard  with a hard fight and an easier way both open, it takes the hard fight (93 of 108 forks)
//   gift  it takes every gift with a catch: something good that costs health or leaves something that hurts
//
// The habits pick nothing themselves. At those three decisions they take the other side out of the legal actions, and
// the player under them chooses among what is left by its own lights (which hard fight, which gift), so they sit on any
// player the flags name, `--bot random`, `--route random` and the lookahead's module acts among them. That player's
// rollouts play on without the habits, so its every other decision is its own, state for state. Nothing is rolled.

import type { Game, LegalAction, Observation } from "@yard/core";
import { modulesOf } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import * as runPolicy from "../src/run-policy.ts";

/** The build's own `stopActs`. A build from before it has no act that stands in a rest's place, so there are none to find (this is a kit file, kit.ts). */
const stopActs = (obs: Observation): Observation["legal"] => (runPolicy as { readonly stopActs?: typeof runPolicy.stopActs }).stopActs?.(obs) ?? [];

/** The three decisions the habits are about. */
export type Habit = "rest" | "hard" | "gift";

/**
 * The players `--habits` names: by habit, the share of full health under which the player does the careful thing instead
 * (heals, goes round). At 0 it never does.
 */
export const HABITS = {
  bold: { rest: 0.2, hard: 0.25, gift: 0 },
} as const satisfies Record<string, Readonly<Record<Habit, number>>>;

export type HabitsName = keyof typeof HABITS;

export const isHabits = (s: string): s is HabitsName => Object.hasOwn(HABITS, s);

/** A decision a habit is about, with both its sides open: the bold acts and the careful ones. The screen's other acts are in neither. */
export type Crossing = { readonly habit: Habit; readonly bold: readonly LegalAction[]; readonly careful: readonly LegalAction[] };

/** The decision a habit is about on this screen; null where there is none, or only one side of it is open. */
export function crossingAt(game: Game, obs: Observation): Crossing | null {
  return giftAt(game, obs) ?? restAt(obs) ?? forkAt(game, obs);
}

const crossing = (habit: Habit, bold: readonly LegalAction[], careful: readonly LegalAction[]): Crossing | null => (bold.length > 0 && careful.length > 0 ? { habit, bold, careful } : null);

/**
 * A gift with a catch, and leaving it: a module's act between fights that says it is one (core `HubActs.trap`), or a
 * boss's relic where it may be left (the tier of relics that each come with a price of their own).
 */
function giftAt(game: Game, obs: Observation): Crossing | null {
  const { screen, legal } = obs;
  if (screen.view === "encounter") return null;
  const isTrap = ({ action }: LegalAction) => action.t === "mech" && modulesOf(game).find((m) => m.id === action.id)?.hub?.trap?.(game, action.payload) === true;
  // A module's act answers no choice: what else the screen offers is still there once the gift is taken.
  const act = crossing("gift", legal.filter(isTrap), legal.filter((l) => !isTrap(l)));
  if (act !== null || screen.view !== "reward" || screen.choice.choice !== "bossRelic") return act;
  return crossing("gift", legal.filter((l) => l.action.t === "takeRelic"), legal.filter((l) => l.action.t === "leaveRelic"));
}

/**
 * A stop of the map that offers better cards or a heal, one or the other (core `StopDoes` either): by the chassis's Study,
 * while a card can still be made better, or by a module's acts there (`stopActs`: delve's bunk, a raise or a card burned).
 */
function restAt(obs: Observation): Crossing | null {
  if (obs.screen.view !== "board" || obs.run.map === undefined) return null;
  const offDuty = (what: "rest" | "study") => obs.legal.filter(({ action }) => action.t === "offDuty" && action.what === what);
  const study = obs.run.deck.some((c) => c.type !== "junk" && !c.upgraded) ? offDuty("study") : [];
  return crossing("rest", [...study, ...stopActs(obs)], offDuty("rest"));
}

/** The ways on from a stop of the map: its hard fights (an elite's tier), and its other stops. A stop hidden on purpose shows as no hard fight. */
function forkAt(game: Game, obs: Observation): Crossing | null {
  const kindOf = new Map((obs.run.map?.stops ?? []).map((s) => [s.id, s.kind]));
  const isHard = ({ action }: LegalAction): boolean => {
    const does = action.t === "travel" ? game.content.map?.kinds[kindOf.get(action.stop) ?? ""]?.does : undefined;
    return does?.does === "fight" && does.tier === "elite";
  };
  const ways = obs.legal.filter((l) => l.action.t === "travel");
  return crossing("hard", ways.filter(isHard), ways.filter((l) => !isHard(l)));
}

/** The screen a player with these habits chooses on: at a crossing, one side's acts are not among the legal ones; anywhere else, the screen itself. */
export function withHabits(game: Game, obs: Observation, habits: HabitsName): Observation {
  const at = crossingAt(game, obs);
  if (at === null) return obs;
  const hurt = obs.run.hp < HABITS[habits][at.habit] * obs.run.maxHp;
  const out = new Set(hurt ? at.bold : at.careful);
  return { ...obs, legal: obs.legal.filter((l) => !out.has(l)) };
}

/** `inner` with the habits on top. */
export class HabitBot implements Bot {
  readonly name: string;
  readonly inner: Bot;
  private readonly game: Game;
  private readonly habits: HabitsName;
  constructor(game: Game, inner: Bot, habits: HabitsName) {
    // Two of the three are read off a map's stops: on a board of leads the result would name a player that did not play.
    if (game.content.map === undefined) throw new Error(`--habits ${habits} needs a game whose run is travelled on a map`);
    this.game = game;
    this.inner = inner;
    this.habits = habits;
    this.name = `${inner.name}, ${habits}`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    return this.inner.decide(withHabits(this.game, obs, this.habits), model);
  }
}
