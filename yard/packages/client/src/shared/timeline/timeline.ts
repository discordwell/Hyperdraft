// The event player (SPEC §3.1 `Timeline`, §8): turns a step's player events
// into a timeline of cues on the client's one clock, folds each event into the
// presented View as its cue starts, and lets the stage, the UI and audio
// subscribe. Skip and speed change timing only: a skip folds the rest at once,
// and every replay must end with the presented View equal to the new state's
// (SPEC §3.2 rule 4), which `settle` checks.
//
// The View folded here starts from core's `playerView` and takes core's
// `playerEvents`, so the unseen pile is held in uid order and the true draw
// order never reaches the client (SPEC §3.2 rule 5).

import type { BlockKind, EnemyUid, EventBlock, GameEvent, GameEventKind, LogEntry, StatusTable, View } from "@yard/core";
import { CLASSIC_STATUSES, foldEvents } from "@yard/core";
import type { Blow } from "./blows.ts";
import { blowsIn, neverCome } from "./blows.ts";
import type { Clock } from "./clock.ts";
import type { Actor, BeatKind, Cue, Delivered, Flash, Mark, TimedCue } from "./cue.ts";
import type { Speed } from "./durations.ts";
import { BEATS, CARD_TO_HAND, CLOSED_AT, FLASH, HAND_OUT_EVERY, LAST_CONTACT, LAST_HOLD, COMES_FIRST, LIES_SEEN, ROOM_COMES, WALKED_IN, beatTimings, blockTiming, blockTimings, eventTiming, markTimings, speedFactor } from "./durations.ts";
import type { Weight } from "../theme/weight.ts";
import { AUGIE_HARD, HARD } from "../theme/weight.ts";
import { sameView } from "./display.ts";

/** "own": the player's play or choice, whose controls stay live (SPEC §6.10). "other": every other replay, where a press skips, until his turn begins in it (`hisTurn`). */
export type ReplayKind = "own" | "other";

export type Replay = {
  /** What the player may see of the step's events (core's playerEvents). */
  readonly events: readonly EventBlock[];
  /** playerView of the new state: where the presented View must end. */
  readonly expected: View;
  readonly kind: ReplayKind;
  /** Client beats played before the events (the intro card of a new run, Rest). */
  readonly beats?: readonly BeatKind[];
  /** A beat held longer than durations.ts `beatTimings` says, in ms at Normal (the run's first card, with Act 1's call). */
  readonly holds?: { readonly [B in BeatKind]?: number };
  /** The bill's moments, each laid after the event or at the block edge it names (cue.ts `Mark`). */
  readonly marks?: readonly Mark[];
  /**
   * An enemy's weight class by uid (theme/weight.ts), from the store's known enemies: a heavy enemy's act winds up
   * longer, a heavy blow holds longer, a boss falls slower (notes/motion-design.md 4.10). Without it every enemy is timed
   * as a man.
   */
  readonly weight?: (uid: number) => Weight | null;
  /**
   * How long an enemy, by uid, steps out of the row to strike Augie, or `on` of its own row, before its wind-up
   * (theme/weight.ts `STEP_OUT`), in ms at Normal, 0 for one that strikes from where it stands; the stage measures it from
   * where the figures stand (stage/reach.ts). An act that strikes leads by it more, and the enemy turn's cap holds it.
   * Without it, none.
   */
  readonly step?: (uid: number, on?: number) => number;
  /**
   * How long Augie needs, by the uid of the enemy his play strikes first, from the card leaving his hand to that blow:
   * his dash to it and his wind-up (stage/director.ts `dash`), in ms at Normal, 0 for a blow from where he stands. `after`:
   * from his blow on that enemy to this one. The blow is laid no sooner. Without it, none.
   */
  readonly dash?: (uid: number, after?: number) => number;
};

export type Settled = { readonly replay: number; readonly foldOk: boolean; readonly mismatch: string | null };

type MutCue = { cue: Cue; at: number; dur: number; seq: number; view: View; waits?: number; flash?: Flash; /** Nothing waits for its end (Timing.runsOn). */ runsOn?: true; /** The time a beat keeps under a cap (durations.ts `BEATS`). */ keeps?: number };

