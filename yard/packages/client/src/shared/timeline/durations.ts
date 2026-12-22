// The ms of every event, block and beat at Normal speed (SPEC §8.4, §8.5).
// Mapped over core's unions, so a new kind fails to compile until it has a
// timing. Owner: shared. Areas animate inside these windows; they never
// change when the fold happens.

import type { BlockKind, GameEvent, GameEventKind } from "@yard/core";
import { skin } from "../theme/skin.ts";
import type { Weight } from "../theme/weight.ts";
import { ACT_LEAD, defeatMs, windowPause } from "../theme/weight.ts";
import type { Actor, BeatKind, EventOf, MarkKind } from "./cue.ts";

/**
 * `dur`: how long the event's motion runs. `gap`: how long until the next cue
 * may start (less than `dur` lets the next one overlap, as draws do 90 ms
 * apart). `attach`: the event starts with the event before it instead of
 * after it, as an `hp` or `block` that follows a `hit` plays with the hit.
 */
export type Timing = { readonly dur: number; readonly gap: number; readonly attach?: boolean };

export type TimingCtx = {
  /** The event before this one in log order, inside the same replay. */
  readonly prev: GameEvent | null;
  /** Whether `prev` is a hit or attached to one. */
  readonly afterHit: boolean;
  readonly within: readonly BlockKind[];
  /** Who acts: the enemy whose act this is, or null. */
  readonly actor?: Actor;
  /** An enemy's weight class (theme/weight.ts) by its uid, while it is on the board. */
  readonly weight?: (uid: number) => Weight | null;
  /** Whether the fight's own start goes on to fill a step that speaks or open a beat, before any action of yours. */
  readonly startMoves?: boolean;
};

/** Who throws a hit, by class: Augie in his play (a man), the acting enemy in its act, nobody otherwise (a trigger, the room). */
function attackerWeight(c: TimingCtx): Weight | null {
  if (c.within.includes("enemyAct")) return typeof c.actor === "number" ? (c.weight?.(c.actor) ?? null) : null;
  return c.within.includes("play") ? "medium" : null;
}

type EventTiming<K extends GameEventKind> = (e: EventOf<K>, c: TimingCtx) => Timing;

const fixed = (ms: number): Timing => ({ dur: ms, gap: ms });

