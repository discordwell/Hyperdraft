// The rows of SPEC §8.5's event table, as ids, and the row each event a replay
// delivers falls in, so the e2e runs can say which of the spec's cues they saw
// play and which never did (`__yard.cues()`).

import type { BlockKind, GameEvent, GameEventKind } from "@yard/core";

/** Every row of §8.5: an event kind, or a kind and the case its row names. */
export const CUE_ROWS = [
  "cardMoved:draw",
  "cardMoved:play",
  "cardMoved:resolve-discard",
  "cardMoved:exhaust",
  "cardMoved:pin",
  "cardMoved:spend-gather",
  "cardMoved:end-gather",
  "cardMoved:topdeck",
  "cardMoved:reveal",
  "cardMoved:place",
  "cardMoved:create",
  "cardMoved:gone",
  "cardMoved:other",
  "shuffled",
  "paired",
  "marked",
  "handFull",
  "mech",
  "cardGained",
  "cardRemoved",
  "cardUpgraded",
  "favor",
  "hit",
  "hp:damage",
  "hp:bleeding",
  "hp:heal",
  "block",
  "status",
  "energy",
  "drunk",
  "spendLimit",
  "arrived",
  "waveIn",
  "beatOpened",
  "stepWorked",
  "defeated:killed",
  "defeated:fled",
  "stoodUp",
  "keptOut",
  "moved",
  "triggered",
  "intent",
  "spent",
  "hunch",
  "floor",
  "placed",
  "unplaced",
  "symbolsLost",
  "held",
  "stepFilled",
  "rewritten",
  "meter",
  "meterFull",
  "encounterStarted",
  "turnStarted",
  "encounterEnded:victory",
  "encounterEnded:loss",
  "gold",
  "flag",
  "relic",
  "day",
  "leadArrived",
  "leadGone:followed",
  "leadGone:vanish",
  "leadGone:sour",
  "leadGone:consequence",
  "leadGone:closedRoute",
  "leadGone:pushedOut",
  "runEnded:won",
  "runEnded:lost",
] as const;

export type CueRow = (typeof CUE_ROWS)[number];

function cardMovedRow(e: Extract<GameEvent, { e: "cardMoved" }>, within: readonly BlockKind[]): CueRow {
  const { from, to } = e;
  if (to === "hand" && (from === "unseen" || from === "window" || from === "taken")) return "cardMoved:draw";
  if (to === "taken") return "cardMoved:topdeck";
  if (from === "hand" && to === "resolving") return "cardMoved:play";
  if (from === "resolving" && to === "discard") return "cardMoved:resolve-discard";
  if (to === "exhausted") return "cardMoved:exhaust";
  if (from === "resolving" && to === "habits") return "cardMoved:pin";
  if (from === "hand" && to === "discard") return within.includes("spend") ? "cardMoved:spend-gather" : "cardMoved:end-gather";
  if (from === "hand" && (to === "window" || to === "unseen")) return "cardMoved:topdeck";
  if (from === "unseen" && to === "revealed") return "cardMoved:reveal";
  if (from === "revealed" && (to === "window" || to === "discard")) return "cardMoved:place";
  if (from === "deck") return "cardMoved:create";
  if (to === "gone") return "cardMoved:gone";
  return "cardMoved:other";
}

const ROW_OF: { readonly [K in GameEventKind]: (e: Extract<GameEvent, { e: K }>, within: readonly BlockKind[]) => CueRow } = {
  cardMoved: cardMovedRow,
  shuffled: () => "shuffled",
  paired: () => "paired",
  marked: () => "marked",
  handFull: () => "handFull",
  mech: () => "mech",
  cardGained: () => "cardGained",
  cardRemoved: () => "cardRemoved",
  cardUpgraded: () => "cardUpgraded",
  favor: () => "favor",
  hit: () => "hit",
  hp: (e) => (e.cause === "late" ? "hp:bleeding" : `hp:${e.cause}`),
  block: () => "block",
  status: () => "status",
  energy: () => "energy",
  drunk: () => "drunk",
  spendLimit: () => "spendLimit",
  arrived: () => "arrived",
  waveIn: () => "waveIn",
  beatOpened: () => "beatOpened",
  stepWorked: () => "stepWorked",
  defeated: (e) => `defeated:${e.how}`,
  stoodUp: () => "stoodUp",
  keptOut: () => "keptOut",
  moved: () => "moved",
  triggered: () => "triggered",
  intent: () => "intent",
  spent: () => "spent",
  answered: () => "spent",
  pinned: () => "status",
  pinPaid: () => "hunch",
  sleepsOn: () => "spendLimit",
  countsTwice: () => "spendLimit",
  hunch: () => "hunch",
  floor: () => "floor",
  matched: () => "floor",
  late: () => "hp:damage",
  placed: () => "placed",
  unplaced: () => "unplaced",
  symbolsLost: () => "symbolsLost",
  held: () => "held",
  stepFilled: () => "stepFilled",
  rewritten: () => "rewritten",
  meter: () => "meter",
  meterFull: () => "meterFull",
  encounterStarted: () => "encounterStarted",
  turnStarted: () => "turnStarted",
  encounterEnded: (e) => `encounterEnded:${e.result}`,
  gold: () => "gold",
  flag: () => "flag",
  // Acts 2 and 3 (the gameplay side's smallest edit for a contract change, loops/README.md): new events with no cue
  // until the screen gives them one (notes/acts-client-asks.md).
  actEnded: () => "day",
  actStarted: () => "day",
  told: () => "flag",
  ending: () => "flag",
  relic: () => "relic",
  piece: () => "relic",
  pieceRefused: () => "gold",
  relicWorn: () => "relic",
  day: () => "day",
  leadArrived: () => "leadArrived",
  leadGone: (e) => `leadGone:${e.why}` as CueRow,
  runEnded: (e) => `runEnded:${e.result}`,
};

/** The §8.5 row an event's cue falls in. */
export function cueRow(e: GameEvent, within: readonly BlockKind[]): CueRow {
  return (ROW_OF[e.e] as (e: GameEvent, within: readonly BlockKind[]) => CueRow)(e, within);
}
