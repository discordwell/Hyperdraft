// The ms of every event, block and beat at Normal speed (SPEC §8.4, §8.5).
// Mapped over core's unions, so a new kind fails to compile until it has a
// timing. Owner: shared. Areas animate inside these windows; they never
// change when the fold happens.

import type { BlockKind, GameEvent, GameEventKind } from "@yard/core";
import { skin } from "../theme/skin.ts";
import type { Weight } from "../theme/weight.ts";
import { FALL_LANDS_MS, actLead, stopOf } from "../theme/weight.ts";
import type { Blow } from "./blows.ts";
import { goesOn, weighs } from "./blows.ts";
import type { Actor, BeatKind, EventOf, MarkKind } from "./cue.ts";

/** As he walks into a case the table is laid under him (encounter/styles.ts): `after` he has set out, each thing on it in `each`, the next one `apart` from the last; `all`, and it lies there. */
export const LAID = { after: 200, each: 160, apart: 35, all: 160 + 4 * 35 } as const;

/** What a picture and its sound share, ms at Normal: a symbol out of its card, on its way to its ring, and the next one after it. */
export const SYMBOL_UP = 80;
export const SYMBOL_FLIGHT = 400;
export const SYMBOL_EVERY = 90;
/** The last of its flight, in which it is pressed into its ring. */
export const SYMBOL_PRESS = 60;
/** The breath between the last symbol's landing and the stamp on its step. */
export const BREATH = 80;
/** A stamp comes down. */
export const STAMP = 110;
/** A card on its way into the clip, or back out of it: it is heard as it lands. */
export const CLIP_MS = 120;
/** The cards a scry turns up come in face down together, and are turned over one after another; set down again, they go to their piles together. */
export const TURNED = { in: 120, apart: 110, turn: 160, off: 160 } as const;
/** A turn ends and what is left of the hand goes to the pile, one card after another, each this long on its way. */
export const HAND_OUT_EVERY = 35;
export const HAND_OUT = 160;
/** As a case closes: the quiet once the last man lies, the file coming out of its corner, and the stamp standing on it. */
export const QUIET = 300;
export const FILE = 240;
export const CLOSED_HOLD = 700;
/** The one on the last case of a run says that it is the last, and is read before the ending's pictures begin. */
export const LAST_HOLD = 2400;
/** The lamps over whoever still stands go out one after another, this far apart, from the stamp that closes the case. */
export const DARK_EVERY = 90;
/** When each of `n` symbols leaves for its ring and when it is home, from the start of a `placed` that lasts `dur`. */
export function homecomings(n: number, dur: number): readonly { readonly away: number; readonly home: number }[] {
  const k = dur / (SYMBOL_FLIGHT + SYMBOL_EVERY * Math.max(0, n - 1));
  return Array.from({ length: n }, (_, i) => ({ away: k * SYMBOL_EVERY * i, home: k * (SYMBOL_EVERY * i + SYMBOL_FLIGHT) }));
}
/** How long after `encounterEnded` the stamp lands on the file. */
export const CLOSED_AT = QUIET + FILE + STAMP;
/** A lost fight's end: he goes down, and the dark closes on him (stage/director.ts `IRIS`), holds while the words under him are read, and shuts. */
export const DOWN = { dark: 960, holds: 2000, shuts: 240 } as const;
export const LOST_MS = DOWN.dark + DOWN.holds + DOWN.shuts;
/** The ring of light on a keepsake or a card in play that does its thing. It lights with what it does, and stands on under whatever comes next. */
export const FLASH = 420;
/** What keepsakes do beside a blow, one after another in a row: Block, a status, energy, health. */
export const FLASH_EVERY = 60;
/** A played card from where it is let go into Augie's hand, and out of it to its pile. */
export const CARD_TO_HAND = 150;
export const CARD_OFF = 160;

/** Block that goes to somebody else, or comes back from him: the shield on its way, which counts as it lands. */
export const SHIELD_FLIGHT = 320;

