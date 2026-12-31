// What is shown on the way from one page to the next, and of coin, cards, parts and health where no fight is on: a page
// stands until the `cut`, so a `hold` before it is all the time the page has to show where something goes. The fight's cue
// table (beats.tsx) hands these events here and answers everything else itself.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { Beat, Cue, CueTable } from "../../../packages/shell/src/game.ts";
import { part } from "../content/keys.ts";
import { PACE } from "./pace.ts";
import type { Shape, SkateObs } from "./shape.tsx";
import { FIG } from "./shape.tsx";
import { HOLDS } from "./turns.ts";

type EventCue = Extract<Cue<GameEvent>, { readonly t: "event" }>;
type At = Parameters<CueTable<Shape>["beats"]>[1];

/** Her way over the map to a stop, told before anything that is there (a stop may log nothing: a Shop's page only opens). */
export const RIDE = "ride";

/** The stop she is off to, where the page still shows the map she left it on. */
export function offTo(was: SkateObs | null, is: SkateObs | null): string | null {
  if (was === null || is === null || was.run.act !== is.run.act || was.screen.view !== "board") return null;
  const to = is.run.map?.at ?? null;
  return to === (was.run.map?.at ?? null) ? null : to;
}

/** Whether she is off to the boss of the act: that way has a length of its own (turns.ts `GATE`). */
const toGate = (at: At): boolean => {
  const to = offTo(at.before ?? null, at.obs);
  return to !== null && at.obs?.run.map?.stops.find((s) => s.id === to)?.kind === LAST_STOP;
};

/** What a step gives her for her press, where no fight is on, or null: read from the two pages it lies between. */
export function givesHer(was: SkateObs | null, is: SkateObs | null): "card" | "part" | "wheel" | null {
  if (was === null || is === null || was === is || was.screen.view === "encounter") return null;
  if (is.run.relics.length > was.run.relics.length) return is.run.relics.at(-1)?.relic === part("no_brakes") ? "wheel" : "part";
  return is.run.deck.length > was.run.deck.length ? "card" : null;
}

/** Told before what a step gives her, and by itself nothing: a replay can stand still only between two cues (standing.ts). */
const GIVES = "gives";

/** What is told before a step's events. */
export const waysPanels: CueTable<Shape>["panels"] = (step) => (step.action.t === "travel" && offTo(step.before, step.after) !== null ? [RIDE] : givesHer(step.before, step.after) !== null ? [GIVES] : []);

/** What she stands still for with motion off, ms: she is there at once, and it is seen that she is; nothing else moves, so nothing is waited for. */
const STILL = { ride: PACE.way, gate: PACE.way, card: 0, part: 0, wheel: 0 } as const;
const holds = (what: keyof typeof HOLDS, at: At): Beat => ({ beat: "hold", ms: (at.level === "off" ? STILL : HOLDS)[what], press: "ends" });

/** She rides there (ride.tsx), and the page opens as she stops in the ring. */
export const panelBeats = (cue: Extract<Cue<GameEvent>, { readonly t: "panel" }>, at: At): readonly Beat[] =>
  cue.panel !== RIDE ? [] : cue.edge === "start" ? [holds(toGate(at) ? "gate" : "ride", at)] : [{ beat: "cut" }];

/** What of the log is `waysBeats`' wherever it stands, and what is only outside a fight. */
const TURNS = ["day", "encounterStarted", "runEnded"] as const;
const OUTSIDE = ["gold", "cardGained", "relic", "hp", "cardUpgraded"] as const;

/** How long a page stands after its press, for what is seen on it then (closer.tsx): the drum's fire flares and her health fills; the card comes to the middle, turns over and has its light. */
export const STANDS = { rest: 700, fix: PACE.short + PACE.flip + PACE.spin } as const;

/** Whether she is at a Rest and has not patched herself up or fixed a card there yet. */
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
      return [{ beat: "cut" }];
    // A run that ends with its fight has had the cut with that.
    case "runEnded":
      return at.before?.screen.view === "encounter" ? [] : [{ beat: "cut" }];
    // On its way to the deck, or to its place on the bar (takings.tsx).
    case "cardGained":
      return [holds("card", at)];
    case "relic":
      return [holds(e.relic === part("no_brakes") ? "wheel" : "part", at)];
    case "hp":
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: FIG.hero, amount: e.delta }, ...(atRest(at) ? [{ beat: "hold", ms: STANDS.rest, press: "ends" } as const] : [])] : [];
    case "cardUpgraded":
      return at.before?.screen.view === "study" ? [{ beat: "hold", ms: STANDS.fix, press: "ends" }] : [];
    default:
      return [];
  }
}
