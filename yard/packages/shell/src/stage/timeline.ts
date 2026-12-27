// The event player: lays a step's shown log out as cues on the page's one clock, folds each event into the presented
// view as its cue starts, and delivers each cue with its beats to the stage, the overlay and the store. Skip and speed
// change timing only: a skip folds the rest at once, and every replay must end with the presented view equal to the new
// state's (`Engine.differ`), which `settle` checks.
//
// A cue is timed by its beats (timing.ts), never by the game's event kinds: the game's cue table says what each cue
// means on screen, and the shell times that. A cue whose beats are none (an event nothing shows: a number changing with
// the hit before it) starts with the cue before it and takes no time, so a hit's number shows on the blow's frame. An
// attack's cue lasts until its first hit lands, so the stage lands the blow on that frame whatever came between.

import type { Beat, BeatKind, Block, BlowAhead, CardPlayed, Clock, Cue, CueTable, Delivered, Engine, EventOf, FallAhead, FallHow, GameShape, Log, MotionLevel, MotionSetting, ObsOf, Pressed, Replay, ReplayProgress, Replayer, ReplayerDeps, Settled, Speed, ViewOf } from "../game.ts";
import { isBlock } from "../game.ts";
import { Strikes } from "./beats.ts";
import { levelOf } from "./level.ts";
import { actsOn, isBack, isPile, playedIn, sentFrom } from "./played.ts";
import type { TimingCtx } from "./timing.ts";
import { HOME_MS, MOVE_MS, PRESS_LEAD_MS, SKIP_RATE, cueTiming, returnMs, speedFactor } from "./timing.ts";
import { KILL_GAP, blowPause } from "./weight.ts";

/** A cue placed on the replay's clock, with the presented view once it has landed. Times are ms at the laid speed. */
export type Laid<G extends GameShape> = { readonly cue: Cue<EventOf<G>>; readonly beats: readonly Beat[]; readonly at: number; readonly dur: number; readonly seq: number; readonly view: ViewOf<G>; readonly blows?: Readonly<Record<string, readonly BlowAhead[]>>; readonly plays?: CardPlayed; readonly falls?: readonly FallAhead<EventOf<G>>[]; readonly fell?: true };

type MutLaid<G extends GameShape> = Omit<Laid<G>, "beats" | "dur" | "blows" | "plays" | "falls"> & { beats: readonly Beat[]; dur: number; blows?: Record<string, BlowAhead[]>; plays?: CardPlayed; falls?: readonly FallAhead<EventOf<G>>[] };

/** A play whose card flies to where it acts, as it is laid: when it is there, who plays it and on whom, when its first effect lands and whether that is a blow, and when the hand has it back. */
type Play = { readonly uid: number; readonly there: number; to: string | null; by: string | null; on: readonly string[]; acts: number | null; blow: boolean; back: number | null };

/** What a cue before a play's first effect says of it: who plays the card, and at whom a blow is aimed. */
function reads(p: Play, beats: readonly Beat[]): void {
  for (const b of beats) {
    if (b.beat !== "pose" && b.beat !== "attack") continue;
    p.by ??= b.who;
    if (b.beat === "attack" && b.hits > 0 && p.on.length === 0) p.on = b.at;
  }
}

type LayoutState<G extends GameShape> = {
  t: number;
  /** When everything laid so far has finished moving (within the block being laid). */
  busy: number;
  /** Where the last cue that took time started: a cue with no beats starts with it. */
  anchor: number;
  /** When the next card on its way beside what is still running sets out (Beat "card" `beside`), or null where the last cue that took time was none. */
  next: number | null;
  view: ViewOf<G>;
  readonly log: Log<EventOf<G>>;
  readonly cues: MutLaid<G>[];
  readonly strikes: Strikes;
  /** Each attacker's attack cue still waiting for its first hit: that hit's start ends the cue. */
  readonly awaiting: Map<string, MutLaid<G>>;
  /** The blows landed of each figure's newest attack, filled as its hits are laid. */
  readonly landing: Map<string, BlowAhead[]>;
  /** Each figure's pose that an attack of its own may yet join: its cue, and the latest that attack may start. */
  readonly posed: Map<string, { readonly laid: MutLaid<G>; until: number }>;
  /** Each figure's last hit: where it was laid, and its pause if it got through (a fall on its frame waits for it). */
  readonly lastHit: Map<string, { readonly at: number; readonly pause: number | null }>;
  /** Who went down and lies there: gone from the fight after that, he takes no time and holds up no cut. */
  readonly low: Set<string>;
  /** Each figure whose last blow got through, with nothing seen since but what may stand beside one: that blow's cue, and how long after it the figure would begin to fall. */
  readonly struck: Map<string, { readonly by: MutLaid<G>; readonly after: number }>;
  /** Until when a fall that went with its blow holds what is no blow of the same attack. */
  falls: number;
  /** When every going under way has ended: a cut waits for it (ask T7-fall-cut). */
  gone: number;
  /** When the last blow of the replay has landed and shown its number, or null before one: a cut holds past it. */
  blow: number | null;
  /** When the last cue that holds the page is over. */
  held: number;
  /** The play being laid whose card flies, or null. */
  play: Play | null;
  /** When the last card played is in its pile: the replay lasts until then, and holds nothing for it. */
  home: number;
};

