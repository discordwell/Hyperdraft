// What is shown on the way from one page to the next, and of coin, cards, parts and health where no fight is on: a page
// stands until the `cut`, so a `hold` before it is all the time the page has to show where something goes. The fight's cue
// table (beats.tsx) hands these events here and answers everything else itself.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, Cue, CueTable } from "../../../packages/shell/src/game.ts";
import { PACE } from "./pace.ts";
import type { Shape } from "./shape.tsx";
import { FIG } from "./shape.tsx";

type EventCue = Extract<Cue<GameEvent>, { readonly t: "event" }>;
type At = Parameters<CueTable<Shape>["beats"]>[1];

/** What of the log is `waysBeats`' wherever it stands, and what is only outside a fight. */
const TURNS = ["day", "encounterStarted", "runEnded"] as const;
const OUTSIDE = ["gold", "cardGained", "relic", "hp", "cardUpgraded"] as const;

/** How long a page stands after its press, for what is seen on it then (closer.tsx): the hammock takes her and her health fills; the card comes to the middle, turns over and has its light. */
export const STANDS = { rest: 700, fix: PACE.short + PACE.flip + PACE.spin } as const;

/** Whether she is at a Rest and has not gone to sleep or fixed a card there yet. */
const atRest = (at: At): boolean => {
  const { screen, run } = at.before ?? {};
  return screen?.view === "board" && run?.map?.stops.find((s) => s.id === run.map?.at)?.kind === "rest";
};

/** Whether this event is told by `waysBeats`: a page turning, or something of hers that changes while no fight is on. */
export function isWays(cue: EventCue, at: At): boolean {
  if ((TURNS as readonly string[]).includes(cue.event.e)) return true;
  return (OUTSIDE as readonly string[]).includes(cue.event.e) && at.before != null && at.before.screen.view !== "encounter";
}

export function waysBeats(cue: EventCue, at: At): readonly Beat[] {
  const e = cue.event;
  switch (e.e) {
    case "day":
    case "encounterStarted":
    case "runEnded":
      return [{ beat: "cut" }];
    case "hp":
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: FIG.hero, amount: e.delta }, ...(atRest(at) ? [{ beat: "hold", ms: STANDS.rest, press: "ends" } as const] : [])] : [];
    case "cardUpgraded":
      return at.before?.screen.view === "study" ? [{ beat: "hold", ms: STANDS.fix, press: "ends" }] : [];
    default:
      return [];
  }
}
