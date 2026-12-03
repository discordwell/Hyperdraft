// The encounter UI's cue table (SPEC §12): the DOM side of encounter events.
// The skeleton redraws from the presented View on every cue; the encounter
// builder hangs flights, stamps and pops on these entries.

import type { EventCueTable } from "../shared/timeline/cue.ts";

/** A DOM effect: an id the effects overlay plays, with its target element's selector. */
export type DomCue = { readonly effect: string; readonly target: string };

export const encounterCues: EventCueTable<DomCue | null> = {
  cardMoved: null,
  shuffled: null,
  paired: null,
  handFull: () => ({ effect: "hand-full", target: "[data-pile=draw]" }),
  cardGained: null,
  cardRemoved: null,
  cardUpgraded: null,
  hit: (e) => ({ effect: "pop", target: e.target.unit === "player" ? "[data-region=player-plate]" : `[data-enemy-uid="${e.target.uid}"]` }),
  hp: null,
  block: null,
  status: null,
  energy: null,
  drunk: null,
  spendLimit: null,
  arrived: null,
  defeated: null,
  triggered: null,
  intent: null,
  spent: null,
  hunch: () => ({ effect: "stamp", target: "[data-region=clip]" }),
  floor: () => ({ effect: "stamp", target: "[data-region=clip]" }),
  placed: (e) => ({ effect: "glyph-flight", target: `[data-step-key="${e.step}"]` }),
  symbolsLost: null,
  survived: null,
  stepFilled: (e) => ({ effect: "stamp", target: `[data-step-key="${e.step}"]` }),
  rewritten: (e) => ({ effect: "retype", target: `[data-step-key="${e.step}"]` }),
  meter: null,
  meterFull: () => ({ effect: "banner", target: "[data-region=case-band]" }),
  encounterStarted: null,
  turnStarted: null,
  heat: null,
  encounterEnded: () => ({ effect: "stamp", target: "[data-region=case-band]" }),
  gold: null,
  flag: null,
  relic: null,
  day: null,
  leadArrived: null,
  leadGone: null,
  runEnded: null,
};