type LayoutState = {
  t: number;
  busyUntil: number;
  anchorAt: number;
  prev: GameEvent | null;
  afterHit: boolean;
  /** Whether what comes is a keepsake's or a Habit's doing (TimingCtx.byThing). */
  byThing: boolean;
  /** Whom it has struck in the moment at `anchorAt`. */
  struck: ReadonlySet<"player" | EnemyUid>;
  view: View;
  readonly cues: MutCue[];
  /** The marks not yet laid; each is laid once, at its anchor. */
  readonly marks: Mark[];
  readonly weight: (uid: number) => Weight | null;
  readonly step: (uid: number, on?: number) => number;
  /** The step-outs laid so far (ms): an enemy turn's cap grows by those of its acts. */
  stepped: number;
  readonly dash: (uid: number, after?: number) => number;
  /** When each who comes in in this replay sets out for his place. */
  readonly came: Map<EnemyUid, number>;
  /** The last blow of his on a foe: on whom, and when. */
  his: { readonly on: EnemyUid; readonly at: number } | null;
  /** When the last blow on anybody landed, and when it is over. */
  struckAt: number;
  over: number;
  /** The play under way: when its card left the hand, and how long after that its first blow may land (`Replay.dash`). */
  played: { from: number | null; need: number } | null;
  /** The game's statuses (TimelineOptions.statuses). */
  readonly statuses: StatusTable;
  /** Inside a fight's start that goes on to fill a step that speaks or open a beat (TimingCtx.startMoves). */
  startMoves: boolean;
  /** What each hit comes to (blows.ts), read ahead. */
  readonly blows: ReadonlyMap<GameEvent, Blow>;
  /** What is not told of a won fight's end (blows.ts). */
  readonly untold: ReadonlySet<GameEvent>;
  /**
   * When the case may close: `LAST_CONTACT` after the blow that ends the fight (a boss takes longer to go down). What a
   * felled man sets off, his step's stamp among it, runs on under that. Null where a stamp ends it: the lamps go out on that
   * stamp (stage/director.ts `stamped`), and nothing is waited for.
   */
  closes: number | null;
  /** When the last card of the old hand has left it: the new one is not dealt before. */
  handOut: number;
  /** When the last man to leave the fight in a play of his began to. */
  fell: number | null;
  /** Until when the stamp of a won fight stands that ends the run: the ending waits for that. */
  stamped: number;
};

/** One event folded into a view, as the presented View takes it when the event's cue starts; `statuses` is the game's. */
export function foldOne(view: View, e: GameEvent, statuses: StatusTable = CLASSIC_STATUSES): View {
  return foldEvents(view, [{ block: "play", label: "", children: [e] }], statuses);
}

function push(s: LayoutState, cue: Cue, at: number, dur: number): void {
  s.cues.push({ cue, at, dur, seq: s.cues.length, view: s.view });
}

