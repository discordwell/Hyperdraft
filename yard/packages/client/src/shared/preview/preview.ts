// Previews (SPEC §6.4): the client never places a symbol or computes a hit
// itself. A play's preview runs the core's `step` on `publicSample`, which
// redraws every hidden part of the state, and keeps the events before the
// first reveal, so a preview cannot show what the player cannot know. What it
// cuts shows as words ("then draws"). Ending the turn is core's own plan
// (session.ts `plan`, core's endTurnPlan), not a preview cut here.

import type { Action, EventBlock, Game, GameEvent, GameState, LogEntry, Observation } from "@yard/core";
import { observe, publicSample, seed, step } from "@yard/core";

export const PREVIEW_SEED = seed(0x5eed_0001);

/** What a preview stopped at. */
export type Reveal = "draw" | "scry" | "shuffle" | "intent" | "arrival";

export type Preview = {
  /** The sampled step's events before the first reveal, blocks kept as far as they got. */
  readonly events: readonly EventBlock[];
  readonly cut: Reveal | null;
  /** The blocks around the cut event, outermost first, or null when nothing was cut. */
  readonly cutWithin: readonly EventBlock["block"][] | null;
  /** observe() of the sampled result when nothing was cut. */
  readonly obs: Observation | null;
};

/** The reveal an event is, or null (SPEC §6.4's list). */
export function revealOf(e: GameEvent): Reveal | null {
  switch (e.e) {
    case "cardMoved":
      if (e.from === "unseen") return "draw";
      if (e.to === "revealed") return "scry";
      return null;
    case "shuffled":
      return "shuffle";
    case "intent":
      return "intent";
    case "arrived":
      return "arrival";
    default:
      return null;
  }
}

type CutState = { cut: Reveal | null; within: readonly EventBlock["block"][] | null };

/** The entries before the first reveal, depth first. */
function cut(entries: readonly LogEntry[], out: CutState, within: readonly EventBlock["block"][]): LogEntry[] {
  const kept: LogEntry[] = [];
  for (const x of entries) {
    if (out.cut !== null) break;
    if ("block" in x) {
      kept.push({ ...x, children: cut(x.children, out, [...within, x.block]) });
    } else {
      const r = revealOf(x);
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

/** Runs `action` on a public sample of `state` and keeps what the player may know of the result. Null when the action is not legal. */
export function previewAction(game: Game, state: GameState, action: Action): Preview | null {
  const sample = publicSample(game, state, PREVIEW_SEED);
  const r = step(game, sample, action);
  if (!r.ok) return null;
  const out: CutState = { cut: null, within: null };
  const events = cut(r.events, out, []) as EventBlock[];
  return { events, cut: out.cut, cutWithin: out.within, obs: out.cut === null ? observe(game, r.state) : null };
}

export function* eventsOf(entries: readonly LogEntry[], within: readonly EventBlock["block"][] = []): Generator<{ readonly e: GameEvent; readonly within: readonly EventBlock["block"][] }> {
  for (const x of entries) {
    if ("block" in x) yield* eventsOf(x.children, [...within, x.block]);
    else yield { e: x, within };
  }
}

/** Rest's heal from a sampled Rest step (SPEC §6.4): the first heal, or null at full HP. */
export function restHeal(p: Preview): { readonly heal: number; readonly after: number } | null {
  for (const { e } of eventsOf(p.events)) if (e.e === "hp" && e.unit.unit === "player" && e.cause === "heal") return { heal: e.delta, after: e.after };
  return null;
}
