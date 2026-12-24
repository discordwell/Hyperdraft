// The session (SPEC §3.1 `Session`): holds the game's state, steps it through the game's engine (game.ts `Engine`),
// and hands the rest of the shell only what a player may see: the observation, the legal actions by key and name, the
// shown log for the replay, the presented view it must end on, and narration lines. Nothing outside this file reads the
// state.
//
// Every accepted step and every undo writes the save synchronously (§3.5), except in a fixture (a frame, a test),
// which never touches the slot. A run is recorded as it is played (BRIEF 5.13): the shell's own record of any game
// (record.ts), in the run's save, so that its player can keep the run once it has ended (kept/shelf.ts). It is sent through
// the browser's run log box (runlog.ts) only for a run started while RECORD RUNS is on, and only until it is switched off
// (`stayHome`): what is sent of a run is whole from its start, or stops.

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
import type { Begins, Taken, Way } from "./way.ts";
import { beginsAt, floorOf, holding, settles, stepped, wayFrom } from "./way.ts";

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

/** Everything the session holds of a moment of the run, so that going back to it is all of it put back and nothing undone by itself. */
type Moment<G extends GameShape> = {
  readonly state: StateOf<G>;
  readonly obs: ObsOf<G>;
  readonly profile: ProfileOf<G>;
  /** The run was won (Envelope.won): its save is offered still, on its ending. */
  readonly won: boolean;
  /** What the runs remembered here need of this one (Envelope.run). */
  readonly run: RunKept | null;
  /** The fight the run stands in, to be begun again once it is lost (Envelope.fights); null for a game that does not look back, and in a fixture. */
  readonly fights: FightsKept<G> | null;
};

/**
 * The way before the oldest moment held here, as far as it has been stepped again, and all its keys: a run gone on with
 * holds the last of its steps at once, and those before them once somebody goes that far, or while there is nothing else to
 * do (`recall`).
 */
type Behind<G extends GameShape> = { readonly moments: Moment<G>[]; readonly steps: Taken[]; readonly keys: readonly ActionKey[] };

/** How many of the last steps a save's page holds as it opens: a stop's, or a turn's or two. */
const NEAR = 24;

/** A run before its end was counted. */
const going = (run: RunKept | null): RunKept | null => {
  if (run === null) return null;
  const { end: _, ...rest } = run;
  return rest;
};

/** Whether two moments stand in the same fight, or between the same two. */
const sameFight = <G extends GameShape>(a: FightsKept<G> | null, b: FightsKept<G> | null): boolean => a === b || (a !== null && b !== null && a.now?.base === b.now?.base && a.before === b.before);

export class Session<G extends GameShape> {
  readonly mode: SessionMode;
  private readonly engine: Engine<G>;
  private readonly ns: Namespace;
  private legalNow: readonly Legal<G>[] | null = null;
  /** Where the run stands, what it can be taken back to and what lies ahead again (way.ts). */
  private way: Way<Moment<G>>;
  private behind: Behind<G> | null = null;
  /** The keys of the steps ahead past those held, of a run gone on with after it was gone back into. */
  private beyond: readonly ActionKey[] = [];
  /** Where the way back ends (way.ts `settles`): a run's own difficulty, and a fixture's by its state; a game that says none is as on Hard. */
  readonly difficulty: Difficulty;
  private readonly store: KeyValueStore | null;
  private readonly kept: () => unknown;
  /** The run's record and where it goes; null when this session records nothing. */
  private readonly box: RunLogBox | null;
  private recorder: RunRecord<G> | null = null;
  private readonly by: string | undefined;
  private readonly at: (obs: ObsOf<G>) => string | null;
  revision = 0;
  /** The last save error, shown on the run bar ("Not saving: ..."). */
  saveError: string | null = null;

  constructor(game: SessionGame<G>, state: StateOf<G>, init: SessionInit<G> & { readonly won?: boolean; readonly fights?: FightsKept<G> | null; readonly begins?: Begins }) {
    this.engine = game.engine;
    this.ns = game.ns;
    this.mode = init.mode;
    this.store = init.store;
    this.kept = init.kept ?? (() => null);
    this.by = init.by;
    this.at = init.at ?? (() => null);
    const run = init.run ?? null;
    this.difficulty = run?.difficulty ?? difficultyIn(game.engine, state) ?? "hard";
    this.way = wayFrom({ state, obs: this.engine.observe(state), profile: init.profile, won: init.won === true, run, fights: init.fights ?? null }, init.begins);
    this.box = init.mode === "run" ? (init.runlog ?? null) : null;
    if (this.box !== null && init.rec !== undefined && init.rec !== null) this.recorder = RunRecord.resume<G>(init.rec, this.box.now);
    // Switched off since, on another page: nothing more of it is sent.
    if (this.box?.enabled === false) this.recorder?.stayHome();
  }