/** The coins a closed case pays: how many are seen to carry `gold`, how far apart they leave, and how long each flies. */
export const COIN = { apart: 60, fly: 240 } as const;
export const coinsOf = (gold: number): number => Math.max(3, Math.min(8, Math.round(gold / 6)));
/** When the last of them is in the purse. */
export const coinsHome = (gold: number): number => COIN.fly + COIN.apart * (coinsOf(gold) - 1);

/** From the contact that ends a fight to the quiet: the stop and the fall, or as long after the last step's stamp. */
export const LAST_CONTACT = 540;
/**
 * Whoever comes in because one has fallen in your play comes no sooner than this after the fall begins: first he
 * is seen lying there. It holds up no card (timeline.ts `comeOn`). Regression (2026-12-24): the next man was in
 * the picture as the first one's back touched the floor.
 */
export const LIES_SEEN = FALL_LANDS_MS + 620;
/**
 * Whoever comes in is struck by nothing of yours sooner than this after he sets out: he is in his place and in his light
 * first (stage/director.ts `walkIn`). Regression (2026-12-25): men were struck at the picture's edge, black shapes yet, with
 * their number on the detective's own chest.
 */
export const COMES_FIRST = 500;
/** And by then he has walked in from wherever he came. */
export const WALKED_IN = 900;

/**
 * `dur`: how long the event's motion runs. `gap`: how long until the next cue
 * may start (less than `dur` lets the next one overlap, as draws do 90 ms
 * apart). `attach`: the event starts with the event before it instead of
 * after it, as an `hp` or `block` that follows a `hit` plays with the hit.
 * `runsOn`: the rest of its motion runs on under whatever comes next, and no
 * block or replay waits for it.
 */
export type Timing = { readonly dur: number; readonly gap: number; readonly attach?: boolean; readonly runsOn?: boolean };

export type TimingCtx = {
  /** The event before this one in log order, inside the same replay. */
  readonly prev: GameEvent | null;
  /** Whether `prev` is a hit or attached to one. */
  readonly afterHit: boolean;
  /** Whether a keepsake or a card in play does this: it follows on a `triggered` of one, with nothing else between. */
  readonly byThing?: boolean;
  readonly within: readonly BlockKind[];
  /** Who acts: the enemy whose act this is, or null. */
  readonly actor?: Actor;
  /** An enemy's weight class (theme/weight.ts) by its uid, while it is on the board. */
  readonly weight?: (uid: number) => Weight | null;
  /** Whether what does this has struck others in this same moment, and this one not yet. */
  readonly andHim?: boolean;
  /** Of a hit or the `defeated` it brings: what the blow comes to (blows.ts). */
  readonly blow?: Blow | undefined;
  /** Whether the fight's own start goes on to fill a step that speaks or open a beat, before any action of yours. */
  readonly startMoves?: boolean;
};

/** Who throws a hit, by class: Augie in his play (a man), the acting enemy in its act, nobody otherwise (a trigger, the room). */
function attackerWeight(c: TimingCtx): Weight | null {
  if (c.within.includes("enemyAct")) return typeof c.actor === "number" ? (c.weight?.(c.actor) ?? null) : null;
  return c.within.includes("play") ? "medium" : null;
}

/**
 * A boss comes as his fight opens (encounter/BossComes.tsx), ms at Normal: three steps in the dark, each nearer, and they
 * stop. This game's quiet is that one: he stands there, the tune and the rain are gone, and nothing happens for longer
 * than it should, until `light`. Then the light and he with it over `comes`, and his name alone for `name`; then the
 * cards. The steps are one sound and the low note under the light another (audio/cues.ts `arrived`).
 */
export const BOSS = { light: 1640, comes: 240, name: 1200 } as const;

type EventTiming<K extends GameEventKind> = (e: EventOf<K>, c: TimingCtx) => Timing;

const fixed = (ms: number): Timing => ({ dur: ms, gap: ms });

/** How long a blow's window is beyond its stop: the recoil, and the way home. */
const RECOIL = 220;

/** In a row each blow comes this share sooner than the one before, down to half; the last has its whole window. */
const CLOSER = 0.85;

