// Audio's cue table (SPEC §8.5, §8.7): the sounds each event makes, typed over core's event kinds, so a new kind fails to
// compile until it has a sound or "silent". How a sound is made is patches.ts's; what the hand and the pages make, which
// no event tells, is hand.ts's and pages.ts's; and what must fall on a picture's own moment, a symbol flying home, the
// picture tells itself (door.ts, told.ts).

import type { BlockKind, CardId, Content, GameEvent, GameEventKind, HowDone, UnitRef } from "@yard/core";
import type { Actor, EventOf, Flash, MarkKind } from "../shared/timeline/cue.ts";
import type { ScreenKind } from "../shared/app/store.ts";
import type { Blow } from "../shared/timeline/blows.ts";
import { goesOn, weighs } from "../shared/timeline/blows.ts";
import { BOSS, CLOSED_AT, DARK_EVERY, FLASH_EVERY, HAND_OUT_EVERY, QUIET, SHIELD_FLIGHT, STAMP } from "../shared/timeline/durations.ts";
import { BOSS_LANDS_MS, FALL_LANDS_MS, KNEE_MS, STAGGER_AT, weightOf } from "../shared/theme/weight.ts";
import { STOPS } from "../stage/stops.ts";
import { DEEP, cardBlow, deepOf, foeBlow, guardOf, heftOf, loudOf, lowOf } from "./blows.ts";
import type { SoundId } from "./patches.ts";
import type { Doer } from "./sounds/blows.ts";

export type { SoundId };

export type SfxBus = "effects" | "ui";

/** What one touches plays on the interface's bus, with its own volume and voices (SPEC §8.1, §9.7). */
export const busOf = (id: SoundId): SfxBus => (id.startsWith("ui.") ? "ui" : "effects");

/**
 * Which voice gives way when every voice is busy: what a fight turns on over a blow, a blow over paper, paper over a
 * finger on a card. A new sound takes the oldest voice of its own rank or lower; if there is none, it is dropped.
 */
export type Rank = 0 | 1 | 2 | 3;
const TURNS = /^(?:case\.(?:closed|open|sting|hunch|stamp)|boss\.|fall\.last|run\.|act\.card|relic\.set|phone\.ring|door\.knock)/;
const BLOWS = /^(?:blow|guard|hurt|fall|status|step|swing|sym)\.|^(?:block\.gain|heal|taken)$/;
const TOUCHES = /^(?:card\.(?:over|carry|ready)|ui\.(?:over|release)|away\.)/;
export const rankOf = (id: SoundId): Rank => (TURNS.test(id) ? 3 : BLOWS.test(id) ? 2 : TOUCHES.test(id) ? 0 : 1);

/** How the tune gives way under a sound: how far, how long it stays there, and how slowly it comes back. */
export type Duck = { readonly db: number; readonly holdMs?: number; readonly upMs?: number; /** The tune goes dull too, as through a door. */ readonly dull?: true };

/** One sound an event makes. */
export type Sound = {
  readonly id: SoundId;
  /** dB over the level it was drawn at. */
  readonly db?: number;
  /** Cents: a draw rises with the hand index, a heavy blow is lower. */
  readonly detune?: number;
  /** It has a pitch, and stands on this note of the tune that is on (tunes.ts): 0 its first. */
  readonly note?: number;
  /** ms after the event's cue starts, at Normal speed; the engine scales it with the replay's speed. */
  readonly delay?: number;
  readonly duck?: Duck;
  /** The music stops: a loss (SPEC §8.5 encounterEnded). */
  readonly stopMusic?: true;
};

/** A sound of the page or of a picture, which no event made. */
export type Heard = {
  readonly sound: SoundId;
  /** How far ahead of now, in ms of the player's own clock. */
  readonly inMs?: number;
  readonly db?: number;
  readonly note?: number;
  readonly detune?: number;
  readonly duck?: Duck;
};

