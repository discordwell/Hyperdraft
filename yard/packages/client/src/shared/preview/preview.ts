// Previews (SPEC §6.4): the client never places a symbol or computes a hit
// itself. A play's preview runs the core's `step` on `publicSample`, which
// redraws every hidden part of the state, and keeps the events before the
// first reveal, so a preview cannot show what the player cannot know. What it
// cuts shows as words ("then draws"). Somebody's new move is left out, and what
// comes after it is not: a card that stops a man and then hits him says its hit.
// Ending the turn is core's own plan (session.ts `plan`, core's endTurnPlan),
// not a preview cut here.

import type { Action, CardUid, DrinkingView, EncounterView, EventBlock, Game, GameEvent, GameState, IfClearedView, LogEntry, Observation } from "@yard/core";
import { clearedBy, observe, publicSample, seed, step } from "@yard/core";

export const PREVIEW_SEED = seed(0x5eed_0001);

export type Reveal = "draw" | "scry" | "shuffle" | "intent" | "arrival";

/** Energy, Block, Drunk and the spend limit as a play leaves them, and the next turn's Drunk (rule 172). */
export type Left = Pick<EncounterView, "energy" | "block" | "drunk" | "spendLimit"> & { readonly next: DrinkingView["next"] };

export type Preview = {
  /** The sampled step's events before the first reveal, new moves left out, blocks kept as far as they got. */
  readonly events: readonly EventBlock[];
  /** What it stopped at. */
  readonly cut: Exclude<Reveal, "intent"> | null;
  /** The blocks around the cut event, outermost first, or null when nothing was cut. */
  readonly cutWithin: readonly EventBlock["block"][] | null;
  /** What is left for the turn when nothing was cut and the fight goes on. */
  readonly left: Left | null;
  /**
   * What the whole step did to the case, past any cut (core's clearedBy): the case closing, or who came in. The aim
   * preview's tag reads it on a play that fells the last one standing (ui-v2 D13), so the tag is that play as it lands,
   * a fill after its kill included. It names only what a player may know: types, counts and the way the case closed.
   */
  readonly cleared: IfClearedView | null;
  /** The card the case makes better for good as the step closes it (a kind of lead's: core run/off-duty.ts `betteredByClose`), or null. */
  readonly betters: CardUid | null;
};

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
      return e.second === true || e.again === true ? null : "intent";
    case "arrived":
      return "arrival";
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

/** The card made better by a close among these events, its last pay: what upgrades one in the fight itself is no case's doing. */
export function betteredIn(events: readonly LogEntry[]): CardUid | null {
  for (const { e, within } of eventsOf(events as readonly EventBlock[])) if (e.e === "cardUpgraded" && within.includes("encounterEnd")) return e.card;
  return null;
}

function leftIn({ screen }: Observation): Left | null {
  if (screen.view !== "encounter") return null;
  const { energy, block, drunk, spendLimit, drinking } = screen;
  return { energy, block, drunk, spendLimit, next: drinking.next };
}

/** Runs `action` on a public sample of `state` and keeps what the player may know of the result. Null when the action is not legal. */
export function previewAction(game: Game, state: GameState, action: Action): Preview | null {
  const sample = publicSample(game, state, PREVIEW_SEED);
  const r = step(game, sample, action);
  if (!r.ok) return null;
  const out: CutState = { cut: null, within: null };
  const events = cut(r.events, out, []) as EventBlock[];
  return { events, cut: out.cut, cutWithin: out.within, left: out.cut === null ? leftIn(observe(game, r.state)) : null, cleared: clearedBy(game, [...eventsOf(r.events)].map((x) => x.e)), betters: betteredIn(r.events) };
}

export function* eventsOf(entries: readonly LogEntry[], within: readonly EventBlock["block"][] = []): Generator<{ readonly e: GameEvent; readonly within: readonly EventBlock["block"][] }> {
  for (const x of entries) {
    if ("block" in x) yield* eventsOf(x.children, [...within, x.block]);
    else yield { e: x, within };
  }
}