export type LayoutDeps<G extends GameShape> = {
  readonly engine: Pick<Engine<G>, "fold">;
  readonly cues: Pick<CueTable<G>, "beats">;
  readonly obs: ObsOf<G> | null;
  /** The step's first observation (Replay.before), or null. */
  readonly before?: ObsOf<G> | null;
  readonly timing: TimingCtx;
};

/** How long the page holds a blow's end before a cut turns it, by motion level: a beat to see it land, at every level. */
export const LAST_BLOW_HOLD_MS: Readonly<Record<MotionLevel, number>> = { off: 500, light: 600, lively: 700 };
const lastBlowHold = (level: MotionLevel): number => LAST_BLOW_HOLD_MS[level];

/** How long the page stands still once the last that fell with a blow has gone, before a cut turns it. */
export const STILL_MS = 300;

/** How long a played card lies on where its first effect landed: past the blow's stop, its number read (filmed 2026-12-23: it flew off in the frame the blow came). */
export const LIES_ON_MS = 150;

/** What may stand beside a blow, or between it and the fall it brings, and not come between the two. */
const BESIDE: ReadonlySet<BeatKind> = new Set<BeatKind>(["hit", "defeat", "guard", "heal", "status", "card", "trips", "sound", "pace", "under", "decided"]);

/** The pause a hit holds before what its force adds, as the stage holds it (director.ts `hit`). */
const pauseOf = (b: Extract<Beat, { readonly beat: "hit" }>): number => blowPause({ ...b, force: 0 });