/** A blow's window. One that fells its man holds for its stop alone, and all that follows runs on under the next deed. */
/** A blow that fells somebody: the fall runs on under its end. */
const felled = (stop: number): Timing => ({ dur: RECOIL + stop, gap: stop, runsOn: true });

function hitTiming(e: EventOf<"hit">, c: TimingCtx): Timing {
  const b = c.blow;
  const stop = stopOf(weighs(e, b), attackerWeight(c), { whole: e.absorbed >= e.amount, fells: b?.fells ?? null });
  const window = RECOIL + stop;
  if (b !== undefined && b.fells !== null) return felled(stop);
  // As a turn begins the hand is dealt under them: what strikes several of them then strikes them in one moment, and the next comes as close as the last of a long row.
  if (c.within.at(-1) === "turnStart") return c.andHim === true ? { dur: window, gap: window / 2, attach: true, runsOn: true } : { dur: window, gap: window / 2, runsOn: true };
  return fixed(goesOn(b) ? window * Math.max(0.5, CLOSER ** b!.nth) : window);
}

/** What a keepsake or a card in play gives stands on under whatever follows, which comes one step of a row later. A blow of theirs has its own beat. */
const gives = (c: TimingCtx, own: Timing): Timing => (c.byThing === true && own.attach !== true ? { dur: own.dur, gap: Math.min(own.gap, FLASH_EVERY), runsOn: true } : own);

/** What a turn's end itself clears away: the hand, the energy left, what wears off. The foes do not wait for it. */
const turnOver = (c: TimingCtx): boolean => c.within.at(-1) === "endTurn";
/** What wears off as a turn is over, his or theirs: it goes from everybody together, and nothing waits for it. */
const wearsOff = (c: TimingCtx): boolean => turnOver(c) || c.within.at(-1) === "enemyTurn";

