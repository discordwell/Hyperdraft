// The recorder (BRIEF 5.13): what a client, a bot or the text game keeps as a run is played, written as run log
// lines (format.ts). One entry per committed action; an undo takes the entry back and the next entry carries its key;
// look-ups ride on the next entry; a hash every HASH_EVERY actions; the footer's summary folded as the run goes
// (tally.ts). Lines go out in chunks of settled lines only: an action an undo could still take back stays home until
// the undo stack clears (a step that reveals something), so a sent line is never withdrawn and every chunk is
// append-only. A run that ended and is gone back into goes on in the same record: what was written stays, and the next
// line says after which one it follows (`back`). The whole recorder is plain JSON (RecorderState), saved beside the run so
// a reload picks it up, but for the folds that undoing needs (`refold`).

import type { Action, EventBlock, Game, GameState } from "@yard/core";
import type { ClientInfo, Look, RunLogAction, RunLogChunk, RunLogFooter, RunLogHeader, RunLogLine, RunLogSetup, Who } from "./format.ts";
import { HASH_EVERY, RUNLOG_FORMAT, standing } from "./format.ts";
import { stateHash } from "./hash.ts";
import { buildOf } from "./replay.ts";
import type { TallyState } from "./tally.ts";
import { startTally, tallyStep, tallySummary } from "./tally.ts";

/** An action an undo may still take back: its line, and the last action's time from before it. */
type Tentative = { readonly line: RunLogAction; readonly lastAt: number | null };

/** The state less its `wait`. */
function noWait<T extends { readonly wait?: number }>(s: T): T {
  const { wait: _, ...rest } = s;
  return rest as T;
}

/** Gone back to after the action of this number, or (undefined) to where every settled action stands. */
function goneTo(s: RecorderState, back: number | undefined): RecorderState {
  const { back: _, ...rest } = s;
  return back === undefined ? rest : { ...rest, back };
}

/** A recorder as plain JSON. */
export type RecorderState = {
  /** The header and every settled action, then the footer once the run ended. */
  readonly lines: readonly RunLogLine[];
  readonly tentative: readonly Tentative[];
  readonly undo: readonly string[];
  readonly look: readonly Look[];
  readonly tally: TallyState;
  /** When the last action still standing was taken (or the run started), by the recorder's clock; null unmeasured. */
  readonly lastAt: number | null;
  /** How long the client's replay of that action ran before the player could act (format.ts RunLogAction.wait); absent until it ends. */
  readonly wait?: number;
  /** The number of the last settled action that stands, where the run was gone back into after its end; absent: they all do. */
  readonly back?: number;
  /** Lines already handed out in chunks, and the next chunk's number. */
  readonly sent: number;
  readonly chunk: number;
};

export type RecorderStart = {
  readonly runId: string;
  readonly playerId: string;
  readonly who: Who;
  /** The build's git commit, or null when unknown. */
  readonly commit: string | null;
  /** ISO time, or null. */
  readonly startedAt: string | null;
  readonly setup: RunLogSetup;
  /** A sim's content overrides, which a reader applies before replaying (format.ts RunLogHeader.variant). */
  readonly variant?: unknown;
  /** "save" when the actions so far were rebuilt from kept keys (build.ts), not recorded as played. Default "live". */
  readonly source?: RunLogHeader["source"];
  /** The client a person plays on (format.ts ClientInfo); absent for a bot. */
  readonly client?: ClientInfo;
  /** The player goes back over what he likes (format.ts RunLogHeader.free). */
  readonly free?: true;
};

/** The characters of lines one chunk carries: a page being hidden sends 64 KB and no more, and a whole act can settle at once. */
const CHUNK_CHARS = 40_000;

/** Look-ups kept between two actions; the next is kept as "more" and the rest dropped. */
export const LOOK_CAP = 64;

/** A clock in milliseconds, or null when times are not measured (bots, tests). */
export type Clock = (() => number) | null;

export class RunRecorder {
  private readonly game: Game;
  private readonly now: Clock;
  private s: RecorderState;
  /** The fold before each of the last actions, for whoever takes them back. Not saved: a run that can go back a whole act has hundreds of them. */
  private folds: TallyState[] = [];

  private constructor(game: Game, now: Clock, s: RecorderState) {
    this.game = game;
    this.now = now;
    this.s = s;
  }