function lay<G extends GameShape>(s: LayoutState<G>, cue: Cue<EventOf<G>>, d: LayoutDeps<G>): MutLaid<G> {
  // Each hit is the newest attack's with a hit owed to its victim (beats.ts `Strikes`): a hit the game left unweighted
  // takes its attack's weight, so a heavy blow holds its pause whoever wrote the cue table.
  // `into`: the blows of the attack it is one of, where that began before this cue: one that starts an attack as its last blow
  // lands had that blow counted among the new one's.
  const struck: { readonly who: string; readonly stays: boolean; readonly overlaps: boolean; readonly home: number | null; readonly last: boolean; readonly on: Extract<Beat, { readonly beat: "hit" }>; readonly into: BlowAhead[] | undefined }[] = [], starts = new Set<string>();
  const beats = d.cues.beats(cue, { view: s.view, obs: d.obs, before: d.before ?? null, level: d.timing.level, log: s.log }).map((b): Beat => {
    if (b.beat === "attack") s.strikes.attack(b), starts.add(b.who);
    if (b.beat !== "hit") return b;
    const by = s.strikes.hit(b.who);
    if (by === null) return b;
    const on = b.by === null || b.ends === true ? { ...b, by: b.by ?? by.weight, ...(b.ends === true ? { striker: by.who } : {}) } : b;
    struck.push({ who: by.who, stays: by.stays, overlaps: by.overlaps, home: by.home, last: by.last, on, into: starts.has(by.who) ? undefined : s.landing.get(by.who) });
    return on;
  });
  // One that lies there already is only taken off the board: he lies on and fades while the next cue runs.
  const lying = (b: Beat): boolean => b.beat === "defeat" && b.how !== "down" && s.low.has(b.who);
  if (cue.t === "event") {
    const fell = beats.some(lying) ? null : withItsBlow(s, cue, beats, d);
    if (fell !== null) return fell;
  }
  // The played card's own beat: to a pile it is the flight laid for the play, to a place in play the game's own, which
  // sets out at the press and not once the wind-up is over.
  const sent = s.play === null ? null : sentFrom(beats, s.play.uid);
  const atOnce = sent !== null && beats.every((b) => b === sent || b.beat === "sound");
  if (sent !== null && isPile(sent.to)) s.play!.to = sent.to;
  else if (sent !== null) s.play = null;
  const timed = sent === null || s.play === null ? beats : beats.filter((b) => b !== sent);
  if (s.play !== null && s.play.acts === null) {
    reads(s.play, beats);
    const on = timed.map(actsOn).filter((who) => who !== undefined);
    if (on.length > 0) {
      s.play.acts = s.t = Math.max(s.t, s.play.there);
      s.play.blow = timed.some((b) => b.beat === "hit");
      if (s.play.on.length === 0) s.play.on = on.filter((who) => who !== null);
    }
  }
  const tm = cueTiming(timed.some(lying) ? timed.filter((b) => !lying(b)) : timed, d.timing);
  // One that fell with its blow is seen to fall before anything else happens; the attack that felled it goes on to its next blow.
  if (struck.length === 0 && timed.some((b) => b.beat !== "sound")) s.t = Math.max(s.t, s.falls);
  // A cut waits until every figure going has gone. Regression (ask T7-fall-cut, the second game's slice, 2026-12-09):
  // the fall held 400 ms while the stage's fall and going ran past it, so a fight won swapped to its reward on a foe
  // still falling.
  const turns = beats.some((b) => b.beat === "cut" && b.same !== true);
  if (turns) s.t = Math.max(s.t, s.gone);
  // A cut after a blow (a fight won by it) holds the page with the blow folded in for a beat, at every motion level
  // (ask T7-last-blow-hold: at off the third game's won fight turned to its reward in under 26 ms after the blow, and at
  // light a cage stood under 0.7 s): where a felled figure's going runs past the blow it is that beat, and the cut
  // comes as it ends (ask T7-fall-cut); where nothing goes (a foe caged, or at off), the page holds past the blow.
  // A game that holds the page itself after its last blow has said how long.
  if (turns && s.blow !== null && s.gone <= s.blow && s.held < s.blow) s.t = Math.max(s.t, s.blow + lastBlowHold(d.timing.level));
  let at: number;
  const beside = d.timing.level === "off" ? null : besideOf(timed);
  // A cue that is only heard is placed as one with no beats: a sound never moves what is seen.
  if (cue.t === "event" && (atOnce || timed.every((b) => b.beat === "sound"))) {
    at = s.anchor;
    s.t = Math.max(s.t, at + tm.gap);
  } else if (beside !== null) {
    at = Math.min(s.t, s.next ?? s.anchor + beside);
    s.anchor = at;
    s.next = at + tm.gap;
    s.t = Math.max(s.t, s.next);
  } else {
    at = s.t;
    s.anchor = at;
    s.next = null;
    s.t += tm.gap;
  }
  // Cards on their way behind what comes next hold up nothing, nor one who goes off or comes in behind it, but the replay is not over before they are there.
  const goesBehind = (b: Beat): boolean => (b.beat === "defeat" || b.beat === "arrive") && b.by?.behind === true;
  const behind = beats.length > 0 && beats.every((b) => (b.beat === "card" && b.behind === true) || goesBehind(b) || b.beat === "sound");
  // Nor does the last of a blow whose attacker nobody waits for: the next one is on his way under it.
  const runsOn = behind || struck.some((b) => b.last && b.overlaps);
  s.busy = Math.max(s.busy, at + (runsOn ? tm.gap : tm.dur));
  if (runsOn) s.home = Math.max(s.home, at + tm.dur);
  const laid: MutLaid<G> = { cue, beats, at, dur: tm.dur, seq: s.cues.length, view: s.view };
  s.cues.push(laid);
  // A figure's pose and its attack are one move (director.ts `Act`): the pose's cue is told the attack's blows too. A
  // hold between them is the move's time to get there; a hit on the figure ends the move.
  const held = beats.reduce((ms, b) => (b.beat === "hold" ? ms + Math.max(0, b.ms) : ms), 0);
  for (const p of s.posed.values()) p.until += held;
  if (held > 0) s.held = Math.max(s.held, at + tm.dur);
  for (const b of beats) {
    if (b.beat === "hit" || b.beat === "defeat") s.posed.delete(b.who);
    if (b.beat !== "pose") continue;
    s.posed.set(b.who, { laid, until: at + (b.after ?? 0) + (b.ms ?? MOVE_MS) + held });
    // A pose between an attack's blows takes the rest of them.
    const rest = s.landing.get(b.who);
    if (rest !== undefined) laid.blows = { ...laid.blows, [b.who]: rest };
  }
  for (const b of beats) {
    if (b.beat !== "attack" || b.hits <= 0) continue;
    const blows: BlowAhead[] = [];
    s.landing.set(b.who, blows);
    laid.blows = { ...laid.blows, [b.who]: blows };
    const pose = s.posed.get(b.who);
    if (pose !== undefined && at < pose.until) pose.laid.blows = { ...pose.laid.blows, [b.who]: blows };
    s.posed.delete(b.who);
  }
  if (beats.some((b) => b.beat === "hit")) s.blow = Math.max(s.blow ?? 0, at + tm.dur);
  if (!beats.every((b) => BESIDE.has(b.beat))) s.struck.clear();
  // A scene may strike by itself (a carriage that burns up): who falls of it falls with it.
  if (beats.every((b) => BESIDE.has(b.beat) || b.beat === "scenery"))
    for (const b of beats) {
      if (b.beat === "hit" && !b.blocked && b.amount > 0) s.struck.set(b.who, { by: laid, after: (b.after ?? 0) + blowPause(b) + KILL_GAP });
      else if (b.beat === "hit" || b.beat === "status" || b.beat === "guard" || b.beat === "heal") s.struck.delete(b.who);
    }
  for (const b of beats) {
    if (b.beat === "hit") s.lastHit.set(b.who, { at, pause: b.blocked ? null : pauseOf(b) });
    if (b.beat === "arrive") s.low.delete(b.who);
    if (b.beat === "pose" && b.lies === true) s.low.add(b.who);
    if (goesBehind(b)) s.gone = Math.max(s.gone, at + tm.dur);
    // A going the stage runs past its beat: at off nothing waits for a fall (stage/timing.ts, ask T7-off-pace).
    if (b.beat !== "defeat" || d.timing.level === "off" || lying(b)) continue;
    if (b.how === "down") {
      s.low.add(b.who);
      s.gone = Math.max(s.gone, at + tm.dur);
      continue;
    }
    const h = s.lastHit.get(b.who);
    const going = d.timing.going?.(b.who, b.how, h !== undefined && Math.abs(h.at - at) < 1 ? h.pause : null) ?? null;
    if (going !== null) s.gone = Math.max(s.gone, at + going);
  }
  // The attack's cue lasts until its first blow lands; its last blow holds the next cue while its attacker goes home (one that `stays` is there, and under an `under` he goes home beside it).
  const under = beats.some((b) => b.beat === "under");
  for (const b of struck) {
    (b.into ?? s.landing.get(b.who))?.push({ who: b.on.over ?? b.on.who, at, dur: b.on.home ?? tm.dur, pause: blowPause(b.on) });
    const attack = s.awaiting.get(b.who);
    if (attack !== undefined) {
      attack.dur = at - attack.at;
      s.awaiting.delete(b.who);
    }
    if (b.last) s.t = Math.max(s.t, b.home !== null && !b.overlaps && d.timing.level !== "off" ? at + b.home : at + tm.gap + (b.stays || b.overlaps || under ? 0 : returnMs(d.timing.level)));
  }
  for (const b of beats) if (b.beat === "attack" && b.hits > 0) s.awaiting.set(b.who, laid);
  return laid;
}

