// Audio's cue table (SPEC §8.5, §8.7): the sound each event makes, typed over
// core's event kinds, so a new kind fails to compile until it has a sound or
// "silent". The cue ids name the patches scripts/render-sfx.ts renders.

import type { GameEvent, GameEventKind } from "@yard/core";
import type { EventOf } from "../shared/timeline/cue.ts";

export type SoundId =
  | "card.draw" | "card.play" | "card.discard" | "card.gather" | "card.exhaust" | "card.pin" | "card.pair" | "card.tap" | "card.flick"
  | "card.shuffle" | "card.slap" | "card.slide" | "card.rip" | "hit.attack" | "hit.other" | "hit.blocked" | "block.gain"
  | "status.grit" | "status.exposed" | "status.shaken" | "status.bleed" | "heal" | "energy.gain" | "drink.pour"
  | "ui.drawer" | "ui.lock" | "ui.thud" | "ui.stamp" | "step.foot" | "step.scurry" | "step.away" | "body.fall"
  | "relic.tick" | "relic.set" | "paper.flick" | "paper.tear" | "paper.crumple" | "case.open" | "case.place" | "case.hunch"
  | "case.floor" | "case.lost" | "case.stamp" | "case.typewriter" | "case.sting" | "case.closed" | "pen.scratch" | "pencil.scratch"
  | "clock.tick" | "clock.toll" | "heat.whistle" | "coins" | "run.lost" | "run.won";

/** A sound for an event: its id, and a gain multiplier (louder with a hit's amount). */
export type SoundCue = { readonly id: SoundId; readonly gain?: number };

type Pick<K extends GameEventKind> = (e: EventOf<K>, within: readonly string[]) => SoundCue | null;

const s = (id: SoundId, gain?: number): SoundCue => (gain === undefined ? { id } : { id, gain });

export const soundCues: { readonly [K in GameEventKind]: Pick<K> | "silent" } = {
  cardMoved: (e, within) => {
    if (e.to === "hand" && (e.from === "unseen" || e.from === "window")) return s("card.draw");
    if (e.from === "hand" && e.to === "resolving") return s("card.play");
    if (e.to === "exhausted") return s("card.exhaust");
    if (e.from === "resolving" && e.to === "habits") return s("card.pin");
    if (e.from === "hand" && e.to === "discard") return s("card.gather");
    if (e.to === "revealed") return s("card.flick");
    if (e.from === "revealed" || e.to === "window" || e.to === "unseen") return s("card.tap");
    if (e.to === "gone") return null;
    if (e.from === "deck") return within.includes("enemyAct") || within.includes("sceneAct") ? s("card.slap") : s("card.draw");
    return s("card.discard");
  },
  shuffled: () => s("card.shuffle"),
  paired: () => s("card.pair"),
  handFull: () => s("ui.thud"),
  cardGained: () => s("card.slide"),
  cardRemoved: () => s("card.rip"),
  cardUpgraded: () => s("ui.stamp"),
  hit: (e) => (e.absorbed >= e.amount ? s("hit.blocked") : s(e.attack ? "hit.attack" : "hit.other", Math.min(1.5, 0.7 + e.amount / 20))),
  hp: (e) => (e.cause === "bleeding" ? s("status.bleed") : e.cause === "stalling" ? s("clock.toll") : e.cause === "heal" ? s("heal") : null),
  block: (e) => (e.delta > 0 ? s("block.gain") : null),
  status: (e) => (e.delta > 0 ? s(e.status === "grit" ? "status.grit" : e.status === "exposed" ? "status.exposed" : e.status === "shaken" ? "status.shaken" : "status.bleed") : null),
  energy: (e, within) => (e.delta > 0 && !within.includes("turnStart") ? s("energy.gain") : null),
  drunk: (e) => (e.delta > 0 ? s("drink.pour") : null),
  spendLimit: (e) => s(e.delta > 0 ? "ui.drawer" : "ui.lock"),
  arrived: () => s("step.foot"),
  defeated: (e) => s(e.how === "killed" ? "body.fall" : "step.away"),
  triggered: (e) => (e.by.src === "relic" ? s("relic.tick") : e.by.src === "habit" ? s("card.pin") : null),
  intent: () => s("paper.flick"),
  spent: "silent",
  hunch: () => s("case.hunch"),
  floor: () => s("case.floor"),
  placed: () => s("case.place"),
  symbolsLost: () => s("case.lost"),
  survived: () => s("clock.tick"),
  stepFilled: () => s("case.stamp"),
  rewritten: () => s("case.typewriter"),
  meter: () => s("pen.scratch"),
  meterFull: () => s("case.sting"),
  encounterStarted: () => s("case.open"),
  turnStarted: () => s("clock.tick"),
  heat: () => s("heat.whistle"),
  encounterEnded: (e) => s(e.result === "victory" ? "case.closed" : "run.lost"),
  gold: () => s("coins"),
  flag: () => s("pencil.scratch"),
  relic: () => s("relic.set"),
  day: () => s("paper.tear"),
  leadArrived: () => s("card.pin"),
  leadGone: (e) => (e.why === "followed" ? null : e.why === "sour" ? s("paper.crumple") : e.why === "closedRoute" ? s("pen.scratch") : e.why === "pushedOut" ? s("card.slide") : s("card.exhaust")),
  runEnded: (e) => (e.result === "won" ? s("run.won") : null),
};

export function soundFor(e: GameEvent, within: readonly string[]): SoundCue | null {
  const pick = soundCues[e.e] as Pick<GameEventKind> | "silent";
  return pick === "silent" ? null : (pick as (e: GameEvent, w: readonly string[]) => SoundCue | null)(e, within);
}
