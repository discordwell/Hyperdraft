// Previews (SPEC §6.4): the client never places a symbol or computes a hit
// itself. A play's preview runs the core's `step` on `publicSample`, which
// redraws every hidden part of the state, and keeps the events before the
// first reveal, so a preview cannot show what the player cannot know. What it
// cuts shows as words ("then draws"). Somebody's new move is left out, and what
// comes after it is not: a card that stops a man and then hits him says its hit.
// Ending the turn is core's own plan (session.ts `plan`, core's endTurnPlan),
// not a preview cut here.

import type { Action, EventBlock, Game, GameEvent, GameState, IfClearedView, LogEntry, Observation, StepKey, StepResult } from "@yard/core";
import { clearedBy, createLog, defeatEnemy, encSim, moveTold, observe, publicSample, seed, settle, step, supposeHidden, waysHidden } from "@yard/core";

export const PREVIEW_SEED = seed(0x5eed_0001);

export type Reveal = "draw" | "scry" | "shuffle" | "intent" | "arrival";

/** Where a preview stops: at something turned up, or where a move nobody sees (Smoked Glasses) would decide what comes. */
export type Cut = Exclude<Reveal, "intent"> | "hiddenMove";

export type Preview = {
  /** The sampled step's events before the first reveal, new moves left out, blocks kept as far as they got. */
  readonly events: readonly EventBlock[];
  /** What it stopped at. */
  readonly cut: Cut | null;
  /** The blocks around the cut event, outermost first, or null when nothing was cut. */
  readonly cutWithin: readonly EventBlock["block"][] | null;
  /** observe() of the sampled result when nothing was cut. A move somebody only took up with it may not be the one he takes up: say nothing of it. */
  readonly obs: Observation | null;
  /**
   * What the whole step did to the case, past any cut (core's clearedBy): the case closing, or who came in. The aim
   * preview's tag reads it on a play that fells the last one standing (ui-v2 D13), so the tag is that play as it lands,
   * a fill after its kill included. It names only what a player may know: types, counts and the way the case closed.
   */
  readonly cleared: IfClearedView | null;
  /**
   * What it puts on the steps, past the cards it draws too, where that hangs on none of them: it comes the same with nothing
   * left to draw. Regression (2026-12-28, a new player in The Tin Derby): The Whole Story's "Fill 3" went on a horse he had
   * not picked, and the page had shown him nothing of it, for the card draws first.
   */
  readonly puts: readonly { readonly step: StepKey; readonly after: number }[];
};

/** What of these events lies on the steps. */
const putsIn = (events: readonly LogEntry[]): Preview["puts"] => [...eventsOf(events)].flatMap(({ e }) => (e.e === "placed" ? [{ step: e.step, after: e.after }] : []));

/** The first of them that both ways have alike. */
const putsBoth = (a: Preview["puts"], b: Preview["puts"]): Preview["puts"] => a.slice(0, a.findIndex((x, i) => x.step !== b[i]?.step || x.after !== b[i]?.after) >>> 0);

/** The sample with no card left to draw. */
function drawnOut(sample: GameState): void {
  if (sample.screen.screen === "encounter") Object.assign(sample.screen.enc.piles, { window: [], unseen: [], discard: [] });
}

/** The reveal an event is, or null (SPEC §6.4's list). */
export function revealOf(e: GameEvent): Reveal | null {
  switch (e.e) {
    case "cardMoved":
      // A scry reveals its cards from the unseen pile too (core scry.ts), so it is told by where they go first.
      if (e.to === "revealed") return "scry";
      if (e.from === "unseen") return "draw";
      return null;
    case "shuffled":
      return "shuffle";
    case "intent":
      // A move that stood on the page already is no news. Regression (played on Hard, 2026-12-24): a card of several hits over a
      // mourner at the Funeral said what its first hit leaves him, for with that one the room's moves change.
      return moveTold(e) ? null : "intent";
    case "arrived":
      // Whom a card calls in it names beforehand, at the door.
      return e.told === true ? null : "arrival";
    default:
      return null;
  }
}

type CutState = { cut: Preview["cut"]; within: readonly EventBlock["block"][] | null };

/** The entries before the first reveal, depth first. */
function cut(entries: readonly LogEntry[], out: CutState, within: readonly EventBlock["block"][]): LogEntry[] {
  const kept: LogEntry[] = [];
  for (const x of entries) {
    if (out.cut !== null) break;
    if ("block" in x) {
      kept.push({ ...x, children: cut(x.children, out, [...within, x.block]) });
    } else {
      const r = revealOf(x);
      // Regression (2026-12-24): Caught Red-Handed+ stops him first, and the page said nothing of the 24 it then deals.
      if (r === "intent") continue;
      if (r !== null) {
        out.cut = r;
        out.within = within;
        break;
      }
      kept.push(x);
    }
  }
  return kept;
}