export const eventTimings: { readonly [K in GameEventKind]: EventTiming<K> } = {
  cardMoved: (e, c) => {
    if (e.to === "hand" && (e.from === "unseen" || e.from === "window")) return { dur: 160, gap: 90 };
    if (e.from === "hand" && e.to === "resolving") return fixed(140);
    if (e.to === "exhausted") return fixed(300);
    if (e.from === "resolving" && e.to === "discard") return fixed(180);
    if (e.from === "resolving" && e.to === "habits") return fixed(250);
    if (e.from === "hand" && e.to === "discard") {
      // In a spend each staged card leaves in turn; at the end of a turn the unspent hand slides off together.
      return c.within.includes("spend") ? fixed(200) : { dur: 200, gap: 0, attach: c.prev?.e === "cardMoved" && c.prev.from === "hand" && c.prev.to === "discard" };
    }
    if (e.from === "hand" && (e.to === "window" || e.to === "unseen")) return fixed(200);
    if (e.from === "unseen" && e.to === "revealed") return fixed(220);
    if (e.from === "revealed") return fixed(160);
    if (e.from === "deck") return fixed(300);
    if (e.to === "gone") return fixed(150);
    return fixed(200);
  },
  shuffled: (e) => fixed(e.from === "deck" ? 300 : 400),
  paired: () => fixed(160),
  marked: () => fixed(0),
  mech: () => fixed(0),
  handFull: () => fixed(400),
  cardGained: () => fixed(350),
  cardRemoved: () => fixed(400),
  cardUpgraded: () => fixed(450),
  favor: () => fixed(450),
  // A heavy blow holds its pause up to 140 ms (named, notes/motion-design.md 4.10); every other hit as before.
  hit: (e, c) => fixed(220 + windowPause(e.amount, attackerWeight(c))),
  hp: (e, c) => {
    if (e.cause === "damage") return c.afterHit ? { dur: 200, gap: 0, attach: true } : fixed(200);
    if (e.cause === "bleeding") return fixed(250);
    return fixed(300);
  },
  block: (_e, c) => (c.afterHit ? { dur: 180, gap: 0, attach: true } : fixed(180)),
  status: () => fixed(180),
  energy: () => fixed(150),
  drunk: () => fixed(250),
  spendLimit: () => fixed(300),
  arrived: () => fixed(350),
  waveIn: () => fixed(0),
  // A beat that opens on a wordless panel (the Ball's rupture) holds it 2.5 s (act3-staged §3.1; any press skips).
  beatOpened: (e) => fixed(e.panel === undefined ? 0 : PANEL_MS),
  stepWorked: () => fixed(0),
  // A boss holds its defeat painting before it goes (named, notes/motion-design.md 4.10).
  stoodUp: () => fixed(450),
  moved: () => fixed(350),
  defeated: (e, c) => fixed(defeatMs(e.how, c.weight?.(e.enemy) ?? null)),
  triggered: () => fixed(250),
  // Bubbles flip together: an intent right after another starts with it.
  intent: (_e, c) => ({ dur: 150, gap: 150, attach: c.prev?.e === "intent" }),
  spent: () => fixed(200),
  hunch: () => fixed(400),
  floor: () => fixed(350),
  placed: (e) => fixed(120 + 60 * Math.max(0, e.n - 1)),
  symbolsLost: () => fixed(300),
  held: () => fixed(300),
  stepFilled: () => fixed(500),
  rewritten: () => fixed(600),
  meter: (e) => fixed(200 * Math.max(1, Math.abs(e.delta))),
  meterFull: () => fixed(800),
  // The opening line holds long enough to read when the start itself goes on past it (Head Start serving the papers at
  // the Ball): else the next line took its place within a second (the 4d look, finding 2).
  encounterStarted: (e, c) => fixed(c.startMoves === true && e.opening !== null ? Math.max(300, wordsIn([e.opening.says]) * READ_MS_PER_WORD) : 300),
  turnStarted: () => fixed(300),
  encounterEnded: (e) => fixed(e.result === "victory" ? 1200 : 1600),
  gold: () => fixed(300),
  answered: () => fixed(400),
  // "900, not blocking": the casebook line types itself while the replay goes on.
  flag: () => ({ dur: 900, gap: 0 }),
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
  runEnded: () => fixed(2000),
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
 */
export type BlockTiming = { readonly lead: number; readonly tail: number; readonly min: number; readonly cap: number | null };

const block = (lead: number, tail: number, min: number, cap: number | null): BlockTiming => ({ lead, tail, min, cap });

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
  turnStart: block(0, 0, 0, 800),
  endTurn: block(0, 200, 0, null),
  spend: block(0, 0, 0, 1400),
  enemyTurn: block(0, 0, 0, skin.motion.enemyTurnCap),
  // Wind-up, then the act, then the return; an empty block is a 200 ms "…" pulse.
  enemyAct: block(100, 150, 200, null),
  sceneAct: block(200, 0, 400, null),
  deaths: block(0, 0, 0, null),
  caseStep: block(0, 0, 500, null),
  // BUILD-WORDS W3: no card before a case, so the fight deals in at once (a followed lead's card named the case; a case
  // no card named shows its name over the first frame as the hand is dealt, CASE_NAME_MS, holding nothing).
  encounterStart: block(0, 0, 0, null),
  encounterEnd: block(0, 0, 0, null),
  day: block(0, 0, 600, null),
  reward: block(0, 0, 300, 600),
  fence: block(0, 0, 300, null),
  study: block(0, 0, 450, null),
};

/** A block's timing: an enemy act winds up as long as its actor's class needs (named, notes/motion-design.md 4.10). */
export function blockTiming(block: BlockKind, actor: Weight | null): BlockTiming {
  const bt = blockTimings[block];
  return block === "enemyAct" && actor !== null ? { ...bt, lead: ACT_LEAD[actor] } : bt;
}

/** A MISS stands where the hit would have landed before the card leaves the play point (rule 167). */
export const markTimings: { readonly [K in MarkKind]: Timing } = {
  missed: fixed(380),
};

export const beatTimings: { readonly [B in BeatKind]: number } = {
  actCard: 1200,
  rest: 1200,
  // office-and-city.md §1.1: a case's how before the boss's day, long enough to read; a press skips it. Between two acts
  // the seam types the boss's close in full instead (rule 186).
  close: 6000,
};

/** Replay speed (SPEC §7.11): Fast halves every duration; Instant folds each replay at once. */
export type Speed = "normal" | "fast" | "instant";

export const speedFactor: { readonly [S in Speed]: number } = { normal: 1, fast: 0.5, instant: 0 };