function layoutEvent(e: GameEvent, within: readonly BlockKind[], actor: Actor, s: LayoutState): void {
  if (s.untold.has(e)) return;
  const blow = s.blows.get(e);
  const on = e.e !== "hit" ? null : e.target.unit === "enemy" ? e.target.uid : e.target.unit;
  const andHim = on !== null && s.byThing && s.afterHit && !s.struck.has(on);
  const tm = eventTiming(e, { prev: s.prev, afterHit: s.afterHit, byThing: s.byThing, andHim, within, actor, weight: s.weight, startMoves: s.startMoves, blow });
  if (e.e === "ending") s.t = Math.max(s.t, s.stamped);
  // Augie's first blow of a play waits for his dash to the man it strikes (the join's look, defect 2), whatever sets it
  // off: a Habit's blow in the play of a card that is no Attack is his fist too (stage/driver.ts `firstBlow`).
  const p = s.played;
  if (p !== null && p.from !== null && p.need > 0 && e.e === "hit" && e.target.unit === "enemy") {
    s.t = Math.max(s.t, p.from + p.need);
    p.need = 0;
  }
  // From one man to another he has a way to go, the further the longer.
  const ends = blow?.ends !== true || blow.by !== "you" ? null : typeof on === "number" ? on : e.e === "hp" && e.unit.unit === "enemy" ? e.unit.uid : null;
  const his = ends ?? (on !== null && typeof on === "number" && blow?.by === "you" && tm.attach !== true ? on : null);
  if (his !== null) {
    // To a boss he ends he goes from his place, once the last blow on anybody is over.
    const way = ends !== null && (s.his === null || s.his.at < s.struckAt) ? s.over + s.dash(ends) : s.his === null || s.his.on === his ? 0 : s.his.at + s.dash(his, s.his.on);
    const there = Math.max((s.came.get(his) ?? Number.NEGATIVE_INFINITY) + COMES_FIRST, way);
    const before = s.cues.at(-1);
    if (there > s.t && before !== undefined) {
      before.keeps = Math.max(before.keeps ?? 0, there - before.at);
      s.t = there;
    }
  }
  // A beat's painting covers the whole page: whoever has just come in stands there first.
  if (e.e === "beatOpened" && e.panel !== undefined) {
    const there = Math.max(...s.came.values()) + WALKED_IN, before = s.cues.at(-1);
    if (there > s.t && before !== undefined) {
      before.keeps = Math.max(before.keeps ?? 0, there - before.at);
      s.t = there;
    }
  }
  const comes = (e.e === "waveIn" || e.e === "arrived") && s.fell !== null ? Math.max(0, s.fell + LIES_SEEN - s.t) : 0;
  s.t += comes;
  const attach = tm.attach === true;
  const at = attach ? s.anchorAt : s.t;
  if (attach) s.t = Math.max(s.t, at + tm.gap);
  else {
    s.anchorAt = s.t;
    s.t += tm.gap;
  }
  if (tm.runsOn !== true) s.busyUntil = Math.max(s.busyUntil, at + tm.dur);
  if (e.e === "cardMoved" && e.from === "hand" && within.at(-1) === "endTurn") s.handOut = Math.max(s.handOut, at) + HAND_OUT_EVERY;
  if (e.e === "encounterEnded" && e.result === "victory") s.stamped = at + CLOSED_AT + LAST_HOLD;
  if (blow?.fells === "last") s.closes = e.e !== "defeated" ? at + LAST_CONTACT : Math.max(s.closes ?? 0, at + tm.gap);
  s.view = foldOne(s.view, e, s.statuses);
  push(s, { t: "event", event: e, within, actor, ...(blow === undefined ? {} : { blow }) }, at, tm.dur);
  if (tm.runsOn === true) s.cues.at(-1)!.runsOn = true;
  if (BEATS.has(e.e)) s.cues.at(-1)!.keeps = tm.gap;
  if (comes > 0) s.cues.at(-1)!.waits = comes;
  if (his !== null) s.his = { on: his, at };
  if (e.e === "hit") [s.struckAt, s.over] = [at, at + tm.dur];
  if (e.e === "arrived") s.came.set(e.enemy, at);
  if (on !== null) s.struck = new Set([...(attach ? s.struck : []), on]);
  if (e.e === "defeated" && e.up === undefined && (within.includes("play") || within.includes("spend"))) s.fell = at;
  if (p !== null && p.from === null && e.e === "cardMoved" && e.from === "hand" && e.to === "resolving") p.from = at;
  s.afterHit = e.e === "hit" || (attach && s.afterHit);
  s.byThing = e.e === "triggered" ? e.by.src !== "enemy" : s.byThing && GIVEN.has(e.e);
  s.prev = e;
  if (e.e === "cardMoved") {
    const k = e.from === "hand" && e.to === "resolving" ? s.marks.findIndex((m) => m.mark === "missed" && m.card === e.card) : -1;
    if (k >= 0) layoutMark(s.marks.splice(k, 1)[0]!, within, s, at);
  }
}

/** What a keepsake or a Habit does beside drawing a card, which a `triggered` tells of before. */
const GIVEN: ReadonlySet<GameEventKind> = new Set<GameEventKind>(["hit", "hp", "block", "status", "energy"]);

/** A mark after the event it follows (a miss). */
function layoutMark(m: Mark, within: readonly BlockKind[], s: LayoutState, eventAt: number): void {
  const tm = markTimings[m.mark];
  const at = tm.attach === true ? eventAt : s.t;
  if (tm.attach !== true) s.t += tm.gap;
  s.busyUntil = Math.max(s.busyUntil, at + tm.dur);
  push(s, { t: "mark", mark: m, within }, at, tm.dur);
}

type Hit = Extract<GameEvent, { readonly e: "hit" }>;

