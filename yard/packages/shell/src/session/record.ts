// The run's record for any game (BRIEF 5.13, the owner: "what are their options, what do they do, and what's the
// status?"). The engine is deterministic, so a run is its start and the keys of its actions: what was legal, what was
// chosen and what happened at step i are the engine's, rebuilt by stepping the keys again from the start (the shell's
// node/replay.ts). The record keeps only what a replay cannot know: the build, the setup and the profile the run started
// from, each action's key and time, the undos and what the player looked at.
//
// The lines are @yard/protocol's run log, format 1 (packages/protocol/src/runlog/format.ts), so the play server's
// handler, the hosted run-log service and the reader take them unchanged; a shell game's header names its game by its
// manifest id and its start by its setup and profile, and names no cold open (the chassis's own word): `coldOpen` is
// written empty because format 1 asks for it. An action an undo may still take back stays home until an action that
// cannot be undone settles it (on Regular the one a fight or a stop begins with, session/way.ts) or the page is hidden, so a line sent is never
// withdrawn and every chunk is append-only. What was sent and is gone back into after that, as a run that ended is, only
// adds: its next line says after which action it goes on (@yard/protocol RunLogAction.back). The whole recorder is plain
// JSON, saved with the run. Pure: no DOM, no Node.

import type { ClientInfo, Look, RunLogAction } from "@yard/protocol";
import type { ActionKey, Difficulty, Engine, GameShape, RecordStart, StateOf } from "../game.ts";
import { HASH_EVERY, RUNLOG_FORMAT, standing } from "../../../protocol/src/runlog/format.ts";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";

/** What a header says of the run's start: the setup, and the profile the engine started it from. */
export type RecordSetup = {
  readonly seed: number;
  readonly difficulty: Difficulty;
  /** Format 1's field for the chassis's cold open: always empty here. */
  readonly coldOpen: "";
  /** The variant the run plays (format 1's `tuning`); absent for the game's own. */
  readonly tuning?: string;
  /** The profile `Engine.newRun` read: a replay starts the run from the same one. */
  readonly profile: unknown;
};

export type RecordHeader = {
  readonly t: "head";
  readonly format: typeof RUNLOG_FORMAT;
  /** The game's manifest id: a reader finds the game by it. */
  readonly game: string;
  readonly build: { readonly commit: string | null; readonly contentHash: string; readonly schema: number; readonly tuning: null };
  readonly setup: RecordSetup;
  readonly runId: string;
  readonly playerId: string;
  readonly startedAt: string | null;
  readonly who: { readonly kind: "human" };
  /** The state hash the run starts in: a replay checks it before the first action. */
  readonly start: string;
  readonly source: "live";
  readonly client?: ClientInfo;
  /** The run could go back freely (@yard/protocol RunLogHeader.free). */
  readonly free?: true;
};

export type RecordFooter = {
  readonly t: "end";
  readonly n: number;
  readonly hash: string;
  readonly endedAt: string | null;
  readonly summary: { readonly result: "won" | "lost" | "abandoned" };
  readonly undo?: readonly string[];
  readonly look?: readonly Look[];
  readonly ms?: number;
  /** @yard/protocol RunLogFooter.back. */
  readonly back?: number;
};

export type RecordLine = RecordHeader | RunLogAction | RecordFooter;

/** Some lines of one run, numbered from 0 per run (format 1's RunLogChunk). */
export type RecordChunk = { readonly runId: string; readonly chunk: number; readonly lines: readonly RecordLine[] };

/** An action an undo may still take back: its line, and the last action's time from before it. */
type Tentative = { readonly line: RunLogAction; readonly lastAt: number | null };

