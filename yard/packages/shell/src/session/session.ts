// The session (SPEC §3.1 `Session`): holds the game's state, steps it through the game's engine (game.ts `Engine`),
// and hands the rest of the shell only what a player may see: the observation, the legal actions by key and name, the
// shown log for the replay, the presented view it must end on, and narration lines. Nothing outside this file reads the
// state.
//
// Every accepted step and every undo writes the save synchronously (§3.5), except in a fixture (a frame, a test),
// which never touches the slot. A run is recorded as it is played (BRIEF 5.13): the shell's own record of any game
// (record.ts), sent through the browser's run log box (runlog.ts). Only a run started while RECORD RUNS is on is
// recorded, and only until it is switched off (`stopRecording`): a run's record is whole from its start, or stops.

import type { ClientInfo } from "@yard/protocol";
import type { ActionKey, Committed, Difficulty, Engine, Envelope, EnvelopeExpect, EventOf, GameShape, Legal, Log, Namespace, ObsOf, ProfileOf, RunSetup, StateOf, UndoHistory, ViewOf } from "../game.ts";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";
import { ENVELOPE_VERSION } from "../game.ts";
import type { RecordLine } from "./record.ts";
import { RunRecord } from "./record.ts";
import type { RunLogBox } from "./runlog.ts";
import type { FightKept, FightsKept } from "../lookback/kept.ts";
import { keptAfter, keptAt, keptBack, keptOn } from "../lookback/kept.ts";
import type { RunEnd, RunKept } from "./past.ts";
import type { KeyValueStore } from "./save.ts";
import { readSlot, setAside, writeSlot } from "./save.ts";

/** SPEC §3.2 rule 2. */
export const NO_LONGER_POSSIBLE = "That is no longer possible.";

/** "run" writes the save and records; "fixture" is a frame or a test, and writes nothing. */
export type SessionMode = "run" | "fixture";

/** What a session needs of the game: its manifest id (what its record names), its engine and its storage namespace, and whether it can look back at a lost fight (game.ts `GameClient.lookback`), which its runs' fights are then kept for. */
export type SessionGame<G extends GameShape> = { readonly id: string; readonly engine: Engine<G>; readonly ns: Namespace; readonly lookback?: unknown };

export type SessionInit<G extends GameShape> = {
  readonly mode: SessionMode;
  readonly store: KeyValueStore | null;
  readonly profile: ProfileOf<G>;
  /** Where a run's record goes (runlog.ts); a run with none is not recorded. Only "run" sessions record. */
  readonly runlog?: RunLogBox | null;
  /** The record saved with the run (Envelope.rec). */
  readonly rec?: unknown;
  /** The client the run is played on, named in a new run's record (@yard/protocol ClientInfo). */
  readonly client?: ClientInfo | null;
  /** What the game's slice keeps of its local state, written into the save (Slice.kept), read when the save is written. */
  readonly kept?: () => unknown;
  /** What the runs remembered here need of this one (past.ts), or null for a save that says none of it. */
  readonly run?: RunKept | null;
  /** The page's first script, named in every save it writes (game.ts `Envelope.by`). */
  readonly by?: string | undefined;
  /** Where the run stands, in words, written into its save (game.ts `Envelope.at`). */
  readonly at?: (obs: ObsOf<G>) => string | null;
};

/** An accepted step: what the slice and the cue table see, and what its replay plays and must end on. */
export type Accepted<G extends GameShape> = {
  readonly ok: true;
  readonly committed: Committed<G>;
  /** The presented view of the new state. */
  readonly expected: ViewOf<G>;
  readonly kind: "own" | "other";
};

export type Refusal = { readonly ok: false; readonly reason: string };

/** A step that can be taken back: the state and observation before it, and its key (a reload steps the keys again). `shut`: UNDO goes no further back, only the whole turn does. */
type UndoFrame<G extends GameShape> = { readonly state: StateOf<G>; readonly obs: ObsOf<G>; readonly key: ActionKey; readonly shut: boolean };