/** What a sound may read besides its event. Never game state. */
export type SoundCtx = {
  /** The blocks around the event, and whose act it is. */
  readonly within: readonly BlockKind[];
  readonly actor: Actor;
  /** The game's content: enemy roles, what a card is. */
  readonly content: Content;
  /** The card being played, or null. */
  readonly card: CardId | null;
  /** How this enemy is about to strike, or just has; its kind. */
  readonly how: (uid: number | "scene") => HowDone | null;
  readonly kind: (uid: number) => string | null;
  /** Of a blow: whom it fells, and where it stands in its row. */
  readonly blow?: Blow;
  /** How many are still standing, this one's fall counted. */
  readonly standing: number;
  /** How many lamps go out on this stamp: over everybody left standing, where the case closes on it (stage/director.ts `lightsOut`). */
  readonly lamps?: number;
  /** The blow that ended him has him on his knee already. */
  readonly knelt?: boolean;
  /** He has gone out by the case's way out: what it gives back to his health is heard as his leaf counts it (`heal`). */
  readonly gone?: boolean;
  /** How many events of this kind came at this same moment before this one: a hand that goes together is one flick after another. */
  readonly nth: number;
  /** How many of this kind have just come before it, one on the heels of the other (`ON_ITS_HEELS`). */
  readonly row?: number;
  /** Of a keepsake or a card in play that does its thing: what is lit already. */
  readonly flash?: Flash;
  /** Whether anything of yours goes by pairs. */
  readonly pairs: boolean;
  /** What he stands on. */
  readonly floor: "wood" | "stone";
  /** He walks into this case: its file is laid under his walk and tells itself then (told.ts `file`). */
  readonly laid?: true;
  /** The page this is heard over: a calendar's leaf is torn where there is a calendar. */
  readonly screen: ScreenKind;
  /** A picture has just told that something flies to where he keeps it (`fly`). */
  readonly flown?: boolean;
};

/** An event with nothing known about it but its content: what a test asks with. */
export const plainCtx = (content: Content): SoundCtx => ({ within: [], actor: null, content, card: null, how: () => null, kind: () => null, standing: 1, nth: 0, pairs: true, floor: "stone", screen: "encounter" });

type Pick<K extends GameEventKind> = (e: EventOf<K>, c: SoundCtx) => readonly Sound[];

const one = (id: SoundId, more: Omit<Sound, "id"> = {}): readonly Sound[] => [{ id, ...more }];
const none: readonly Sound[] = [];

/** A case's file on the table: what is played gives way to it. */
export const CASE_OPENS = { note: 0, duck: { db: -6, holdMs: 700 } } as const;

/** How long after the last each of several goes that go together, where no picture says it. */
const EACH = 46;

/** So soon after the last of its kind one is a row with it, ms of the replay. */
export const ON_ITS_HEELS = 120;
/** A row of what his things do for him climbs, each a step higher and softer than the one before it, and is told by its first three: twelve in one moment are one run, not twelve sounds. */
const climbs = (nth: number, sounds: readonly Sound[]): readonly Sound[] => (nth > 2 ? none : nth === 0 ? sounds : sounds.map((s) => ({ ...s, db: (s.db ?? 0) - 3 * nth, detune: (s.detune ?? 0) + 100 * nth })));

const roleOf = (c: SoundCtx, uid: number): string => c.content.enemies[(c.kind(uid) ?? "") as keyof Content["enemies"]]?.role ?? "";

/** How far the tune goes under a blow that gets through to him, by its weight, and to one of them. */
const TO_HIM: readonly Duck[] = [{ db: -4 }, { db: -7, holdMs: 120 }, { db: -12, holdMs: 420, upMs: 900, dull: true }];
const TO_THEM: readonly (Duck | null)[] = [null, { db: -4 }, { db: -6, holdMs: 160 }];

/** With the last of them the tune is gone, on the frame of the blow; the next page brings its own (polish.md). */
const GONE: Duck = { db: -40, holdMs: 2600, upMs: 1800 };

function hitSounds(e: EventOf<"hit">, c: SoundCtx): readonly Sound[] {
  const by = c.within.includes("enemyAct") && typeof c.actor === "number" ? c.actor : null;
  const how: Doer = by !== null ? foeBlow(c.how(by)) : c.within.includes("sceneAct") ? (c.how("scene") ?? "earth") : e.attack || c.card !== null ? cardBlow(c.card) : "fist";
  const him = e.target.unit === "player", through = weighs(e, c.blow) - e.absorbed, out: Sound[] = [];
  if (e.absorbed > 0) {
    // A shot is one shot, whatever is left of it past the Block.
    const guard = through > 0 && guardOf(how) === "shot" ? "blunt" : guardOf(how);
    out.push({ id: `guard.${guard}.${heftOf(e.absorbed)}`, db: loudOf(e.absorbed) - (through > 0 ? 3 : 0), detune: lowOf(e.absorbed) });
  }
  if (through <= 0) return out;
  const h = heftOf(through), duck = c.blow?.fells === "last" ? GONE : (him ? TO_HIM : TO_THEM)[h - 1];
  // Of blows in a row the last is the whole one.
  out.push({ id: `blow.${how}.${h}`, db: loudOf(through) + (him ? 1 : 0) - (goesOn(c.blow) ? 1.5 : 0), detune: lowOf(through), ...(duck == null ? {} : { duck }), ...(c.blow?.fells === "augie" ? { stopMusic: true } : {}) });
  if (through >= DEEP.from) out.push({ id: "blow.deep", db: deepOf(through), detune: lowOf(through) });
  // A blow that ends him and puts him on one knee: that is heard on the floor under it.
  if (c.blow?.fells === "augie" && through >= STAGGER_AT) out.push(knee(c));
  if (him) out.push({ id: `hurt.${h}`, db: h === 3 ? Math.min(4, loudOf(through)) : 0, delay: 34 });
  return out;
}