/** The recorder as plain JSON (Envelope.rec). */
export type RecordState = {
  /** The header and every settled action, then the footer once the run ended. */
  readonly lines: readonly RecordLine[];
  readonly tentative: readonly Tentative[];
  readonly undo: readonly string[];
  readonly look: readonly Look[];
  /** When the last action still standing was taken (or the run started), by the recorder's clock; null unmeasured. */
  readonly lastAt: number | null;
  /** How long the replay of that action ran before the player could act; absent until it ends. */
  readonly wait?: number;
  /** The number of the last settled action that stands, where the run was gone back into after its end; absent: they all do. */
  readonly back?: number;
  /**
   * The run is recorded for this browser alone, so that its player can keep it: no line of it is handed out from here on,
   * though recording be switched on again.
   */
  readonly home?: true;
  /** Lines already handed out in chunks, and the next chunk's number. */
  readonly sent: number;
  readonly chunk: number;
};

/** The characters of lines one chunk carries at most: a page being hidden sends 64 KB and no more, and an act of a run that can go back freely is sent at once. */
const CHUNK_CHARS = 40_000;

/** Look-ups kept between two actions; the next is kept as "more" and the rest dropped (as @yard/protocol's LOOK_CAP). */
export const LOOK_CAP = 64;

const noWait = (s: RecordState): RecordState => {
  const { wait: _, ...rest } = s;
  return rest;
};
/** Gone back to after the action of this number, or (undefined) to where every settled action stands. */
const goneTo = (s: RecordState, back: number | undefined): RecordState => {
  const { back: _, ...rest } = s;
  return back === undefined ? rest : { ...rest, back };
};

/** The game as the record needs it: its id, and the engine's build and hash. */
export type RecordGame<G extends GameShape> = { readonly id: string; readonly engine: Pick<Engine<G>, "schema" | "contentHash"> };

/** The header of a run that starts in `state` from `init` and `profile`. */
export function recordHeader<G extends GameShape>(game: RecordGame<G>, init: RecordStart, state: StateOf<G>, profile: unknown): RecordHeader {
  const variant = init.setup.variant;
  return {
    t: "head",
    format: RUNLOG_FORMAT,
    game: game.id,
    build: { commit: init.commit, contentHash: game.engine.contentHash(variant) ?? "", schema: game.engine.schema, tuning: null },
    setup: { seed: init.setup.seed, difficulty: init.setup.difficulty, coldOpen: "", ...(variant === null ? {} : { tuning: variant }), profile },
    runId: init.runId,
    playerId: init.playerId,
    startedAt: init.startedAt,
    who: { kind: "human" },
    start: stateHash(state),
    source: "live",
    ...(init.client === null ? {} : { client: init.client }),
    ...(init.setup.difficulty === "regular" ? { free: true as const } : {}),
  };
}

export class RunRecord<G extends GameShape> {
  private s: RecordState;
  private readonly now: (() => number) | null;

  private constructor(s: RecordState, now: (() => number) | null) {
    this.s = s;
    this.now = now;
  }

  /** A record of a run that starts in `state`, from the profile the engine read. `home`: for this browser alone. */
  static start<G extends GameShape>(game: RecordGame<G>, init: RecordStart, state: StateOf<G>, profile: unknown, now: (() => number) | null, home = false): RunRecord<G> {
    return new RunRecord<G>({ lines: [recordHeader(game, init, state, profile)], tentative: [], undo: [], look: [], lastAt: now?.() ?? null, sent: 0, chunk: 0, ...(home ? { home } : {}) }, now);
  }

  /** A record saved with `snapshot()`, or null when it cannot be read (the run is then played on unrecorded). */
  static resume<G extends GameShape>(saved: unknown, now: (() => number) | null): RunRecord<G> | null {
    if (typeof saved !== "object" || saved === null) return null;
    const s = saved as Partial<RecordState>;
    if (!Array.isArray(s.lines) || s.lines[0]?.t !== "head" || !Array.isArray(s.tentative) || !Array.isArray(s.undo) || !Array.isArray(s.look) || typeof s.sent !== "number" || typeof s.chunk !== "number") return null;
    return new RunRecord<G>(saved as RecordState, now);
  }

