// Audio's cue table (SPEC §8.5, §8.7): the sounds each event makes, typed over
// core's event kinds, so a new kind fails to compile until it has a sound or
// "silent". The ids name the patches tools/audio/patches.ts renders (that
// table is mapped over SoundId, so a sound with no patch fails too).

import type { BlockKind, Content, GameEvent, GameEventKind } from "@yard/core";
import type { EventOf, MarkKind } from "../shared/timeline/cue.ts";
import { skin } from "../shared/theme/skin.ts";

export type SoundId =
  | "card.draw" | "card.play" | "card.discard" | "card.gather" | "card.exhaust" | "card.pin" | "card.pair" | "card.tap" | "card.flick"
  | "card.shuffle" | "card.slap" | "card.slide" | "card.rip" | "hit.attack" | "hit.other" | "hit.blocked" | "block.gain"
  | "status.grit" | "status.exposed" | "status.shaken" | "status.bleed" | "heal" | "energy.gain" | "drink.pour"
  | "ui.drawer" | "ui.lock" | "ui.thud" | "ui.stamp" | "step.foot" | "step.scurry" | "step.away" | "body.fall"
  | "relic.tick" | "relic.set" | "paper.flick" | "paper.tear" | "paper.crumple" | "case.open" | "case.place" | "case.hunch"
  | "case.floor" | "case.lost" | "case.stamp" | "case.typewriter" | "case.sting" | "case.closed" | "pen.scratch" | "pencil.scratch"
  | "coins" | "run.lost" | "run.won";

export type SfxBus = "effects" | "ui";

/** The interface sounds play on the interface bus, with its own voice (SPEC §8.1, §9.7). */
export const busOf = (id: SoundId): SfxBus => (id.startsWith("ui.") ? "ui" : "effects");

/**
 * Which voice gives way when every voice is busy: a sting outranks an impact,
 * an impact outranks paper. A new sound takes the oldest voice of its own rank
 * or lower; if there is none, it is dropped.
 */
export type Rank = 0 | 1 | 2;
const STINGS: ReadonlySet<SoundId> = new Set<SoundId>(["case.open", "case.closed", "case.sting", "case.hunch", "case.floor", "case.stamp", "relic.set", "run.lost", "run.won"]);
const IMPACTS: ReadonlySet<SoundId> = new Set<SoundId>(["hit.attack", "hit.other", "hit.blocked", "block.gain", "body.fall", "status.bleed", "heal", "step.foot", "step.scurry", "step.away"]);
export const rankOf = (id: SoundId): Rank => (STINGS.has(id) ? 2 : IMPACTS.has(id) ? 1 : 0);

/** One sound an event makes. */
export type Sound = {
  readonly id: SoundId;
  /** A gain on the rendered file: a hit is louder with its amount. */
  readonly gain?: number;
  /** Cents: a draw rises with the hand index, a glyph with the ring it fills. */
  readonly detune?: number;
  /** ms after the event's cue starts, at Normal speed; the engine scales it with the replay's speed. */
  readonly delay?: number;
  /** dB the music ducks under the sound (SPEC §8.8: 30 ms down, 300 ms back). */
  readonly duck?: number;
  /** The music stops: a loss (SPEC §8.5 encounterEnded). */
  readonly stopMusic?: true;
};

/** What a sound may read besides its event: the blocks around it and the game's content (enemy roles). Never game state. */
export type SoundCtx = { readonly within: readonly BlockKind[]; readonly content: Content };

type Pick<K extends GameEventKind> = (e: EventOf<K>, c: SoundCtx) => readonly Sound[];

/** SPEC §9.7 audio.duck.music: hits and case stamps. */
const DUCK = skin.audio.duckMusic.db;
/** SPEC §8.5: CASE CLOSED ducks the music 9 dB; a rival's banner and a boss's arrival take the same. */
const DUCK_DEEP = -9;

const one = (id: SoundId, more: Omit<Sound, "id"> = {}): readonly Sound[] => [{ id, ...more }];
const none: readonly Sound[] = [];

/** Minor pentatonic steps in cents: each ring a placed glyph fills sounds one step higher. */
const RINGS = [0, 300, 500, 700, 1000];
export const ringCents = (ring: number): number => RINGS[ring % RINGS.length]! + 1200 * Math.min(1, Math.floor(ring / RINGS.length));

