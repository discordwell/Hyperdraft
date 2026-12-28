// The stage's cue table (SPEC §8.4, §8.5, §12): what each event and block does
// on the stage, typed over core's kinds so a new kind fails to compile until
// the stage writes its cue (null for nothing). Each entry returns the beat to
// schedule; `t` is the cue's start and `dur` its window, both in stage ms.

import type { UnitRef } from "@yard/core";
import type { BlockCueTable, Delivered, EventCueTable, MarkCueTable } from "../shared/timeline/cue.ts";
import type { Blow } from "../shared/timeline/blows.ts";
import { weighs } from "../shared/timeline/blows.ts";
import { SHIELD_FLIGHT, STAMP, homecomings } from "../shared/timeline/durations.ts";
import type { Director, Who } from "./director.ts";
import { STOPS } from "./stops.ts";

export type StageCue = (dir: Director, t: number, dur: number) => void;

function unit(u: UnitRef): Who {
  return u.unit === "player" ? "augie" : u.uid;
}

/** Who throws a hit: the acting enemy in its act (§8.3); Augie whatever is his, a Habit's and a keepsake's too, where he can be there for it. */
function attackerOf(dir: Director, attack: boolean, on: Who, d: Delivered): Who | null {
  if (d.cue.t !== "event") return null;
  if (d.cue.blow?.by === "you") return attack || dir.strikes(on) ? "augie" : null;
  return d.cue.blow?.by === "actor" && typeof d.cue.actor === "number" ? d.cue.actor : null;
}

/** What a hit, or what a boss sinks to, comes to. */
const blowOf = (d: Delivered): Blow | undefined => (d.cue.t === "event" ? d.cue.blow : undefined);

export const stageEventCues: EventCueTable<StageCue | null> = {
  // A card leaving the hand to resolve: Augie takes its pose (§8.2). Card flights are the effects overlay's.
  cardMoved: (e) => {
    const { by, card } = e;
    if (e.to === "taken" && by !== undefined) return (dir, t, dur) => dir.takesCard(by, t, dur);
    return e.from === "hand" && e.to === "resolving" ? (dir, t) => dir.playCard(card, t) : null;
  },
  shuffled: null,
  mech: null,
  paired: null,
  marked: null,
  handFull: null,
  cardGained: null,
  cardRemoved: null,
  favor: null,
  cardUpgraded: null,
  hit: (e, d) => (dir, t, dur) => dir.hit(unit(e.target), weighs(e, blowOf(d)), e.absorbed, attackerOf(dir, e.attack, unit(e.target), d), t, dur, blowOf(d)?.fells ?? null),
  hp: (e, d) => (dir, t, dur) => {
    // What a boss sinks to is Augie's last blow on him.
    const blow = blowOf(d);
    if (blow !== undefined) dir.hit(unit(e.unit), weighs(e), 0, attackerOf(dir, false, unit(e.unit), d), t, dur, blow.fells);
    dir.hp(unit(e.unit), e.cause === "late" ? "bleeding" : e.cause, e.after, t, e.by?.src === "step");
  },
  block: (e) => (dir, t) => dir.block(unit(e.unit), e.delta, e.from === undefined ? t : t + SHIELD_FLIGHT),
  status: (e) => (e.delta > 0 ? (dir, t) => dir.status(unit(e.unit), e.status, e.delta, t) : null),
  energy: null,
  drunk: null,
  spendLimit: null,
  // An enemy walks in from where it comes in: its wave's spot or way, the room's own spot (the drain), else the right edge.
  arrived: (e) => (dir, t) => dir.arrive(e.enemy, e.from, t),
  // A wave walks in from where it waited or its way in (ui-v2 section 9); a beat that moves the picture cuts to it.
  waveIn: (e) => (dir, t) => dir.waveIn(e.wave, t),
  beatOpened: (e) => (dir, t) => dir.beatOpened(e.place, t),
  stepWorked: null,
  defeated: (e, d) => (dir, t) => dir.defeat(e.enemy, e.how, t, e.up !== undefined, d.cue.t === "event" && d.cue.blow?.fells === "last"),
  keptOut: null,
  stoodUp: (e) => (dir, t) => dir.standUp(e.enemy, t),
  moved: null,
  // A relic or Habit flashes on the shelf or the rail; an enemy's trigger twitches its figure.
  triggered: (e) => {
    if (e.by.src !== "enemy") return null;
    const enemy = e.by.enemy;
    return (dir, t) => dir.triggered(enemy, t);
  },
  intent: null,
  spent: () => (dir, t) => dir.spent(t),
  answered: (e) => (e.card === null ? null : (dir, t) => dir.answered(t)),
  pinned: null,
  pinPaid: null,
  sleepsOn: null,
  countsTwice: null,
  hunch: null,
  floor: null,
  matched: null,
  late: null,
  // He sets out for the step as its first symbol leaves (encounter/model.ts `augieOf`), and works as each comes home.
  placed: (e) => (e.optional ? null : (dir, t, dur) => dir.placed(homecomings(e.n, dur).map((x) => t + x.home), e.after)),
  unplaced: null,
  symbolsLost: null,
  held: null,
  stepFilled: (e) => (e.optional || e.lost === true ? null : (dir, t) => dir.stamped(t + STAMP, STOPS[e.step] === "aboard")),
  rewritten: null,
  meter: null,
  meterFull: null,
  encounterStarted: null,
  turnStarted: null,
  encounterEnded: (e) => (dir, t) => dir.encounterEnded(e.result, t),
  gold: null,
  flag: null,
  // Acts 2 and 3 (the gameplay side's smallest edit for a contract change, loops/README.md): new events with no cue
  // until the screen gives them one (notes/acts-client-asks.md).
  actEnded: null,
  actStarted: null,
  told: null,
  ending: null,
  relic: null,
  piece: null,
  pieceRefused: null,
  relicWorn: null,
  day: null,
  leadArrived: null,
  leadGone: null,
  runEnded: null,
};

export const stageBlockCues: BlockCueTable<StageCue | null> = {
  play: (c) => (c.edge === "end" ? (dir, t) => dir.playEnd(t) : null),
  trigger: null,
  // The player's turn: the lamp comes back to Augie.
  turnStart: (c) => (c.edge === "start" ? (dir, t) => dir.turnStart(t) : null),
  endTurn: null,
  spend: (c) => (c.edge === "end" ? (dir, t) => dir.spendEnd(t) : null),
  enemyTurn: (c) => (c.edge === "start" ? (dir, t) => dir.enemyTurn(t) : null),
  enemyAct: (c) => {
    const actor = c.actor;
    if (typeof actor !== "number") return null;
    return c.edge === "start" ? (dir, t) => dir.actStart(actor, t) : (dir, t) => dir.actEnd(actor, t);
  },
  sceneAct: (c) => (c.edge === "start" ? (dir, t) => dir.sceneAct(t) : null),
  deaths: null,
  caseStep: null,
  encounterStart: null,
  encounterEnd: null,
  day: null,
  reward: null,
  fence: null,
  study: null,
};

/** A miss (rule 167) is the interface's to show (encounter/cues.ts); it moves no figure: the hit never lands. */
export const stageMarkCues: MarkCueTable<StageCue | null> = {
  missed: null,
};