export const eventTimings: { readonly [K in GameEventKind]: EventTiming<K> } = {
  cardMoved: (e, c) => {
    if (e.to === "hand" && (e.from === "unseen" || e.from === "window")) return { dur: 160, gap: 90 };
    if (e.from === "hand" && e.to === "resolving") return fixed(CARD_TO_HAND);
    if (e.to === "exhausted") return fixed(300);
    // Behind a man who falls the card is off at once: the fall holds the clock, not the card.
    if (e.from === "resolving" && e.to === "discard") return c.prev?.e === "defeated" ? { dur: CARD_OFF, gap: 0, attach: true, runsOn: true } : { dur: CARD_OFF, gap: 60, runsOn: true };
    if (e.from === "resolving" && e.to === "habits") return fixed(250);
    if (e.from === "hand" && e.to === "discard") {
      // In a spend the cards leave together as their symbols come off them; at the end of a turn the rest go while the first foe already draws back.
      if (c.within.includes("spend")) return { dur: 220, gap: 0, attach: true, runsOn: true };
      return turnOver(c) ? { dur: HAND_OUT, gap: 0, runsOn: true } : { dur: 200, gap: 0, attach: c.prev?.e === "cardMoved" && c.prev.from === "hand" && c.prev.to === "discard" };
    }
    if (e.from === "hand" && (e.to === "window" || e.to === "unseen")) return fixed(200);
    // What a scry turns up is seen on its own panel, which opens once the deed is told (ScryPanel.tsx) and closes on these.
    if (e.from === "unseen" && e.to === "revealed") return fixed(0);
    if (e.from === "revealed" || (e.from === "window" && e.to !== "hand")) return { dur: TURNED.off, gap: TURNED.off, runsOn: true, attach: c.prev?.e === "cardMoved" && (c.prev.from === "revealed" || c.prev.from === "window") && c.prev.to !== "hand" };
    if (e.from === "deck") return fixed(300);
    if (e.to === "gone") return fixed(150);
    return fixed(200);
  },
  shuffled: (e) => ({ dur: e.from === "deck" ? 300 : 400, gap: 160 }),
  // A chain is there with the card it comes with; nothing waits for it.
  paired: () => ({ dur: 160, gap: 0 }),
  marked: () => fixed(0),
  mech: () => fixed(0),
  handFull: () => fixed(400),
  cardGained: () => fixed(350),
  cardRemoved: () => ({ dur: 300, gap: 60 }),
  cardUpgraded: () => fixed(450),
  favor: () => fixed(450),
  hit: hitTiming,
  hp: (e, c) => {
    // What a closed case gives him back comes with its coins.
    if (e.cause === "heal" && c.within.includes("reward")) return { dur: 300, gap: 0 };
    if (e.cause === "damage") return c.afterHit ? { dur: 200, gap: 0, attach: true } : fixed(200);
    if (e.cause === "late") return fixed(250);
    if (e.cause === "bleeding") return c.blow === undefined ? fixed(250) : felled(stopOf(weighs(e), null, { fells: c.blow.fells }));
    return gives(c, fixed(300));
  },
  // With the blow it takes, or as a turn begins, with all the rest that is set back. What goes over to somebody else is one shield on its way.
  block: (e, c) => (e.to !== undefined ? { dur: 0, gap: 0 } : e.from !== undefined ? fixed(SHIELD_FLIGHT) : c.afterHit || c.within.includes("turnStart") ? { dur: 180, gap: 0, attach: true } : gives(c, fixed(180))),
  status: (e, c) => (wearsOff(c) && e.delta < 0 ? { dur: 180, gap: 0, runsOn: true } : gives(c, fixed(180))),
  // What a card costs goes as it is played, what is left over as the turn ends, and a new turn's comes as it begins: none of them holds anything up.
  energy: (e, c) => (turnOver(c) ? { dur: 150, gap: 0, runsOn: true } : c.within.includes("turnStart") || (e.delta < 0 && c.prev?.e === "cardMoved" && c.prev.to === "resolving") ? { dur: 150, gap: 0, attach: true } : gives(c, fixed(150))),
  drunk: () => fixed(250),
  spendLimit: () => fixed(300),
  sleepsOn: () => fixed(300),
  countsTwice: () => fixed(300),
  // As a fight opens those who stand in it come in close together, and its boss last of all is waited for (`BOSS`).
  arrived: (e, c) => (!c.within.includes("encounterStart") ? fixed(350) : c.weight?.(e.enemy) === "boss" ? fixed(BOSS.light + BOSS.comes + BOSS.name) : { dur: 350, gap: 140 }),
  waveIn: () => fixed(0),
  // A beat that opens on a wordless panel (the Ball's rupture) holds it 2.5 s (act3-staged §3.1; any press skips).
  beatOpened: (e) => fixed(e.panel === undefined ? 0 : PANEL_MS),
  stepWorked: () => fixed(0),
  stoodUp: () => fixed(450),
  keptOut: () => fixed(350),
  moved: () => fixed(350),
  // He falls, and lies there while the game goes on; with more blows of the same deed to come, it goes on at once.
  defeated: (e, c) => (e.how === "fled" ? { dur: 350, gap: 90, runsOn: true } : c.weight?.(e.enemy) === "boss" ? fixed(BOSS_DOWN) : { dur: 1080, gap: goesOn(c.blow) ? 60 : FALL_LANDS_MS, runsOn: true }),
  // A keepsake lights in the moment of what it does (`FLASH`); a man gives a start before it (stage/director.ts `triggered`).
  triggered: (e) => (e.by.src === "enemy" ? fixed(250) : { dur: FLASH, gap: 0, runsOn: true }),
  // Bubbles flip together: an intent right after another starts with it. They are read while he deals and thinks, and hold up nothing.
  intent: (_e, c) => ({ dur: 150, gap: 40, attach: c.prev?.e === "intent", runsOn: true }),
  spent: () => fixed(SYMBOL_UP),
  // His own symbols come out of his notebook, the first on its way before the slip that says so has gone.
  hunch: () => ({ dur: 400, gap: 160, runsOn: true }),
  floor: () => ({ dur: 400, gap: 160, runsOn: true }),
  late: (_e, c) => (c.afterHit ? { dur: 200, gap: 0, attach: true } : fixed(200)),
  matched: (e) => (e.wilds === 0 ? fixed(0) : { dur: 400, gap: 160, runsOn: true }),
  placed: (e) => {
    const lands = SYMBOL_FLIGHT + SYMBOL_EVERY * Math.max(0, e.n - 1);
    return { dur: lands, gap: lands + BREATH };
  },
  unplaced: () => fixed(0),
  symbolsLost: () => ({ dur: 300, gap: 120, runsOn: true }),
  held: () => fixed(300),
  stepFilled: () => ({ dur: 500, gap: 260, runsOn: true }),
  // What they rewrite of his case is read before the next of it; what his own deed changes, as each man down does to the cage's size, runs on under it.
  rewritten: (_e, c) => (c.within.includes("enemyAct") || c.within.includes("sceneAct") ? fixed(600) : { dur: 600, gap: 60, runsOn: true }),
  meter: (e) => fixed(200 * Math.max(1, Math.abs(e.delta))),
  meterFull: () => fixed(800),
  // The opening line holds long enough to read when the start itself goes on past it (Head Start serving the papers at
  // the Ball): else the next line took its place within a second (the 4d look, finding 2).
  encounterStarted: (e, c) => fixed(c.startMoves === true && e.opening !== null ? Math.max(300, wordsIn([e.opening.says]) * READ_MS_PER_WORD) : 300),
  turnStarted: () => ({ dur: 300, gap: 40 }),
  // Won: the quiet, the file and the stamp, and from its landing the coins and the heal inside the rest (`CLOSED_HOLD`).
  encounterEnded: (e) => (e.result === "victory" ? { dur: CLOSED_AT + CLOSED_HOLD, gap: CLOSED_AT } : fixed(LOST_MS)),
  // A closed case pays in coins, one after another; the page waits till the last is home.
  gold: (e, c) => (e.delta > 0 && c.within.includes("reward") ? { dur: coinsHome(e.delta), gap: 0 } : fixed(300)),
  answered: () => fixed(400),
  pinned: () => fixed(400),
  pinPaid: () => ({ dur: 400, gap: 160, runsOn: true }),
  // "900, not blocking": the casebook line types itself while the replay goes on.
  flag: () => ({ dur: 900, gap: 0, runsOn: true }),
  relic: () => fixed(600),
  // Rules 190-192 (Her Mark 4c, K4): a piece flies into the kit's slot as a relic flies to the shelf; a refused find's
  // gold follows as its own event.
  piece: () => fixed(600),
  pieceRefused: () => fixed(300),
  relicWorn: () => fixed(300),
  day: () => fixed(600),
  leadArrived: () => ({ dur: 400, gap: 120 }),
  leadGone: (e) => {
    switch (e.why) {
      case "followed":
        return fixed(300);
      case "vanish":
        return fixed(400);
      case "sour":
        return fixed(500);
      case "consequence":
        return fixed(600);
      case "closedRoute":
        return fixed(400);
      case "pushedOut":
        return fixed(350);
    }
  },
  runEnded: (e) => fixed(e.result === "won" ? 2000 : 200),
  // Rule 186: the step that ends an act folds at once, and the store plays the seam from what these said (the closing,
  // the heal, the act card, the opening), then shows the next act's office (store.ts, seam.ts).
  actEnded: () => fixed(0),
  actStarted: () => fixed(0),
  told: () => fixed(0),
  ending: () => fixed(0),
};

