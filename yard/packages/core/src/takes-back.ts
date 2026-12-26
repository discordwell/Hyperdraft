// Whether undo may take a step back: one that showed nothing a player could not know before it. The owner, 2026-12-24:
// "It should also let you undo shopping decisions and choices when you haven't moved on yet".

import type { Action } from "./actions.ts";
import { publicSample } from "./engine/public-sample.ts";
import { step } from "./engine/step.ts";
import type { GameEvent, LogEntry } from "./events.ts";
import type { CardUid } from "./ids.ts";
import { seed } from "./ids.ts";
import { isPlayAct } from "./mechanic.ts";
import { observe } from "./observe.ts";
import type { Game } from "./rules.ts";
import type { GameState } from "./state.ts";

/** In a fight: a play, an answer, a choice of cards. An end of turn is none, whatever it shows. */
const IN_FIGHT: ReadonlySet<Action["t"]> = new Set(["play", "answer", "chooseCard", "chooseStep", "doneChoosing"]);

/** Whether a move somebody now shows stood on the page before it: his again, the one beside his first, or the blow the held card named (events.ts). A preview asks this too. */
export const moveTold = (e: Extract<GameEvent, { readonly e: "intent" }>): boolean => e.again === true || e.second === true || e.goaded === true;

/** Whether an event of a fight shows something that was hidden before it. `named`: the card the step itself names, which its list showed him before (engine/pick.ts): that it comes out of the draw pile is no news. */
export function reveals(e: GameEvent, named: CardUid | null = null): boolean {
  switch (e.e) {
    case "cardMoved":
      return (e.from === "unseen" && e.card !== named) || e.to === "revealed";
    case "mech":
      return e.about?.news === true;
    // A move lost shows nothing that was not on the screen.
    case "intent":
      return !e.hesitate && !moveTold(e);
    case "shuffled":
    case "arrived":
    case "turnStarted":
    case "encounterEnded":
    case "runEnded":
      return true;
    default:
      return false;
  }
}

const any = (log: readonly LogEntry[], test: (e: GameEvent) => boolean): boolean => log.some((x) => ("block" in x ? any(x.children, test) : test(x)));

/** On to the next stop: a map may hold one it does not name (run/map.ts), and what was chosen at the last one is settled. */
const SETS_OUT: ReadonlySet<Action["t"]> = new Set(["travel", "follow", "walkBeat"]);

/** What the rewards' page offers next was drawn with the first of it, and is told only as that is chosen: the page showed one offer (observe.ts), so the next is new. */
function offersNext(before: GameState, after: GameState): boolean {
  if (before.screen.screen !== "reward" || after.screen.screen !== "reward") return false;
  const known = new Set((before.screen.queue[0]?.options ?? []).map((x) => JSON.stringify(x)));
  return (after.screen.queue[0]?.options ?? []).some((x) => !known.has(JSON.stringify(x)));
}

/** How many ways the hidden things are drawn anew. A choice that tosses a coin comes out the same in all of them once in 256 times. */
const WAYS = 8;

/** What of a page is another on the page after it, each place with what stands there then. */
function changes(a: unknown, b: unknown, at = ""): readonly string[] {
  if (a === b) return [];
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return [`${at}=${JSON.stringify(b)}`];
  const [x, y] = [a as Readonly<Record<string, unknown>>, b as Readonly<Record<string, unknown>>];
  return [...new Set([...Object.keys(x), ...Object.keys(y)])].flatMap((k) => changes(x[k], y[k], `${at}.${k}`));
}

/**
 * `before`: the state the step was taken from; `log`: what it did. In a fight its events say it. Outside one the same step
 * is taken on copies whose hidden parts are drawn anew: where it changes the page alike on every copy, it showed nothing.
 * It is the change that counts, for a copy may draw anew what the page named already, as an event on the map ahead; and a
 * copy on which the step cannot be taken says nothing (last-train's pick-ups on Hard, 2026-12-24: none could be undone). So a purchase, a card taken, a rest and a shop that is left can be taken back in every game, and so can an
 * event's choice that rolls nothing; one that rolls stands, and so does setting out for the next stop.
 * What it can't tell: a shown number that is worked out of a hidden roll is another on each copy, so a choice that changes
 * it stands. Whoever shows such a number keeps the number, not the roll (Harrow's blows on the map, 2026-12-24).
 */
export function takesBack(game: Game, before: GameState, action: Action, log: readonly LogEntry[]): boolean {
  const named = action.t === "chooseCard" ? action.card : null, news = (e: GameEvent): boolean => reveals(e, named);
  if (before.screen.screen === "encounter") return (IN_FIGHT.has(action.t) || isPlayAct(game, action)) && !any(log, news);
  if (SETS_OUT.has(action.t) || any(log, news)) return false;
  let first: string | null = null;
  for (let way = 1; way <= WAYS; way++) {
    const copy = publicSample(game, before, seed(way));
    const r = step(game, copy, action);
    if (!r.ok) continue;
    if (offersNext(before, r.state)) return false;
    const seen = changes(observe(game, copy), observe(game, r.state)).join("\n");
    if (first !== null && seen !== first) return false;
    first = seen;
  }
  return first !== null;
}