export class Session<G extends GameShape> {
  readonly mode: SessionMode;
  private readonly engine: Engine<G>;
  private readonly ns: Namespace;
  private state: StateOf<G>;
  private observation: ObsOf<G>;
  private legalNow: readonly Legal<G>[] | null = null;
  /** The steps that can be taken back: those since the last one UNDO stops at, and under them those of the turn held whole. */
  private readonly undoStack: UndoFrame<G>[] = [];
  /** The name of the turn held whole (Slice.holds), or null. */
  private turn: string | null = null;
  private readonly store: KeyValueStore | null;
  private readonly kept: () => unknown;
  /** The run's record and where it goes; null when this session records nothing. */
  private readonly box: RunLogBox | null;
  private recorder: RunRecord<G> | null = null;
  /** The run was won (Envelope.won): its save is offered still, on its ending. */
  private won = false;
  /** What the runs remembered here need of this one (Envelope.run). */
  private run: RunKept | null;
  /** The fight the run stands in, to be begun again once it is lost (Envelope.fights); null for a game that does not look back, and in a fixture. */
  private fights: FightsKept<G> | null = null;
  private readonly by: string | undefined;
  private readonly at: (obs: ObsOf<G>) => string | null;
  revision = 0;
  profile: ProfileOf<G>;
  /** The last save error, shown on the run bar ("Not saving: ..."). */
  saveError: string | null = null;

  constructor(game: SessionGame<G>, state: StateOf<G>, init: SessionInit<G>) {
    this.engine = game.engine;
    this.ns = game.ns;
    this.state = state;
    this.mode = init.mode;
    this.store = init.store;
    this.profile = init.profile;
    this.kept = init.kept ?? (() => null);
    this.run = init.run ?? null;
    this.by = init.by;
    this.at = init.at ?? (() => null);
    this.observation = this.engine.observe(state);
    this.box = init.mode === "run" ? (init.runlog ?? null) : null;
    // A saved record goes on only while recording is on: one switched off since (on another page) stops here.
    if (this.box?.enabled === true && init.rec !== undefined && init.rec !== null) this.recorder = RunRecord.resume<G>(init.rec, this.box.now);
  }

  /** A new run (§3.3). The run in the slot it overwrites is abandoned, and its record kept (BRIEF 5.13); a save this build refuses is set aside. */
  static newRun<G extends GameShape>(game: SessionGame<G>, setup: RunSetup, init: SessionInit<G>): Session<G> {
    const box = init.mode === "run" ? (init.runlog ?? null) : null;
    if (box !== null && init.store !== null) abandonSaved(game, init.store, box, init.by);
    if (init.mode === "run" && init.store !== null) setAside(init.store, expectOf(game, init.by));
    const state = game.engine.newRun(setup, init.profile);
    const profile = init.mode === "run" ? game.engine.profiles.started(init.profile, state) : init.profile;
    const s = new Session(game, state, { ...init, profile, rec: null, run: { difficulty: setup.difficulty, fought: false } });
    if (init.mode === "run" && game.lookback !== undefined) s.fights = keptAt(game.engine, state);
    // The profile newRun read, not the one it returns: a replay starts the run from the same one. A run started while
    // RECORD RUNS is off is never recorded, though it be switched on later.
    if (s.box?.enabled === true)
      s.recorder = RunRecord.start(game, { runId: s.box.newRunId(), playerId: s.box.playerId(), commit: s.box.commit, startedAt: s.box.iso(), setup, client: init.client ?? null }, state, init.profile, s.box.now);
    s.save();
    return s;
  }

  /** A run continued from its save; a save whose record cannot be read is played on unrecorded. */
  static resume<G extends GameShape>(game: SessionGame<G>, env: Envelope<G>, init: Omit<SessionInit<G>, "mode" | "profile" | "rec" | "run">): Session<G> {
    // Read again by the engine: a run carried over has the profile an earlier build wrote.
    const s = new Session(game, env.state, { ...init, mode: "run", profile: game.engine.profiles.parse(env.profile), rec: env.rec, run: env.run ?? null });
    if (env.undo !== null) s.undoStack.push(...rebuildUndo(game.engine, env.undo, env.state));
    if (s.undoStack.length > 0) s.turn = env.undo?.turn ?? null;
    s.won = env.won === true;
    if (game.lookback !== undefined) s.fights = keptOn(game.engine, env.fights ?? null, env.state, env.undo, env.by === undefined || env.by !== init.by);
    return s;
  }

  /** A state opened as a fixture (a frame's save, a test): it writes nothing and records nothing. */
  static fixture<G extends GameShape>(game: SessionGame<G>, state: StateOf<G>, profile: ProfileOf<G>): Session<G> {
    return new Session(game, state, { mode: "fixture", store: null, profile });
  }

  /** A fixture that stands where this session stands now: a lesson's step goes back to where it began (app/store.ts). */
  copy(): Session<G> {
    return Session.fixture({ id: "", engine: this.engine, ns: this.ns }, this.state, this.profile);
  }