export function eventTiming(e: GameEvent, c: TimingCtx): Timing {
  return (eventTimings[e.e] as (e: GameEvent, c: TimingCtx) => Timing)(e, c);
}

/**
 * `lead`: time from the block's start to its first child. `tail`: after its
 * last child ends. `min`: the block lasts at least this long. `cap`: its
 * children are compressed to fit this long (SPEC §8.6's enemy-turn budget).
 * `beats`: only what is no blow, no fall and nobody who comes in is compressed, to half the cap at the most: these keep
 * their time, however many there are.
 */
export type BlockTiming = { readonly lead: number; readonly tail: number; readonly min: number; readonly cap: number | null; readonly beats?: true };

const block = (lead: number, tail: number, min: number, cap: number | null): BlockTiming => ({ lead, tail, min, cap });
const beats = (cap: number): BlockTiming => ({ ...block(0, 0, 0, cap), beats: true });
/** What keeps its time in a block that keeps its `beats`. */
export const BEATS: ReadonlySet<GameEventKind> = new Set<GameEventKind>(["hit", "defeated", "arrived", "waveIn", "stoodUp", "beatOpened"]);

/** A boss is down for this long before the case closes. */
const BOSS_DOWN = 1100;

/** How long an act's card stands (rule 186: between the heal and the opening; Act 1's after the intro), and a wordless panel (the Ball's, the ending's: R9 "2.5 s"). */
export const ACT_CARD_MS = 3200;
export const PANEL_MS = 2500;