/** The first blow among `entries` that is one of `those`, nested blocks included; null for none. */
function firstBlow(entries: readonly LogEntry[], those: (x: Hit) => boolean): Hit | null {
  for (const x of entries) {
    const hit = "block" in x ? firstBlow(x.children, those) : x.e === "hit" && those(x) ? x : null;
    if (hit !== null) return hit;
  }
  return null;
}

/** Whether an act shows nothing: no word, no move, no mark. */
const nothingIn = (entries: readonly LogEntry[]): boolean => entries.every((x) => !("block" in x) && (x.e === "mech" || x.e === "marked"));

/** Whether a fight's start fills a step that speaks or opens a beat, nested blocks included (its triggers'). */
function movesOn(entries: readonly LogEntry[]): boolean {
  return entries.some((x) => ("block" in x ? movesOn(x.children) : x.e === "beatOpened" || (x.e === "stepFilled" && x.line !== undefined)));
}

function layoutBlock(b: EventBlock, within: readonly BlockKind[], actor: Actor, s: LayoutState): void {
  let own: Actor = actor;
  if (b.block === "enemyAct") own = b.actor ?? null;
  if (b.block === "sceneAct") own = "scene";
  // What an act strikes: Augie with an attack, or one of its own row.
  const strikes = b.block === "enemyAct" && typeof own === "number" ? firstBlow(b.children, (x) => (x.target.unit === "enemy" ? x.target.uid !== own && s.blows.get(x)?.by === "actor" : x.attack)) : null;
  const timing = blockTiming(b.block, b.block !== "enemyAct" || nothingIn(b.children) ? null : { weight: typeof own === "number" ? s.weight(own) : null, points: strikes?.amount ?? null });
  // An enemy that strikes from where it cannot reach its man steps out first: its act leads by the steps' time.
  const step = strikes !== null && typeof own === "number" ? Math.max(0, s.step(own, strikes.target.unit === "enemy" ? strikes.target.uid : undefined)) : 0;
  const steppedBefore = s.stepped;
  const outerPlay = s.played;
  const blow = b.block === "play" || (within.length === 0 && blockTimings[b.block].beats === true) ? firstBlow(b.children, (x) => x.target.unit === "enemy") : null;
  // He winds up while the card flies into his hand, or his keepsakes light, and dashes to a man further off; a hard blow takes longer.
  const need = blow?.target.unit !== "enemy" ? 0 : Math.max(CARD_TO_HAND, s.dash(blow.target.uid)) + (blow.amount >= HARD ? AUGIE_HARD : 0);
  // An answer (a scry's, a step chosen) is a play without a card: he is off as it begins.
  if (b.block === "play") s.played = { from: b.children.some((x) => !("block" in x) && x.e === "cardMoved" && x.to === "resolving") ? null : s.t, need };
  s.stepped += step;
  if (b.block === "encounterStart") s.startMoves = movesOn(b.children);
  if (b.block === "encounterEnd" && s.closes !== null) s.t = Math.max(s.cues.at(-1)?.at ?? 0, s.closes);
  const comes = b.block === "sceneAct" && firstBlow(b.children, (x) => s.blows.get(x)?.by === null) !== null ? ROOM_COMES : 0;
  const bt = step + comes > 0 ? { ...timing, lead: timing.lead + step + comes } : timing;
  if (b.block === "turnStart") s.t = Math.max(s.t, s.handOut);
  const start = s.t;
  s.prev = null;
  s.afterHit = false;
  s.byThing = false;
  push(s, { t: "block", block: b.block, label: b.label, edge: "start", within, actor: own }, start, 0);
  s.t += bt.lead;
  const childStart = s.t;
  const first = s.cues.length;
  const outerBusy = s.busyUntil;
  s.busyUntil = childStart;
  s.anchorAt = childStart;
  layoutEntries(b.children, [...within, b.block], own, s);
  let end = Math.max(s.t, s.busyUntil);
  // A fight that begins in this block (a boss's, as the reward before his day is taken) has its own time: the cap is for what comes before it.
  const fight = s.cues.findIndex((c, i) => i >= first && c.cue.t === "block" && c.cue.block === "encounterStart" && c.cue.edge === "start");
  const until = fight === -1 ? s.cues.length : fight;
  const natural = (fight === -1 ? end : s.cues[fight]!.at) - childStart;
  // The cap (an enemy turn's budget, SPEC §8.6) holds the step-outs laid inside it on top of the rest.
  const cap = bt.cap === null ? null : bt.cap + (s.stepped - steppedBefore);
  if (cap !== null && bt.beats === true) {
    end -= squeeze(s, first, until, childStart, childStart + natural, cap);
    if (within.length === 0) end += runsIn(s, first, start + need);
  }
  else if (cap !== null && natural > cap) {
    const f = cap / natural;
    for (let i = first; i < s.cues.length; i++) {
      const c = s.cues[i]!;
      if (i >= until) c.at -= natural - cap;
      else {
        c.at = childStart + (c.at - childStart) * f;
        c.dur *= f;
      }
    }
    if (s.closes !== null && s.closes > childStart) s.closes = childStart + (s.closes - childStart) * f;
    end -= natural - cap;
  }
  end = Math.max(end + bt.tail, start + bt.min);
  s.t = end;
  s.busyUntil = Math.max(outerBusy, end);
  s.prev = null;
  s.afterHit = false;
  s.byThing = false;
  push(s, { t: "block", block: b.block, label: b.label, edge: "end", within, actor: own }, end, 0);
  if (b.block === "play") s.played = outerPlay;
  if (b.block === "encounterStart") s.startMoves = false;
}