/** How long after what is still running a cue of cards sets out beside it (Beat "card" `beside`); null for any other cue. */
function besideOf(beats: readonly Beat[]): number | null {
  const seen = beats.filter((b) => b.beat !== "sound"), first = seen[0];
  return first?.beat === "card" && first.beside !== undefined && seen.every((b) => b.beat === "card" && b.beside !== undefined) ? first.beside : null;
}

type SceneryBeat = Extract<Beat, { readonly beat: "scenery" }>;
type FallBeat = Extract<Beat, { readonly beat: "defeat" }>;

/**
 * Lays a fall with the blow it is from, or answers null for one that keeps its own moment. The engine says the blow, the
 * health it took and the fall one after another, and each had its time, so a foe with nothing left stood for half a
 * second before it fell (the polish of every game, 2026-12-23). The fall's beat goes on the blow's cue, where the stage
 * makes the blow a killing one's and has the figure fall as its pause ends; the fall's own cue keeps its time and changes
 * the page as it did, so a plate stands while its bar runs out. What the game's own drawing does for the fall
 * (`scenery` that holds nothing) goes with it. One who goes by a move of his own begins it then, and with him whoever the
 * game has go in the same cue.
 */
function withItsBlow<G extends GameShape>(s: LayoutState<G>, cue: Cue<EventOf<G>>, beats: readonly Beat[], d: LayoutDeps<G>): MutLaid<G> | null {
  const beside = beats.filter((b): b is SceneryBeat => b.beat === "scenery" && (b.ms ?? 0) === 0);
  const falls = beats.filter((b) => b.beat !== "sound" && !(beside as readonly Beat[]).includes(b));
  if (d.timing.level === "off" || !falls.every((b): b is FallBeat => b.beat === "defeat" && b.how === "fall" && b.late !== true && b.by?.behind !== true)) return null;
  const [fall, ...his] = falls;
  if (fall === undefined || (his.length > 0 && fall.by === undefined)) return null;
  const from = s.struck.get(fall.who);
  if (from === undefined) return null;
  // Only on a stage that runs a fall by its blow, which is then as much longer.
  const going = d.timing.going?.(fall.who, fall.how, from.after - KILL_GAP) ?? 0;
  if (going <= (d.timing.going?.(fall.who, fall.how, null) ?? 0)) return null;
  const { by, after } = from, dur = cueTiming(falls, d.timing).gap;
  // A scenery's `after` is the page's own clock, the fall's is the replay's.
  by.beats = [...by.beats, ...falls.map((b) => ({ ...b, after })), ...beside.map((b) => ({ ...b, after: (b.after ?? 0) + after * (d.timing.factor ?? 1) }))];
  by.falls = [...(by.falls ?? []), { cue, beats, after, dur }];
  s.struck.delete(fall.who);
  s.falls = Math.max(s.falls, by.at + after + dur);
  // One who goes by a move of his own holds up what is seen after him, and not what is only told: what was his leaves the board with him.
  if (fall.by === undefined) s.busy = Math.max(s.busy, s.falls);
  s.gone = Math.max(s.gone, (fall.by === undefined ? by.at + going : s.falls) + STILL_MS);
  const laid: MutLaid<G> = { cue, beats: [], at: s.t, dur: 0, seq: s.cues.length, view: s.view, fell: true };
  s.anchor = s.t;
  s.cues.push(laid);
  return laid;
}