  /** A new run (§3.3). The run in the slot it overwrites is abandoned, and the end of its record sent (BRIEF 5.13); a save this build refuses is set aside. */
  static newRun<G extends GameShape>(game: SessionGame<G>, setup: RunSetup, init: SessionInit<G>): Session<G> {
    const box = init.mode === "run" ? (init.runlog ?? null) : null;
    if (box !== null && init.store !== null) abandonSaved(game, init.store, box, init.by);
    if (init.mode === "run" && init.store !== null) setAside(init.store, expectOf(game, init.by));
    const state = game.engine.newRun(setup, init.profile);
    const profile = init.mode === "run" ? game.engine.profiles.started(init.profile, state) : init.profile;
    const fights = init.mode === "run" && game.lookback !== undefined ? keptAt(game.engine, state) : null;
    const s = new Session(game, state, { ...init, profile, rec: null, run: { difficulty: setup.difficulty, fought: false }, fights });
    // The profile newRun read, not the one it returns: a replay starts the run from the same one. A run started while
    // RECORD RUNS is off names no player, and nothing of it is ever sent, though it be switched on later.
    if (s.box !== null) {
      const { enabled } = s.box;
      s.recorder = RunRecord.start(game, { runId: s.box.newRunId(), playerId: enabled ? s.box.playerId() : "", commit: s.box.commit, startedAt: s.box.iso(), setup, client: init.client ?? null }, state, init.profile, s.box.now, !enabled);
    }
    s.save();
    return s;
  }

  /** A run continued from its save; a save whose record cannot be read is played on unrecorded. */
  static resume<G extends GameShape>(game: SessionGame<G>, env: Envelope<G>, init: Omit<SessionInit<G>, "mode" | "profile" | "rec" | "run">): Session<G> {
    // Read again by the engine: a run carried over has the profile an earlier build wrote.
    const fights = game.lookback === undefined ? null : keptOn(game.engine, env.fights ?? null, env.state, env.undo, env.by === undefined || env.by !== init.by);
    const s = new Session(game, env.state, { ...init, mode: "run", profile: game.engine.profiles.parse(env.profile), rec: env.rec, run: env.run ?? null, won: env.won === true, fights, begins: env.undo === null ? (env.begins ?? null) : null });
    if (env.undo !== null) s.wayOf(env.undo, env.begins ?? null);
    return s;
  }

  /** A state opened as a fixture (a frame's save, a test): it writes nothing and records nothing. */
  static fixture<G extends GameShape>(game: SessionGame<G>, state: StateOf<G>, profile: ProfileOf<G>): Session<G> {
    return new Session(game, state, { mode: "fixture", store: null, profile });
  }

  /** A fixture that stands where this session stands now: a lesson's step goes back to where it began (app/store.ts). */
  copy(): Session<G> {
    return Session.fixture({ id: "", engine: this.engine, ns: this.ns }, this.now.state, this.now.profile);
  }

  /** The moment the run stands at. */
  private get now(): Moment<G> {
    return this.way.moments[this.way.at]!;
  }

  obs(): ObsOf<G> {
    return this.now.obs;
  }

  get profile(): ProfileOf<G> {
    return this.now.profile;
  }

  /** The profile of a player whose first run this is, lost where it stands: a frame of a lost ending is drawn for him (Store.openDeals). */
  firstLost(): ProfileOf<G> {
    return this.engine.profiles.afterRun(this.engine.profiles.fresh, this.now.state, "lost");
  }

  /** What a profile knows once this run is left where it stands for a new one. */
  leftOn(profile: ProfileOf<G>): ProfileOf<G> {
    return this.engine.profiles.left?.(profile, this.now.state) ?? profile;
  }

  /** The presented view of the current state: where a replay starts. */
  view(): ViewOf<G> {
    return this.engine.present(this.now.state);
  }