  /** A recorder for a run that starts in `start` (newRun's state for `init.setup`). */
  static start(game: Game, init: RecorderStart, start: GameState, now: Clock = null): RunRecorder {
    const header: RunLogHeader = {
      t: "head",
      format: RUNLOG_FORMAT,
      game: game.content.name,
      build: buildOf(game, init.commit),
      setup: init.setup,
      runId: init.runId,
      playerId: init.playerId,
      startedAt: init.startedAt,
      who: init.who,
      start: stateHash(start),
      source: init.source ?? "live",
      ...(init.variant === undefined ? {} : { variant: init.variant }),
      ...(init.client === undefined ? {} : { client: init.client }),
      ...(init.free === undefined ? {} : { free: init.free }),
    };
    return new RunRecorder(game, now, { lines: [header], tentative: [], undo: [], look: [], tally: startTally(game, start), lastAt: now?.() ?? null, sent: 0, chunk: 0 });
  }

  /** A recorder saved with `snapshot()`. */
  static resume(game: Game, s: RecorderState, now: Clock = null): RunRecorder {
    return new RunRecorder(game, now, s);
  }

  snapshot(): RecorderState {
    return this.s;
  }

  /** The folds before each of the last actions that can be undone, the newest last. */
  get before(): readonly TallyState[] {
    return this.folds;
  }

  /** The folds before the actions that were recorded already when this recorder was opened again: a saved one is without them. */
  refold(before: readonly TallyState[]): void {
    this.folds = [...before, ...this.folds];
  }

  get header(): RunLogHeader {
    return this.s.lines[0] as RunLogHeader;
  }

  private settled(): RunLogAction[] {
    return this.s.lines.flatMap((l) => (l.t === "act" ? [l] : []));
  }

  /** The number of the last action recorded, tentative ones included: no number is given twice. */
  get actions(): number {
    return this.settled().length + this.s.tentative.length;
  }

  get finished(): boolean {
    return this.s.back === undefined && this.s.tentative.length === 0 && this.s.lines[this.s.lines.length - 1]?.t === "end";
  }

  /**
   * One committed action: `undoable` is whether an undo may take it back now (the client's undo stack keeps it); any
   * other action settles every action before it.
   */
  commit(key: string, action: Action, events: readonly EventBlock[], after: GameState, undoable: boolean): void {
    if (this.finished) return;
    const at = this.now?.() ?? null;
    const tally = tallyStep(this.game, this.s.tally, action, events, after);
    if (undoable) this.folds.push(this.s.tally);
    else this.folds = [];
    if (this.again(key, at, tally)) return;
    const n = this.actions + 1;
    const line: RunLogAction = {
      t: "act",
      n,
      key,
      ...(at !== null && this.s.lastAt !== null ? { ms: Math.max(0, Math.round(at - this.s.lastAt)) } : {}),
      ...(at !== null && this.s.wait !== undefined ? { wait: Math.round(this.s.wait) } : {}),
      ...(this.s.undo.length > 0 ? { undo: this.s.undo } : {}),
      ...(this.s.look.length > 0 ? { look: this.s.look } : {}),
      ...(n % HASH_EVERY === 0 ? { hash: stateHash(after) } : {}),
      ...(this.s.back === undefined ? {} : { back: this.s.back }),
    };
    const tentative: Tentative[] = [...this.s.tentative, { line, lastAt: this.s.lastAt }];
    const s = goneTo(noWait(this.s), undefined);
    this.s = undoable
      ? { ...s, tentative, undo: [], look: [], tally, lastAt: at }
      : { ...s, lines: [...s.lines, ...tentative.map((x) => x.line)], tentative: [], undo: [], look: [], tally, lastAt: at };
  }

  /** Whether the action is the one gone back over last in a run that had ended: it stands again as it was written, and with the last of them the end. */
  private again(key: string, at: number | null, tally: TallyState): boolean {
    if (this.s.back === undefined || this.s.tentative.length > 0) return false;
    const all = standing(this.settled()), next = all.findIndex((a) => a.n > this.s.back!);
    if (all[next]?.key !== key) return false;
    this.s = { ...goneTo(noWait(this.s), next === all.length - 1 ? undefined : all[next]!.n), tally, lastAt: at };
    return true;
  }