/** The play a block begins, where its card flies to where it acts and no beat of the block's start sends it to a place in play. */
function playOf<G extends GameShape>(block: Block<EventOf<G>>, start: MutLaid<G>, d: LayoutDeps<G>): Play | null {
  const card = d.timing.plays === undefined ? null : playedIn(block);
  const ms = card === null ? 0 : d.timing.plays!(card.uid);
  if (card === null || ms <= 0) return null;
  const sent = sentFrom(start.beats, card.uid);
  if (sent !== null && !isPile(sent.to)) return null;
  const play: Play = { uid: card.uid, there: start.at + ms, to: sent?.to ?? card.to, by: null, on: [], acts: null, blow: false, back: null };
  reads(play, start.beats);
  return play;
}

function layLog<G extends GameShape>(log: Log<EventOf<G>>, within: readonly Block<EventOf<G>>[], s: LayoutState<G>, d: LayoutDeps<G>): void {
  for (const x of log) {
    if (isBlock(x)) {
      const outer = s.busy;
      const around = s.play;
      const start = lay(s, { t: "block", block: x, edge: "start", within }, d);
      const play = playOf(x, start, d);
      if (play !== null) s.play = play;
      // The block ends once its start's own motion and every child's has run: nothing before it holds it open.
      s.busy = Math.max(s.t, start.at + start.dur);
      layLog(x.children, [...within, x], s, d);
      if (play !== null) {
        // A flight the game's own beat took over is not laid.
        if (s.play === play) {
          const leaves = Math.max(play.acts === null ? play.there : play.acts + LIES_ON_MS, play.back ?? 0);
          start.plays = { uid: play.uid, on: play.on, by: play.by, there: play.there - start.at, acts: play.acts === null ? null : { at: play.acts - start.at, blow: play.blow }, leaves: leaves - start.at, to: play.to };
          s.home = Math.max(s.home, leaves + HOME_MS);
        }
        s.play = around;
      }
      s.t = Math.max(s.t, s.busy);
      lay(s, { t: "block", block: x, edge: "end", within }, d);
      s.busy = Math.max(outer, s.busy);
    } else {
      s.view = d.engine.fold(s.view, x);
      const { at } = lay(s, { t: "event", event: x, within }, d);
      if (s.play !== null && isBack(x, s.play.uid)) s.play.back = Math.max(at, s.play.there);
    }
  }
}

/** The cues of a replay on a stage that stands already: the same beats, and no cut to the page it is on. */
const uncut = <G extends GameShape>(cues: LayoutDeps<G>["cues"]): LayoutDeps<G>["cues"] => ({ beats: (cue, at) => cues.beats(cue, at).filter((b) => b.beat !== "cut") });

/**
 * Lays a replay out on its clock: its panels, then its cues depth first in log order, each with its start and length at
 * `speed`, and the presented view after it. Starts never go backwards, so folding at each start folds in log order.
 */