  legal(): readonly Legal<G>[] {
    this.legalNow ??= this.engine.legal(this.now.obs);
    return this.legalNow;
  }

  /** The action's name, for a control's label and the log (§6.13). */
  nameOf(key: string): string {
    return this.engine.name(this.now.obs, key as ActionKey);
  }

  isLegal(key: string): boolean {
    return this.legal().some((l) => l.key === key);
  }

  /** Whether this action shows nothing hidden (`Engine.undoable`), so that UNDO could take it back in every run: read on a copy, nothing is taken. */
  takesBack(key: string): boolean {
    return this.from(this.now, key as ActionKey)?.taken.undoable ?? false;
  }

  /** The moment a step leads to, what the way keeps of it and all that the engine says of it; null for one the engine refuses. */
  private from(was: Moment<G>, key: ActionKey): { readonly to: Moment<G>; readonly taken: Taken; readonly action: Committed<G>["action"]; readonly log: Log<EventOf<G>>; readonly ended: "won" | "lost" | null } | null {
    const { engine } = this;
    const r = engine.step(was.state, key);
    if (!r.ok) return null;
    const obs = engine.observe(r.state);
    const ended = engine.ended(r.log);
    const marks = engine.marks?.(r.log, was.obs, obs) ?? [];
    return {
      to: {
        state: r.state,
        obs,
        profile: ended !== null && this.mode === "run" ? engine.profiles.afterRun(was.profile, r.state, ended) : was.profile,
        won: ended === null ? was.won : ended === "won",
        run: going(was.run),
        fights: was.fights === null ? null : keptAfter(was.fights, key, marks, r.state, ended),
      },
      taken: { key, undoable: engine.undoable(r.action, r.log, was.state), act: ended === "won" || marks.some((m) => m.t === "fought" && m.act === true && m.result === "won"), fight: marks.some((m) => m.t !== "play") },
      action: r.action,
      log: r.log,
      ended,
    };
  }

  private committed(was: Moment<G>, r: NonNullable<ReturnType<Session<G>["from"]>>): Committed<G> {
    const after = r.to.obs;
    return { key: r.taken.key, action: r.action, before: was.obs, after, shown: this.engine.shown(r.log, was.obs, after), lines: this.engine.narrate(r.log, was.obs, after), ended: r.ended };
  }

  /** One press, one action (§3.2 rule 2): the key is read again against the state by the engine. `turn`: the one held whole now (Slice.holds). */
  act(key: string, turn: string | null = null): Accepted<G> | Refusal {
    const was = this.now;
    const r = this.from(was, key as ActionKey);
    if (r === null) return { ok: false, reason: NO_LONGER_POSSIBLE };
    const { to, taken, ended } = r;
    const committed = this.committed(was, r);
    if (this.way.at === this.way.steps.length && this.beyond[0] !== taken.key) this.beyond = [];
    this.wayOn(holding(this.way, turn, this.difficulty));
    this.recorder?.settle((this.behind?.keys.length ?? 0) + this.way.at);
    // A turn is held whole as long as the run goes on.
    this.steppedOn(taken, to, ended !== null);
    this.record(taken.key, to.state, r.log, this.keeps(), ended);
    this.save();
    return { ok: true, committed, expected: this.engine.present(to.state), kind: this.engine.own(r.action) ? "own" : "other" };
  }