  snapshot(): RecordState {
    return this.s;
  }

  get header(): RecordHeader {
    return this.s.lines[0] as RecordHeader;
  }

  /** Whether it is for this browser alone. */
  get home(): boolean {
    return this.s.home === true;
  }

  /** From here on it is for this browser alone. */
  stayHome(): void {
    this.s = { ...this.s, home: true };
  }

  /** The settled actions, and all of them that stand where none was gone back over since. */
  private settled(): RunLogAction[] {
    return this.s.lines.flatMap((l) => (l.t === "act" ? [l] : []));
  }

  /** The number of the last action recorded, tentative ones included: no number is given twice. */
  /** How many steps the run has taken that stand. */
  actions(): number {
    return this.settled().length + this.s.tentative.length;
  }

  get finished(): boolean {
    return this.s.back === undefined && this.s.tentative.length === 0 && this.s.lines[this.s.lines.length - 1]?.t === "end";
  }

  /**
   * One action the engine took, as `after` stands once it is: `undoable` is whether it may be taken back now, by an undo
   * or with its whole turn; any other action settles every action before it.
   */
  commit(key: ActionKey, after: StateOf<G>, undoable: boolean): void {
    if (this.finished) return;
    const at = this.now?.() ?? null;
    if (this.again(key, at)) return;
    const n = this.actions() + 1;
    const s = this.s;
    const line: RunLogAction = {
      t: "act",
      n,
      key,
      ...(at !== null && s.lastAt !== null ? { ms: Math.max(0, Math.round(at - s.lastAt)) } : {}),
      ...(at !== null && s.wait !== undefined ? { wait: Math.round(s.wait) } : {}),
      ...(s.undo.length > 0 ? { undo: s.undo } : {}),
      ...(s.look.length > 0 ? { look: s.look } : {}),
      ...(n % HASH_EVERY === 0 ? { hash: stateHash(after) } : {}),
      ...(s.back === undefined ? {} : { back: s.back }),
    };
    const tentative = [...s.tentative, { line, lastAt: s.lastAt }];
    const base = goneTo(noWait(s), undefined);
    this.s = undoable ? { ...base, tentative, undo: [], look: [], lastAt: at } : { ...base, lines: [...s.lines, ...tentative.map((x) => x.line)], tentative: [], undo: [], look: [], lastAt: at };
  }

  /** Whether the action is the one gone back over last in a run that had ended: it stands again as it was written, and with the last of them the end. */
  private again(key: ActionKey, at: number | null): boolean {
    if (this.s.back === undefined || this.s.tentative.length > 0) return false;
    const all = standing(this.settled()), next = all.findIndex((a) => a.n > this.s.back!);
    if (all[next]?.key !== key) return false;
    this.s = { ...goneTo(noWait(this.s), next === all.length - 1 ? undefined : all[next]!.n), lastAt: at };
    return true;
  }

  /** The player can act again: the next action carries how long the replay of the last one held them as its `wait`. */
  ready(): void {
    const at = this.now?.() ?? null;
    if (at === null || this.finished || this.s.lastAt === null || this.s.wait !== undefined) return;
    this.s = { ...this.s, wait: Math.max(0, at - this.s.lastAt) };
  }

  /** The last action was taken back: its line goes, and the next action carries its key after the undos before it. */
  undo(): void {
    const t = this.s.tentative;
    const last = t[t.length - 1];
    if (last === undefined) {
      // One written already stays, and the next line says that it was gone back over.
      const all = standing(this.settled(), this.s.back);
      if (all.length > 0) this.s = { ...goneTo(noWait(this.s), all.at(-2)?.n ?? 0), lastAt: null };
      return;
    }
    this.s = {
      ...goneTo(noWait(this.s), last.line.back),
      tentative: t.slice(0, -1),
      undo: [...(last.line.undo ?? []), ...this.s.undo, last.line.key],
      look: [...(last.line.look ?? []), ...this.s.look],
      lastAt: last.lastAt,
      // The time runs again from the action before the one taken back, and so does the wait for its replay.
      ...(last.line.wait === undefined ? {} : { wait: last.line.wait }),
    };
  }