export function layoutReplay<G extends GameShape>(from: ViewOf<G>, replay: Pick<Replay<G>, "shown" | "panels" | "after">, deps: LayoutDeps<G>, speed: Speed): { readonly cues: readonly Laid<G>[]; readonly total: number } {
  const f = speedFactor[speed];
  const d: LayoutDeps<G> = { ...deps, timing: { ...deps.timing, factor: f || 1 }, ...(replay.after === undefined ? {} : { cues: uncut(deps.cues) }) };
  const s: LayoutState<G> = { t: 0, busy: 0, anchor: 0, next: null, view: from, log: replay.shown, cues: [], strikes: new Strikes(), awaiting: new Map(), landing: new Map(), posed: new Map(), lastHit: new Map(), low: new Set(), struck: new Map(), falls: 0, gone: 0, blow: null, held: 0, play: null, home: 0 };
  for (const panel of replay.panels) {
    lay(s, { t: "panel", panel, edge: "start" }, d);
    s.t = Math.max(s.t, s.busy);
    lay(s, { t: "panel", panel, edge: "end" }, d);
  }
  if (replay.after !== undefined) s.t = s.busy = replay.after;
  layLog(replay.shown, [], s, d);
  const total = Math.max(s.t, s.busy, s.falls, s.home) * f;
  const sped = (blows: Readonly<Record<string, readonly BlowAhead[]>>) => Object.fromEntries(Object.entries(blows).map(([who, on]) => [who, on.map((b) => ({ ...b, at: b.at * f, dur: b.dur * f, pause: b.pause * f }))]));
  return { cues: s.cues.map(({ blows, plays, ...c }) => ({ ...c, at: c.at * f, dur: c.dur * f, ...(blows === undefined ? {} : { blows: sped(blows) }), ...(plays === undefined ? {} : { plays: { ...plays, there: plays.there * f, acts: plays.acts && { ...plays.acts, at: plays.acts.at * f }, leaves: plays.leaves * f } }) })), total };
}

/**
 * How long a replay whose cues have all run waits at most for its figures to stand in their places (stage ms at
 * Normal): longer than a fallen figure's going and the longest walk after it.
 */
export const REST_HOLD_MS = 2500;

/** Whether a cue turns the page. */
const turnsPage = (c: { readonly beats: readonly Beat[] }): boolean => c.beats.some((b) => b.beat === "cut" && b.same !== true);

/** A cue by its place in the replay, and when what it says is seen, in ms of the replay. */
type Told = { readonly cue: number; readonly at: number };
const LAST_OF_ALL: Told = { cue: Number.POSITIVE_INFINITY, at: Number.POSITIVE_INFINITY };

/**
 * What of a fight's last step decides it (`ReplayerDeps.decided`): the cue the game says it of (Beat "decided"), else the last
 * blow struck before its page goes, and the last who goes down by then; the one for the other where there is but one of the
 * two. Where nothing says it, its page's end. A stage ms takes `factor` of the replay's.
 */
function decidedAt(cues: readonly { readonly at: number; readonly beats: readonly Beat[] }[], factor: number): { readonly blow: Told; readonly fall: Told } {
  const cut = cues.findIndex(turnsPage), upTo = cut < 0 ? cues : cues.slice(0, cut);
  const last = (beat: BeatKind): number => upTo.findLastIndex((c) => c.beats.some((b) => b.beat === beat));
  const told = (cue: number): Told => ({ cue, at: cues[cue]!.at + (cues[cue]!.beats.find((b) => b.beat === "decided")?.after ?? 0) * factor });
  const said = last("decided"), blow = said < 0 ? last("hit") : said, fall = Math.max(last("defeat"), blow);
  if (fall < 0) return { blow: LAST_OF_ALL, fall: LAST_OF_ALL };
  return { blow: told(blow < 0 ? fall : blow), fall: told(fall) };
}

type Pace = Extract<Beat, { readonly beat: "pace" }>;
/** A replay's own speed, which each starts at. */
const STEADY: Pace = { beat: "pace", rate: 1 };
/** The pace a cue sets, or null. */
const paceOf = (c: { readonly beats: readonly Beat[] }): Pace | null => c.beats.findLast((b): b is Pace => b.beat === "pace") ?? null;

/**
 * The replayer the store drives (game.ts `Replayer`). `view()` before the first `reset` throws: a session starts with
 * one.
 */