/**
 * A blow that waits while symbols come off the case (The Murder Weapon) as it is thrown with what is in the fist now: before
 * it is played it shows what it does with none.
 */
export function andThrown(game: Game, r: StepResult): StepResult {
  if (!r.ok || r.state.screen.screen !== "encounter") return r;
  const choice = r.state.screen.enc.pending?.choice;
  if (choice?.choice !== "exhaustFromHand" || choice.steps === undefined) return r;
  const thrown = step(game, r.state, { t: "doneChoosing" });
  return thrown.ok ? { ...thrown, events: [...r.events, ...thrown.events] } : r;
}

/** The entries two ways it could go begin with alike; where they part, the preview stops. */
function alike(a: readonly LogEntry[], b: readonly LogEntry[], out: CutState, within: readonly EventBlock["block"][]): LogEntry[] {
  const kept: LogEntry[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const [x, y] = [a[i], b[i]];
    if (JSON.stringify(x) === JSON.stringify(y)) {
      kept.push(x!);
      continue;
    }
    if (x !== undefined && y !== undefined && "block" in x && "block" in y && x.block === y.block) kept.push({ ...x, children: alike(x.children, y.children, out, [...within, x.block]) });
    else Object.assign(out, { cut: "hiddenMove", within });
    break;
  }
  return kept;
}

/** Runs `action` on a public sample of `state` and keeps what the player may know of the result. Null when the action is not legal. */
export function previewAction(game: Game, state: GameState, action: Action): Preview | null {
  const taken = (hidden: number, bare: boolean): StepResult => {
    const sample = publicSample(game, state, PREVIEW_SEED);
    supposeHidden(game, sample, hidden);
    if (bare) drawnOut(sample);
    return andThrown(game, step(game, sample, action));
  };
  const run = (hidden: number): Preview | null => {
    const r = taken(hidden, false);
    if (!r.ok) return null;
    const out: CutState = { cut: null, within: null };
    const events = cut(r.events, out, []) as EventBlock[];
    const bare = out.cut === "draw" || out.cut === "shuffle" ? taken(hidden, true) : null;
    const puts = bare === null ? putsIn(events) : putsBoth(putsIn(r.events), bare.ok ? putsIn(bare.events) : []);
    return { events, cut: out.cut, cutWithin: out.within, obs: out.cut === null ? observe(game, r.state) : null, cleared: clearedBy(game, [...eventsOf(r.events)].map((x) => x.e)), puts };
  };
  let said = run(0);
  // Regression (2026-12-24): with Smoked Glasses on, Mutual Friend+ said what a blow nobody had seen would leave each of them.
  for (let hidden = 1; said !== null && hidden < waysHidden(game, state); hidden++) {
    const other = run(hidden);
    if (other !== null) said = inBoth(said, other);
  }
  return said;
}

/**
 * How many more symbols each step gets once everybody you have pinned it on is down, were they to fall now (Pin It on Him),
 * with this play made first where there is one: on the steps their fall opens too, and none where it closes the case.
 */
export function pinsOwe(game: Game, state: GameState, action: Extract<Action, { readonly t: "play" }> | null): ReadonlyMap<StepKey, number> {
  const out = new Map<StepKey, number>();
  const copy = publicSample(game, state, PREVIEW_SEED);
  const r = action === null ? null : step(game, copy, action);
  const then = r === null ? copy : r.ok ? r.state : null;
  if (then === null || then.screen.screen !== "encounter") return out;
  const es = encSim({ game, state: then, log: createLog(true) });
  es.log.open("play", "");
  for (const { uid } of es.enc.enemies.filter((e) => e.pinned !== undefined)) {
    if (es.enc.outcome !== null) break;
    defeatEnemy(es, uid, "killed");
    settle(es);
  }
  es.log.close();
  let paid = false;
  for (const { e } of eventsOf(es.log.take())) {
    if (e.e === "pinPaid") paid = true;
    else if (e.e === "defeated") paid = false;
    else if (paid && e.e === "placed" && !e.optional) out.set(e.step, (out.get(e.step) ?? 0) + e.n);
  }
  return out;
}

/** What two ways it could go let the page say. */
function inBoth(a: Preview, b: Preview): Preview {
  const out: CutState = { cut: a.cut, within: a.cutWithin };
  const events = alike(a.events, b.events, out, []) as EventBlock[];
  return { events, cut: out.cut, cutWithin: out.within, obs: out.cut === "hiddenMove" ? null : a.obs, cleared: JSON.stringify(a.cleared) === JSON.stringify(b.cleared) ? a.cleared : null, puts: putsBoth(a.puts, b.puts) };
}

export function* eventsOf(entries: readonly LogEntry[], within: readonly EventBlock["block"][] = []): Generator<{ readonly e: GameEvent; readonly within: readonly EventBlock["block"][] }> {
  for (const x of entries) {
    if ("block" in x) yield* eventsOf(x.children, [...within, x.block]);
    else yield { e: x, within };
  }
}
