// Mothlight's audio as the audio report reads it (tools/audio/report.ts): the sounds and rules of client/audio/. Its
// music and its sea are drawn in the page, so there is no bed to download, to build or to credit; client/audio/render.ts
// measures them.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import { MIX } from "../../../packages/shell/src/audio/pick.ts";
import type { AudioTable } from "../../../tools/audio/report.ts";
import { take } from "../client/audio/render.ts";
import { SOUNDS } from "../client/audio/table.ts";
import type { SoundName } from "../client/audio/table.ts";

/** "picked": client/audio/cues.ts chooses by the event's own values. */
const CUES: Readonly<Record<GameEvent["e"], "picked" | "silent">> = {
  cardMoved: "picked",
  shuffled: "picked",
  cardGained: "picked",
  cardRemoved: "picked",
  cardUpgraded: "picked",
  hit: "picked",
  hp: "picked",
  block: "picked",
  status: "picked",
  energy: "picked",
  mech: "picked",
  arrived: "picked",
  defeated: "picked",
  intent: "picked",
  encounterStarted: "picked",
  encounterEnded: "picked",
  gold: "picked",
  relic: "picked",
  day: "picked",
  actStarted: "picked",
  runEnded: "picked",
  // What follows each of these is heard, or it has nothing to say.
  handFull: "silent",
  waveIn: "silent",
  turnStarted: "silent",
  triggered: "silent",
  actEnded: "silent",
  ending: "silent",
  leadArrived: "silent",
  leadGone: "silent",
  relicWorn: "silent",
  told: "silent",
  flag: "silent",
  // Parts of the engine this game does not use.
  drunk: "silent",
  spendLimit: "silent",
  piece: "silent",
  pieceRefused: "silent",
  paired: "silent",
  marked: "silent",
  spent: "silent",
  countsTwice: "silent",
  sleepsOn: "silent",
  pinned: "silent",
  pinPaid: "silent",
  hunch: "silent",
  floor: "silent",
  matched: "silent",
  late: "silent",
  placed: "silent",
  unplaced: "silent",
  symbolsLost: "silent",
  held: "silent",
  stepFilled: "silent",
  rewritten: "silent",
  beatOpened: "silent",
  stepWorked: "silent",
  meter: "silent",
  meterFull: "silent",
  favor: "silent",
  stoodUp: "silent",
  keptOut: "silent",
  moved: "silent",
  answered: "silent",
};

export const audio: AudioTable = {
  cues: CUES,
  sounds: SOUNDS,
  beds: [],
  targets: { busPeak: MIX.busPeak, momentaryUnderPeak: MIX.momentaryUnderPeak, bedLufs: {}, truePeak: MIX.truePeak },
  render: async (id, variant) => (await take(SOUNDS[id as SoundName], variant)).data,
  bedDir: null,
  sourceDir: null,
  sourceFile: (b) => b.file,
};