/**
 * How long a case's name stands over its fight's first frame, for a case no lead card named (BUILD-WORDS W3: "for a
 * moment, as the hand is dealt"), then goes. The card that stood 3.5 s before every case is gone; nothing waits for the
 * name, and the fight is live under it.
 */
export const CASE_NAME_MS = 2000;

/**
 * How long a reader takes over a word, the intro's own pace: a panel holds 3 s for its 12 words at most
 * (hub/Prologue.tsx); a cutscene's panel holds this long a word where its lines run longer (Seam.tsx).
 */
export const READ_MS_PER_WORD = 250;

/** How many words `lines` hold, as a reader counts them. */
export const wordsIn = (lines: readonly string[]): number => lines.join(" ").split(/\s+/).filter((w) => w !== "").length;

export const blockTimings: { readonly [B in BlockKind]: BlockTiming } = {
  play: block(0, 0, 500, null),
  trigger: block(0, 0, 0, null),
  turnStart: beats(800),
  // What the keepsakes do as a turn ends; what is spent has its own.
  endTurn: beats(500),
  spend: beats(2200),
  enemyTurn: block(0, 0, 0, skin.motion.enemyTurnCap),
  // The wind-up (`blockTiming` has its lead), then the act; its return runs on under the next one's wind-up.
  enemyAct: block(0, 80, 0, null),
  sceneAct: block(200, 0, 400, null),
  deaths: block(0, 0, 0, null),
  caseStep: block(0, 0, 260, null),
  // BUILD-WORDS W3: no card before a case, so the fight deals in at once (a followed lead's card named the case; a case
  // no card named shows its name over the first frame as the hand is dealt, CASE_NAME_MS, holding nothing).
  encounterStart: block(0, 0, 0, null),
  encounterEnd: block(0, 0, 0, null),
  day: block(0, 0, 600, null),
  reward: block(0, 0, 300, 600),
  fence: block(0, 0, 300, null),
  study: block(0, 0, 450, null),
};

/**
 * A block's timing. An enemy's act winds up as long as its actor's class and the points of its first blow need (`act`,
 * null `points` for one that strikes nobody); an act with nothing in it (`act` null) takes no time at all.
 */
export function blockTiming(block: BlockKind, act: { readonly weight: Weight | null; readonly points: number | null } | null): BlockTiming {
  const bt = blockTimings[block];
  if (block !== "enemyAct") return bt;
  return act === null ? { ...bt, tail: 0 } : { ...bt, lead: actLead(act.weight ?? "medium", act.points) };
}

/** Beyond its own lead, what a room that strikes takes to come at him: whatever it strikes with is seen to move and to arrive (stage/room-blow.ts). */
export const ROOM_COMES = 160;

/** A MISS stands where the hit would have landed before the card leaves the play point (rule 167). */
export const markTimings: { readonly [K in MarkKind]: Timing } = {
  missed: fixed(380),
};

export const beatTimings: { readonly [B in BeatKind]: number } = {
  actCard: 1200,
  rest: 1200,
};

/** Replay speed (SPEC §7.11): Fast halves every duration; Instant folds each replay at once. */
export type Speed = "normal" | "fast" | "instant";

export const speedFactor: { readonly [S in Speed]: number } = { normal: 1, fast: 0.5, instant: 0 };