  /**
   * The player can act again: the client's replay of the last step has ended (or was cut short). The next action
   * carries how long that took as its `wait`, so a reader can tell the player's own time from the animation's (ux look,
   * 2026-12-06, defect 6). Only the first call after an action counts.
   */
  ready(): void {
    const at = this.now?.() ?? null;
    if (at === null || this.finished || this.s.lastAt === null || this.s.wait !== undefined) return;
    this.s = { ...this.s, wait: Math.max(0, at - this.s.lastAt) };
  }

  /**
   * The last action was taken back: its line goes, and the next action carries its key after the undos it carried and
   * those since (the order they were taken back), and its look-ups before those since.
   */
  undo(): void {
    const t = this.s.tentative;
    const last = t[t.length - 1];
    const tally = this.folds.pop();
    if (tally === undefined) return;
    if (last === undefined) {
      // One written already stays, and the next line says that it was gone back over.
      const all = standing(this.settled(), this.s.back);
      this.s = { ...goneTo(noWait(this.s), all.at(-2)?.n ?? 0), tally, lastAt: null };
      return;
    }
    this.s = {
      ...goneTo(noWait(this.s), last.line.back),
      tentative: t.slice(0, -1),
      undo: [...(last.line.undo ?? []), ...this.s.undo, last.line.key],
      look: [...(last.line.look ?? []), ...this.s.look],
      tally,
      lastAt: last.lastAt,
      // The time runs again from the action before the one taken back, and so does the wait for its replay.
      ...(last.line.wait === undefined ? {} : { wait: last.line.wait }),
    };
  }

  /**
   * The player looked at something (format.ts Look). The same look twice in a row counts once; past LOOK_CAP between
   * two actions (a mouse run over every tooltip) the rest are counted as one "more".
   */
  look(what: Look): void {
    const looks = this.s.look;
    if (this.finished || looks[looks.length - 1] === what || looks.length > LOOK_CAP) return;
    this.s = { ...this.s, look: [...looks, looks.length === LOOK_CAP ? "more" : what] };
  }

  /** No undo takes any action so far back any more: he has gone on from where he took them. */
  settle(): void {
    this.folds = [];
    if (this.s.tentative.length > 0) this.s = { ...this.s, lines: [...this.s.lines, ...this.s.tentative.map((x) => x.line)], tentative: [] };
  }

  /** The footer: the run ended (won or lost) or was abandoned, as `state` stands. Settles every action first. */
  finish(state: GameState, endedAt: string | null): RunLogFooter {
    const done = this.s.lines[this.s.lines.length - 1];
    if (this.finished && done?.t === "end") return done;
    const n = this.actions;
    const lines = [...this.s.lines, ...this.s.tentative.map((x) => x.line)];
    const at = this.now?.() ?? null;
    const footer: RunLogFooter = {
      t: "end",
      n,
      hash: stateHash(state),
      endedAt,
      summary: tallySummary(this.s.tally, state),
      ...(this.s.undo.length > 0 ? { undo: this.s.undo } : {}),
      ...(this.s.look.length > 0 ? { look: this.s.look } : {}),
      ...(at !== null && this.s.lastAt !== null ? { ms: Math.max(0, Math.round(at - this.s.lastAt)) } : {}),
      ...(this.s.back === undefined ? {} : { back: this.s.back }),
    };
    this.s = { ...goneTo(this.s, undefined), lines: [...lines, footer], tentative: [], undo: [], look: [] };
    return footer;
  }

  /** The settled lines not yet handed out, or as many of them as one chunk carries, as the next chunk; null when there are none. */
  takeChunk(): RunLogChunk | null {
    const { sent, chunk: n } = this.s;
    let to = sent;
    for (let room = CHUNK_CHARS; to < this.s.lines.length; to++) {
      room -= JSON.stringify(this.s.lines[to]).length;
      if (room < 0 && to > sent) break;
    }
    if (to === sent) return null;
    const chunk: RunLogChunk = { runId: this.header.runId, chunk: n, lines: this.s.lines.slice(sent, to) };
    this.s = { ...this.s, sent: to, chunk: n + 1 };
    return chunk;
  }

  /** Every line so far, tentative actions included (a history's copy, a test). */
  allLines(): RunLogLine[] {
    if (this.finished) return [...this.s.lines];
    return [...this.s.lines, ...this.s.tentative.map((x) => x.line)];
  }
}