  obs(): ObsOf<G> {
    return this.observation;
  }

  /** The profile of a player whose first run this is, lost where it stands: a frame of a lost ending is drawn for him (Store.openDeals). */
  firstLost(): ProfileOf<G> {
    return this.engine.profiles.afterRun(this.engine.profiles.fresh, this.state, "lost");
  }

  /** What a profile knows once this run is left where it stands for a new one. */
  leftOn(profile: ProfileOf<G>): ProfileOf<G> {
    return this.engine.profiles.left?.(profile, this.state) ?? profile;
  }

  /** The presented view of the current state: where a replay starts. */
  view(): ViewOf<G> {
    return this.engine.present(this.state);
  }

  legal(): readonly Legal<G>[] {
    this.legalNow ??= this.engine.legal(this.observation);
    return this.legalNow;
  }

  /** The action's name, for a control's label and the log (§6.13). */
  nameOf(key: string): string {
    return this.engine.name(this.observation, key as ActionKey);
  }

  isLegal(key: string): boolean {
    return this.legal().some((l) => l.key === key);
  }

  /** One press, one action (§3.2 rule 2): the key is read again against the state by the engine. `turn`: the one held whole now (Slice.holds). */
  act(key: string, turn: string | null = null): Accepted<G> | Refusal {
    const r = this.engine.step(this.state, key as ActionKey);
    if (!r.ok) return { ok: false, reason: NO_LONGER_POSSIBLE };
    const before = this.observation;
    const after = this.engine.observe(r.state);
    const shown = this.engine.shown(r.log, before, after);
    const lines = this.engine.narrate(r.log, before, after);
    const ended = this.engine.ended(r.log);
    if (ended !== null) this.won = ended === "won";
    const undoable = this.engine.undoable(r.action, r.log, this.state);
    this.hold(turn);
    const held = undoable || (turn !== null && ended === null);
    if (held) this.undoStack.push({ state: this.state, obs: before, key: key as ActionKey, shut: !undoable });
    else this.undoStack.length = 0;
    if (ended !== null && this.mode === "run") this.profile = this.engine.profiles.afterRun(this.profile, r.state, ended);
    this.state = r.state;
    if (this.fights !== null) this.fights = keptAfter(this.fights, key as ActionKey, this.engine.marks?.(r.log, before, after) ?? [], r.state, ended);
    this.commit(after);
    this.record(key as ActionKey, r.state, r.log, held, ended);
    this.save();
    const committed: Committed<G> = { key: key as ActionKey, action: r.action, before, after, shown, lines, ended };
    return { ok: true, committed, expected: this.engine.present(r.state), kind: this.engine.own(r.action) ? "own" : "other" };
  }

  /**
   * Each legal action taken from here without taking it (the test hooks' `ahead`): the observation after it, and
   * whether it commits (no legal action from there leads back to what is seen now). The state is untouched.
   */
  ahead(): { readonly key: ActionKey; readonly after: ObsOf<G>; readonly view: ViewOf<G>; readonly legal: readonly Legal<G>[]; readonly commits: boolean }[] {
    const here = stateHash(this.observation);
    return this.legal().flatMap((l) => {
      const r = this.engine.step(this.state, l.key);
      if (!r.ok) return [];
      const after = this.engine.observe(r.state);
      const legal = this.engine.legal(after);
      const back = legal.some((m) => {
        const b = this.engine.step(r.state, m.key);
        return b.ok && stateHash(this.engine.observe(b.state)) === here;
      });
      return [{ key: l.key, after, view: this.engine.present(r.state), legal, commits: !back }];
    });
  }

  /** How many steps of the turn held whole lie under those UNDO can take back. */
  private under(): number {
    return this.undoStack.findLastIndex((f) => f.shut) + 1;
  }

  /** Holds the turn of this name whole from here: what was held of another is let go, and stands. */
  private hold(turn: string | null): void {
    if (turn === this.turn) return;
    this.undoStack.splice(0, this.under());
    this.recorder?.settle(this.undoStack.length);
    this.turn = turn;
  }

  /** How many steps UNDO can take back (§6.9). */
  undoDepth(): number {
    return this.undoStack.length - this.under();
  }

  /** What a player saw as the turn held whole began, or null with no step of it to take back. */
  turnAt(): ObsOf<G> | null {
    return this.turn === null ? null : (this.undoStack[0]?.obs ?? null);
  }

