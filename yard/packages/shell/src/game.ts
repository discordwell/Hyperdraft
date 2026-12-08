// What a game hands the shell, and what the shell's parts hand each other (docs/yard/harness/X5-shell.md). A game's
// client is one module that default-exports a `GameClient`; the shell's build reaches it as `virtual:yard-game`,
// resolved from the manifest's `client` (packages/core/src/manifest.ts `clientOf`). Nothing in the shell names a game.
//
// Types, and pure helpers small enough to read here. The page's side of the contract (what a page shows the frames
// runner and the screen checks) is ./page.ts. This file is the architect's: a builder who needs it changed writes the
// change in their notes and works against it as it stands.

import type { ComponentType, ReactNode } from "react";
import type { ClientInfo, RunLogChunk, RunLogLine } from "@yard/protocol";
import type { FrameRecord, GamePageFacts, Gesture, PageKind, Point, Rect, Size, StageProbe } from "./page.ts";

export type { FrameRecord, GamePageFacts, Gesture, PageKind, Point, Rect, Size, StageProbe };

// ---------------------------------------------------------------------------
// The engine: the browser's face of the game's rules. The session is the only holder of the state; everything else
// sees the observation, the presented view and the shown log.

/** An action's canonical key: the one thing a press sends. A control's key is read from the legal actions, never built. */
export type ActionKey = string & { readonly __actionKey: true };

/** A game's event, tagged by its kind. A game event never has a `children` field: that marks a block. */
export type GameEvent = { readonly e: string };

/** A block of a step's log (a play, an enemy's act, a turn's start): its kind and label are the game's words. */
export type Block<E extends GameEvent> = { readonly block: string; readonly label: string; readonly children: Log<E> };
export type LogEntry<E extends GameEvent> = E | Block<E>;
export type Log<E extends GameEvent> = readonly LogEntry<E>[];

export const isBlock = <E extends GameEvent>(x: LogEntry<E>): x is Block<E> => "children" in x;

/** The types one game works in, and its views' own. One parameter, so the shell's code is generic over one name. */
export type GameShape = {
  /** The whole state, held by the session alone: what a save stores and a frame loads. */
  readonly state: unknown;
  /** What a player may see now. */
  readonly obs: unknown;
  readonly action: unknown;
  readonly event: GameEvent;
  /** The presented view: every number that animates, folded event by event as the replay plays. */
  readonly view: unknown;
  /** What a player carries from run to run. */
  readonly profile: unknown;
  /** What the game's views draw from (Slice.model). */
  readonly model: unknown;
  /** What a view does before an action: a card picked up, a slot aimed at, a cursor. Never sent to the engine. */
  readonly local: unknown;
  /** A view's message to its local state. */
  readonly msg: unknown;
};

export type StateOf<G extends GameShape> = G["state"];
export type ObsOf<G extends GameShape> = G["obs"];
export type ActionOf<G extends GameShape> = G["action"];
export type EventOf<G extends GameShape> = G["event"];
export type ViewOf<G extends GameShape> = G["view"];
export type ProfileOf<G extends GameShape> = G["profile"];
export type ModelOf<G extends GameShape> = G["model"];
export type LocalOf<G extends GameShape> = G["local"];
export type MsgOf<G extends GameShape> = G["msg"];

export type Difficulty = "regular" | "hard";

/** A named tuning a run may play under (BRIEF 5.11). */
export type Variant = { readonly name: string; readonly title: string; readonly isDefault: boolean };

export type RunSetup = { readonly seed: number; readonly difficulty: Difficulty; readonly variant: string | null };

export type Legal<G extends GameShape> = { readonly key: ActionKey; readonly action: ActionOf<G> };

export type Stepped<G extends GameShape> = { readonly ok: true; readonly state: StateOf<G>; readonly action: ActionOf<G>; readonly log: Log<EventOf<G>> };
export type Refused = { readonly ok: false; readonly reason: string };