/**
 * Draws a block's cues from `first` to `until` together: a beat keeps its time (durations.ts `BEATS`), as does what a
 * block in it with beats of its own has seen to, and the act of one who goes first as your turn ends; the rest takes what these leave of `cap`, and half of it at the least.
 * All that comes after moves up. Returns by how much the block is shorter.
 */
function squeeze(s: LayoutState, first: number, until: number, from: number, end: number, cap: number): number {
  const cues = s.cues.slice(first, until);
  const seen = cues.flatMap((c, i) => {
    if (c.cue.t !== "block" || c.cue.edge !== "start" || (blockTimings[c.cue.block].beats !== true && c.cue.block !== "enemyAct")) return [];
    const { block } = c.cue;
    return [{ from: c.at, to: cues.slice(i).find((x) => x.cue.t === "block" && x.cue.block === block && x.cue.edge === "end")!.at }];
  });
  const starts = [...new Set([from, ...cues.map((c) => c.at)])].filter((t) => t < end);
  const spans = starts.map((t, i) => {
    const ms = (starts[i + 1] ?? end) - t;
    return { t, ms, keeps: seen.some((x) => t >= x.from && t < x.to) ? ms : Math.min(ms, Math.max(0, ...cues.map((c) => (c.at === t ? (c.keeps ?? 0) : 0)))) };
  });
  const kept = spans.reduce((n, x) => n + x.keeps, 0), rest = end - from - kept;
  const share = Math.max(cap - kept, cap / 2) / rest;
  if (rest === 0 || share >= 1) return 0;
  /** Where a moment of the block, or after it, comes to stand. */
  const now = (t: number): number => spans.reduce((at, x) => at - Math.max(0, Math.min(x.ms, t - x.t) - x.keeps) * (1 - share), t);
  const soft = new Set(spans.filter((x) => x.keeps === 0).map((x) => x.t));
  for (const c of s.cues.slice(first)) {
    if (soft.has(c.at) && c.runsOn !== true) c.dur *= share;
    if (c.waits !== undefined) c.waits = now(c.at) - now(c.at - c.waits);
    c.at = now(c.at);
  }
  s.handOut = now(s.handOut);
  if (s.closes !== null) s.closes = now(s.closes);
  if (s.fell !== null) s.fell = now(s.fell);
  return end - now(end);
}

/** Has the first blow of his from cue `first` on land at `from` at the soonest, and all after it as much later. Returns by how much. */
function runsIn(s: LayoutState, first: number, from: number): number {
  const i = s.cues.findIndex((c, k) => k >= first && c.cue.t === "event" && c.cue.event.e === "hit" && c.cue.event.target.unit === "enemy");
  const late = i === -1 ? 0 : Math.max(0, from - s.cues[i]!.at);
  if (late === 0) return 0;
  for (const c of s.cues.slice(i)) c.at += late;
  if (s.closes !== null) s.closes += late;
  if (s.fell !== null && s.fell >= s.cues[i]!.at - late) s.fell += late;
  return late;
}