  /** Takes the turn held whole back to where it began, as though none of it had been played. */
  turnBack(): boolean {
    const first = this.turn === null ? undefined : this.undoStack[0];
    if (first === undefined) return false;
    this.recorder?.forget(this.undoStack.length);
    this.undoStack.length = 0;
    this.state = first.state;
    this.commit(first.obs);
    this.save();
    return true;
  }

  /** What one undo takes back now: how many frames from the top (`Engine.undoSpan`), and the one it is named by; null with none. */
  private undoNow(): { readonly from: number; readonly named: UndoFrame<G> } | null {
    const under = this.under();
    const open = this.undoStack.slice(under);
    if (open.length === 0) return null;
    const span = this.engine.undoSpan?.(open.map((f) => f.key)) ?? { steps: 1, named: open.length - 1 };
    return { from: under + open.length - span.steps, named: open[span.named]! };
  }

  /** The key of the action an undo would take back now, or null. */
  undoKey(): string | null {
    return this.undoNow()?.named.key ?? null;
  }

  /**
   * That action's name, read on the page it was taken on, or null. Regression (2026-12-21): named on
   * the page after it, a card played had left the hand, and UNDO's words were "Takes back play:11".
   */
  undoName(): string | null {
    const now = this.undoNow();
    return now === null ? null : this.engine.name(now.named.obs, now.named.key);
  }

  undo(): boolean {
    const now = this.undoNow();
    if (now === null) return false;
    const { from } = now;
    const frame = this.undoStack[from]!;
    for (let n = this.undoStack.length; n > from; n--) this.recorder?.undo();
    if (this.fights !== null) this.fights = keptBack(this.fights, this.undoStack.length - from);
    this.undoStack.length = from;
    this.state = frame.state;
    this.commit(frame.obs);
    this.save();
    return true;
  }

  /** The run's seed, shown once the run is over (§7.8): public only then. */
  seedIfOver(): number | null {
    return this.engine.seedIfOver(this.state);
  }

  /** The variant the run plays, or null for the default. */
  variant(): string | null {
    return this.engine.variantOf(this.state);
  }

  /** Whether the run has ended: nothing is legal in it. */
  over(): boolean {
    return this.legal().length === 0;
  }

  /** Whether the run was won. */
  isWon(): boolean {
    return this.won;
  }

  /** The fight this run was lost in, to be begun again (lookback/kept.ts); null while the run goes on, for one won, and for one lost anywhere else. */
  lostFight(): FightKept<G> | null {
    const now = this.fights?.now ?? null;
    return now?.lost === true ? now : null;
  }

  /** What the runs remembered here need of this one (past.ts), or null for one whose save says none of it. */
  runKept(): RunKept | null {
    return this.run;
  }

  /** The run's first fight has begun, or its end was counted: kept with its save. `difficulty`: for a save that names none. */
  keepRun(difficulty: Difficulty, now: { readonly fought: boolean } | { readonly end: RunEnd }): void {
    this.run = { difficulty, fought: true, ...this.run, ...now };
    this.save();
  }

  /** Writes the slot now (a run's slice changed what it keeps). */
  save(): void {
    if (this.mode !== "run" || this.store === null) return;
    const variant = this.engine.variantOf(this.state), at = this.at(this.observation);
    const env: Envelope<G> = {
      v: ENVELOPE_VERSION,
      game: this.ns,
      schema: this.engine.schema,
      contentHash: this.engine.contentHash(variant) ?? "",
      variant,
      state: this.state,
      profile: this.profile,
      kept: this.kept(),
      rec: this.recorder?.snapshot() ?? null,
      undo: this.undoStack.length === 0 ? null : { base: this.undoStack[0]!.state, keys: this.undoStack.map((f) => f.key), ...(this.turn === null ? {} : { turn: this.turn }) },
      ...(this.won ? { won: true as const } : {}),
      ...(this.run === null ? {} : { run: this.run }),
      ...(this.by === undefined ? {} : { by: this.by }),
      ...(at === null ? {} : { at }),
      ...(this.fights === null ? {} : { fights: this.fights }),
    };
    this.saveError = writeSlot(this.store, env);
  }

  // -------------------------------------------------------------------------
  // The record (BRIEF 5.13; runlog.ts)

  private record(key: ActionKey, after: StateOf<G>, log: Log<EventOf<G>>, held: boolean, ended: "won" | "lost" | null): void {
    const rec = this.recorder;
    const box = this.box;
    if (rec === null || box === null) return;
    if (!box.enabled) {
      this.stopRecording();
      return;
    }
    rec.commit(key, after, held);
    if (ended !== null) {
      rec.finish(after, ended, box.iso());
      box.keep(rec.allLines());
    }
    if (ended !== null || this.engine.closesChunk(log)) this.sendChunk();
  }