/** What is heard once he is down waits this long for his knee, ms: it lay over it, and the knee was heard nowhere (measured 2026-12-24). */
const AFTER_KNEE = 300;
const knee = (c: SoundCtx): Sound => ({ id: `fall.knee.${c.floor}`, delay: KNEE_MS });

function fallSounds(e: EventOf<"defeated">, c: SoundCtx): readonly Sound[] {
  if (e.caged === true || e.taken === true) return one("taken");
  if (e.how === "fled") return one("step.away");
  const w = weightOf(c.kind(e.enemy) ?? "", roleOf(c, e.enemy)), detune = w === "small" ? 500 : w === "heavy" ? -260 : 0;
  const go: Sound = { id: "fall.go", detune, db: w === "small" ? -6 : 0 }, last = c.blow?.fells === "last" || c.standing === 0;
  if (w === "boss") return [{ ...go, db: 3 }, { id: "boss.end", note: 0, delay: BOSS_LANDS_MS, duck: last ? GONE : { db: -12, holdMs: 1100, upMs: 1500 } }];
  // One who will get up again is not the last of them.
  if (last && e.up === undefined) return [{ ...go, duck: GONE }, { id: "fall.last", detune, delay: FALL_LANDS_MS }];
  return [go, { id: `fall.${c.floor}`, detune, db: w === "small" ? -7 : w === "heavy" ? 2 : 0, delay: FALL_LANDS_MS }];
}

const onHim = (u: UnitRef): boolean => u.unit === "player";