function layoutEntries(entries: readonly LogEntry[], within: readonly BlockKind[], actor: Actor, s: LayoutState): void {
  for (const entry of entries) {
    if ("block" in entry) layoutBlock(entry, within, actor, s);
    else layoutEvent(entry, within, actor, s);
  }
}

/**
 * The cue his turn begins with, where the replay ends in it: from there on the controls are his, and he takes a card as
 * it is dealt. Infinity where the turn's start goes on to more, the fight's end or a picture with words.
 */
function hisTurn(cues: readonly TimedCue[]): number {
  const i = cues.findIndex(({ cue: c }) => c.t === "block" && c.block === "turnStart" && c.edge === "start" && c.within.length === 0);
  const more = cues.slice(i + 1).some(({ cue: c }) => (c.t === "block" && c.edge === "start" && c.within.length === 0) || (c.t === "event" && c.event.e === "beatOpened" && c.event.panel !== undefined));
  return i === -1 || more ? Number.POSITIVE_INFINITY : i;
}

/** What lights on a `triggered`: a relic, or a card in play. */
function lit(c: Cue): string | null {
  if (c.t !== "event" || c.event.e !== "triggered" || c.event.by.src === "enemy") return null;
  return c.event.by.src === "relic" ? `relic ${c.event.by.relic}` : `card ${c.event.by.card}`;
}

/** Tells each flash of the lights that still stand as it comes (cue.ts `Flash`). */
function lights(cues: readonly MutCue[]): void {
  const on = new Map<string, { until: number; times: number }>();
  for (const c of cues) {
    const what = lit(c.cue);
    if (what === null) continue;
    const mine = on.get(what);
    const times = mine !== undefined && mine.until > c.at ? mine.times + 1 : 1;
    c.flash = { times, among: [...on].filter(([k, l]) => k !== what && l.until > c.at).length };
    on.set(what, { until: c.at + FLASH, times });
  }
}

/**
 * Lays a replay out on its clock: cues depth first in log order, each with its
 * start and length at `speed`, and the presented View after it. Starts never
 * go backwards, so folding at each start folds in log order.
 */
export function layoutReplay(from: View, events: readonly EventBlock[], beats: readonly BeatKind[], speed: Speed, marks: readonly Mark[] = [], weight: (uid: number) => Weight | null = () => null, step: (uid: number, on?: number) => number = () => 0, dash: (uid: number, after?: number) => number = () => 0, holds: Replay["holds"] = {}, statuses: StatusTable = CLASSIC_STATUSES): { readonly cues: readonly TimedCue[]; readonly total: number } {
  const s: LayoutState = { t: 0, busyUntil: 0, anchorAt: 0, prev: null, afterHit: false, byThing: false, struck: new Set(), view: from, cues: [], marks: [...marks], weight, step, stepped: 0, dash, came: new Map(), his: null, struckAt: 0, over: 0, played: null, statuses, startMoves: false, blows: blowsIn(events, (uid) => weight(uid) === "boss"), untold: neverCome(events), closes: null, handOut: 0, fell: null, stamped: 0 };
  for (const beat of beats) {
    const ms = holds[beat] ?? beatTimings[beat];
    push(s, { t: "beat", beat, edge: "start" }, s.t, ms);
    s.t += ms;
    push(s, { t: "beat", beat, edge: "end" }, s.t, 0);
  }
  s.busyUntil = s.t;
  layoutEntries(events, [], null, s);
  lights(s.cues);
  const f = speedFactor[speed];
  const total = Math.max(s.t, s.busyUntil) * f;
  const cues = s.cues.map((c): TimedCue => ({ cue: c.cue, at: c.at * f, dur: c.dur * f, seq: c.seq, view: c.view, ...(c.waits === undefined ? {} : { waits: c.waits * f }), ...(c.flash === undefined ? {} : { flash: c.flash }) }));
  return { cues, total };
}

export type TimelineOptions = {
  /** Throw on a fold mismatch instead of snapping (development and tests; SPEC §3.2 rule 4). */
  readonly strict: boolean;
  /**
   * The game's statuses (core `statusTableOf(game)`): a fight's start and a foe coming in hold each of them at 0, as
   * the engine gives them. The classic four when absent (X4c, ask T4-fold-client).
   */
  readonly statuses?: StatusTable;
  /** Whether the replay stands still where it is: something he opened lies over the page it plays on. Never when absent. */
  readonly waits?: () => boolean;
};