  /**
   * Each legal action taken from here without taking it (the test hooks' `ahead`): the observation after it, and
   * whether it commits (no legal action from there leads back to what is seen now). The state is untouched.
   */
  ahead(): { readonly key: ActionKey; readonly after: ObsOf<G>; readonly view: ViewOf<G>; readonly legal: readonly Legal<G>[]; readonly commits: boolean }[] {
    const here = stateHash(this.now.obs);
    return this.legal().flatMap((l) => {
      const r = this.engine.step(this.now.state, l.key);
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

  /** The way goes on by a step; one that settles what was before it leaves nothing behind. */
  private steppedOn(taken: Taken, to: Moment<G>, over: boolean): void {
    const ahead = this.way.at < this.way.steps.length;
    if (ahead && this.way.steps[this.way.at]!.key !== taken.key) this.beyond = [];
    else if (!ahead) this.beyond = this.beyond.slice(1);
    const on = stepped(this.way, taken, to, this.difficulty);
    if (settles(taken, this.difficulty)) this.behind = null;
    this.wayOn(over ? holding(on, null, this.difficulty) : on);
  }

  /** Whether the last step can be taken back still, by UNDO or with its whole turn. */
  private keeps(): boolean {
    return this.way.at > 0;
  }

  /** How many steps UNDO can take back (§6.9). */
  undoDepth(): number {
    return (this.behind?.keys.length ?? 0) + this.way.at - floorOf(this.way, this.difficulty);
  }

  /** How many steps that were gone back over lie ahead, to be gone over again. */
  aheadDepth(): number {
    return this.way.steps.length - this.way.at + this.beyond.length;
  }

  /** What a player saw as the turn held whole began, or null with no step of it to take back. */
  turnAt(): ObsOf<G> | null {
    const { turn, at, moments } = this.way;
    return turn === null || turn.from >= at ? null : moments[turn.from]!.obs;
  }

  /** Takes the turn held whole back to where it began, as though none of it had been played. */
  turnBack(): boolean {
    const { turn, at, moments, steps } = this.way;
    if (turn === null || turn.from >= at) return false;
    this.recorder?.forget(at - turn.from);
    this.beyond = [];
    this.goneTo({ ...this.way, moments: moments.slice(0, turn.from + 1), steps: steps.slice(0, turn.from), at: turn.from, turn: null });
    return true;
  }

  /** What one undo takes back now: the moment it goes back to (`Engine.undoSpan`), and the step it is named by; null with none. */
  private undoNow(): { readonly to: number; readonly named: number } | null {
    if (this.way.at === 0 && this.behind !== null) this.recall();
    const floor = floorOf(this.way, this.difficulty), { at, steps } = this.way;
    if (at === floor) return null;
    const span = this.engine.undoSpan?.(steps.slice(floor, at).map((s) => s.key)) ?? { steps: 1, named: at - floor - 1 };
    return { to: at - span.steps, named: floor + span.named };
  }

  /** The key of the action an undo would take back now, or null. */
  undoKey(): string | null {
    const now = this.undoNow();
    return now === null ? null : this.way.steps[now.named]!.key;
  }

  /** A step's name, read on the page it was taken on. */
  private stepName(i: number): string {
    return this.engine.name(this.way.moments[i]!.obs, this.way.steps[i]!.key);
  }

  /**
   * That action's name, read on the page it was taken on, or null. Regression (2026-12-21): named on
   * the page after it, a card played had left the hand, and UNDO's words were "Takes back play:11".
   */
  undoName(): string | null {
    const now = this.undoNow();
    return now === null ? null : this.stepName(now.named);
  }

  /** The observation of the moment one press of UNDO goes back to, or null. */
  undoTo(): ObsOf<G> | null {
    const now = this.undoNow();
    return now === null ? null : this.way.moments[now.to]!.obs;
  }

  /** Where the way back begins: with the run, or later (on Regular an act's boss was beaten there: way.ts). */
  begins(): Begins {
    return beginsAt(this.way, this.difficulty);
  }

  undo(): boolean {
    const now = this.undoNow();
    if (now === null) return false;
    for (let n = this.way.at; n > now.to; n--) this.recorder?.undo();
    this.goneTo({ ...this.way, at: now.to });
    return true;
  }

  /**
   * The whole of the way UNDO reaches and the way ahead, the oldest moment first, and which of them the run stands at. All of
   * it is stepped here first, where a reload left some of it for later.
   */
  whole(): { readonly moments: readonly ObsOf<G>[]; readonly at: number } {
    this.recall();
    const floor = floorOf(this.way, this.difficulty);
    return { moments: this.way.moments.slice(floor).map((m) => m.obs), at: this.way.at - floor };
  }

  /** The names of the steps between those moments. */
  stepNames(): readonly string[] {
    return this.way.steps.slice(floorOf(this.way, this.difficulty)).map((_, i) => this.stepName(i + floorOf(this.way, this.difficulty)));
  }

  /** What a player sees at one of them, without going there. */
  viewAt(i: number): ViewOf<G> {
    return this.engine.present(this.way.moments[floorOf(this.way, this.difficulty) + i]!.state);
  }

  /** Goes to one of them, back or forward; the last step of a way forward is given as it was taken. False where the run stands there already. */
  goTo(i: number, stepped: (step: Committed<G>) => void = () => {}): boolean {
    const to = floorOf(this.way, this.difficulty) + i, { at } = this.way;
    if (to === at || this.way.moments[to] === undefined) return false;
    if (to > at) {
      for (let n = at; n < to; n++) {
        const step = this.redoOne();
        if (step === null) break;
        if (n === to - 1) stepped(step);
      }
      this.save();
      return this.way.at > at;
    }
    for (let n = at; n > to; n--) this.recorder?.undo();
    this.goneTo({ ...this.way, at: to });
    return true;
  }

  /** The name of the step that going forward takes again now, or null with none ahead. */
  redoName(): string | null {
    const key = this.redoKey();
    return key === null ? null : this.nameOf(key);
  }

  private redoKey(): ActionKey | null {
    return this.way.steps[this.way.at]?.key ?? this.beyond[0] ?? null;
  }

  /** Takes again the step gone back over last, and gives it as it was taken: the run stands where it led to, and nothing plays. Null with none ahead. */
  redo(): Committed<G> | null {
    const step = this.redoOne();
    if (step !== null) this.save();
    return step;
  }

  private redoOne(): Committed<G> | null {
    const was = this.now;
    const key = this.redoKey();
    const r = key === null ? null : this.from(was, key);
    if (r === null) return null;
    this.steppedOn(r.taken, r.to, r.ended !== null);
    this.record(r.taken.key, r.to.state, r.log, this.keeps(), r.ended);
    return this.committed(was, r);
  }

  /** Which of the run's fights, or of the ways between two, one stands in: another number for each of those that can be gone back to. */
  stretch(): number {
    return (this.behind?.keys.length ?? 0) + this.way.steps.slice(0, this.way.at).findLastIndex((s) => s.fight);
  }

  /** The run stands somewhere else on its way. */
  private goneTo(way: Way<Moment<G>>): void {
    this.wayOn(way);
    this.save();
  }

  /**
   * Steps the older part of the way again, and what lies ahead past what is held, for as long as `on` lets it; true once all
   * of it is here. What does not lead to where the run stands (a build that plays it otherwise) is dropped.
   */
  recall(on: () => boolean = () => true): boolean {
    while (this.behind !== null) {
      const { moments, steps, keys } = this.behind;
      const key = keys[steps.length];
      if (key === undefined) {
        const { way } = this, n = steps.length;
        const whole = stateHash(moments[n]!.state) === stateHash(way.moments[0]!.state);
        this.way = !whole ? { ...way, begins: null } : { ...way, moments: [...moments.slice(0, n), ...way.moments], steps: [...steps, ...way.steps], at: way.at + n, turn: way.turn === null ? null : { ...way.turn, from: way.turn.from + n } };
        this.behind = null;
        break;
      }
      if (!on()) return false;
      const r = this.from(moments[steps.length]!, key);
      if (r === null) {
        this.behind = null;
        this.way = { ...this.way, begins: null };
        break;
      }
      moments.push(r.to);
      steps.push(r.taken);
    }
    while (this.beyond.length > 0) {
      if (!on()) return false;
      const r = this.from(this.way.moments.at(-1)!, this.beyond[0]!);
      if (r === null) {
        this.beyond = [];
        break;
      }
      this.beyond = this.beyond.slice(1);
      this.way = { ...this.way, moments: [...this.way.moments, r.to], steps: [...this.way.steps, r.taken] };
    }
    return true;
  }

  /** The way as its save keeps it (game.ts `UndoHistory`), or null with nowhere to go back to and nothing ahead. */
  private wayKept(): UndoHistory<G> | null {
    const { behind, way, now } = this;
    const { moments, steps, at, turn } = way;
    const n = behind?.keys.length ?? 0;
    const ahead = [...steps.slice(at).map((s) => s.key), ...this.beyond];
    if (n + at === 0 && ahead.length === 0) return null;
    const first = behind?.moments[0] ?? moments[0]!;
    let near = Math.min(Math.max(0, at - NEAR), turn?.from ?? at);
    while (near < at && !sameFight(moments[near]!.fights, now.fights)) near++;
    const { now: fight = null, before = null } = first.fights ?? {};
    return {
      base: first.state,
      keys: [...(behind?.keys ?? []), ...steps.slice(0, at).map((s) => s.key)],
      ...(ahead.length === 0 ? {} : { ahead }),
      ...(turn === null ? {} : { turn: turn.name, ...(n + turn.from === 0 ? {} : { from: n + turn.from }) }),
      ...(n + near === 0 ? {} : { near: { at: n + near, state: moments[near]!.state } }),
      ...(first.profile === now.profile ? {} : { profile: first.profile }),
      ...(first.fights === null ? {} : { fights: { before, now: fight === null ? null : { ...fight, base: fight.base === first.state ? "here" : fight.base === now.fights?.now?.base ? "now" : { state: fight.base } } } }),
    };
  }

  /** The way a save kept: its last steps are here at once, the ones before them once they are asked for (`recall`). */
  private wayOf(undo: UndoHistory<G>, begins: Begins): void {
    const { now } = this;
    const keys = undo.keys as readonly ActionKey[];
    const moment = (state: StateOf<G>, fights: FightsKept<G> | null): Moment<G> => ({ state, obs: this.engine.observe(state), profile: undo.profile === undefined ? now.profile : this.engine.profiles.parse(undo.profile), won: false, run: going(now.run), fights });
    const started = (): FightsKept<G> | null => {
      if (now.fights === null || undo.fights === undefined) return now.fights === null ? null : keptBack(now.fights, keys.length);
      const { before, now: fight } = undo.fights;
      if (fight === null) return { before, now: null };
      const base = fight.base === "here" ? undo.base : fight.base === "now" ? now.fights.now?.base : fight.base.state;
      return { before, now: base === undefined ? null : ({ ...fight, base } as FightKept<G>) };
    };
    const n = undo.near?.at ?? 0;
    const moments = [undo.near === undefined ? moment(undo.base, started()) : moment(undo.near.state, now.fights === null ? null : keptBack(now.fights, keys.length - n))];
    const steps: Taken[] = [];
    for (const key of keys.slice(n)) {
      const r = this.from(moments.at(-1)!, key);
      if (r === null) return;
      moments.push(r.to);
      steps.push(r.taken);
    }
    // The record says what was played; the way back is only a convenience, so one that leads elsewhere is dropped, not trusted.
    if (stateHash(moments.at(-1)!.state) !== stateHash(now.state)) return;
    this.way = { moments: [...moments.slice(0, -1), now], steps, at: steps.length, turn: undo.turn === undefined ? null : { name: undo.turn, from: (undo.from ?? 0) - n }, begins };
    if (n > 0) this.behind = { moments: [moment(undo.base, started())], steps: [], keys: keys.slice(0, n) };
    this.beyond = (undo.ahead ?? []) as readonly ActionKey[];
  }

  /** The run's seed, shown once the run is over (§7.8): public only then. */
  seedIfOver(): number | null {
    return this.engine.seedIfOver(this.now.state);
  }

  /** The variant the run plays, or null for the default. */
  variant(): string | null {
    return this.engine.variantOf(this.now.state);
  }

  /** Whether the run has ended: nothing is legal in it. */
  over(): boolean {
    return this.legal().length === 0;
  }

  /** Whether the run was won. */
  isWon(): boolean {
    return this.now.won;
  }

  /** The fight this run was lost in, to be begun again (lookback/kept.ts); null while the run goes on, for one won, and for one lost anywhere else. */
  lostFight(): FightKept<G> | null {
    const now = this.now.fights?.now ?? null;
    return now?.lost === true ? now : null;
  }

  /** What the runs remembered here need of this one (past.ts), or null for one whose save says none of it. */
  runKept(): RunKept | null {
    return this.now.run;
  }

  /** The run's first fight has begun, or its end was counted: kept with its save. `difficulty`: for a save that names none. */
  keepRun(difficulty: Difficulty, now: { readonly fought: boolean } | { readonly end: RunEnd }): void {
    const { moments, at } = this.way;
    this.way = { ...this.way, moments: moments.map((m, i) => (i === at ? { ...m, run: { difficulty, fought: true, ...m.run, ...now } } : m)) };
    this.save();
  }

  /** Writes the slot now (a run's slice changed what it keeps). */
  save(): void {
    if (this.mode !== "run" || this.store === null) return;
    const { state, obs, profile, won, run, fights } = this.now;
    const variant = this.engine.variantOf(state), at = this.at(obs);
    const env: Envelope<G> = {
      v: ENVELOPE_VERSION,
      game: this.ns,
      schema: this.engine.schema,
      contentHash: this.engine.contentHash(variant) ?? "",
      variant,
      state,
      profile,
      kept: this.kept(),
      rec: this.recorder?.snapshot() ?? null,
      undo: this.wayKept(),
      ...(this.way.begins === null ? {} : { begins: this.way.begins }),
      ...(won ? { won: true as const } : {}),
      ...(run === null ? {} : { run }),
      ...(this.by === undefined ? {} : { by: this.by }),
      ...(at === null ? {} : { at }),
      ...(fights === null ? {} : { fights }),
    };
    this.saveError = writeSlot(this.store, env);
  }

  // -------------------------------------------------------------------------
  // The record (BRIEF 5.13; runlog.ts)

  private record(key: ActionKey, after: StateOf<G>, log: Log<EventOf<G>>, held: boolean, ended: "won" | "lost" | null): void {
    const rec = this.recorder;
    const box = this.box;
    if (rec === null || box === null) return;
    if (!box.enabled) rec.stayHome();
    rec.commit(key, after, held);
    if (ended !== null) rec.finish(after, ended, box.iso());
    if (ended !== null || !held || this.engine.closesChunk(log)) this.sendChunk();
  }

  /** The record's settled lines not sent yet go; none are taken while the box is not sending (runlog.ts). */
  private sendChunk(): void {
    if (this.box?.sending !== true) return;
    for (const chunk of this.recorder?.takeChunks() ?? []) this.box.send(chunk);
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
   * RECORD RUNS was switched off: from here on this run's record is for this browser alone, so nothing more of the run is
   * sent, though recording be switched on again. What it handed out before waits in the outbox (runlog.ts), recorded while
   * recording was on.
   */
  stayHome(): void {
    if (this.recorder === null) return;
    this.recorder.stayHome();
    this.save();
  }

  /** Whether this run is recorded to be sent. */
  get recording(): boolean {
    return this.recorder?.home === false;
  }

  /** A new run is about to take this one's place: the record ends as abandoned, and goes. */
  abandon(): void {
    const rec = this.recorder;
    const box = this.box;
    if (rec === null || box === null || rec.finished) return;
    rec.finish(this.now.state, "abandoned", box.iso());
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

  /** The name of the run as it is recorded, by which it is kept (kept/shelf.ts); null for one that is not recorded. */
  runId(): string | null {
    return this.recorder?.header.runId ?? null;
  }

  /** The record so far, for a test, and for its player to keep: every line, actions an undo could take back included. */
  recordLines(): RecordLine[] | null {
    return this.recorder?.allLines() ?? null;
  }

  private wayOn(way: Way<Moment<G>>): void {
    if (way === this.way) return;
    const was = this.now;
    this.way = way;
    if (this.now === was) return;
    this.legalNow = null;
    this.revision++;
  }
}

/**
 * A run in the slot that a new run is about to overwrite: its record finishes it as abandoned, and the end is sent. A
 * save of another game or build is not this game's run, so it is not summed up.
 */
function abandonSaved<G extends GameShape>(game: SessionGame<G>, store: KeyValueStore, box: RunLogBox, by: string | undefined): void {
  if (!box.sending) return;
  const slot = readSlot<G>(store, expectOf(game, by));
  if (slot.kind !== "ok" || slot.envelope.rec === null) return;
  const rec = RunRecord.resume<G>(slot.envelope.rec, box.now);
  if (rec === null || rec.finished) return;
  rec.finish(slot.envelope.state, "abandoned", box.iso());
  for (const chunk of rec.takeChunks()) box.send(chunk);
}

/** The difficulty a state plays on, where its game is on the chassis (core's RunState) or says it on the state itself; null for one that says none. */
function difficultyIn<G extends GameShape>(engine: Pick<Engine<G>, "pack">, state: StateOf<G>): Difficulty | null {
  const inner = (engine.pack?.state(state) ?? state) as { readonly difficulty?: unknown; readonly run?: { readonly difficulty?: unknown } } | null;
  const d = inner?.run?.difficulty ?? inner?.difficulty;
  return d === "regular" || d === "hard" ? d : null;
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

