// The run screens' cue table (SPEC §12): the DOM side of run events. The run
// builder hangs the calendar tear, lead arrivals and the receipt count-in on
// these entries.

import type { EventCueTable } from "../shared/timeline/cue.ts";

export type RunCue = { readonly effect: string; readonly target: string };

export const runCues: EventCueTable<RunCue | null> = {
  cardMoved: null,
  shuffled: null,
  paired: null,
  marked: null,
  handFull: null,
  mech: null,
  cardGained: () => ({ effect: "fly-to-deck", target: "[data-region=run-bar]" }),
  cardRemoved: () => ({ effect: "tear", target: "[data-region=run-bar]" }),
  favor: () => ({ effect: "flash", target: "[data-region=favors]" }),
  cardUpgraded: (e) => ({ effect: "stamp-plus", target: `[data-card-uid="${e.card}"]` }),
  hit: null,
  hp: null,
  block: null,
  status: null,
  energy: null,
  drunk: null,
  spendLimit: null,
  arrived: null,
  waveIn: null,
  beatOpened: null,
  stepWorked: null,
  defeated: null,
  stoodUp: null,
  keptOut: null,
  moved: null,
  triggered: (e) => (e.by.src === "relic" ? { effect: "flash", target: `[data-relic-id="${e.by.relic}"]` } : null),
  intent: null,
  spent: null,
  answered: null,
  hunch: null,
  floor: null,
  placed: null,
  unplaced: null,
  symbolsLost: null,
  held: null,
  stepFilled: null,
  rewritten: null,
  meter: null,
  meterFull: null,
  encounterStarted: null,
  turnStarted: null,
  encounterEnded: null,
  gold: () => ({ effect: "count", target: "[data-gold]" }),
  flag: () => ({ effect: "type-line", target: "[data-region=run-bar]" }),
  relic: (e) => ({ effect: "fly-to-shelf", target: `[data-relic-id="${e.relic}"]` }),
  // Rules 190-192 (Her Mark 4c, K4): a piece flies to its slot on the run bar; a refused find's gold counts as gold does.
  piece: (e) => ({ effect: "fly-to-shelf", target: `[data-kit-piece="${e.piece.kind}"]` }),
  pieceRefused: null,
  relicWorn: null,
  day: () => ({ effect: "tear", target: "[data-region=calendar]" }),
  leadArrived: (e) => ({ effect: "pin", target: `[data-lead-id="${e.lead}"]` }),
  leadGone: (e) => ({ effect: e.why, target: `[data-lead-id="${e.lead}"]` }),
  runEnded: null,
  // Acts 2 and 3 (the gameplay side's smallest edit for a contract change, loops/README.md): new events with no cue
  // until the screen gives them one (notes/acts-client-asks.md).
  actEnded: null,
  actStarted: null,
  told: null,
  ending: null,
};