export function createReplayer<G extends GameShape>(deps: ReplayerDeps<G>): Replayer<G> {
  const clock: Clock = deps.clock;
  const listeners = new Set<(d: Delivered<EventOf<G>>) => void>();
  const settleListeners = new Set<(s: Settled) => void>();
  const pressListeners = new Set<(p: Pressed) => void>();
  const errors: string[] = [];
  let presented: { readonly v: ViewOf<G> } | null = null;
  let cues: readonly Laid<G>[] = [];
  let next = 0;
  let t = 0;
  let total = 0;
  let factor = 1;
  let lastNow = 0;
  let rate = 1;
  let pace: Pace = STEADY;
  let skips = 0;
  /** How far a press has taken this replay's clock: what was still to come before that is passed over. */
  let passed = 0;
  let running = false;
  let current: Replay<G> | null = null;
  let id = 0;
  let speed: Speed = "normal";
  let reach: ((who: string, at: string) => number) | null = null;
  let going: ((who: string, how: FallHow, kill: number | null) => number) | null = null;
  let placed: (() => boolean) | null = null;
  let plays: ((uid: number) => number) | null = null;

  const motion = (): MotionSetting => deps.motion();

  function view(): ViewOf<G> {
    if (presented === null) throw new Error("the replayer has no view yet: a session starts with reset(view)");
    return presented.v;
  }

  /** Whether the replay stands still for the page. A wait that ends gives it back its own pace. */
  let waiting = false;
  function stands(now: boolean): boolean {
    if (waiting && !now) {
      rate = 1;
      skips = 0;
      lastNow = clock.now();
    }
    waiting = now;
    return now;
  }
  /** Whether the page waits now (ReplayerDeps.held); `due`: the next cue's hour has come. */
  const waits = (due: boolean): boolean => stands(deps.held?.(due) ?? false);

  /** What of the fight this replay ends has yet to be told (ReplayerDeps.decided); null for a replay that ends none, and once its page has gone. */
  let ends: { blow: Told | null; fall: Told | null } | null = null;
  /** Tells what is seen by `until`, or `all` of it. */
  function tells(until: number, all = false): void {
    if (ends === null) return;
    for (const what of ["blow", "fall"] as const) {
      const it = ends[what];
      if (it === null || (!all && (it.cue >= next || it.at > until))) continue;
      ends[what] = null;
      deps.decided?.(what);
    }
  }
  /** Whether the page of the fight that is over is still to be seen, where nothing more is played on it. */
  function lingers(): boolean {
    if (ends === null) return false;
    tells(0, true);
    return stands(!(deps.leaves?.() ?? true));
  }

  /**
   * Delivers the cues up to `until`; `stop` leaves the rest where the page waits: as a cue has landed, and as the next is
   * due. The first always lands: it tells the page what it is to wait for.
   */
  function deliverUntil(until: number, snap: boolean, stop = true): void {
    let asked = next === 0;
    while (next < cues.length && cues[next]!.at <= until) {
      const c = cues[next]!, turns = turnsPage(c);
      if (stop && ((!asked && waits(true)) || (turns && lingers()))) {
        t = c.at;
        return;
      }
      if (turns) ends = null;
      next++;
      pace = paceOf(c) ?? pace;
      presented = { v: c.view };
      const d: Delivered<EventOf<G>> = { cue: c.cue, beats: c.beats, at: c.at, dur: c.dur, seq: c.seq, snap, replay: id, ...(c.blows === undefined ? {} : { blows: c.blows }), ...(c.plays === undefined ? {} : { plays: c.plays }), ...(c.falls === undefined ? {} : { falls: c.falls }), ...(c.fell === undefined ? {} : { fell: c.fell }), ...(snap || c.at >= passed ? {} : { passed: true }) };
      for (const fn of listeners) fn(d);
      tells(until);
      const then = cues[next];
      asked = then !== undefined && then.at <= c.at;
      if (stop && then !== undefined && waits(asked)) {
        t = c.at;
        return;
      }
    }
    tells(until);
  }

  function settle(): void {
    const replay = current;
    running = false;
    current = null;
    ends = null;
    if (replay === null) return;
    const mismatch = deps.engine.differ(view(), replay.expected);
    if (mismatch !== null) {
      const msg = `fold mismatch after replay ${id}: ${mismatch}`;
      errors.push(msg);
      if (deps.strict) throw new Error(msg);
      presented = { v: replay.expected };
    }
    const s: Settled = { replay: id, foldOk: mismatch === null, mismatch };
    for (const fn of settleListeners) fn(s);
  }

  /** When the next cue yet to run that sets a pace is due (`steady`: one a press does not end), or null. */
  function paceTurns(steady = false): number | null {
    for (let i = next; i < cues.length; i++) {
      const p = paceOf(cues[i]!);
      if (p !== null && !(steady && p.press === "ends")) return cues[i]!.at;
    }
    return null;
  }

  /** How many ms of the replay go by in one of the page's now. */
  const quick = (): number => (rate === 1 ? pace.rate : Math.max(rate, pace.rate));

  /** A press takes the replay's clock to `to`: whether that was still to come. */
  function passTo(to: number): boolean {
    if (t >= to) return false;
    const over = (to - t) / quick();
    t = passed = to;
    for (const fn of pressListeners) fn({ replay: id, over, by: 1 });
    return true;
  }

  /** The replay's clock moves on by `ms` of the page's, each stretch at its own pace: a frame drawn late runs no slow stretch at the quick one's. */
  function run(ms: number): void {
    for (let left = ms; ; ) {
      deliverUntil(t, false);
      if (waiting) return;
      const fast = quick();
      const turn = paceTurns();
      if (turn === null || t + left * fast < turn) {
        t += left * fast;
        deliverUntil(t, false);
        return;
      }
      left -= (turn - t) / fast;
      t = turn;
    }
  }

  function frame(at: number): boolean {
    if (!running || at !== id) return false;
    const due = next < cues.length && cues[next]!.at <= t;
    if (next < cues.length && (waits(due) || (due && turnsPage(cues[next]!) && lingers()))) {
      lastNow = clock.now();
      return true;
    }
    const now = clock.now();
    const ms = now - lastNow;
    lastNow = now;
    const had = next;
    run(ms);
    // Every cue has run: the page rests once every figure stands in its place (ask T7-rest-walk), never later than
    // REST_HOLD_MS of stage time after the last cue. Where the page waits, cues are left though their hour has come.
    // Whom the cue that landed in this very frame brought in, the page has yet to draw, and the stage to place: it is
    // asked on the next one (at off nobody walks in, and nothing waits). Regression (2026-12-22): on a slow machine one frame outlasted a newcomer's whole walk in, and the page rested with that foe's
    // plate and intent unseen.
    const drawn = next === had || levelOf(motion()) === "off";
    if (next >= cues.length && t >= total && (placed === null || (drawn && (placed() || t >= total + REST_HOLD_MS * factor)))) {
      if (lingers()) return true;
      settle();
      return false;
    }
    return true;
  }

  function finish(stop?: "waits"): void {
    if (!running) return;
    deliverUntil(Number.POSITIVE_INFINITY, true, stop === "waits");
    if (next < cues.length || (stop === "waits" && lingers())) return;
    settle();
  }

  return {
    play(replay: Replay<G>): void {
      if (running) finish();
      id++;
      current = replay;
      const level = levelOf(motion());
      const laid = layoutReplay(view(), replay, { engine: deps.engine, cues: deps.cues, obs: deps.obs(), before: replay.before ?? null, timing: { level, reach: (who, at) => (reach === null ? 0 : reach(who, at)), going: (who, how, kill) => (going === null ? null : going(who, how, kill)), plays: (uid) => plays?.(uid) ?? 0 } }, speed);
      // Regression (2026-12-24): a game that pays a fight won on the fight's own page turns none there, and the last board had nobody on it.
      const { stays } = replay;
      const cut = stays === undefined ? -1 : laid.cues.findIndex((c) => (c.cue.t === "event" && stays(c.cue.event)) || c.beats.some((b) => b.beat === "cut" && b.same !== true));
      cues = cut < 0 ? laid.cues : laid.cues.slice(0, cut);
      total = cut < 0 ? laid.total : laid.cues[cut]!.at;
      if (cut >= 0) current = { ...replay, expected: cues.at(-1)?.view ?? view() };
      factor = speedFactor[speed];
      next = 0;
      t = 0;
      rate = 1;
      pace = { ...STEADY, rate: replay.rate ?? 1 };
      skips = 0;
      passed = 0;
      running = true;
      lastNow = clock.now();
      waiting = false;
      ends = replay.decides === undefined || (replay.decides === "cut" && !cues.some(turnsPage)) ? null : decidedAt(cues, factor);
      if (total === 0) {
        deliverUntil(Number.POSITIVE_INFINITY, speed === "instant");
        if (next >= cues.length && !lingers()) {
          settle();
          return;
        }
      } else deliverUntil(0, false);
      const mine = id;
      clock.loop(() => frame(mine));
    },
    busy: () => running,
    kind: () => (running ? (current?.kind ?? null) : null),
    skip(): void {
      if (!running) return;
      const c = cues.slice(0, next).findLast((x) => x.dur > 0);
      const held = c?.beats.flatMap((b) => (b.beat === "hold" && b.press !== undefined ? [b.press] : []))[0];
      if (c !== undefined && held !== undefined && passTo(c.at + c.dur - (held === "over" ? 0 : PRESS_LEAD_MS * factor))) return;
      if (pace.press === "ends" && passTo(paceTurns(true) ?? total)) return;
      skips++;
      if (skips > 1) return finish("waits");
      const was = quick();
      rate = SKIP_RATE;
      for (const fn of pressListeners) fn({ replay: id, over: 0, by: quick() / was });
    },
    finish,
    view,
    reset(v: ViewOf<G>): void {
      if (running) finish();
      presented = { v };
    },
    setSpeed(s: Speed): void {
      speed = s;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    onSettle(fn) {
      settleListeners.add(fn);
      return () => settleListeners.delete(fn);
    },
    onPress(fn) {
      pressListeners.add(fn);
      return () => pressListeners.delete(fn);
    },
    coming: () => (running ? cues.slice(next) : []),
    progress: (): ReplayProgress | null => (running && !waiting ? { replay: id, t, factor, total, ...(rate === 1 ? {} : { rate }) } : null),
    lingers: () => running && waiting && ends !== null && ends.blow === null,
    setReach(fn): void {
      reach = fn;
    },
    setGoing(fn): void {
      going = fn;
    },
    setPlaced(fn): void {
      placed = fn;
    },
    setPlays(fn): void {
      plays = fn;
    },
    errors,
  };
}