export type Engine<G extends GameShape> = {
  /** The state's schema: a save of another is refused. */
  readonly schema: number;
  /** The content's name, as a run's record names its game (@yard/protocol RunLogHeader.game). */
  readonly content: string;
  /** The content's hash under a variant (null: the default), or null when this build lacks the variant. */
  contentHash(variant: string | null): string | null;
  /** The named tunings; empty for a game with none. */
  readonly variants: readonly Variant[];
  newRun(setup: RunSetup, profile: ProfileOf<G>): StateOf<G>;
  /** The variant a state plays, or null for the default. */
  variantOf(state: StateOf<G>): string | null;
  observe(state: StateOf<G>): ObsOf<G>;
  legal(obs: ObsOf<G>): readonly Legal<G>[];
  /** One action by its key, read again against the state: the new state and the step's whole log, or why not. */
  step(state: StateOf<G>, key: ActionKey): Stepped<G> | Refused;
  /** The presented view of a state: where a replay starts. */
  present(state: StateOf<G>): ViewOf<G>;
  /** One event folded into the presented view, as its cue starts. */
  fold(view: ViewOf<G>, event: EventOf<G>): ViewOf<G>;
  /** Why two presented views differ, or null when they are equal: a replay ends on the new state's view. */
  differ(a: ViewOf<G>, b: ViewOf<G>): string | null;
  /** What a player may see of a step's log: the replay plays this, never the whole log. */
  shown(log: Log<EventOf<G>>, before: ObsOf<G>, after: ObsOf<G>): Log<EventOf<G>>;
  /** An action's name, for a control's label or tooltip and for the log. */
  name(obs: ObsOf<G>, key: ActionKey): string;
  /** The step told in lines, for the log drawer and the live region. */
  narrate(log: Log<EventOf<G>>, before: ObsOf<G>, after: ObsOf<G>): readonly string[];
  /** Whether a step's replay is the player's own (their play): a press during it finishes it; any other replay a press skips. */
  own(action: ActionOf<G>): boolean;
  /** Whether undo may take a step back: one that showed nothing hidden before it. */
  undoable(action: ActionOf<G>, log: Log<EventOf<G>>): boolean;
  /** How a step ended the run, or null. */
  ended(log: Log<EventOf<G>>): "won" | "lost" | null;
  /** Whether a step closes a chunk of the run's record (a fight's end, a new day, the run's end). */
  closesChunk(log: Log<EventOf<G>>): boolean;
  /** The run's seed once it is over, else null: a seed is public only then. */
  seedIfOver(state: StateOf<G>): number | null;
  readonly profiles: Profiles<G>;
  readonly record: Recording<G>;
};

export type Profiles<G extends GameShape> = {
  readonly fresh: ProfileOf<G>;
  /** A stored profile read with every missing field filled; anything unreadable is `fresh`. */
  parse(raw: unknown): ProfileOf<G>;
  /** The profile once a run has started (what a new run counts as seen). */
  started(profile: ProfileOf<G>, state: StateOf<G>): ProfileOf<G>;
  afterRun(profile: ProfileOf<G>, state: StateOf<G>, result: "won" | "lost"): ProfileOf<G>;
};

/** What a run's record starts with (BRIEF 5.13): who, from which build, on which client. */
export type RecordStart = {
  readonly runId: string;
  readonly playerId: string;
  readonly commit: string | null;
  readonly startedAt: string;
  readonly setup: RunSetup;
  readonly client: ClientInfo | null;
};

/** The run's record as it is played: one line an action, chunks sent as they settle. */
export type Recorder<G extends GameShape> = {
  /** `undoable`: whether an undo may still take this action back; any other action settles every action before it. */
  commit(key: ActionKey, step: Stepped<G>, undoable: boolean): void;
  undo(): void;
  /** The player looked at something between actions (@yard/protocol Look): it rides on the next action's line. */
  look(what: string): void;
  /** The replay of the last action has ended: the next action's time is the player's own from here. */
  ready(): void;
  /** The run ended, or was abandoned for a new one, at `at` (ISO time). */
  finish(state: StateOf<G>, at: string): void;
  readonly finished: boolean;
  /** The settled lines not sent yet, as one chunk, or null. */
  takeChunk(): RunLogChunk | null;
  allLines(): readonly RunLogLine[];
  /** The recorder as plain JSON, saved with the run. */
  snapshot(): unknown;
};

export type Recording<G extends GameShape> = {
  start(init: RecordStart, state: StateOf<G>, now: (() => number) | null): Recorder<G>;
  /** A recorder saved with the run, or null when it cannot be read (the run is then kept unrecorded). */
  resume(saved: unknown, state: StateOf<G>, now: (() => number) | null): Recorder<G> | null;
};

// ---------------------------------------------------------------------------
// Storage. localStorage belongs to the site's origin, and every game of the site shares it, so every key a game's page
// stores is `yard.<ns>.<name>`, and a save names the game that wrote it.

/** A game's storage namespace: lower-case letters, digits and dashes, starting with a letter. */
export type Namespace = string & { readonly __namespace: true };

export function namespaceOf(s: string): Namespace {
  if (!/^[a-z][a-z0-9-]*$/.test(s)) throw new Error(`a namespace is lower-case letters, digits and dashes, starting with a letter: "${s}"`);
  return s as Namespace;
}

/**
 * Why a page must not run this client, or null: the build is of another game, or the client keeps its keys under a
 * namespace that is not its manifest's id. Ids are unique (one folder a game), so a namespace equal to the id is one no
 * other game on the site's origin writes; one copied from another game's client would overwrite that game's save (the
 * X5 check, 2026-12-08: a second client with the stub's namespace ended the stub's run in progress).
 */
export function clientRefusal(client: { readonly id: string; readonly ns: string }, built: string | undefined): string | null {
  if (client.id !== built) return `the build is of ${String(built)}, its client module says ${client.id}`;
  if (client.ns !== client.id) return `the client of ${client.id} keeps its keys under ${client.ns}: a game's namespace is its manifest's id, so no two games on one site share a key`;
  return null;
}

/** The names a page stores under its namespace. `run.` is a prefix: one key a kept run. */
export const KEY = { save: "save", settings: "settings", runs: "runs", run: "run.", outbox: "outbox" } as const;

