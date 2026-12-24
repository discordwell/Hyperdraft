// What Undo takes back (SPEC §6.9), kept from the page (client/engine.tsx) so that the wiki's answer about it is played by
// the rule itself (test/questions/skating.ts): in a fight a play that showed nothing (`undoable`), and between fights
// whatever was chosen at a stop until she sets out for the next one (`goesBack`).

import type { Action, GameEvent, GameState, LogEntry, Observation } from "../../../packages/core/src/index.ts";
import { seed } from "../../../packages/core/src/index.ts";

/** Whether any event of a log, inside its blocks too, is one `test` looks for. */
export function walk(entries: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean {
  for (const x of entries) if ("block" in x ? walk(x.children, test) : test(x)) return true;
  return false;
}

/**
 * A play or a hand choice is undoable when its events revealed nothing: no card out of the unseen
 * pile or into `revealed`, no shuffle, no intent, no arrival, no new turn, no end of the fight or the run.
 */
const UNDOABLE: ReadonlySet<Action["t"]> = new Set(["play", "chooseCard", "doneChoosing"]);
function reveals(e: GameEvent): boolean {
  switch (e.e) {
    case "cardMoved":
      return e.from === "unseen" || e.to === "revealed";
    case "shuffled":
    case "intent":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

/** Whether Undo may take this step of a fight back. */
export const undoable = (action: Action, log: readonly LogEntry[]): boolean => UNDOABLE.has(action.t) && !walk(log, reveals);

/** A step between fights: the run it was taken from, what it makes of a run (null where it cannot be taken), and what a run shows. */
export type AtStop = {
  readonly before: GameState;
  readonly take: (from: GameState) => GameState | null;
  readonly shows: (s: GameState) => Pick<Observation, "screen">;
};

/**
 * Whether Undo may take back what was chosen at a stop. The owner, 24 December 2026, for every roguelike: "I would like
 * undo to be *much* more generous in regular mode, basically all the way up to the last act boss! It should also let you
 * undo shopping decisions and choices when you haven't moved on yet". This is its second sentence, on both difficulties: a
 * thing bought, a card or a part taken or left, a rest, a card fixed or taken out, a debt taken on or walked past, and the
 * page left for the map, one after another, until she sets out for the next stop. Only a choice that showed what nobody
 * could know before it stands: something new is offered, or its dice were thrown. It is read off the page and the state,
 * never off a list of actions, so a new kind of stop has it by itself. What is chosen again gives the same as before: a
 * roll is keyed by what it decides (core rng.ts).
 */
export function goesBack(step: AtStop): boolean {
  const after = step.take(step.before);
  return after !== null && !setOut(step.before, after) && !offersMore(step, after) && !rolled(step, after);
}

/** She has left the stop, or its act, or stands in a fight or at the run's end. */
function setOut(before: GameState, after: GameState): boolean {
  const { screen } = after.screen;
  return screen === "encounter" || screen === "over" || before.run.act !== after.run.act || before.run.map?.at !== after.run.map?.at;
}

/** What is hers and not on offer has a number of its own (`uid`); a god's offer goes by its action's key. */
const NAMED = ["card", "relic", "gives"] as const;
function offered(on: unknown, all = new Set<string>()): ReadonlySet<string> {
  if (Array.isArray(on)) for (const x of on) offered(x, all);
  else if (typeof on === "object" && on !== null && !("uid" in on)) {
    const x = on as Readonly<Record<string, unknown>>;
    for (const k of NAMED) if (typeof x[k] === "string") all.add(`${k}:${x[k]}:${String(x["does"] ?? "")}`);
    for (const [k, y] of Object.entries(x)) {
      if (k === "hub") for (const o of y as readonly { readonly key: string }[]) all.add(o.key);
      else offered(y, all);
    }
  }
  return all;
}

/** What waits under the page of a deck's work, seen before it: the rest of a reward, or a Rest with the gods at it. */
function underWork({ before, shows }: AtStop): unknown {
  const { screen } = before;
  if (screen.screen !== "study") return undefined;
  return screen.then !== undefined ? screen.then.queue[0] : screen.does === undefined ? shows({ ...before, screen: { screen: "board" } }).screen : undefined;
}

/** Something is on offer now that was not: another page of a reward, a god with his blessings. */
function offersMore(step: AtStop, after: GameState): boolean {
  const { before, shows } = step;
  const known = offered([shows(before).screen, underWork(step)]);
  return [...offered(shows(after).screen)].some((x) => !known.has(x));
}

/** So many other seeds: of two ways a die could fall, all of them give the same once in 256. */
const THROWS = 8;
/** Whether the step threw dice: with another seed it ends elsewhere. */
export function rolled({ before, take }: Pick<AtStop, "before" | "take">, after: GameState): boolean {
  const own = before.run.seed;
  const ends = (s: GameState | null): string => JSON.stringify(s === null ? null : { ...s, run: { ...s.run, seed: own } });
  const as = ends(after);
  return Array.from({ length: THROWS }, (_, i) => seed((own ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0)).some((other) => ends(take({ ...before, run: { ...before.run, seed: other } })) !== as);
}