  /** The record's settled lines not sent yet go as one chunk; none are taken while the box is not sending (runlog.ts). */
  private sendChunk(): void {
    if (this.box?.sending !== true) return;
    const chunk = this.recorder?.takeChunk() ?? null;
    if (chunk !== null) this.box.send(chunk);
  }

  /** The replay of the last step has ended: the next action's time is the player's own from here (Recorder.ready). */
  ready(): void {
    this.recorder?.ready();
  }

  /** The player looked at something between actions (@yard/protocol Look): it rides on the next action's line. */
  look(what: string): void {
    this.recorder?.look(what);
  }

  /**
   * RECORD RUNS was switched off: this run's record stops where it stands and goes from the save, so nothing more of
   * the run is recorded, kept or sent, though recording be switched on again. What it handed out before waits in the
   * outbox (runlog.ts), recorded while recording was on.
   */
  stopRecording(): void {
    if (this.recorder === null) return;
    this.recorder = null;
    this.save();
  }

  /** Whether this run is being recorded. */
  get recording(): boolean {
    return this.recorder !== null;
  }

  /** A new run is about to take this one's place: the record ends as abandoned, is kept, and goes. */
  abandon(): void {
    const rec = this.recorder;
    const box = this.box;
    if (rec === null || box === null || rec.finished) return;
    rec.finish(this.state, "abandoned", box.iso());
    box.keep(rec.allLines());
    this.sendChunk();
    this.save();
  }

  /** The page is being hidden: what is settled goes now, by beacon. */
  pageHidden(): void {
    if (this.box === null) return;
    if (this.recorder !== null) {
      this.sendChunk();
      this.save();
    }
    this.box.beacon();
  }

  /** The record so far, for a test or an export: every line, actions an undo could take back included. */
  recordLines(): RecordLine[] | null {
    return this.recorder?.allLines() ?? null;
  }

  private commit(obs: ObsOf<G>): void {
    this.observation = obs;
    this.legalNow = null;
    this.revision++;
  }
}

/**
 * A run in the slot that a new run is about to overwrite: its record finishes it as abandoned, and it is kept and
 * sent. A save of another game or build is not this game's run, so it is not summed up.
 */
function abandonSaved<G extends GameShape>(game: SessionGame<G>, store: KeyValueStore, box: RunLogBox, by: string | undefined): void {
  if (!box.enabled) return;
  const slot = readSlot<G>(store, expectOf(game, by));
  if (slot.kind !== "ok" || slot.envelope.rec === null) return;
  const rec = RunRecord.resume<G>(slot.envelope.rec, box.now);
  if (rec === null || rec.finished) return;
  rec.finish(slot.envelope.state, "abandoned", box.iso());
  box.keep(rec.allLines());
  const chunk = box.sending ? rec.takeChunk() : null;
  if (chunk !== null) box.send(chunk);
}

/**
 * The undo stack a save's history stands for: the keys stepped again from its base, each frame the state before its
 * key. None when a key is refused or the steps do not end on the saved state (the record says what was played; the
 * history is only a convenience, so it is dropped rather than trusted).
 */
function rebuildUndo<G extends GameShape>(engine: Engine<G>, undo: UndoHistory<G>, now: StateOf<G>): UndoFrame<G>[] {
  const frames: UndoFrame<G>[] = [];
  let s = undo.base;
  for (const k of undo.keys) {
    const r = engine.step(s, k as ActionKey);
    if (!r.ok) return [];
    frames.push({ state: s, obs: engine.observe(s), key: k as ActionKey, shut: !engine.undoable(r.action, r.log, s) });
    s = r.state;
  }
  return stateHash(s) === stateHash(now) ? frames : [];
}

/** What a page expects of a save of this game. A run it carries over from another build is one the engine can show and play. `by`: the page's first script. */
export function expectOf<G extends GameShape>(game: SessionGame<G>, by?: string): EnvelopeExpect {
  const { engine } = game;
  return {
    game: game.ns,
    by,
    schema: engine.schema,
    contentHash: (variant) => engine.contentHash(variant),
    ...(engine.migrateSave === undefined
      ? {}
      : {
          migrateSave: (saved, previous, current) => {
            try {
              const state = engine.migrateSave!(saved, previous, current);
              if (state !== null) engine.legal(engine.observe(state));
              return state;
            } catch {
              return null;
            }
          },
        }),
  };
}

