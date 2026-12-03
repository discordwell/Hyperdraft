// The stage's cue table (SPEC §8.5, §12): what each event does on the stage,
// typed over core's event kinds so a new kind fails to compile until the
// stage writes its cue (null for nothing).

import type { BlockCueTable, EventCueTable } from "../shared/timeline/cue.ts";
import type { StageApp } from "./app.ts";

export type StageCue = (app: StageApp) => void;

export const stageEventCues: EventCueTable<StageCue | null> = {
  cardMoved: (e, d) => (e.from === "hand" && e.to === "resolving" ? (app) => app.playPose(e.card, d.at) : null),
  shuffled: null,
  paired: null,
  handFull: null,
  cardGained: null,
  cardRemoved: null,
  cardUpgraded: null,
  hit: (e, d) => (app) => app.hit(e.target.unit === "player" ? "augie" : e.target.uid, e.amount - e.absorbed > 0, d.at),
  hp: null,
  block: null,
  status: null,
  energy: null,
  drunk: null,
  spendLimit: null,
  arrived: (e, d) => (app) => app.arrive(e.enemy, d.at),
  defeated: (e, d) => (app) => app.defeat(e.enemy, e.how, d.at),
  triggered: null,
  intent: null,
  spent: null,
  hunch: null,
  floor: null,
  placed: null,
  symbolsLost: null,
  survived: null,
  stepFilled: null,
  rewritten: null,
  meter: null,
  meterFull: null,
  encounterStarted: null,
  turnStarted: null,
  heat: null,
  encounterEnded: (e) => (e.result === "loss" ? (app) => app.pose("augie", "hurt") : null),
  gold: null,
  flag: null,
  relic: null,
  day: null,
  leadArrived: null,
  leadGone: null,
  runEnded: null,
};

export const stageBlockCues: BlockCueTable<StageCue | null> = {
  play: (c) => (c.edge === "end" ? (app) => app.pose("augie", "idle") : null),
  trigger: null,
  turnStart: null,
  endTurn: null,
  spend: (c) => (c.edge === "start" ? (app) => app.pose("augie", "book") : (app) => app.pose("augie", "idle")),
  enemyTurn: null,
  enemyAct: (c, d) => (typeof c.actor === "number" ? (app) => (c.edge === "start" ? app.lunge(c.actor as number, d.at) : app.pose(c.actor as number, "idle")) : null),
  sceneAct: null,
  deaths: null,
  caseStep: null,
  encounterStart: null,
  encounterEnd: null,
  day: null,
  reward: null,
  fence: null,
  study: null,
};