export const storageKey = (ns: Namespace, name: string): string => `yard.${ns}.${name}`;

/** The anonymous player id: one key for the whole site, so one browser's runs can be told apart from another's across games. */
export const PLAYER_KEY = "yard.player";

export const ENVELOPE_VERSION = 2;

/** A save: the state and what a reload needs beside it. */
export type Envelope<G extends GameShape> = {
  readonly v: typeof ENVELOPE_VERSION;
  /** The namespace of the game that wrote it: a save of another game is never loaded. */
  readonly game: Namespace;
  readonly schema: number;
  readonly contentHash: string;
  readonly variant: string | null;
  readonly state: StateOf<G>;
  readonly profile: ProfileOf<G>;
  /** What the game's slice keeps of its local state over a reload (Slice.kept), or null. */
  readonly kept: unknown;
  /** The run's record so far (Recorder.snapshot), or null. */
  readonly rec: unknown;
};

/** What a page expects of a save: its game, its schema and this build's content hash for each variant it has. */
export type EnvelopeExpect = { readonly game: Namespace; readonly schema: number; contentHash(variant: string | null): string | null };

/**
 * The slot read: no save, a save this build loads, or a stale one (another game, another build) with why and its
 * profile as stored, which the engine's `profiles.parse` reads so a new build keeps the player's history.
 */
export type Opened<G extends GameShape> =
  | { readonly kind: "none" }
  | { readonly kind: "ok"; readonly envelope: Envelope<G> }
  | { readonly kind: "stale"; readonly why: string; readonly profile: unknown };