export class Timeline {
  /** The cue from which on the running replay is his (`hisTurn`). */
  private his = Number.POSITIVE_INFINITY;
  private readonly clock: Clock;
  /** Whether what plays stands still now, the replay and every motion on its clock (stage/clock.ts). */
  readonly waits: () => boolean;
  private readonly strict: boolean;
  private readonly statuses: StatusTable;
  private presented: View;
  private cues: readonly TimedCue[] = [];
  private next = 0;
  private t = 0;
  private total = 0;
  private lastNow = 0;
  private rate = 1;
  private skips = 0;
  private running = false;
  private stopped = false;
  private current: Replay | null = null;
  private id = 0;
  private readonly listeners = new Set<(d: Delivered) => void>();
  private readonly settleListeners = new Set<(s: Settled) => void>();
  private readonly dropListeners = new Set<() => void>();
  private readonly backListeners = new Set<() => void>();
  speed: Speed = "normal";
  /** The last replay's fold check (SPEC §14.2 foldOk). */
  lastFoldOk = true;
  readonly errors: string[] = [];

  constructor(clock: Clock, view: View, opts: TimelineOptions) {
    this.clock = clock;
    this.presented = view;
    this.strict = opts.strict;
    this.waits = opts.waits ?? (() => false);
    this.statuses = opts.statuses ?? CLASSIC_STATUSES;
  }

  /** The presented View: what the screen shows now. */
  view(): View {
    return this.presented;
  }

  busy(): boolean {
    return this.running && !this.stopped;
  }

  kind(): ReplayKind | null {
    return !this.running || this.current === null ? null : this.next > this.his ? "own" : this.current.kind;
  }

  replayId(): number {
    return this.id;
  }

  /** The running replay's rate: 1, or 4 after a first skip (SPEC §6.10). Audio reads it to time sounds and to hear a skip. */
  playRate(): number {
    return this.running ? this.rate : 1;
  }

  /** Milliseconds into the running replay, and its length, at the current speed. */
  progress(): { readonly t: number; readonly total: number } {
    return { t: this.t, total: this.total };
  }

  /** The running replay's cues still to come, in order: the stage times a wind-up to land on its blow (stage/driver.ts). */
  pending(): readonly TimedCue[] {
    return this.running ? this.cues.slice(this.next) : [];
  }

  /** Whether somebody loses health in what is played now, told or still to come. */
  strikes(): boolean {
    return this.busy() && this.cues.some(({ cue }) => cue.t === "event" && (cue.event.e === "hit" || (cue.event.e === "hp" && cue.event.delta < 0)));
  }