export const soundCues: { readonly [K in GameEventKind]: Pick<K> | "silent" } = {
  cardMoved: (e, c) => {
    if (e.to === "hand" && (e.from === "unseen" || e.from === "window")) return one("card.draw", { detune: 40 * Math.min(e.index, 9) });
    if (e.from === "hand" && e.to === "resolving") return one("card.play");
    if (e.to === "exhausted") return one("card.exhaust");
    if (e.from === "resolving" && e.to === "habits") return one("card.pin");
    // In a spend each card leaves in turn; at the end of a turn the hand slides off together, and the 40 ms rule plays that once.
    if (e.from === "hand" && e.to === "discard") return one("card.gather");
    if (e.to === "revealed") return one("card.flick");
    if (e.from === "revealed" || e.to === "window" || e.to === "unseen") return one("card.tap");
    if (e.to === "gone") return none;
    if (e.from === "deck") return c.within.includes("enemyAct") || c.within.includes("sceneAct") ? one("card.slap") : one("card.draw");
    return one("card.discard");
  },
  shuffled: () => one("card.shuffle"),
  paired: () => one("card.pair"),
  // Rules 166-168 (game2-drink, 2026-12-04): a card's drinking marks; silent until the redraw gives them a cue.
  marked: "silent",
  handFull: () => one("ui.thud"),
  mech: () => none,
  cardGained: () => one("card.slide"),
  cardRemoved: () => one("card.rip"),
  cardUpgraded: () => one("ui.stamp"),
  favor: (e) => one(e.how === "used" ? "step.foot" : "ui.stamp"),
  hit: (e) => {
    const through = e.amount - e.absorbed;
    const blocked = e.absorbed > 0 ? one("hit.blocked") : none;
    if (through <= 0) return blocked;
    return [...blocked, { id: e.attack ? "hit.attack" : "hit.other", gain: Math.min(1.5, 0.7 + through / 20), duck: DUCK }];
  },
  hp: (e) => (e.cause === "bleeding" ? one("status.bleed") : e.cause === "heal" ? one("heal") : none),
  block: (e) => (e.delta > 0 ? one("block.gain") : none),
  status: (e) => {
    if (e.delta <= 0) return none;
    switch (e.status) {
      case "grit":
        return one("status.grit");
      case "exposed":
        return one("status.exposed");
      case "shaken":
        return one("status.shaken");
      case "bleeding":
        return one("status.bleed");
    }
  },
  energy: (e, c) => (e.delta > 0 && !c.within.includes("turnStart") ? one("energy.gain") : none),
  drunk: (e) => (e.delta > 0 ? one("drink.pour") : none),
  spendLimit: (e) => one(e.delta > 0 ? "ui.drawer" : "ui.lock"),
  arrived: (e, c) => {
    const role = c.content.enemies[e.def]?.role;
    if (role === "swarm") return one("step.scurry");
    return one("step.foot", role === "boss" ? { duck: DUCK_DEEP } : {});
  },
  // Encounter v2 (A2): each enemy a wave brings makes its own `arrived` footstep; the wave itself waits for the redrawn screen (notes/core2-client-asks.md).
  waveIn: "silent",
  // Acts 2 and 3 (the gameplay side's smallest edit for a contract change, loops/README.md): new events with no cue
  // until the screen gives them one (notes/acts-client-asks.md).
  actEnded: "silent",
  actStarted: "silent",
  told: "silent",
  ending: "silent",
  beatOpened: "silent",
  stepWorked: "silent",
  stoodUp: () => one("step.foot"),
  keptOut: "silent",
  moved: "silent",
  defeated: (e) => one(e.how === "killed" ? "body.fall" : "step.away"),
  triggered: (e) => (e.by.src === "relic" ? one("relic.tick") : e.by.src === "habit" ? one("card.pin") : none),
  // Every bubble flips together at the end of an enemy turn; the 40 ms rule plays that once per group.
  intent: () => one("paper.flick"),
  spent: "silent",
  // Gold has its own event and its coins.
  answered: (e) => (e.card === null ? none : one("case.place")),
  hunch: () => one("case.hunch"),
  floor: () => one("case.floor"),
  // One note per glyph, 60 ms apart, each a step above the ring before it (K8 would give each symbol its own pitch).
  placed: (e) => Array.from({ length: Math.min(e.n, 12) }, (_, i) => ({ id: "case.place" as const, delay: 60 * i, detune: ringCents(Math.max(0, e.after - e.n + i)) })),
  unplaced: "silent",
  symbolsLost: () => one("case.lost"),
  // Rule 28 (ruling 10): held symbols wait for the next beat; the redrawn screen gives them a sound (core2-client-asks).
  held: "silent",
  stepFilled: (e) => one("case.stamp", { duck: DUCK, ...(e.optional ? { gain: 0.7 } : {}) }),
  rewritten: () => one("case.typewriter"),
  // One scratch per box, 200 ms apart.
  meter: (e) => Array.from({ length: Math.min(Math.abs(e.delta), 6) }, (_, i) => ({ id: "pen.scratch" as const, delay: 200 * i })),
  meterFull: () => one("case.sting", { duck: DUCK_DEEP }),
  encounterStarted: () => one("case.open"),
  // Silent: a tick every turn was the sound of a timer (screen look 3, defect 10, 2026-12-05; the owner, 2026-12-04,
  // BRIEF 5.4: "I don't want a timer"). The new hand's cards make their draws.
  turnStarted: "silent",
  encounterEnded: (e) => (e.result === "victory" ? one("case.closed", { duck: DUCK_DEEP }) : one("run.lost", { stopMusic: true })),
  gold: () => one("coins"),
  flag: () => one("pencil.scratch"),
  relic: () => one("relic.set"),
  piece: () => one("relic.set"),
  pieceRefused: "silent",
  relicWorn: "silent",
  day: () => one("paper.tear"),
  leadArrived: () => one("card.pin"),
  leadGone: (e) => {
    switch (e.why) {
      case "followed":
        return none;
      case "vanish":
        return one("card.exhaust");
      case "sour":
        return one("paper.crumple");
      case "consequence":
        return [{ id: "card.exhaust" }, { id: "pencil.scratch", delay: 300 }];
      case "closedRoute":
        return one("pen.scratch");
      case "pushedOut":
        return one("card.slide");
    }
  },
  // A loss cuts to Room 9, whose room tone is a bed (beds.ts).
  runEnded: (e) => (e.result === "won" ? one("run.won", { duck: DUCK_DEEP }) : none),
};

/** A miss (rule 167; timeline/cue.ts `Mark`) is the thin sweep of a punch through air. */
export const markSounds: { readonly [K in MarkKind]: SoundId | "silent" } = {
  missed: "card.flick",
};

/** The sounds an event makes, in order; empty for a silent one. */
export function soundsFor(e: GameEvent, c: SoundCtx): readonly Sound[] {
  const pick = soundCues[e.e] as Pick<GameEventKind> | "silent";
  return pick === "silent" ? none : (pick as (e: GameEvent, c: SoundCtx) => readonly Sound[])(e, c);
}