export const soundCues: { readonly [K in GameEventKind]: Pick<K> | "silent" } = {
  cardMoved: (e, c) => {
    if (e.to === "hand" && (e.from === "unseen" || e.from === "window")) return one("card.draw", { detune: 40 * Math.min(e.index, 9) });
    if (e.from === "hand" && e.to === "resolving") return one("card.play");
    if (e.to === "exhausted") return one("card.exhaust", { delay: EACH * c.nth });
    if (e.from === "resolving" && e.to === "habits") return one("card.pin");
    // In a spend each card leaves in turn; at the end of a turn the hand goes together, one flick after another, each a little lower.
    if (e.from === "hand" && e.to === "discard") return one("card.gather", { delay: HAND_OUT_EVERY * c.nth, detune: -35 * c.nth });
    // Each is heard as its panel turns it over (encounter/ScryPanel.tsx).
    if (e.to === "revealed") return none;
    if (e.from === "revealed" || e.to === "window" || e.to === "unseen") return one("card.tap", { delay: EACH * c.nth });
    if (e.to === "gone") return none;
    if (e.from === "deck") return c.within.includes("enemyAct") || c.within.includes("sceneAct") ? one("card.slap", { delay: 90 * c.nth }) : one("card.draw", { delay: EACH * c.nth });
    return one("card.discard", { delay: EACH * c.nth });
  },
  shuffled: () => one("card.shuffle"),
  paired: (_, c) => (c.pairs ? one("card.pair") : none),
  // Rules 166-168 (game2-drink, 2026-12-04): a card's drinking marks; silent until the redraw gives them a cue.
  marked: "silent",
  handFull: () => one("ui.thud"),
  mech: () => none,
  cardGained: (_, c) => (c.flown === true ? none : one("card.slide", { delay: 90 * c.nth })),
  // Several that go at once, as an act ends, are torn once.
  cardRemoved: (_, c) => (c.nth === 0 ? one("card.rip") : none),
  // The stamp is heard as it falls on the card (run/Stamped.tsx).
  cardUpgraded: "silent",
  favor: (e) => (e.how === "used" ? one("step.wood") : one("ui.stamp", { note: 0 })),
  hit: hitSounds,
  // What a boss sinks to is heard as the last blow it is.
  hp: (e, c) => (e.cause === "bleeding" ? [...one("status.bleed", { db: onHim(e.unit) ? 2 : 0 }), ...(c.blow === undefined ? none : hitSounds({ e: "hit", target: e.unit, amount: weighs(e), absorbed: 0, attack: false }, { ...c, within: [], card: null }))] : e.cause === "heal" && !(c.gone === true && e.unit.unit === "player") ? one("heal", { note: 0 }) : none),
  // One that comes from somebody else is heard as it lands.
  block: (e, c) => (e.delta > 0 ? climbs(c.row ?? 0, one("block.gain", { ...(e.from === undefined ? {} : { delay: SHIELD_FLIGHT }), db: Math.min(5, 3 * Math.log2(Math.max(2, e.delta) / 6)), detune: Math.max(-300, -60 * Math.log2(Math.max(2, e.delta) / 6)) })) : none),
  status: (e, c) => {
    if (e.delta <= 0) return none;
    switch (e.status) {
      case "grit":
        return climbs(c.row ?? 0, one("status.grit"));
      case "exposed":
        return climbs(c.row ?? 0, one("status.exposed"));
      case "shaken":
        return climbs(c.row ?? 0, one("status.shaken"));
      case "bleeding":
        return climbs(c.row ?? 0, one("status.bleed"));
    }
  },
  // The turn's own comes back just before the first of the new hand, and quieter: it is no gain.
  energy: (e, c) => (e.delta > 0 ? one("energy.gain", c.within.includes("turnStart") ? { db: -5 } : {}) : none),
  drunk: (e) => (e.delta > 0 ? one("drink.pour") : none),
  spendLimit: (e) => one(e.delta > 0 ? "ui.drawer" : "ui.lock"),
  arrived: (e, c) => {
    const role = c.content.enemies[e.def]?.role;
    if (role === "swarm") return one("step.scurry", { delay: 110 * c.nth });
    // Under his steps, and in the quiet after them, there is no tune and no rain (`BOSS`).
    if (role === "boss") return c.within.includes("encounterStart") ? [{ id: "boss.step", duck: { db: -60, holdMs: BOSS.light, upMs: 1600 } }, { id: "boss.light", note: 0, delay: BOSS.light }] : one("boss.step", { duck: { db: -14, holdMs: 900, upMs: 1600 } });
    const heavy = weightOf(e.def, role) === "heavy" ? { db: 4, detune: -300 } : {};
    return [{ id: `step.${c.floor}`, delay: 90 * c.nth, ...heavy }, { id: `step.${c.floor}`, ...heavy, delay: 90 * c.nth + 230, db: (heavy.db ?? 0) - 3 }];
  },
  // Each enemy a wave brings makes its own steps (`arrived`).
  waveIn: "silent",
  // An act's end and its next card are pages (pages.ts).
  actEnded: "silent",
  actStarted: "silent",
  told: "silent",
  ending: "silent",
  // The case goes on through its next door.
  beatOpened: (_, c) => (c.within.includes("encounterStart") ? none : one("case.beat")),
  stepWorked: "silent",
  stoodUp: (_, c) => [{ id: `step.${c.floor}` }, { id: "hurt.1", db: -4, detune: -300 }],
  // Somebody shut out.
  keptOut: () => one("door.shut"),
  moved: (_, c) => one(`step.${c.floor}`, { db: -3 }),
  defeated: fallSounds,
  // One light is heard once, however often its thing does what it does while it stands.
  triggered: (e, c) => (e.by.src === "enemy" || (c.flash?.times ?? 1) > 1 ? none : climbs(c.flash?.among ?? 0, one(e.by.src === "relic" ? "relic.tick" : "card.pin", { delay: FLASH_EVERY * c.nth }))),
  // Every bubble flips together at the end of an enemy turn, and is heard once.
  intent: (_, c) => (c.nth === 0 ? one("paper.flick") : none),
  // The symbols that leave their cards, fly and go home are the picture's to ask for (encounter/fx/fx.ts).
  spent: "silent",
  placed: "silent",
  // What comes off a step is torn off it.
  unplaced: (_, c) => (c.nth === 0 ? one("paper.tear") : none),
  // His name goes up on the wall; what he pays is heard as it goes home.
  pinned: () => one("card.clip"),
  pinPaid: "silent",
  sleepsOn: () => one("card.clip"),
  countsTwice: () => one("ui.drawer"),
  // Gold has its own event and its coins.
  answered: (e) => (e.card === null ? none : one("card.clip")),
  hunch: () => one("case.hunch", { note: 0, duck: { db: -6, holdMs: 300 } }),
  floor: () => one("case.floor", { note: 0 }),
  symbolsLost: () => one("case.lost"),
  held: (e) => (e.added > 0 ? one("case.held") : none),
  // On the frame the stamp is down (encounter/fx/fx.ts `stampOf`).
  // Where the case closes on it a lamp's chain is pulled for each man left, the first with the stamp.
  stepFilled: (e, c) => [
    ...one("case.stamp", { note: 0, db: e.optional ? -3 : 0, delay: STAMP + 120 * c.nth, duck: { db: -7, holdMs: 220 } }),
    ...(STOPS[e.step] === undefined || e.lost === true ? [] : one("case.brake", { delay: STAMP })),
    ...Array.from({ length: Math.min(6, c.lamps ?? 0) }, (_, i): Sound => ({ id: "lamp.off", delay: STAMP + DARK_EVERY * i, detune: -60 * i })),
  ],
  rewritten: () => one("case.typewriter"),
  // One scratch per box, 200 ms apart.
  meter: (e) => Array.from({ length: Math.min(Math.abs(e.delta), 6) }, (_, i) => ({ id: "pen.scratch" as const, delay: 200 * i })),
  meterFull: () => one("case.sting", { note: 0, duck: { db: -12, holdMs: 500 } }),
  // A boss's own steps open his (`arrived`): nothing sounds before them.
  encounterStarted: (e, c) => (c.laid === true || c.content.cases[e.case]?.tier === "boss" ? none : one("case.open", CASE_OPENS)),
  // Silent: a tick every turn was the sound of a timer (screen look 3, defect 10, 2026-12-05; the owner, 2026-12-04,
  // BRIEF 5.4: "I don't want a timer"). The new hand's cards make their draws.
  turnStarted: "silent",
  // Won: the best sound in the game, which the tune gives way to until it has rung out, and before it the file sliding out
  // of its corner. Lost: his knee, if he was not down already, and the rest once it has been heard.
  encounterEnded: (e, c) =>
    e.result === "victory" ? [{ id: "case.closed", note: 0, delay: CLOSED_AT, duck: { db: -22, holdMs: 1900, upMs: 1600 } }, { id: "card.slide", delay: QUIET }] : [...(c.knelt === true ? none : [{ ...knee(c), stopMusic: true as const }]), { id: "run.lost", delay: AFTER_KNEE, stopMusic: true }],
  // Paid out, the coins are heard one by one as each lands (`coin`): the till rings with the last of them, and elsewhere
  // it is his hand in his pocket. A closed case's are heard one by one too, as they land in the purse (encounter/fx/fx.ts).
  gold: (e, c) => (e.delta > 0 && c.screen === "encounter" && c.within.includes("reward") ? none : e.delta < 0 && c.screen === "fence" ? one("shop.sold", { delay: 280 + 60 * Math.max(2, Math.min(7, Math.round(-e.delta / 15) - 1)) }) : one("coins", { ...(e.delta < 0 && c.screen === "board" ? { detune: -200 } : {}), db: Math.min(3, Math.log2(Math.max(1, Math.abs(e.delta)) / 20)) })),
  flag: "silent",
  relic: (_, c) => one("relic.set", { note: 0, delay: 160 * c.nth }),
  piece: () => one("relic.set", { note: 0 }),
  pieceRefused: "silent",
  relicWorn: () => one("relic.tick"),
  // The office tears the day's leaf and drops the day's pins as they are seen (run/hub/Office.tsx).
  day: "silent",
  leadArrived: "silent",
  leadGone: (e, c) => {
    if (c.screen !== "board") return none;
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
  runEnded: (e) => (e.result === "won" ? one("run.won", { note: 0, duck: { db: -14, holdMs: 1800, upMs: 1600 } }) : none),
};

/** A miss (rule 167; timeline/cue.ts `Mark`) is the thin sweep of a punch through air. */
export const markSounds: { readonly [K in MarkKind]: SoundId | "silent" } = {
  missed: "card.miss",
};

/** The sounds an event makes, in order; empty for a silent one. */
export function soundsFor(e: GameEvent, c: SoundCtx): readonly Sound[] {
  const pick = soundCues[e.e] as Pick<GameEventKind> | "silent";
  return pick === "silent" ? none : (pick as (e: GameEvent, c: SoundCtx) => readonly Sound[])(e, c);
}