  subscribe(fn: (d: Delivered) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  onSettle(fn: (s: Settled) => void): () => void {
    this.settleListeners.add(fn);
    return () => this.settleListeners.delete(fn);
  }

  /** `fn` is called whenever a step of the turn he is in is taken back (`back`), before the page shows it: no cue says so. */
  onBack(fn: () => void): () => void {
    this.backListeners.add(fn);
    return () => this.backListeners.delete(fn);
  }

  /** `fn` is called whenever what was told is taken back (`drop`): no cue says so. */
  onDrop(fn: () => void): () => void {
    this.dropListeners.add(fn);
    return () => this.dropListeners.delete(fn);
  }

  /** Snaps to a view with no replay: a load, an undo, a new session. */
  reset(view: View): void {
    this.end();
    this.presented = view;
    this.lastFoldOk = true;
  }

  /** Snaps to `view`, where the table stood before a step of this turn. */
  back(view: View): void {
    this.reset(view);
    for (const fn of this.backListeners) fn();
  }

  /** Snaps to `view` with the running replay's rest untold: the step it tells was taken back. */
  drop(view: View): void {
    this.running = false;
    this.stopped = false;
    this.current = null;
    this.reset(view);
    for (const fn of this.dropListeners) fn();
  }

  /** Starts a replay from the presented View. A replay still running jumps to its end first. */
  play(replay: Replay): void {
    this.end();
    this.id++;
    this.current = replay;
    const laid = layoutReplay(this.presented, replay.events, replay.beats ?? [], this.speed, replay.marks ?? [], replay.weight, replay.step, replay.dash, replay.holds, this.statuses);
    this.cues = laid.cues;
    this.his = replay.kind === "own" ? -1 : hisTurn(laid.cues);
    this.total = laid.total;
    this.next = 0;
    this.t = 0;
    this.rate = 1;
    this.skips = 0;
    this.running = true;
    this.lastNow = this.clock.now();
    if (this.total === 0) {
      this.deliverUntil(Number.POSITIVE_INFINITY, this.speed === "instant");
      if (!this.stopped) this.settle();
      return;
    }
    this.deliverUntil(0, false);
    const id = this.id;
    this.clock.loop(() => this.frame(id));
  }

  /** A press during a replay: the first plays the rest at 4 times speed, the second jumps to the end (SPEC §6.10). */
  skip(): void {
    if (!this.running) return;
    this.skips++;
    if (this.skips === 1) this.rate = 4;
    else this.finish();
  }

  /** He takes up his next card: whoever waits until the fallen has been seen (`LIES_SEEN`) comes in at once. */
  comeOn(): void {
    if (!this.running) return;
    const i = this.cues.findIndex((c, n) => n >= this.next && (c.waits ?? 0) > 0);
    if (i === -1) return;
    const early = Math.min(this.cues[i]!.waits!, this.cues[i]!.at - this.t);
    this.cues = this.cues.map((c, n) => (n < i ? c : { ...c, at: c.at - early, ...(n === i ? { waits: 0 } : {}) }));
    this.total -= early;
  }

  /** What was held until `till` is over now, and all that follows comes that much sooner. */
  passes(till: number): void {
    const early = till - this.t;
    if (!this.running || early <= 0) return;
    this.cues = this.cues.map((c, n) => (n < this.next ? c : { ...c, at: Math.max(this.t, c.at - early) }));
    this.total -= early;
  }

  /** Jumps the running replay to its end, or to where it stops: the rest folds at once, as snaps. */
  finish(): void {
    if (!this.running) return;
    this.deliverUntil(Number.POSITIVE_INFINITY, true);
    if (!this.stopped) this.settle();
  }

  /** Jumps the running replay to its end, through wherever it stops. */
  end(): void {
    while (this.running) {
      this.stopped = false;
      this.finish();
    }
  }

  /** Stops the running replay after the cue being told, until `goOn`: the page is the player's meanwhile, and nothing is busy. */
  stop(): void {
    if (this.running) this.stopped = true;
  }

  /** A stopped replay plays on from there. */
  goOn(): void {
    if (!this.running || !this.stopped) return;
    this.stopped = false;
    this.rate = 1;
    this.skips = 0;
    if (this.total === 0) {
      this.finish();
      return;
    }
    this.lastNow = this.clock.now();
    const id = this.id;
    this.clock.loop(() => this.frame(id));
  }

  private frame(id: number): boolean {
    if (!this.running || this.stopped || id !== this.id) return false;
    const now = this.clock.now();
    const waits = this.waits();
    if (!waits) this.t += (now - this.lastNow) * this.rate;
    this.lastNow = now;
    if (waits) return true;
    this.deliverUntil(this.t, false);
    if (this.stopped) return false;
    if (this.t >= this.total) {
      this.settle();
      return false;
    }
    return true;
  }

  private deliverUntil(t: number, snap: boolean): void {
    while (!this.stopped && this.next < this.cues.length && this.cues[this.next]!.at <= t) {
      const c = this.cues[this.next]!;
      this.next++;
      this.presented = c.view;
      const d: Delivered = { ...c, snap, replay: this.id };
      for (const fn of this.listeners) fn(d);
    }
  }

  private settle(): void {
    const replay = this.current;
    this.running = false;
    this.current = null;
    if (replay === null) return;
    const mismatch = sameView(this.presented, replay.expected);
    this.lastFoldOk = mismatch === null;
    if (mismatch !== null) {
      const msg = `fold mismatch after replay ${this.id}: ${mismatch}`;
      this.errors.push(msg);
      if (this.strict) throw new Error(msg);
      this.presented = replay.expected;
    }
    const s: Settled = { replay: this.id, foldOk: mismatch === null, mismatch };
    for (const fn of this.settleListeners) fn(s);
  }
}