  /** The last `n` actions were never taken: unlike an undo, nothing after them says that they were. */
  forget(n: number): void {
    const t = this.s.tentative, first = t[t.length - n];
    if (n > 0 && first === undefined) {
      // Some of them have been sent, as the page was hidden: those stay written, and the next line says that they were gone back over.
      const all = standing(this.settled(), this.s.back);
      this.s = { ...goneTo(noWait(this.s), all.at(t.length - n - 1)?.n ?? 0), tentative: [], undo: [], look: [], lastAt: null };
      return;
    }
    if (first === undefined) return;
    this.s = {
      ...goneTo(noWait(this.s), first.line.back),
      tentative: this.s.tentative.slice(0, -n),
      undo: first.line.undo ?? [],
      look: first.line.look ?? [],
      lastAt: first.lastAt,
      ...(first.line.wait === undefined ? {} : { wait: first.line.wait }),
    };
  }

  /** Every action but the last `n` is settled: nothing takes them back any more. */
  settle(n: number): void {
    const from = Math.max(0, this.s.tentative.length - n);
    if (from > 0) this.s = { ...this.s, lines: [...this.s.lines, ...this.s.tentative.slice(0, from).map((x) => x.line)], tentative: this.s.tentative.slice(from) };
  }

  /** The player looked at something: the same look twice in a row counts once; past LOOK_CAP the rest are one "more". */
  look(what: Look): void {
    const looks = this.s.look;
    if (this.finished || looks[looks.length - 1] === what || looks.length > LOOK_CAP) return;
    this.s = { ...this.s, look: [...looks, looks.length === LOOK_CAP ? "more" : what] };
  }

  /** The footer: the run ended (won or lost) or was abandoned, as `state` stands. Settles every action first. */
  finish(state: StateOf<G>, result: "won" | "lost" | "abandoned", endedAt: string | null): void {
    if (this.finished) return;
    const n = this.actions();
    const lines = [...this.s.lines, ...this.s.tentative.map((x) => x.line)];
    const at = this.now?.() ?? null;
    const footer: RecordFooter = {
      t: "end",
      n,
      hash: stateHash(state),
      endedAt,
      summary: { result },
      ...(this.s.undo.length > 0 ? { undo: this.s.undo } : {}),
      ...(this.s.look.length > 0 ? { look: this.s.look } : {}),
      ...(at !== null && this.s.lastAt !== null ? { ms: Math.max(0, Math.round(at - this.s.lastAt)) } : {}),
      ...(this.s.back === undefined ? {} : { back: this.s.back }),
    };
    this.s = { ...goneTo(this.s, undefined), lines: [...lines, footer], tentative: [], undo: [], look: [] };
  }

  /** The settled lines not yet handed out, as the next chunks; none when there are none, and none of a record that stays home. */
  takeChunks(): RecordChunk[] {
    if (this.home) return [];
    const out: RecordLine[][] = [];
    let room = 0;
    for (const l of this.s.lines.slice(this.s.sent)) {
      const chars = JSON.stringify(l).length;
      if (chars > room) {
        out.push([]);
        room = CHUNK_CHARS;
      }
      out.at(-1)!.push(l);
      room -= chars;
    }
    const chunks = out.map((lines, i): RecordChunk => ({ runId: this.header.runId, chunk: this.s.chunk + i, lines }));
    this.s = { ...this.s, sent: this.s.lines.length, chunk: this.s.chunk + chunks.length };
    return chunks;
  }

  /** Every line so far, tentative actions included (a run its player keeps, a test). */
  allLines(): RecordLine[] {
    if (this.finished) return [...this.s.lines];
    return [...this.s.lines, ...this.s.tentative.map((x) => x.line)];
  }
}