/** Reads the slot's text. Pure: the page reads the key and hands the text in. */
export function openEnvelope<G extends GameShape>(raw: string | null, expect: EnvelopeExpect): Opened<G> {
  if (raw === null) return { kind: "none" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { kind: "stale", why: "the save is not JSON", profile: null };
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return { kind: "stale", why: "the save is not an object", profile: null };
  const e = parsed as Partial<Record<keyof Envelope<G>, unknown>>;
  const profile = e.profile ?? null;
  if (e.v !== ENVELOPE_VERSION) return { kind: "stale", why: `the save's format is ${String(e.v)}, this build reads ${ENVELOPE_VERSION}`, profile };
  if (e.game !== expect.game) return { kind: "stale", why: `the save is another game's (${String(e.game)})`, profile };
  if (e.schema !== expect.schema) return { kind: "stale", why: `the save's schema is ${String(e.schema)}, this build's ${expect.schema}`, profile };
  const variant = e.variant ?? null;
  if (variant !== null && typeof variant !== "string") return { kind: "stale", why: "the save's variant is not a name", profile };
  const hash = expect.contentHash(variant);
  if (hash === null) return { kind: "stale", why: `this build has no variant ${String(variant)}`, profile };
  if (e.contentHash !== hash) return { kind: "stale", why: "the save is of another build's content", profile };
  if (e.state === undefined || e.state === null) return { kind: "stale", why: "the save holds no state", profile };
  // Trusted from here: this build's schema and content hash say this build wrote it.
  return { kind: "ok", envelope: { v: ENVELOPE_VERSION, game: expect.game, schema: expect.schema, contentHash: hash, variant, state: e.state as StateOf<G>, profile: e.profile as ProfileOf<G>, kept: e.kept ?? null, rec: e.rec ?? null } };
}

// ---------------------------------------------------------------------------
// The shell's own state, and the one input path.

export type Speed = "normal" | "fast" | "instant";
/** The motion setting: "system" follows prefers-reduced-motion; "full" is the stage's light motion, "lively" a step past it. */
export type MotionSetting = "system" | "reduced" | "full" | "lively";
/** How much the stage moves (BRIEF 5.16's three levels): `?motion=` on the page, else the setting. */
export type MotionLevel = "off" | "light" | "lively";

/** Settings are a game's (`yard.<ns>.settings`); these are the shell's. */
export type Settings = {
  readonly speed: Speed;
  readonly motion: MotionSetting;
  /** Label mode: each glyph's name printed under it, for a player who wants words. */
  readonly labels: boolean;
  /** Runs are recorded and sent (BRIEF 5.13); off, nothing is sent. */
  readonly record: boolean;
  /** The game's skin by id, or null for its first (a game with one skin shows no choice). */
  readonly skin: string | null;
};

export const DEFAULT_SETTINGS: Settings = { speed: "normal", motion: "system", labels: false, record: true, skin: null };

/** What the shell's store holds besides the game's local state; every view may read it. */
export type ShellState = {
  /** Before a run the shell's own title and new-run pages; in one, the game's pages. */
  readonly screen: "title" | "newRun" | "game";
  readonly busy: boolean;
  /** The replay playing: the player's own, or any other (a press skips it). */
  readonly replayKind: "own" | "other" | null;
  /** The moment after a replay the player did not start, when controls that commit ignore presses. */
  readonly inert: boolean;
  readonly drawer: string | null;
  /** One line under the controls: why a press was refused. */
  readonly status: string | null;
  /** The newest step's lines, for the polite live region. */
  readonly announce: readonly string[];
  readonly undoDepth: number;
  readonly settings: Settings;
  /** The save slot as the title page reads it. */
  readonly save: { readonly kind: "none" } | { readonly kind: "ok"; readonly variant: string | null } | { readonly kind: "stale"; readonly why: string };
  readonly saveError: string | null;
  /** The variant a new run starts under: the new-run page's choice. */
  readonly variant: string | null;
  /** "run" writes the save; "fixture" is a frame or a test, and writes nothing. */
  readonly mode: "run" | "fixture" | null;
  /** Bumped by every accepted step and undo. */
  readonly revision: number;
  /** Counts the sessions this page has begun: the stage starts afresh with each. */
  readonly session: number;
};

/** The one input path. Every press a view makes is one of these, sent to the shell's store. */
export type Input<Msg> =
  /** Takes a legal action. During a replay the player did not start, the press skips instead. */
  | { readonly kind: "act"; readonly key: ActionKey }
  /** Changes the game's local state (Slice.update); never reaches the engine. */
  | { readonly kind: "local"; readonly msg: Msg }
  | { readonly kind: "drawer"; readonly open: string | null }
  | { readonly kind: "skip" }
  | { readonly kind: "undo" }
  /** Escape: closes what is open, else clears the local state's pick. */
  | { readonly kind: "cancel" }
  | { readonly kind: "settings"; readonly patch: Partial<Settings> }
  /** Something looked at between actions, for the run's record. */
  | { readonly kind: "look"; readonly what: string }
  /** Opens the shell's new-run page (Regular or Hard, and the variants) without starting a run: the title's NEW RUN. */
  | { readonly kind: "newRunPage" }
  | { readonly kind: "newRun"; readonly difficulty: Difficulty; readonly variant: string | null }
  | { readonly kind: "continue" }
  | { readonly kind: "title" };

export type Send<G extends GameShape> = (input: Input<MsgOf<G>>) => void;

// ---------------------------------------------------------------------------
// The game's slice of the store, and its views.

/** A step the session accepted, as the slice and the cue table see it. */
export type Committed<G extends GameShape> = {
  readonly key: ActionKey;
  readonly action: ActionOf<G>;
  readonly before: ObsOf<G>;
  readonly after: ObsOf<G>;
  /** What a player may see of the step's log: what the replay plays. */
  readonly shown: Log<EventOf<G>>;
  readonly lines: readonly string[];
  readonly ended: "won" | "lost" | null;
};

export type ModelInput<G extends GameShape> = {
  /** The newest observation: decisions read it as soon as a step returns. */
  readonly obs: ObsOf<G> | null;
  /** The observation of the page presented now: during a replay, the one the step started on, until a cut. */
  readonly shown: ObsOf<G> | null;
  /** The presented view, as folded so far. */
  readonly view: ViewOf<G> | null;
  readonly legal: readonly Legal<G>[];
  readonly local: LocalOf<G>;
  readonly shell: ShellState;
};

export type Slice<G extends GameShape> = {
  init(): LocalOf<G>;
  /** Pure: a view is a function of what a player may see and what it is doing. */
  model(input: ModelInput<G>): ModelOf<G>;
  update(local: LocalOf<G>, msg: MsgOf<G>, obs: ObsOf<G> | null): LocalOf<G>;
  /** After an accepted step, before its replay: clear a pick the step used, open a panel. */
  onStep?(step: Committed<G>, local: LocalOf<G>): LocalOf<G>;
  /** As each cue lands: cut to the next page, open a card between acts. */
  onCue?(cue: Delivered<EventOf<G>>, local: LocalOf<G>): LocalOf<G>;
  /** Once the replay has ended and the player can act. */
  onSettle?(obs: ObsOf<G>, local: LocalOf<G>): LocalOf<G>;
  /**
   * Escape: the local state with what a view holds let go (a card picked up, a cursor), or null when nothing is held.
   * Only the game knows which part of its local state is a pick. On null Escape goes on to end a replay.
   */
  cancel?(local: LocalOf<G>): LocalOf<G> | null;
  /** The part of the local state a reload keeps, written into the save. */
  readonly kept?: { write(local: LocalOf<G>): unknown; read(raw: unknown): LocalOf<G> | null };
};

/** The design box (layout/screens.ts): its size in design pixels, and how it maps onto the window. */
export type DesignBox = {
  readonly size: Size;
  readonly scale: number;
  readonly offset: Point;
  /** 0 at 1024 wide, 1 at 1440 (clamped): rectangles interpolate between their narrow and wide places. */
  readonly fx: number;
  /** 0 at 768 high, 1 at 900 (clamped). */
  readonly fy: number;
};

export type ViewProps<G extends GameShape> = { readonly box: DesignBox; readonly model: ModelOf<G>; readonly send: Send<G> };
export type View<G extends GameShape> = ComponentType<ViewProps<G>>;

/** Where the game's model says the page is. The shell's own title and new-run pages are routed before a run. */
export type Route = { readonly view: "run" | "fight" | "reward" | "rest" | "ending" } | { readonly view: "service"; readonly service: string };

export type Views<G extends GameShape> = {
  /** The shell's own when absent: the game's title and hook, CONTINUE, NEW RUN, SETTINGS. */
  readonly title?: View<G>;
  /** The shell's own when absent: Regular or Hard, and a variant for a game with named tunings. */
  readonly newRun?: View<G>;
  /** The run layer: where the player stands between fights. */
  readonly run: View<G>;
  /** The fight's table, drawn over the stage the shell draws from `stage`. */
  readonly fight: View<G>;
  readonly reward: View<G>;
  readonly rest: View<G> | null;
  /** Shops, upgrades and their kin, by the game's name for each. */
  readonly services: Readonly<Record<string, View<G>>>;
  readonly ending: View<G>;
  /** The game's drawers (the deck, the log), by name; the shell adds its own settings drawer. */
  readonly drawers: Readonly<Record<string, View<G>>>;
  route(model: ModelOf<G>, shell: ShellState): Route;
  /** A panel over the page, pressed anywhere to go on (an opening, a card between acts), or null. */
  over(model: ModelOf<G>): { readonly name: string; readonly view: View<G> } | null;
  /** What the stage stands now, or null for a page with no stage. */
  stage(model: ModelOf<G>, box: DesignBox): StageScene | null;
  /** A key the game takes; true when taken. The shell's own keys come first: Space skips, Escape cancels, Ctrl+Z undoes. */
  keys(e: KeyboardEvent, model: ModelOf<G>, send: Send<G>): boolean;
};

// ---------------------------------------------------------------------------
// Time: the one clock, cues and the replay. The stage builder owns their code; the store drives the replay.

export type Clock = {
  /** Milliseconds. Never goes backwards. */
  now(): number;
  /** Calls `frame` on every animation frame until it returns false. */
  loop(frame: () => boolean): void;
  /** Whether time is held, so the loops run only when a test moves it. */
  frozen(): boolean;
};

/** The browser's clock, which the test hooks freeze and step. */
export type TestClock = Clock & { freeze(): void; advance(ms: number): void; release(): void };

/** One moment of a replay. `within`: the blocks around it, outermost first. */
export type Cue<E extends GameEvent> =
  | { readonly t: "event"; readonly event: E; readonly within: readonly Block<E>[] }
  | { readonly t: "block"; readonly block: Block<E>; readonly edge: "start" | "end"; readonly within: readonly Block<E>[] }
  /** A panel the game plays before a step's events (an opening card, a rest), by name. */
  | { readonly t: "panel"; readonly panel: string; readonly edge: "start" | "end" };

/** A step's shown log as cues, depth first: a block's start, its children, its end. */
export function cuesOf<E extends GameEvent>(log: Log<E>, within: readonly Block<E>[] = []): Cue<E>[] {
  const out: Cue<E>[] = [];
  for (const x of log) {
    if (isBlock(x)) {
      out.push({ t: "block", block: x, edge: "start", within });
      out.push(...cuesOf(x.children, [...within, x]));
      out.push({ t: "block", block: x, edge: "end", within });
    } else out.push({ t: "event", event: x, within });
  }
  return out;
}

/**
 * A cue placed on the replay's clock, with what it means on the screen. `snap`: skipped to its end or at Instant.
 * The replay fills in what a beat needs from beats after it, when it lays out the log, so the stage never looks ahead:
 * an attack's cue lasts (`dur`) until its first hit lands, and a hit the game leaves unweighted (`by: null`) carries
 * its attack's weight.
 */
export type Delivered<E extends GameEvent> = {
  readonly cue: Cue<E>;
  readonly beats: readonly Beat[];
  /** When it starts and how long it lasts, in ms on the replay's clock. */
  readonly at: number;
  readonly dur: number;
  readonly seq: number;
  readonly snap: boolean;
  /** Which replay of the page it belongs to. */
  readonly replay: number;
};

export type Replay<G extends GameShape> = {
  readonly shown: Log<EventOf<G>>;
  /** The presented view of the new state: where the replay must end. */
  readonly expected: ViewOf<G>;
  readonly kind: "own" | "other";
  /** Panels played before the events. */
  readonly panels: readonly string[];
};

export type Settled = { readonly replay: number; readonly foldOk: boolean; readonly mismatch: string | null };

/**
 * Where the playing replay is: its clock in ms, and the speed its cues were laid at (1 Normal, 0.5 Fast). A skip does
 * not change `factor`: after a first skip `t` runs 4 times faster. The stage's time is `t / factor`.
 */
export type ReplayProgress = { readonly replay: number; readonly t: number; readonly factor: number };

/** The event player: lays a step's cues on the clock, folds each event as its cue starts, and delivers the cues. */
export type Replayer<G extends GameShape> = {
  play(replay: Replay<G>): void;
  busy(): boolean;
  kind(): "own" | "other" | null;
  /** The first press plays the rest at 4 times speed, the second jumps to the end. */
  skip(): void;
  /** Jumps to the end now. */
  finish(): void;
  /** The presented view now. */
  view(): ViewOf<G>;
  /** A new session: presented is this view, nothing plays. */
  reset(view: ViewOf<G>): void;
  setSpeed(speed: Speed): void;
  subscribe(fn: (d: Delivered<EventOf<G>>) => void): () => void;
  onSettle(fn: (s: Settled) => void): () => void;
  /** The playing replay's clock, or null with none playing: the stage times its moves by it, so a skip carries the stage. */
  progress(): ReplayProgress | null;
  /**
   * How long `who` needs before its blow on `at` lands, in ms at Normal (a step out of the row, a dash), as the stage
   * measures it from where the figures stand; null with no stage, and then no blow waits.
   */
  setReach(reach: ((who: FigureId, at: FigureId) => number) | null): void;
  /** Folds that did not end on the expected view, newest last. */
  readonly errors: readonly string[];
};

/** What the replay needs: the clock, the game's fold and cue table, the newest observation and the motion setting. */
export type ReplayerDeps<G extends GameShape> = {
  readonly clock: Clock;
  readonly engine: Pick<Engine<G>, "fold" | "differ">;
  readonly cues: CueTable<G>;
  readonly obs: () => ObsOf<G> | null;
  readonly motion: () => MotionSetting;
  /** Development and tests throw on a fold that does not end on the expected view. */
  readonly strict: boolean;
};

// ---------------------------------------------------------------------------
// Beats: what a cue means on the screen, in the shell's words. A game's cue table maps each of its cues to beats; the
// replay times beats and the stage moves them, so neither reads a game's event kinds.

/** A figure on the stage, by the game's id for it in this fight ("hero", "e3", "slot:2"). */
export type FigureId = string;

/** How heavy a figure moves: its breath, its wind-up, its reach, how it takes a hit and how it falls (BRIEF 5.16). */
export type Weight = "small" | "medium" | "heavy" | "boss";

/** How an attack is made. */
export type Swing = "blow" | "shot" | "throw" | "bite" | "sweep" | "raise";

export type Beat =
  /** The light moves to who acts now; null: nobody. */
  | { readonly beat: "turn"; readonly who: FigureId | null }
  /** A wind-up and a lunge, a throw or a shot toward `at`, `hits` times. */
  | { readonly beat: "attack"; readonly who: FigureId; readonly at: readonly FigureId[]; readonly hits: number; readonly swing: Swing; readonly weight: Weight }
  /** A hit lands: a knock, a flash and a shake, held longer for a heavy blow. `blocked`: Block took all of it. */
  | { readonly beat: "hit"; readonly who: FigureId; readonly amount: number; readonly blocked: boolean; readonly by: Weight | null }
  | { readonly beat: "guard"; readonly who: FigureId; readonly amount: number }
  | { readonly beat: "heal"; readonly who: FigureId; readonly amount: number }
  /** A status stamp slams onto the figure and drops to its plate. */
  | { readonly beat: "status"; readonly who: FigureId; readonly glyph: string; readonly delta: number }
  | { readonly beat: "arrive"; readonly who: FigureId; readonly from: "left" | "right" }
  | { readonly beat: "defeat"; readonly who: FigureId; readonly how: "fall" | "flee"; readonly weight: Weight }
  /** A figure shows a pose: the hero playing a card. */
  | { readonly beat: "pose"; readonly who: FigureId; readonly pose: string }
  /** A card flies between zones (page.ts `data-zone`). */
  | { readonly beat: "card"; readonly uid: number; readonly from: string; readonly to: string }
  /** The picture changes: a dip to dark while the stage is set again. */
  | { readonly beat: "cut" }
  /** The game's own moment, with no motion of the shell's: time for its view to show something. */
  | { readonly beat: "hold"; readonly ms: number };

export type BeatKind = Beat["beat"];

export type CueTable<G extends GameShape> = {
  /** What a cue means on the screen; [] for one nothing shows. Pure. */
  beats(cue: Cue<EventOf<G>>, at: { readonly view: ViewOf<G>; readonly obs: ObsOf<G> | null }): readonly Beat[];
  /** The panels a step plays before its events, by name. */
  panels(step: Committed<G>): readonly string[];
};

// ---------------------------------------------------------------------------
// The stage. The shell draws it behind the fight's table from `views.stage(model)`; a game describes figures and a
// backdrop and never touches Pixi.

export type StageFigure = {
  readonly id: FigureId;
  /** The art table's figure key: what it is drawn as. */
  readonly art: string;
  /** Which way it faces: toward the right (the player's side) or the left. */
  readonly faces: "right" | "left";
  /** Where its feet stand and its idle height, in design px inside the stage's rect. */
  readonly feet: Point;
  readonly height: number;
  readonly weight: Weight;
  /** A fighter; a bystander, in the picture and not in the fight; or a figure still to come. */
  readonly kind: "fighter" | "bystander" | "waiting";
  /** Drawn in the ground's dark ink with a pale rim: a figure past the light. */
  readonly dark: boolean;
};

export type StageScene = {
  /** Where the stage stands in the design box. */
  readonly rect: Rect;
  /** The backdrop's key, which the stage table draws. */
  readonly backdrop: string;
  readonly figures: readonly StageFigure[];
  /** Who stands in the light at rest. */
  readonly acting: FigureId | null;
  /** Where the bottom band (a hand, a bench) starts: the shade under it rises from here; null for none. */
  readonly bandTop: number | null;
};

/** How a figure takes a hit: a flash toward the skin's stage flash, or none. */
export type HitLook = "flash" | "none";
/** How a figure goes down: ink draining into its shadow, two tinted copies slipping out of register, stone, a fade. */
export type DefeatLook = "ink" | "split" | "stone" | "fade";

/** A drawing made in code: SVG markup for a box of the given size. The stage rasterizes it; the fallback shows it. */
export type Drawn = (size: Size) => string;

export type StageTable = {
  /** The poses an art key has, its idle first. */
  poses(art: string): readonly string[];
  looks(art: string): { readonly hit: HitLook; readonly defeat: DefeatLook };
  /** A backdrop by key: a picture from the art table, or a drawing made in code (blocks, ground, a room dug out). */
  backdrop(key: string): { readonly picture: string } | { readonly drawn: Drawn };
  /** The light under whoever acts: a glow, two rings of flat ink, or none. */
  readonly pool: "glow" | "rings" | null;
};

/** What the stage does for the page: wait for its drawings, read what it shows, draw one frame now. */
export type StageApi = { ready(): Promise<void>; probe(): StageProbe; draw(): void };

/** The stage component's props: the contract between the shell's core (which renders it) and its stage. */
export type StageProps = {
  readonly scene: StageScene;
  readonly table: StageTable;
  readonly art: ArtTable;
  readonly tokens: ShellTokens["stage"];
  readonly clock: Clock;
  /** The cues as they land, the replay's clock, and where the stage says how far a blow must travel. */
  readonly replay: Pick<Replayer<GameShape>, "subscribe" | "progress" | "setReach">;
  /** Read every frame. */
  readonly motion: () => MotionSetting;
  readonly labels: boolean;
  /** The design box's scale on the window: the canvas's resolution follows it. */
  readonly scale: number;
  /** A frozen page: idles held at rest, so a picture is the same whenever it is taken. */
  readonly frozen: boolean;
  /** Told the stage's api once it draws, and null when it goes (or WebGL is missing and the fallback draws). */
  readonly onApi: (api: StageApi | null) => void;
};

// ---------------------------------------------------------------------------
// The table's parts the shell draws: cards, plates, intents and statuses. The game's model fills them.

export type Rarity = "starter" | "common" | "uncommon" | "rare" | "special";

export type CardFace = {
  readonly uid: number;
  readonly title: string;
  /** Rules text; `{glyph:<name>}` is drawn as the glyph, its title the tooltip. */
  readonly text: string;
  /** Its type word, for the frame's shape and its tooltip. */
  readonly kind: string;
  /** Shown on every card view by the frame (B 5.14). */
  readonly rarity: Rarity;
  /** The art table's key of its picture, or null: then `glyph` is drawn on its ground. */
  readonly art: string | null;
  readonly glyph: string | null;
  /** Null draws no cost mark. */
  readonly cost: number | null;
  readonly upgraded: boolean;
};

/** A game's own marks in the frame's slots; the shell's are drawn where a slot is absent. */
export type CardSlots = {
  readonly cost?: (face: CardFace) => ReactNode;
  readonly rarity?: (face: CardFace) => ReactNode;
  readonly band?: (face: CardFace) => ReactNode;
};

export type IntentChip = {
  readonly glyph: string;
  /** The engine's number for it (a hit's damage), or null for a chip with none. */
  readonly n: number | null;
  readonly times: number;
  readonly tip: string;
};

export type Intent = {
  readonly chips: readonly IntentChip[];
  /** Drawn as an unread stamp: the figure's intent is not seen from here. */
  readonly unread: boolean;
};

export type StatusChip = { readonly glyph: string; readonly n: number; readonly tip: string };

/** The plate under a figure: its health bar, Block and statuses, and its intent above it. */
export type PlateModel = {
  readonly figure: FigureId;
  readonly hp: number;
  readonly maxHp: number;
  readonly block: number;
  /** The health bar's ink, by owner kind (ShellTokens.plate.health). */
  readonly owner: string;
  readonly statuses: readonly StatusChip[];
  readonly intent: Intent | null;
};

// ---------------------------------------------------------------------------
// The look: skin, fonts, glyphs, art. A game's colours live in its skin files alone (the colour lint covers them).

export type Fill = { readonly fill: string; readonly text: string };

/** What every part of the shell draws with. A game's views read their own tokens (Skin.game) beside these. */
export type ShellTokens = {
  readonly ink: string;
  readonly paper: string;
  readonly onPaper: string;
  readonly ground: string;
  readonly line: string;
  readonly shadow: string;
  readonly focus: string;
  readonly hot: Fill;
  readonly button: Fill & { readonly frame: string };
  readonly tip: Fill;
  readonly chip: Fill & { readonly frame: string };
  readonly plate: Fill & { readonly frame: string; readonly trough: string; readonly back: string; readonly health: Readonly<Record<string, string>> };
  readonly card: Fill & { readonly frame: string; readonly back: Fill; readonly rarity: Readonly<Record<Rarity, string>> };
  readonly stage: {
    /** The line round every figure, or null for none. */
    readonly keyline: string | null;
    readonly flash: string;
    readonly pool: string;
    readonly dark: string;
    readonly rim: string;
    readonly shade: string;
  };
};

export type FontSet = {
  readonly faces: Readonly<Record<"display" | "body" | "mono", string>>;
  /** Every face loaded before the first layout: a layout measured on a fallback face moves when the face lands. */
  load(fonts: FontFaceSet): Promise<void>;
};

export type Skin = {
  readonly id: string;
  readonly title: string;
  readonly tokens: ShellTokens;
  readonly fonts: FontSet;
  /** The game's own tokens, installed as `--game-<name>` custom properties. */
  readonly game: Readonly<Record<string, string>>;
  readonly card?: CardSlots;
};

export type SkinSet = {
  readonly skins: readonly [Skin, ...Skin[]];
  /** The skin a page draws with: `?skin=` on the page, else the saved setting, else the first. */
  pick(fromAddress: string | null, saved: string | null): Skin;
};

/** Glyphs by name: an SVG body drawn in a 24-unit box in the current colour, and its name for a tooltip and label mode. */
export type GlyphSet = Readonly<Record<string, { readonly svg: string; readonly title: string }>>;

export type ArtTable = {
  /** A picture's URL by key (a card's, a backdrop's), or null when the game has none yet. */
  picture(key: string): string | null;
  /** A figure's picture in a pose, or null: the stage then draws the stand-in, leaning as the pose would. */
  figure(art: string, pose: string): string | null;
  /** The drawing made in code that stands in for a picture, the same for a key every time. */
  standIn(key: string): Drawn;
};

// ---------------------------------------------------------------------------
// Words, gestures, frames, facts, audio and hooks.

export type GameWords = {
  readonly title: string;
  /** The hook in one sentence, under the title. */
  readonly hook: string | null;
  /** The drawers' names, for their buttons' tooltips and titles. */
  readonly drawers: Readonly<Record<string, string>>;
  /** A keyword of rules text and what it means: its tooltip. */
  readonly keywords: Readonly<Record<string, string>>;
};

export type Gestures<G extends GameShape> = (legal: Legal<G>, obs: ObsOf<G>) => Gesture;

export type FrameSource<G extends GameShape> = {
  /** States built from the game's examples, which need no player: what the graphics loop draws before anyone plays. */
  scripted(): readonly FrameRecord[];
  /** The tags a recorded frame may carry (the mechanic contract's frameTags); empty until a player plays the game. */
  readonly vocabulary: readonly string[];
  /** Moves the page to a frame's moment past its save (a drawer open, a cursor), as its tags say. */
  place(tags: readonly string[], send: Send<G>): void;
};

export type FactsTable<G extends GameShape> = {
  /** Words at rest a page of each kind may show; the fight's is the owner's, from the targets, and not the game's. */
  readonly budgets: Readonly<Partial<Record<Exclude<PageKind, "fight">, number>>>;
  /** Every number the screen may show, by the field its `data-value-of` names, as the engine says it. */
  truth(obs: ObsOf<G>): Readonly<Record<string, number>>;
  /** The card zones a pending choice must leave drawn and uncovered. */
  readonly reach: readonly string[];
  /** The pending choice's name, or null: what `body[data-pending]` says. */
  pending(obs: ObsOf<G>): string | null;
};

/** Sounds by beat and beds by kind of page. The shell's first build plays none: a game leaves this null. */
export type AudioTable = {
  readonly beds: Readonly<Partial<Record<PageKind, string>>>;
  sound(beat: Beat): string | null;
};

/** The game's own `window.__yard.game` hooks, made once the page's store exists. */
export type GameHooks<G extends GameShape> = (api: { readonly send: Send<G>; model(): ModelOf<G> | null; obs(): ObsOf<G> | null }) => Readonly<Record<string, unknown>>;

// ---------------------------------------------------------------------------
// The client.

export type GameClient<G extends GameShape> = {
  /** The manifest's id: the build refuses a client whose id is not the game it builds. */
  readonly id: string;
  readonly ns: Namespace;
  readonly words: GameWords;
  readonly engine: Engine<G>;
  readonly skin: SkinSet;
  readonly art: ArtTable;
  readonly glyphs: GlyphSet;
  readonly views: Views<G>;
  readonly slice: Slice<G>;
  readonly cues: CueTable<G>;
  readonly stage: StageTable;
  readonly gestures: Gestures<G>;
  readonly frames: FrameSource<G>;
  readonly facts: FactsTable<G>;
  readonly audio: AudioTable | null;
  readonly hooks: GameHooks<G> | null;
};

/** A game's index writes `export default defineGame<MyShape>({ ... })`: the shape is checked where it is written. */
export const defineGame = <G extends GameShape>(client: GameClient<G>): GameClient<G> => client;
