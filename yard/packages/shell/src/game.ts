/// <reference lib="dom" />
// The line above, since a game's wiki reads what its client writes, and compiles where no page is.

// What a game hands the shell, and what the shell's parts hand each other (docs/yard/harness/X5-shell.md). A game's
// client is one module that default-exports a `GameClient`; the shell's build reaches it as `virtual:yard-game`,
// resolved from the manifest's `client` (packages/core/src/manifest.ts `clientOf`). Nothing in the shell names a game.
//
// Types, and pure helpers small enough to read here. The page's side of the contract (what a page shows the frames
// runner and the screen checks) is ./page.ts. This file is the architect's: a builder who needs it changed writes the
// change in their notes and works against it as it stands.

import type { ComponentType, CSSProperties, MouseEvent, ReactNode, Ref } from "react";
import type { Credits } from "../../protocol/src/credits.ts";
import type { FigureFacts, FrameRecord, GamePageFacts, Gesture, IntroFacts, MapFacts, PageKind, Point, Rect, SceneFacts, Says, Size, StageProbe, AheadFacts } from "./page.ts";
import type { Stills } from "./cinema/use-still.ts";
import type { DesignBox, Form } from "./layout/screens.ts";
import type { AskPage, GameTerms, Meant } from "../../wiki/src/registry.ts";
import type { WhyState } from "./wiki/ask-site.ts";
import type { Later } from "./app/later.ts";
import type { Lesson } from "./lesson/play.ts";
import type { SentTable } from "./art/sent.ts";
import type { Small } from "./art/small.ts";
import type { SortCardView, SortChoice } from "./ui/sort.ts";
import type { PicLook } from "./wiki/frame/draw.ts";
import type { TipExtra } from "./ui/tip-extra.ts";
import type { Counts } from "./ui/count.ts";
import type { HandMoves } from "./ui/hand/way.ts";
import type { Beside, OwnAnswer, RunLook } from "./kept/look.ts";
import type { StopSaid, Tale } from "./kept/story.ts";
import { taleIn } from "./kept/story.ts";
import type { NumberLook, StampLook } from "./stage/fx/numbers.ts";
import type { SceneryMaker } from "./stage/scenery.ts";
import type { Past, RunKept, RunSaid } from "./session/past.ts";
import type { TextSize } from "./theme/text.ts";
import { loadsFinal } from "./art/names.ts";
import { filesOf } from "./art/resolve.ts";
import type { FightKept, FightsKept } from "./lookback/kept.ts";
import type { Line } from "./session/lines.ts";
import type { Stood } from "./session/stood.ts";
import type { Delta } from "./session/delta.ts";
import type { HardRule } from "./session/harder.ts";
import type { Begins } from "./session/way.ts";
import { fightCarried, fightsKeptOf } from "./lookback/kept.ts";
import { runKeptOf } from "./session/past.ts";

export type { RunKept, RunSaid, TextSize };
export type { DesignBox, FigureFacts, Form, FrameRecord, GamePageFacts, Gesture, MapFacts, PageKind, Point, Rect, SceneFacts, Size, StageProbe };

export * from "./engine.ts";
import type { ActionKey, ActionOf, Block, Deal, DealMark, Difficulty, Engine, EventOf, GameEvent, GameShape, Legal, Log, LocalOf, ModelOf, MsgOf, ObsOf, PlaceOf, ProfileOf, StateOf, ViewOf } from "./engine.ts";
import { isBlock } from "./engine.ts";

// ---------------------------------------------------------------------------
// Storage. localStorage belongs to the site's origin, and every game of the site shares it, so every key a game's page
// stores is `yard.<ns>.<name>`, the player id's too, and a save names the game that wrote it.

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

/**
 * The names a page stores under its namespace: every key it keeps, the anonymous player id's included, so two games
 * on one site share none (the site's build refuses two games whose storage prefixes meet). `run.` is a prefix: one key
 * a kept run. `next` and `sought` are the tab's own, kept over a reload (app/newest.ts), and so is `pressed` (app/early.ts).
 */
export const KEY = { save: "save", aside: "aside", settings: "settings", last: "last", past: "past", player: "player", runs: "runs", run: "run.", kept: "kept.", room: "room", outbox: "outbox", tried: "tried", device: "device", reached: "reached", stood: "stood", told: "told", next: "next", sought: "sought", pressed: "pressed", back: "back", lesson: "lesson", seed: "seed", hand: "hand", sideways: "sideways", level: "level" } as const;

/** A trial (`?trial` in the address, one of the engine's `starts` opened by its name) keeps what it keeps apart, so that it never lies over a run that somebody plays (2026-12-24). */
const APART = new URLSearchParams(globalThis.location?.search ?? "").has("trial") ? "trial." : "";

export const storageKey = (ns: Namespace, name: string): string => `yard.${APART}${ns}.${name}`;

/** What every key a game's page keeps starts with: the site's build compares these between games (shelf:build's entry). */
export const storagePrefix = (ns: Namespace): string => storageKey(ns, "");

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
  /** The run's record so far (session/record.ts `RunRecord.snapshot`), or null. */
  readonly rec: unknown;
  /**
   * What UNDO can take back, or null: the oldest state it goes back to and the keys taken from it since. A reload steps the
   * keys again (the engine is deterministic), so the way back costs two states more, not one a step. A save from before it
   * was kept reads as none.
   */
  readonly undo: UndoHistory<G> | null;
  /** Where the way back begins (session/way.ts `Begins`), for its words. Absent: nobody knows, as in a save of before it was kept. */
  readonly begins?: NonNullable<Begins>;
  /**
   * The run was won: the title offers it still, and CONTINUE opens its ending where the player was (ask G2-won-reload:
   * a reload on a won run's ending lost its pictures and its summary). Absent: not won, or a save of before it was kept.
   */
  readonly won?: true;
  /** What the runs remembered here need of this one (session/past.ts): absent in a save of before they were. */
  readonly run?: RunKept;
  /** The page's first script when it was written, whose name is another in each build. */
  readonly by?: string;
  /** Where the run stands, in the words the title has under CONTINUE (`GameClient.goesOn`): the title that stands before the script says it too. */
  readonly at?: string;
  /** The fight the run stands in or was lost in, to be begun again (lookback/kept.ts); kept on this device alone, for a game that has `lookback`. */
  readonly fights?: FightsKept<G>;
  /**
   * The run's story so far, each step told by the build that played it (kept/tale.ts), so that a run that goes through several
   * builds is told whole. Absent: a save of a build that told none, or one with no room for it.
   */
  readonly tale?: Tale;
};

/**
 * The way back as a save keeps it (session/way.ts). `keys` lead from `base` to where the run stands, `ahead` from there on
 * over what was gone back over. `near`: the state after so many of the keys, whose steps since are here again as the page
 * opens; the older ones are stepped when they are needed. `turn`: the turn held whole (`Slice.holds`), and `from`, after how
 * many of the keys it began (absent: at the first). `profile`: the player's as the run went on, of a run that has ended.
 * `fights`: those the run had at `base` (lookback/kept.ts), the state of the one it stood in named where the save has it
 * already: `base`, or the fight it stands in now.
 *
 * `stops`: where each fight and each stop of the way began, after so many of the keys: its state, and the run's fights until
 * then, told by the one before it (session/delta.ts), the first by `base`'s. A newer build that plays a key otherwise goes
 * back by them. Regression (2026-12-24): a run carried into one kept its last 24 steps alone, inside the fight it stood in.
 * `tale`: the run's story at `base`, and at `near`, told by the one where it stands now (session/delta.ts).
 * `ahead`'s end is known by its hash (`end`). `carried`: never written; the oldest state as the build that wrote this had it,
 * which `stops` are told by, and that build's content hash.
 */
export type UndoHistory<G extends GameShape> = {
  readonly base: StateOf<G>;
  readonly keys: readonly string[];
  readonly ahead?: readonly string[];
  readonly turn?: string;
  readonly from?: number;
  readonly near?: { readonly at: number; readonly state: StateOf<G>; readonly tale?: Delta };
  readonly tale?: Delta;
  readonly profile?: unknown;
  readonly stops?: readonly { readonly at: number; readonly is: Delta }[];
  readonly end?: string;
  readonly carried?: { readonly base: StateOf<G>; readonly by: string };
  readonly fights?: { readonly before: FightsKept<G>["before"]; readonly now: (Omit<FightKept<G>, "base"> & { readonly base: "here" | "now" | { readonly state: StateOf<G> } }) | null };
};

const isKeys = (x: unknown): x is string[] => Array.isArray(x) && x.every((k) => typeof k === "string");
const isCount = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;

/** A save's undo history as written, or null when it is not one. Its states are read by the engine that wrote them. */
function undoOf<G extends GameShape>(raw: unknown): UndoHistory<G> | null {
  if (typeof raw !== "object" || raw === null) return null;
  const u = raw as Partial<UndoHistory<G>>;
  if (u.base === undefined || u.base === null || !isKeys(u.keys) || (u.keys.length === 0 && u.ahead === undefined)) return null;
  const near = u.near !== undefined && u.near !== null && isCount(u.near.at) && u.near.at <= u.keys.length && u.near.state !== undefined && u.near.state !== null ? u.near : undefined;
  return {
    base: u.base,
    keys: u.keys,
    ...(isKeys(u.ahead) ? { ahead: u.ahead } : {}),
    ...(typeof u.turn === "string" ? { turn: u.turn, ...(isCount(u.from) ? { from: u.from } : {}) } : {}),
    ...(near === undefined ? {} : { near }),
    ...(u.tale === undefined ? {} : { tale: u.tale }),
    ...(u.profile === undefined ? {} : { profile: u.profile }),
    ...(Array.isArray(u.stops) && u.stops.every((x) => typeof x === "object" && x !== null && isCount(x.at)) ? { stops: u.stops } : {}),
    ...(typeof u.end === "string" ? { end: u.end } : {}),
    ...(u.carried === undefined ? {} : { carried: u.carried }),
    ...(typeof u.fights === "object" && u.fights !== null ? { fights: u.fights } : {}),
  };
}

/** The way back of a run carried over from another build, each of its states as this one keeps it; null where one of them can't be. */
function undoCarried<G extends GameShape>(undo: UndoHistory<G>, by: string, moved: (state: StateOf<G>) => StateOf<G> | null): UndoHistory<G> | null {
  const base = moved(undo.base), near = undo.near === undefined ? null : moved(undo.near.state);
  const fight = undo.fights?.now ?? null, began = fight === null || typeof fight.base === "string" ? null : moved(fight.base.state);
  if (base == null || (undo.near !== undefined && near == null)) return null;
  return {
    ...undo,
    base,
    carried: { base: undo.base, by },
    ...(undo.near === undefined ? {} : { near: { ...undo.near, state: near! } }),
    ...(began === null ? {} : { fights: { ...undo.fights!, now: { ...fight!, base: { state: began } } } }),
  };
}

/** What a page expects of a save: its game, its schema and this build's content hash for each variant it has. */
export type EnvelopeExpect = {
  readonly game: Namespace;
  readonly schema: number;
  contentHash(variant: string | null): string | null;
  migrateSave?(state: unknown, previousHash: string, currentHash: string): unknown;
  /** This page's first script (`Envelope.by`): a save another wrote is carried over, whatever its content. Absent: only one of other content is. */
  readonly by?: string | undefined;
};

/**
 * The slot read: no save, a save this build loads, or a stale one (another game, another build) with why and its
 * profile as stored, which the engine's `profiles.parse` reads so a new build keeps the player's history.
 */
export type Opened<G extends GameShape> =
  | { readonly kind: "none" }
  | { readonly kind: "ok"; readonly envelope: Envelope<G> }
  | { readonly kind: "stale"; readonly why: string; readonly said: string; readonly profile: unknown };

/**
 * A save this build does not load, as a player reads it (`Opened` stale's `said`): what happened, in plain words, and
 * that a new run starts fresh. The reason a developer reads (`why`: a format, a schema, a content hash) is never shown
 * to the player; the title keeps it on the console (ui/SaveRefused.tsx). Regression (the Mac's browser check of the
 * Beast's hosted build, 2026-12-20): the title said "Save not loaded: the save's schema is 1301, this build's 13."
 */
export const SAVE_REFUSED = {
  /** Not a save at all: not JSON, not an object, or no run in it. */
  unread: "Your saved run couldn't be read, so it can't be continued. A new run starts fresh.",
  /** Written by another version of the game: its format, its schema or its content. */
  version: "Your saved run is from another version of the game, so it can't be continued. A new run starts fresh.",
  /** Another game's save. */
  game: "The run saved here is from another game, so it can't be continued. A new run starts fresh.",
  /** A save of a variant this build has none of. */
  variant: "Your saved run plays a version of the game this page doesn't have, so it can't be continued. A new run starts fresh.",
  /** A save of another variant than the page names: kept in the slot, and a new run here replaces it. */
  plays: (title: string) => `Your saved run plays ${title}, so it isn't offered here. A new run here starts fresh and replaces it.`,
} as const;

/** A refused save: the developer's reason and the player's sentence. */
const refused = (why: string, said: string, profile: unknown) => ({ kind: "stale", why, said, profile }) as const;

/** Reads the slot's text. Pure: the page reads the key and hands the text in. */
export function openEnvelope<G extends GameShape>(raw: string | null, expect: EnvelopeExpect): Opened<G> {
  if (raw === null) return { kind: "none" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return refused("the save is not JSON", SAVE_REFUSED.unread, null);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return refused("the save is not an object", SAVE_REFUSED.unread, null);
  const e = parsed as Partial<Record<keyof Envelope<G>, unknown>>;
  const profile = e.profile ?? null;
  if (e.v !== ENVELOPE_VERSION) return refused(`the save's format is ${String(e.v)}, this build reads ${ENVELOPE_VERSION}`, SAVE_REFUSED.version, profile);
  if (e.game !== expect.game) return refused(`the save is another game's (${String(e.game)})`, SAVE_REFUSED.game, profile);
  if (e.schema !== expect.schema) return refused(`the save's schema is ${String(e.schema)}, this build's ${expect.schema}`, SAVE_REFUSED.version, profile);
  const variant = e.variant ?? null;
  if (variant !== null && typeof variant !== "string") return refused("the save's variant is not a name", SAVE_REFUSED.unread, profile);
  const hash = expect.contentHash(variant);
  if (hash === null) return refused(`this build has no variant ${String(variant)}`, SAVE_REFUSED.variant, profile);
  // A build may keep more of a fight than the last one did and leave the content alone: its save is carried over too, or,
  // where the game cannot, opened as stored. Regression (a game's lead, 2026-12-23): opened raw, the page went blank at the
  // first blow.
  const same = e.contentHash === hash;
  if (!same || (expect.by !== undefined && e.by !== expect.by)) {
    const previous = e.contentHash;
    const state = typeof previous !== "string" || !expect.migrateSave ? null : expect.migrateSave(e.state, previous, hash);
    if (state != null) {
      const moved = (was: StateOf<G>) => expect.migrateSave!(was, previous as string, hash) as StateOf<G> | null;
      const undo = undoOf<G>(e.undo);
      e.undo = undo && undoCarried(undo, previous as string, moved);
      // Regression (2026-12-24): with none of the way kept, UNDO said that it was as far back as the run let him go.
      if (undo !== null && e.undo === null) e.begins = "changed";
      const fights = fightsKeptOf<G>(e.fights);
      const began = fights?.now && expect.migrateSave!(fights.now.base, previous as string, hash);
      e.fights = fights === null ? null : { ...fights, now: fights.now === null ? null : fightCarried(fights.now, (began ?? null) as StateOf<G> | null, state as StateOf<G>) };
      e.state = state;
    } else if (!same) return refused("the save is of another build's content", SAVE_REFUSED.version, profile);
  }
  if (e.state === undefined || e.state === null) return refused("the save holds no state", SAVE_REFUSED.unread, profile);
  // Trusted from here: it is of this build's schema and content, or the game carried it over.
  return { kind: "ok", envelope: { v: ENVELOPE_VERSION, game: expect.game, schema: expect.schema, contentHash: hash, variant, state: e.state as StateOf<G>, profile: e.profile as ProfileOf<G>, kept: e.kept ?? null, rec: e.rec ?? null, undo: undoOf<G>(e.undo), ...(e.begins === "run" || e.begins === "stop" || e.begins === "later" || e.begins === "changed" ? { begins: e.begins } : {}), ...(e.won === true ? { won: true as const } : {}), ...((run) => (run === null ? {} : { run }))(runKeptOf(e.run)), ...(typeof e.at === "string" ? { at: e.at } : {}), ...(typeof e.by === "string" ? { by: e.by } : {}), ...((fights) => (fights === null ? {} : { fights }))(fightsKeptOf<G>(e.fights)), ...((tale) => (tale === null ? {} : { tale }))(taleIn(e.tale)) } };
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
  /** How large the words stand (theme/text.ts). */
  readonly text: TextSize;
  /** Runs are recorded and sent (BRIEF 5.13); off, nothing of a run leaves the browser (session/session.ts `stayHome`). */
  readonly record: boolean;
  /** The game's skin by id, or null for its first (a game with one skin shows no choice). */
  readonly skin: string | null;
  /** Sound on or off: off, nothing plays, whatever the volumes. */
  readonly sound: boolean;
  /** The music's and the effects' volume, 0 to 1. */
  readonly music: number;
  readonly effects: number;
};

export const DEFAULT_SETTINGS: Settings = { speed: "normal", motion: "system", labels: false, text: "normal", record: true, skin: null, sound: true, music: 1, effects: 1 };

/**
 * A fight that is over, from the blow that decides it until its page goes (docs/yard/shell/ends.md): what lay on its table
 * leaves with that blow (theme/decided.ts). `says`: the run is over with it, and these words stand large on the page
 * (app/Decided.tsx) before any other opens.
 */
export type Decided = { readonly how: "won" | "lost" | "away"; readonly says?: string };

/** What the shell's store holds besides the game's local state; every view may read it. */
export type ShellState = {
  /**
   * Before a run the title; "newRun", the page between it and a run: where a run on Hard lays out its deals, or the new-run page of a
   * game that still has one (`Views.newRun`). In a run, the game's pages.
   */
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
  /** How many steps UNDO can take back. */
  readonly undoDepth: number;
  /** UNDO goes back over everything to where the fight or the stop began (session/way.ts): the run is on Regular. */
  readonly free?: boolean;
  /** How many steps one went back over, and can go over again. */
  readonly aheadDepth?: number;
  /** While a page stands that a step leaves: whether UNDO stood on it. A page that goes keeps the controls it had (`undoStands`). */
  readonly undoStood?: boolean;
  /**
   * The page was come to by going back, or forward again, and no step was taken since: it stands finished. Nothing comes in,
   * is paid, rests, is dealt or sounds again that did when one was here first. Every game's own pages read it.
   */
  readonly back?: boolean;
  /** The way back stands open as a list over the page (ui/WayBack.tsx), which shows a moment of it still while the player points at its line. */
  readonly way?: boolean;
  /** Counts the times one went back or forward to another page or another fight: the stage stands that at once. */
  readonly jump?: number;
  readonly settings: Settings;
  /** The save slot as the title page reads it. */
  readonly save: { readonly kind: "none" } | { readonly kind: "ok"; readonly variant: string | null; /** Where it stands, in words (`GameClient.goesOn`); absent with none to say. */ readonly at?: string; /** It is won: going on with it opens its ending again (app/going-on.ts). */ readonly won?: true; /** It was lost in a fight the game can look back at (`GameClient.lookback`): its ending is opened again, as a won run's is. */ readonly lost?: true } | { readonly kind: "stale"; readonly why: string; readonly said: string };
  readonly saveError: string | null;
  /** The variant a new run starts under: the new-run page's choice. */
  readonly variant: string | null;
  /** "run" writes the save; "fixture" is a frame or a test, and writes nothing. */
  readonly mode: "run" | "fixture" | null;
  /** Bumped by every accepted step and undo. */
  readonly revision: number;
  /** Counts the sessions this page has begun: the stage starts afresh with each. */
  readonly session: number;
  /** The run's introduction is drawn over the page (GameWords.intro): a new run opens it, a press closes it. */
  readonly intro: boolean;
  /** While it is drawn, the screen of it drawn now, from 0 (an intro of one page of words has one). */
  readonly introAt: number;
  /** The lesson on the page (GameClient.boards): the step it is at, how often that was tried wrong; absent or null outside it. */
  readonly boards?: BoardsNow | null;
  /** The step of the lesson on the page (`GameClient.coached`), from 0, and how often he went wrong at it; null outside it. */
  readonly coached: CoachedAt | null;
  /** The player pressed to go on while the replay waited for its scene (`Waiting.hurried`): until the next step. Absent: he has not. */
  readonly hurried?: true;
  /** A fight is won or lost, and its page still stands. Absent: there is none, or it goes on. */
  readonly decided?: Decided;
  /** The names of the story's pictures this browser has been told, in a run (session/told.ts); none in a frame or a test. */
  readonly told?: ReadonlySet<string>;
};

/** Where the lesson stands: its step from 0, of how many, and the wrong tries at it. `done`: what the step asks for has been seen done, and its mark is full until the next board opens. */
export type BoardsNow = { readonly at: number; readonly of: number; readonly wrong: number; readonly done?: true };

/** Where the lesson on the page is: its step, from 0 (past the last while its `end` stands), and his wrong tries at it. */
export type CoachedAt = { readonly at: number; readonly wrong: number };

/** The one input path. Every press a view makes is one of these, sent to the shell's store. */
export type Input<Msg> =
  /** Takes a legal action. During a replay the player did not start, the press skips instead. */
  | { readonly kind: "act"; readonly key: ActionKey }
  /** Changes the game's local state (Slice.update); never reaches the engine. */
  | { readonly kind: "local"; readonly msg: Msg }
  /** `sign`: a sign of the corner opens it (app/corner.ts), under whatever name the game has it. */
  | { readonly kind: "drawer"; readonly open: string | null; readonly sign?: true }
  | { readonly kind: "skip" }
  | { readonly kind: "undo" }
  /** Goes over the step taken back last again, as long as nothing else was done since. */
  | { readonly kind: "redo" }
  /** Takes back the whole turn the slice holds (`Slice.holds`), its end included. */
  | { readonly kind: "turnBack" }
  /** Escape: closes what is open, else clears the local state's pick. */
  | { readonly kind: "cancel" }
  | { readonly kind: "settings"; readonly patch: Partial<Settings> }
  /** Something looked at between actions, for the run's record. */
  | { readonly kind: "look"; readonly what: string }
  /** Pictures of the story gone through, by the game's names for them: this browser is not shown them again unasked (`ShellState.told`). */
  | { readonly kind: "told"; readonly what: readonly string[] }
  /** The page between the title and a run (`ShellState.screen`), for this difficulty. */
  | { readonly kind: "newRunPage"; readonly difficulty?: Difficulty }
  /** Starts a run. `again`: the ending's one press to the next run (ui/Again.tsx), which does not show the run's introduction again. */
  | { readonly kind: "newRun"; readonly difficulty: Difficulty; readonly variant: string | null; readonly again?: true }
  /** Opens one of the game's starts (Engine.starts) by its name. */
  | { readonly kind: "start"; readonly name: string }
  /** Opens the game's lesson (GameClient.boards) at its first step, or leaves it for where the player came from. */
  | { readonly kind: "boards"; readonly open: boolean }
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
  /** What the player has done over all runs, as the next run would start from it. */
  readonly profile: ProfileOf<G>;
  /** What a player saw as the turn held whole began (`Slice.holds`); absent while there is none to go back to. */
  readonly turnAt?: ObsOf<G>;
};

export type Slice<G extends GameShape> = {
  init(): LocalOf<G>;
  /** Pure: a view is a function of what a player may see and what it is doing. */
  model(input: ModelInput<G>): ModelOf<G>;
  /**
   * Whether the page drawn is the one the step leads to already, while the step still plays: a game that turns its page
   * before the shell's cut says so, and the page that has come offers all its own (`Store.leaves`). Absent: the page turns
   * at the cut. Regression (a game's reward, 2026-12-23): it came as the last foe fell, and for 0.6 s its cards stood
   * grey and took no press, as if they were the fight's.
   */
  turned?(at: Pick<ModelInput<G>, "obs" | "shown" | "local">): boolean;
  update(local: LocalOf<G>, msg: MsgOf<G>, obs: ObsOf<G> | null): LocalOf<G>;
  /** After an accepted step, before its replay: clear a pick the step used, open a panel. */
  onStep?(step: Committed<G>, local: LocalOf<G>): LocalOf<G>;
  /** As each cue lands: cut to the next page, open a card between acts. `view`: the presented view with the cue folded in, which the store always hands on. */
  onCue?(cue: Delivered<EventOf<G>>, local: LocalOf<G>, view?: ViewOf<G>): LocalOf<G>;
  /** Once the replay has ended and the player can act. */
  onSettle?(obs: ObsOf<G>, local: LocalOf<G>): LocalOf<G>;
  /**
   * Escape: the local state with what a view holds let go (a card picked up, a cursor), or null when nothing is held.
   * Only the game knows which part of its local state is a pick. On null Escape goes on to end a replay.
   */
  cancel?(local: LocalOf<G>): LocalOf<G> | null;
  /**
   * Undo: the local state with the newest thing taken back that a view holds and no step has sent yet (a card laid out
   * for a play that takes several), or null when there is none and the newest step is what an undo takes back.
   */
  undo?(local: LocalOf<G>): LocalOf<G> | null;
  /**
   * The turn that may be taken back whole once it has ended (a lesson's: `Input` "turnBack"), by a name of the game's own,
   * or null. Asked before every step: the steps taken under one name are held from the first of them, over a reload too,
   * and let go by the first step under another. It is named from its start on, where there is nothing to undo. UNDO goes no
   * further back for it. A turn taken back was never played, for the run, its save and its record.
   */
  holds?(model: ModelOf<G>): string | null;
  /** The part of the local state a reload keeps, written into the save. */
  readonly kept?: { write(local: LocalOf<G>): unknown; read(raw: unknown): LocalOf<G> | null };
  /**
   * The part of the local state this device keeps across runs (a hint once done), under `yard.<ns>.device`: read into the
   * local state as each run and the title begin, and written as it changes during a run or by a message sent on the title;
   * nothing but the browser clears it (ask G2-device-flags: a slice's `kept` rides the save, which a new run replaces, so hints done came back).
   */
  readonly device?: { write(local: LocalOf<G>): unknown; read(raw: unknown, local: LocalOf<G>): LocalOf<G>; readonly titles?: readonly DeviceTitle[] };
};

/**
 * A way the title draws what the device keeps (`Slice.device`), for a game whose title draws any of it: `has`, what the
 * kept text holds then, and `as`, a value kept that draws the title so. The first whose every part is in the text is the
 * one drawn in the title that stands before the script (app/early.ts); none, and the title draws nothing of it.
 */
export type DeviceTitle = { readonly has: readonly string[]; readonly as: unknown };

export type ViewProps<G extends GameShape> = { readonly box: DesignBox; readonly model: ModelOf<G>; readonly send: Send<G> };
export type View<G extends GameShape> = ComponentType<ViewProps<G>>;

/**
 * The run layer as its view reads it (Views.layer): where the run has been, and where it may go now. Each open place
 * carries the legal action that takes it, and the view sends that action's key (`{ kind: "act", key }`) when it is
 * picked; the run layer has no other input. What a place is (a cell, a node) is the game's (GameShape.place, `P`).
 */
export type RunLayer<P> = {
  /** The places passed through, oldest first. */
  readonly passed: readonly P[];
  /** The places that may be taken now, each by its legal action, in the order they are drawn. */
  readonly open: readonly { readonly key: ActionKey; readonly place: P }[];
  /**
   * The act's map, for a run travelled on a map of branching paths (page.ts `MapFacts`): every stop with its kind, every
   * path, and where the player stands. The page's facts carry it, and the run view draws each stop and path with the
   * page contract's attributes (`ATTR.stop`, `ATTR.stopKind`, `ATTR.path`), as the shell's `RunMap` does. Absent for a
   * run with no such map.
   */
  readonly map?: MapFacts;
  /**
   * What lies ahead in the act, for a run on the lead board (page.ts `AheadFacts`: the board's view of the act ahead,
   * the observation's `screen.ahead`). The page's facts carry it, and the run view draws each of its days by name.
   * Absent for a run on a map, whose `map` shows it.
   */
  readonly ahead?: AheadFacts;
};

/**
 * Where the game's model says the page is. The shell's own title and new-run pages are routed before a run. `part`: which
 * part of its page stands there, where one page shows one thing after another (a fight's card, then its trophy): it goes
 * from part to part as from page to page (app/turn.ts).
 */
export type Route = ({ readonly view: "run" | "fight" | "reward" | "rest" | "ending" } | { readonly view: "service"; readonly service: string }) & { readonly part?: string };

/**
 * Whether UNDO has a place on this page: on Regular it stays, grey where the way back begins, and on Hard it is there while
 * something can go back, or forward again: its list alone leads there. Regression (2026-12-24): with all of a stop taken back
 * on Hard the button went, and what was taken back could not be had again but by the keys.
 */
export const undoStands = ({ shell }: { readonly shell: Pick<ShellState, "undoDepth" | "aheadDepth" | "free" | "undoStood"> }): boolean => shell.undoStood ?? (shell.undoDepth > 0 || (shell.aheadDepth ?? 0) > 0 || shell.free === true);

/** The page a route leads to, by one name for each: `fight`, `service:shop`, `reward:card`. */
export const pageName = (r: Route): string => {
  const page = r.view === "service" ? `service:${r.service}` : r.view;
  return r.part === undefined ? page : `${page}:${r.part}`;
};

/**
 * How a game draws its deals (engine.ts `DealTable`; ui/Deals.tsx lays them out, and says each by its own face): each a
 * thing of its world the player takes in the hand. The shell's plain ones for a game that gives none.
 */
export type DealDress = {
  /**
   * A deal as it lies on the table, the whole inside of the control that takes it, filling its box; null is the way on
   * with none. `held` while the pointer or the focus is on it: it answers as the thing would, so what a press does is seen.
   */
  readonly Card: ComponentType<{ readonly deal: Deal | null; readonly held: boolean; readonly won: number; readonly phone: boolean }>;
  /** A deal's own mark in a square of `size` px, on the wall and in the run bar: hidden, met, tried, or won with and how often. */
  readonly Mark: ComponentType<{ readonly mark: DealMark; readonly size: number }>;
  /** What pointing at a laid deal says, for a card that does not print the deal's whole rule; that a press starts the run when absent. */
  readonly rule?: (deal: Deal) => string;
  /** What stands under those words: the cards a deal's words name, say, which a finger learns by a hold on the deal alone. */
  readonly shows?: (deal: Deal) => TipExtra | undefined;
  readonly words: {
    /** What the game calls them, over the wall ("Sponsors"). */
    readonly wall: string;
    /** The way on with none: its name, and what it is. */
    readonly none: { readonly title: string; readonly line: string };
    /** One of them, inside the shell's own sentences ("Choose a board"); "deal" where the game does not say. */
    readonly one?: string;
    /** What an ending's main control says after the game's own words for it, with none and with the one just played; ", no deal" and " with <name>" where the game does not say. */
    readonly again?: { readonly none: string; readonly on: (name: string) => string };
    /**
     * What one mark in place of the wall says in its tooltip while the player has met none of them and is offered none ("Win
     * on Hard and your next run can take a wager."), once a run has ended in this browser. The wall of unknown marks stands
     * there for a game that gives none.
     */
    readonly closed?: string;
  };
  /**
   * The page they are laid out on, the first of a run on Hard for one who is offered some: it draws `DealOffer`, and a way back to the title
   * (`data-control="back"`). Absent: the shell's own (app/DealsPage.tsx).
   */
  readonly Page?: View<any>;
  /** The widest one lies on a page, in design px, and the way on with none is drawn as one of them; 300, and none of it, where the game does not say. */
  readonly widest?: number;
  /** What the game remembers of the runs won with one, for its mark on the wall; null, or left out, and the shell says how often. */
  readonly told?: (mark: DealMark) => string | null;
};

/**
 * The rules' panel as a game's own page of it is handed it (`Views.rules`, wiki/Layer.tsx). The shell keeps what opens and
 * shuts it, the keys and the focus; the page draws the ground, the head and the head's controls, each with its name on it:
 * `data-wiki-back`, `data-wiki-link={PLAN_PAGE}`, `data-wiki-close`. It scrolls nothing itself: what `children` hold does.
 */
export type RulesPage = {
  readonly box: DesignBox;
  /** What it is headed: the rules, or the page a run is planned from. */
  readonly title: string;
  readonly planning: boolean;
  /** What makes the page's own ground the dialog: laid on the element that holds all of it. */
  readonly dialog: { readonly ref: Ref<HTMLDivElement>; readonly tabIndex: number; readonly role: "dialog"; readonly "aria-modal": true; readonly "aria-label": string };
  /** To the place before; null on the first. */
  readonly back: (() => void) | null;
  /** To the page a run is planned from; null on it, and in a build that has none. */
  readonly plan: (() => void) | null;
  readonly close: (e: MouseEvent) => void;
  /** The speaker, for the head beside what closes it: the page lies over the corner, and the music goes on under it. */
  readonly sound: ReactNode;
  /** The place in the head the box to ask in comes to; laid on an element that stays while the panel is open. */
  readonly ask: Ref<HTMLDivElement>;
  readonly children: ReactNode;
};

export type Views<G extends GameShape> = {
  /** What some of these are drawn with, where that comes behind the title (app/later.ts); a page one goes to waits for it by `GameClient.needs`. */
  readonly part?: Later<unknown>;
  /** The shell's own when absent: the game's title and hook, and the ways to begin (app/Starts.tsx `useStarts`), which a game's own draws too. */
  readonly title?: View<G>;
  /**
   * A new-run page of the game's own, behind its title's NEW RUN. With none the title begins the runs itself (2026-12-24, the owner: "instead
   * of the hard/easy start where you have to click new game and then difficulty"); a game that has one still leaves it out as its title takes that over.
   */
  readonly newRun?: View<G>;
  /** The run layer: where the player stands between fights. It draws `layer(model)`: the one place it reads its state. */
  readonly run: View<G>;
  /**
   * The run layer's state, as the run view draws it (`RunLayer`): read from the engine's observation once the game's
   * engine has a run layer, and until then from what the slice keeps over a reload (Slice.kept), as the client
   * template keeps its dug rows. The game's T7 fills this one function.
   */
  readonly layer: (model: ModelOf<G>) => RunLayer<PlaceOf<G>>;
  /** The fight's table, drawn over the stage the shell draws from `stage`. */
  readonly fight: View<G>;
  readonly reward: View<G>;
  readonly rest: View<G> | null;
  /** Shops, upgrades and their kin, by the game's name for each. */
  readonly services: Readonly<Record<string, View<G>>>;
  /** How the game draws its deals; the shell's plain ones when absent. */
  readonly deals?: DealDress;
  /** The shell's own when absent (app/Ending.tsx): won or lost, what beat him, his row of wins, and the next run in one press. */
  readonly ending?: View<G>;
  /** The game's drawers (the deck, the log), by name; the shell adds its own settings drawer. */
  readonly drawers: Readonly<Record<string, View<G>>>;
  /** Those of them that hold a list of cards with the one pointed at large beside it (ui/CardList.tsx): on a desk they stand wide (ui/Drawer.tsx `wideDrawer`). */
  readonly wide?: readonly string[];
  /**
   * Those of them that take the whole page, as the act's map does: on a desk a strip of the page stays in sight round them.
   * By their names, each stands in the shell's frame, and its room is ui/Drawer.tsx `fullDrawer`; where a game says the
   * place (design px), a drawing stands there alone, with nothing of the shell's round it. Null where it does not take the
   * page (`box.form`: a map that does so only on a phone): it is a drawer like the others there.
   * (`length` tells it from a list of names, which has a `map` of its own: the `box` of a drawer called so had no type.)
   */
  readonly full?: readonly string[] | (Readonly<Record<string, (box: DesignBox) => Rect | null>> & { readonly length?: never });
  /**
   * The act's map leaves the cards of the page under it in sight, or draws them in a place of its own (ui/Offered.tsx
   * `OfferedCards`). Absent: while a page offers cards, the shell stands them small at the page's left beside the open map,
   * which is drawn in the box that leaves (`ViewProps.box`).
   */
  keepsOffers?(model: ModelOf<G>, box: DesignBox): boolean;
  /**
   * The corner at the top right of every page of a run: deck, map, wiki, sound, menu, in this order (the owner, 2026-12-24:
   * app/corner.ts), made of ui/Corner.tsx's signs in the game's own drawing. The shell lays it over every page of a run and
   * over an open drawer, the game leaves the five out of its own bar, and ui/RunBar.tsx keeps its place free. The keys D
   * and M press the first two. Absent: the bar has the shell's two at its end, as before, and no key opens a drawer.
   */
  readonly corner?: View<G>;
  /**
   * The speaker as it stands by itself at the top right of a page where no corner of the game's stands and nothing of its
   * own has one: the introduction, a scene over the page (ui/Sound.tsx `SoundLayer`, app/sound.ts). Made of ui/Sound.tsx's
   * `SoundButton` in the drawing its corner has. The shell's plain one when absent.
   */
  readonly sound?: View<G>;
  /** S is a key of the game's own, and does not switch the sound (app/sound.ts). */
  readonly keepsS?: true;
  /** It is heard without the shell's player (`GameClient.audio`): its own page makes its sound, by the same setting. */
  readonly sounds?: true;
  /**
   * How wide a drawer of the game's is, px of the page, where what it holds asks for more than the shell's width: a list
   * of cards read whole, with the one pointed at large beside it. Null or absent: the shell's (`wide`, ui/Drawer.tsx `drawerWidth`).
   */
  drawerRoom?(name: string, model: ModelOf<G>, box: DesignBox): number | null;
  /** The drawer this key opens now, and shuts while it stands open; null for none (an empty pile's). */
  drawerKey?(key: string, model: ModelOf<G>): string | null;
  /** The game's own page of settings, drawn in place of the shell's drawer (ui/Settings.tsx) and opened and shut as it is. */
  readonly settings?: View<G>;
  /** The game's own page of its credits, in place of the shell's drawer of them (ui/Credits.tsx), as `settings` is. */
  readonly credits?: View<G>;
  /** The game's own page for its rules to stand on, in place of the shell's panel (wiki/Layer.tsx `WikiLayer`): the head and the ground are the game's, what is read there and what each control does the shell's. */
  rules?(props: RulesPage): ReactNode;
  route(model: ModelOf<G>, shell: ShellState): Route;
  /**
   * A panel over the page, pressed anywhere to go on (an opening, a card between acts), or null. `holds`: the step's
   * replay waits behind it, so nothing of the page under it is played before the player can see it. (A player's
   * look at the fourth game, 2026-12-21: its last boss lost a fifth of his health behind the card before him.)
   * `says`: what a screen reader hears while it stands there, in place of the step's own lines, which it hears once the
   * panel is gone. (A player's run of the same game, 2026-12-22: every line of a scene was read out before its first
   * page was shown.) `bar`: it leaves the run bar's place in sight, and the corner (`corner`) stays live over it.
   */
  over(model: ModelOf<G>): { readonly name: string; readonly view: View<G>; readonly holds?: true; readonly says?: readonly string[]; readonly bar?: true } | null;
  /**
   * Whether a step's replay waits for the scene now: a fight that opens only once its foes are seen, a page only once its
   * picture is here (`Waiting`). Absent: it never does.
   */
  waits?(model: ModelOf<G>, at: Waiting): boolean;
  /**
   * Whether the page this model draws would come whole, now: a picture as large as the page is there. Asked as that page
   * is about to come, and again until it is so; the first ask has it made. Until then the page that goes stays on the
   * glass, what moves there by the browser's own time going on and nothing taking a press, for `HOLD_MS` at the most
   * (app/turn.ts): then the page comes as it is. Absent: every page is whole.
   */
  whole?(model: ModelOf<G>, box: DesignBox): boolean;
  /** The figures (art keys) the pages just ahead may stand on their stage: their pictures are loaded now. Absent: none. */
  soon?(model: ModelOf<G>): readonly string[];
  /**
   * What the page about to come offers first, by its `data-control`, from when nothing can put that page off (the blow that
   * ends the run has landed): a press begun from then on where it is about to stand is one on it, kept until that page takes
   * it (app/ahead.ts); one anywhere else hurries the page on. It may be told on that page too. Null at any other time;
   * absent: never.
   */
  ahead?(model: ModelOf<G>): string | null;
  /** What the stage stands now on `page` (the fight unless `StageTable.pages` names more), or null for a page with no stage. */
  stage(model: ModelOf<G>, box: DesignBox, page?: PageKind): StageScene | null;
  /** A key the game takes; true when taken. The shell's own keys come first: Space skips, Escape cancels, Ctrl+Z and Command+Z undo. */
  keys(e: KeyboardEvent, model: ModelOf<G>, send: Send<G>): boolean;
};

/** The scene as `Views.waits` reads it. */
export type Waiting = {
  /** How long a figure has stood in its place, drawn, in ms: null while it does not; endless with no stage to stand on. */
  stood(id: FigureId): number | null;
  /** The player pressed to go on since the wait began: what only takes time is over, what is not yet there is not. */
  readonly hurried: boolean;
  /** The replay has played what it has up to its next cue, whose hour has come: what waits for the page that cue may bring waits from here, and what the page she is on plays is not cut short. */
  readonly due: boolean;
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
  /** Time stands until what this returns is called, and the loops go on (stage/clock.ts); a clock without it cannot. */
  stand?(): () => void;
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
  /**
   * The blows to come, by who strikes them, of each attack that starts here and of each figure whose `pose` here is its
   * move into an attack: a stage carries a figure to where its next blow lands, on the frame it lands.
   */
  readonly blows?: Readonly<Record<FigureId, readonly BlowAhead[]>>;
  /** The card a play that starts here takes out of the hand, where the overlay flies it (stage/fx/fx.ts). */
  readonly plays?: CardPlayed;
  /** The falls this cue's blow brings with it, whose `defeat` beats stand among its beats: what is heard of each. */
  readonly falls?: readonly FallAhead<E>[];
  /** Its fall was seen and heard with the blow it is from: only what its event changes comes here. */
  readonly fell?: true;
  /** A press took the replay past it (a `pace` or a `hold` that a press ends): all of these come at once. */
  readonly passed?: true;
};

/** A fall that goes with a blow: the cue it was, its beats, how long after the blow it begins and how long it holds what follows (ms at Normal). */
export type FallAhead<E extends GameEvent> = { readonly cue: Cue<E>; readonly beats: readonly Beat[]; readonly after: number; readonly dur: number };

/** A card on its way out of the hand: to the figures its play acts on, and on to where it ends. */
export type CardPlayed = {
  readonly uid: number;
  /** Who takes its first effect; empty where it acts on nobody, and then it goes to `by`, who plays it. */
  readonly on: readonly FigureId[];
  readonly by: FigureId | null;
  /** When it is there, ms after the play's cue on the replay's clock; no effect of it lands sooner. */
  readonly there: number;
  /** When its first effect lands, and whether that is a blow; null for a play with none. */
  readonly acts: { readonly at: number; readonly blow: boolean } | null;
  /** When it goes on: a moment after its first effect has landed, or as the hand has it back. */
  readonly leaves: number;
  /** Where it ends, by the name a `card` beat gives it: a pile, or the hand; null for a card that lies in neither. */
  readonly to: string | null;
};

/** A blow the replay has laid out: on whom, when it lands, its hit's window and the pause it holds (ms, the replay's clock). */
export type BlowAhead = { readonly who: FigureId; readonly at: number; readonly dur: number; readonly pause: number };

/**
 * A cue as the stage is given it: its beats and its place on the replay's clock, without the game's event it was made
 * from. A stage moves by beats alone (`StageProps.replay`), so a replay draws the same whatever the game's state, and a
 * stage built outside the round (`Theatre`) can read nothing of the game's.
 */
export type StageCue = Omit<Delivered<GameEvent>, "cue" | "falls">;

export type Replay<G extends GameShape> = {
  readonly shown: Log<EventOf<G>>;
  /** The presented view of the new state: where the replay must end. */
  readonly expected: ViewOf<G>;
  readonly kind: "own" | "other";
  /** Panels played before the events. */
  readonly panels: readonly string[];
  /** The step's first observation (Committed.before), or none (a replay no step made): the cue table's `at.before`. */
  readonly before?: ObsOf<G> | null;
  /** Its first cue comes this long after its start (ms at Normal), on a stage that stands already: no cut of it is made (a run whose first fight waited under the lesson). */
  readonly after?: number;
  /** How many times as fast as others it goes by, until a cue sets a pace of its own. Absent: 1. */
  readonly rate?: number;
  /** The page stays on what it shows (a lesson's last board, won or lost there): the replay ends before the event this says the fight is over by, and where a cut would turn the page. */
  readonly stays?: (event: EventOf<G>) => boolean;
  /**
   * The step ends a fight: the blow that decides it is told (`ReplayerDeps.decided`). `cut`: only where a cut turns the page
   * after it, for the next fight begins on the same page.
   */
  readonly decides?: "page" | "cut";
};

export type Settled = { readonly replay: number; readonly foldOk: boolean; readonly mismatch: string | null };

/**
 * Where the playing replay is: its clock in ms, and the speed its cues were laid at (1 Normal, 0.5 Fast). A skip does
 * not change `factor`: after a first skip `t` runs 4 times faster (`rate`; absent: 1). The stage's time is `t / factor`.
 */
export type ReplayProgress = { readonly replay: number; readonly t: number; readonly factor: number; readonly rate?: number; /** How long it runs in all, on the same clock as `t`. */ readonly total: number };

/**
 * What a press did to the playing replay, in ms of the page's clock: `over`, how much of what was to come it passed over;
 * `by`, how many times as fast the rest goes by from here on.
 */
export type Pressed = { readonly replay: number; readonly over: number; readonly by: number };

/** The event player: lays a step's cues on the clock, folds each event as its cue starts, and delivers the cues. */
export type Replayer<G extends GameShape> = {
  play(replay: Replay<G>): void;
  busy(): boolean;
  kind(): "own" | "other" | null;
  /** The first press plays the rest at 4 times speed, the second jumps to the end. One in a hold or a pace that a press ends (`Beat`) only ends that. */
  skip(): void;
  /** Jumps to the end now. `stop`: no further than where the page waits (`ReplayerDeps.held`), as a skip does. */
  finish(stop?: "waits"): void;
  /** The presented view now. */
  view(): ViewOf<G>;
  /** A new session: presented is this view, nothing plays. */
  reset(view: ViewOf<G>): void;
  setSpeed(speed: Speed): void;
  subscribe(fn: (d: Delivered<EventOf<G>>) => void): () => void;
  onSettle(fn: (s: Settled) => void): () => void;
  /** Told as a press hurries the playing replay, or ends a hold or a stretch of it: a sound laid ahead of its cue goes by a clock of its own, and goes with it. */
  onPress?(fn: (p: Pressed) => void): () => void;
  /** The playing replay's clock, or null with none playing: the stage times its moves by it, so a skip carries the stage. */
  progress(): ReplayProgress | null;
  /** Whether the page of a fight that is over stands on with all of it played (ReplayerDeps.leaves): the stage leaves everything as the fight left it. */
  lingers(): boolean;
  /** The cues of the playing replay yet to run, in order, with when each starts and how long it lasts on its clock. */
  coming(): readonly Pick<Delivered<EventOf<G>>, "cue" | "beats" | "at" | "dur">[];
  /**
   * How long `who` needs before its blow on `at` lands, in ms at Normal (a step out of the row, a dash), as the stage
   * measures it from where the figures stand; null with no stage, and then no blow waits.
   */
  setReach(reach: ((who: FigureId, at: FigureId) => number) | null): void;
  /**
   * How long a figure's going runs from its defeat beat until it is gone, in ms at Normal (`kill`: the pause of the blow
   * its fall lands on, or null), as the stage runs it; null with no stage. A cut waits for every going under way.
   */
  setGoing(going: ((who: FigureId, how: FallHow, kill: number | null) => number) | null): void;
  /**
   * Whether every figure stands where the scene puts it, as the stage runs it; null with no stage. A replay whose cues
   * have all run stays busy until it does, `REST_HOLD_MS` at most (timeline.ts), so the page reports rest only once
   * the last walk has ended.
   */
  setPlaced(placed: (() => boolean) | null): void;
  /**
   * How long a card played out of the hand flies to where it acts, in ms at Normal, 0 for one that does not fly; null for
   * none. Its play's first effect waits for it, and a `card` beat of the game's own that takes it to a pile is this flight.
   */
  setPlays?(plays: ((uid: number) => number) | null): void;
  /** Folds that did not end on the expected view, newest last. */
  readonly errors: readonly string[];
};

/** What a page cannot be seen without (`GameClient.needs`): pictures by their addresses, the most important first, and a promise for what the game fetches in a way of its own. */
export type Needs = readonly (string | Promise<unknown> | null)[] | Promise<unknown> | null;

/** What the replay needs: the clock, the game's fold and cue table, the newest observation and the motion setting. */
export type ReplayerDeps<G extends GameShape> = {
  readonly clock: Clock;
  readonly engine: Pick<Engine<G>, "fold" | "differ">;
  readonly cues: CueTable<G>;
  readonly obs: () => ObsOf<G> | null;
  readonly motion: () => MotionSetting;
  /**
   * Whether the replay waits where it stands: the page is not to go on yet (`Views.over` with `holds`, `Views.waits`).
   * Read after each cue and on every frame; while it is true no cue lands and `progress` is null, so the stage goes on
   * by the page's own clock. `due`: the next cue's hour has come. Absent: it never waits.
   */
  readonly held?: (due: boolean) => boolean;
  /**
   * Of a step that ends a fight (`Replay.decides`), once each: "blow", the last blow struck in it lands; "fall", the last who
   * goes down goes, with the blow or after it. Both come before its page goes, whatever the step shows.
   */
  readonly decided?: (what: "blow" | "fall") => void;
  /** Whether the page of that fight may go now: asked before the cut that turns it, and at the end of a replay with none. Absent: at once. */
  readonly leaves?: () => boolean;
  /** Development and tests throw on a fold that does not end on the expected view. */
  readonly strict: boolean;
};

// ---------------------------------------------------------------------------
// Beats: what a cue means on the screen, in the shell's words. A game's cue table maps each of its cues to beats; the
// replay times beats and the stage moves them, so neither reads a game's event kinds.

/** A figure on the stage, by the game's id for it in this fight ("hero", "e3", "slot:2"). */
export type FigureId = string;

/** How far a figure on its way to a new place still is from it, in px of the stage, and what share of its way that is (1 as it sets out). */
export type Away = {
  readonly x: number;
  readonly y: number;
  readonly left: number;
  /** It has stepped out of its place to strike and comes home to it: only what is marked to go with that does (page.ts `ATTR.stepsWith`). */
  readonly steps?: true;
};

/** How heavy a figure moves: its breath, its wind-up, its reach, how it takes a hit and how it falls (BRIEF 5.16). */
export type Weight = "small" | "medium" | "heavy" | "boss";

/** How an attack is made. */
export type Swing = "blow" | "shot" | "throw" | "bite" | "sweep" | "raise";

/** A way open on the body of `of`, whom one steps out of: `ahead` of its middle toward the way it faces and `up` from its feet, each a share of its height, and `fits`, the share of its height that stands in the opening. `laid`: an egg, which comes out of it on the floor and at its own size, its plate and its signs with it. `at`: a way open in the place itself, where its floor is, in shares of the stage from its left and its top, and how large one `looks` who stands so far off, a share of its size. */
export type WayOut = { readonly of: FigureId; readonly ahead: number; readonly up: number; readonly fits: number } | { readonly of: FigureId; readonly laid: true } | { readonly at: readonly [across: number, down: number]; readonly looks: number };
/**
 * A move of the figure's own by which it comes into the picture or goes out of it (cinema/scene.tsx `Cast.plays`), in place
 * of a walk to or from the edge: it runs for `ms` from its own place, aimed `at` another, and is drawn from its first
 * moment to its last. The replay goes on after `waits` of it (absent: all of it). With motion off it is there, or gone.
 * `behind`: the turn it is in goes on after `waits` of it too, and the next one begins under it; only a cut waits for all of it.
 * `dark`: it comes out of the dark, all of it in the light only toward the end of the move; one that goes is lost in it.
 */
export type OwnMove = { readonly pose: string; readonly ms: number; readonly at?: readonly FigureId[]; readonly waits?: number; readonly behind?: true; readonly dark?: true };
/** How a figure goes down (Beat "defeat"). */
export type FallHow = "fall" | "flee" | "down";

export type Beat =
  /** The light moves to who acts now; null: nobody. */
  | { readonly beat: "turn"; readonly who: FigureId | null }
  /**
   * A wind-up and a lunge, a throw or a shot toward `at`, `hits` times. `stays`: it never leaves its place, so nothing after
   * its last blow waits for it to be back; a blow of its own hand is a short lunge there, and what the game draws in that hand
   * reaches the rest of the way. `past`: its last blow ends the fight, so it does not go home: it goes on past
   * whom it struck and comes to a stop behind them.
   * `flies`: how long what a shot sends off is on its way, in ms at Normal: it leaves that much before its first blow lands, and
   * the attack takes that much longer; a stage that draws shots (cinema/scene.tsx `Shots`) shows it going. Absent: it lands as it leaves.
   * `own`: the game's scenery moves it and draws what it strikes with (stage/scenery.ts `Carry`); the shell shows its poses alone,
   * the attack's from when that leaves it (`flies`).
   * `sends`: what goes over to the one it strikes from a sweep, which is struck from where it stands: a word of the game's own
   * for the stage that draws it (cinema/scene.tsx `Shots`). It leaves as the swing comes round, lands with the blow, and
   * takes no time of its own. With `flies` it is there from the wind-up on, and the swing is over that long before it
   * lands: what the swing lets go, that or a thing of the scene's own, falls on whom it is for, and who swung stands in that until it has.
   * `raises`: it draws back on its own spot this long before it sets out, or before an act that strikes nobody, ms at
   * Normal, and the attack takes that much longer. `overlaps`: nothing after its last blow waits for it to be home, nor for the last of that blow: whoever comes next draws back while it goes.
   * `holds`: after its last blow it stands where it struck, this long at the most (ms), for an attack of its own that is
   * still to come; that one is `there`, and strikes from where it stands. A swing that strikes nobody is held out as long, and a
   * sweep that is `there` swings no more: what it lets go comes of that one. `home`: it is in its place again this long after
   * its last blow, however far it has to go, and what comes next waits for that where it does not `overlaps`, ms at Normal.
   * `with`: what it strikes with, a word of the game's own for the figure that draws it (cinema/scene.tsx `Cast`, `Told.swing`).
   * `pulls`: it takes hold of whom it strikes: one that answers with its own body is not thrown back but held, pulled to it
   * and let go (`Told.struck` `pulled`). `shakes`: it shakes them first, twice, for as long as it has them.
   * `rides`: it goes home on wheels: from its last blow it kicks off whom it struck, comes down on the ground `rides` of its
   * own heights this side of him, rolls home along it and hops up on to its place. Its body is told of that way (`Told.home`).
   */
  | { readonly beat: "attack"; readonly who: FigureId; readonly at: readonly FigureId[]; readonly hits: number; readonly swing: Swing; readonly weight: Weight; readonly stays?: boolean; readonly past?: boolean; readonly flies?: number; readonly own?: true; readonly sends?: string; readonly raises?: number; readonly overlaps?: true; readonly holds?: number; readonly there?: true; readonly home?: number; readonly with?: string; readonly pulls?: true; readonly shakes?: true; readonly rides?: number }
  /**
   * A hit lands: a knock, a flash and a shake, held longer for a heavy blow. `blocked`: Block took all of it. `force`: a
   * blow the game built up to, 0 to 1 for how much of one: the stage shakes, flashes and stops for it as far as that says.
   * `over`: whom the blow was aimed at, where `who` has stepped in front to take it: a move that goes there goes to that one's place.
   * `on`: whose front it is seen to land on, its star there, where that is not whoever feels it: she runs into something.
   * `after`: how much later than its cue it lands, in ms at Normal, one of a ripple that passes along the row: no flash on it.
   * `toward`: the way it throws, 1 to the right, where it does not come from the other side.
   * `light`: a scratch: whoever is struck stays in the drawing it is in, is knocked a little and does not flash, and the next cue comes sooner.
   * `held`: what of it Block held, beside what went through or in all: a game with numbers of its own (`GameClient.numbers`) has it as one more number.
   * `pause`: how long it holds, in ms at Normal, instead of what its amount and force would. `next`: how long after it the
   * attack's next blow lands: what this one does goes on under that, so a row goes down like stones that push each other.
   * `home`: how long after it the one who struck sets out for home, in ms at Normal, where its cue goes on after it for what
   * the blow does (a run's last). Absent: as its cue ends.
   * `jolt`: how far the whole picture jolts for it on a 3D stage (cinema/stage.tsx), figures and place together, in px at 1440
   * wide, in place of the figures' own small shake. Absent: the stage reckons that shake by the blow.
   * `ends`: it is the last blow `who` takes, who goes down from it in a pose that `stays`: as hard on the body as a blow can
   * be, however little it took, its number gone as they are thrown, and they do not come back from where it throws them.
   * Whoever struck it does not go home: he comes up and stands over them where they lie, but for one built into its place
   * (EnterLook `stands`). `striker`: who that was, said by the replay (stage/timeline.ts), and by the game for a blow no
   * attack brings. `clear`: how far from them his middle is then, a share of his height, for one broader than most.
   */
  | { readonly beat: "hit"; readonly who: FigureId; readonly amount: number; readonly blocked: boolean; readonly by: Weight | null; readonly force?: number; readonly over?: FigureId; readonly on?: FigureId; readonly after?: number; readonly toward?: 1 | -1; readonly light?: true; readonly jolt?: number; readonly held?: number; readonly pause?: number; readonly next?: number; readonly home?: number; readonly ends?: true; readonly striker?: FigureId; readonly clear?: number }
  | { readonly beat: "guard"; readonly who: FigureId; readonly amount: number }
  | { readonly beat: "heal"; readonly who: FigureId; readonly amount: number }
  /**
   * A status stamp slams onto the figure and drops to its plate. `by`: it comes across from the one who did it, and lands
   * as it is there. `pieces`: so many of it cross over from `by` one after another and are his, with no stamp: coin; `after`:
   * how far into its cue the first of them goes, or the stamp comes down, ms at Normal, which takes no time of its own.
   */
  | { readonly beat: "status"; readonly who: FigureId; readonly glyph: string; readonly delta: number; readonly ms?: number; readonly by?: FigureId; readonly pieces?: number; readonly after?: number }
  /** A figure comes in from an edge, or, with `out`, out of a way open on another figure's body, or, with `by`, by a move of its own; or, one that fell, gets up `from` the floor where it lay. */
  /** `drops`: the picture drops so many px as the beat begins: one who stands there already strikes his own coming in. */
  | { readonly beat: "arrive"; readonly who: FigureId; readonly from: "left" | "right" | "floor"; readonly out?: WayOut; readonly by?: OwnMove; readonly drops?: number }
  /**
   * A figure goes: it falls, or it flees. `down`: it goes over and lies in the dark where it stood, still in the scene, until its `arrive` from the floor gets it up. `force`, 0 to 1: the whole stage feels it, as a hit's. `by`: it goes by a move of its own.
   *
   * A fall that comes straight after the blow it is from begins with that blow, a moment after its pause (stage/timeline.ts
   * `withItsBlow`), and is heard there; what its event changes on the page keeps its time. With one who goes `by` a
   * move of his own go the others that fall in the same cue. `late`: it waits for its own
   * cue. `after` is the replay's word for one that goes with the blow in its cue: how long after it, ms.
   *
   * `own`, with `down`: a stage that has a move of the figure's named `defeat` shows that instead of turning it over, `ms`
   * long; at each of its `knocks` it comes down, and the picture feels it.
   */
  | { readonly beat: "defeat"; readonly who: FigureId; readonly how: FallHow; readonly weight: Weight; readonly force?: number; readonly by?: OwnMove; readonly late?: true; readonly after?: number; readonly own?: { readonly ms: number; readonly knocks: readonly number[] }; readonly back?: true }
  /**
   * A figure shows a pose: the hero playing a card. A play's pose is the card's art slug (its picture's key without
   * `card/`), set on the figure that acts for the card before the play's attack, so a stage that has a move for that
   * card plays it; `as` is the pose a stage shows where the figure has no pose by that name (the 2D stage's `play`).
   *
   * On a stage that has a move of the figure's own by that name (cinema/scene.tsx `Cast.plays`) the pose starts it, and
   * the figure's attack after it is struck in it (stage/director.ts `Act`). A `hold` between the two is the move's time to
   * get there. `ms`: the move runs evenly over that long instead; it runs on under the cues after it until another move
   * or a hit cuts it. `after`: how far into its cue it begins, so one cue can hold several, one after another. `at`: whom
   * the move is aimed at, where no attack follows it. `quick`: it holds up nothing after it (a small thing that goes off
   * by itself, many times a turn). `stays`: once done it stays so, through a skip too, until another move or a hit: whoever
   * goes down in it for good is never seen up again. `lies`: at its end the figure lies on the ground for good.
   */
  | { readonly beat: "pose"; readonly who: FigureId; readonly pose: string; readonly as?: string; readonly ms?: number; readonly after?: number; readonly at?: readonly FigureId[]; readonly quick?: boolean; readonly stays?: true; readonly lies?: true }
  /**
   * A thing of the place takes a figure off its balance, with no blow and no number: it reels. `lies`: it goes over where it
   * stands, lies so long and gets up by itself, ms at Normal. Nothing waits for it, and with motion off it is not shown.
   * `after`: how far into its cue it begins.
   */
  | { readonly beat: "trips"; readonly who: FigureId; readonly after?: number; readonly lies?: number }
  /** A figure lies over, having acted, or stands up again (`StageFigure.turned`), as it happens; the scene says it at rest. */
  | { readonly beat: "turned"; readonly who: FigureId; readonly over: boolean }
  /**
   * A card flies between zones (page.ts `data-zone`). `quick`: one of a whole hand on the move, the next close behind it;
   * `gap`: how soon the next sets out, ms at Normal, where that is not what the shell gives it, and `ms` how long it flies. `behind`: what comes next
   * does not wait till it is there. `turns`: it sets out face down and is turned up on its way. `beside`: it sets out while what is
   * seen before it still runs, so long after that began (ms at Normal); the next such card follows by its `gap`, and what is
   * neither waits for both: a hand is let go under the last blow of a turn.
   */
  | { readonly beat: "card"; readonly uid: number; readonly from: string; readonly to: string; readonly quick?: boolean; readonly gap?: number; readonly ms?: number; readonly behind?: true; readonly turns?: true; readonly beside?: number }
  /**
   * The picture changes: a dip to dark while the stage is set again, and the page is drawn from what the step came to.
   * `same`: the picture stays and nothing waits for it; only the page is drawn anew (a card played is in its place).
   */
  | { readonly beat: "cut"; readonly same?: true }
  /**
   * The game's own moment, with no motion of the shell's: time for its view to show something. `press`: a press while it
   * holds goes straight to its end ("ends": a moment before it, for the wind-up of what follows; "over": to its very end, where
   * the page turns next), and what follows it is still seen. `real`: it waits for something that goes by the
   * page's own clock (a control's own move, a sound), which Fast does not hurry, so Fast does not shorten it.
   */
  | { readonly beat: "hold"; readonly ms: number; readonly press?: "ends" | "over"; readonly real?: true }
  /**
   * A move only the game's own stage (`StageTable.renderer`) knows, by its name: who makes it, at whom, with what number,
   * and how long the replay gives it. The shell's stage, its numbers and its sounds do nothing with it.
   */
  | { readonly beat: "own"; readonly move: string; readonly who: FigureId; readonly to?: FigureId; readonly n?: number; readonly ms: number }
  /**
   * Heard and never seen: a sound of the game's table (`GameAudio.sounds`), asked for by the cue table, which knows what
   * an event alone does not (whose card it is, how many came before it). It takes no time and moves no other beat.
   */
  | ({
      readonly beat: "sound";
      /** In place of the sounds the cue has of its own (`GameAudio.event`, `beat`): a card that burns does not tear too. */
      readonly instead?: true;
    } & SoundAsk)
  /**
   * A moment for the game's own drawing on the stage (`StageTable.scenery`): a train's run starting, its highball. The
   * shell moves nothing for it. `ms` holds the next cue that long (absent: it starts with this one). `after`: the drawing
   * starts it this long after its cue, ms of the page's own clock, as a sound's `after` is that is `real`: the two are
   * seen and heard together.
   */
  | { readonly beat: "scenery"; readonly cue: string; readonly who?: FigureId; readonly n?: number; readonly ms?: number; readonly after?: number }
  /**
   * From this cue on the replay, and all that moves with it, runs `rate` times as fast, until the next pace (1: as it
   * was): what the player has seen once this turn may go by quicker the second time. It takes no time itself. `press`: a
   * press while it runs goes straight to the next pace that says none, and what follows is still seen. `nears`: the fight is
   * over with nobody to go along with, and so long into it, in ms at Normal, the picture comes down to its foot
   * (`StageScene.travels`).
   */
  | { readonly beat: "pace"; readonly rate: number; readonly press?: "ends"; readonly nears?: number }
  /**
   * This cue is over `ms` after it began, at the latest, whatever its other beats take, and with it its block, where it is the
   * last: what they show runs on under what follows (a number still hangs, whoever struck is on his way home) and is cut off by
   * nothing. It lengthens no cue. With motion off no two come nearer together than the eye tells them apart
   * (stage/timing.ts `APART_MS`).
   */
  | { readonly beat: "under"; readonly ms: number }
  /**
   * The fight is won or lost here, for a step that ends one where the last blow does not say so (no blow is struck in it, or
   * more is after the one that decides). It takes no time and shows nothing: what lay on the table leaves (docs/yard/shell/ends.md).
   * `after`: so long after the cue began, in ms at Normal, for a game that plays a whole moment in one.
   */
  | { readonly beat: "decided"; readonly after?: number };

/** A sound asked for, and how it is played this time: one take serves a light blow and a heavy one. */
export type SoundAsk = {
  readonly sound: string;
  /** How much faster than drawn it plays, its pitch with it: 2 is an octave up. Absent: 1. */
  readonly rate?: number;
  /** Louder or softer than drawn, dB. */
  readonly gain?: number;
  /** How long after its cue it starts, ms at Normal: a replay that plays faster brings it as much sooner as everything else. */
  readonly after?: number;
  /**
   * Its `after` goes by the page's own clock, which no speed of the replay hurries: it keeps step with a control's own
   * move, with a drawing's (`scenery`), or with a sound before it. The `hold` that waits for it is `real` too.
   */
  readonly real?: true;
  /**
   * The ms of it, as drawn, that falls as its cue ends, in place of `after`: a swing's loudest, or its whole length for a
   * sound that ends there. An attack's cue ends as its first blow lands, however far the stage has him step for it. In a
   * cue shorter than that the sound comes in part way.
   */
  readonly lands?: number;
  /** How far the beds sink under it, dB, coming back over about a second: a blow that is felt. */
  readonly dip?: number;
  /** How long they stay so before they come back, ms: as long as a boss is on his way in. Absent: 120. */
  readonly dipFor?: number;
  /**
   * The page's tunes (`GameAudio.bed`) stop as it is asked for, and none begins for this long after it starts, ms: a
   * fanfare the next tune waits for. The page's ground plays on.
   */
  readonly alone?: number;
};

export type BeatKind = Beat["beat"];

export type CueTable<G extends GameShape> = {
  /**
   * What a cue means on the screen; [] for one nothing shows. Pure. `obs` is the newest observation, the step's last;
   * `before` the step's first, where a step made the replay (null otherwise), so a figure the step felled can still be
   * named (ask T7-template-beats: a boss felled by the blow that ends its fight fell as a man). `level` is the motion
   * level the replay is laid at (absent: light): a game's own holds may be shorter at off, where the shell holds a
   * number only as long as it takes to read (stage/timing.ts `readMs`; ask T7-off-pace). `log`: all the step shows, for a
   * cue that depends on what comes after it.
   */
  beats(cue: Cue<EventOf<G>>, at: { readonly view: ViewOf<G>; readonly obs: ObsOf<G> | null; readonly before?: ObsOf<G> | null; readonly level?: MotionLevel; readonly log?: Log<EventOf<G>> }): readonly Beat[];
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
  /** How wide it is drawn, for one that is no man by its shape (a car, a dog): the card that strikes it stops beside it by that. Absent: a man's width. */
  readonly width?: number;
  readonly weight: Weight;
  /**
   * A fighter; a bystander, in the picture and not in the fight; a figure still to come; or one down, out of the fight
   * and staying where it went down in its defeat pose for the rest of it (a foe caged, not killed: its defeat look is
   * `stays`). A figure the scene names as `down` from a save is drawn in its defeat pose from the first frame.
   */
  readonly kind: "fighter" | "bystander" | "waiting" | "down";
  /** Drawn in the ground's dark ink with a pale rim: a figure past the light. */
  readonly dark: boolean;
  /** Drawn as it was painted, with no keyline of the skin's round it (`stage.keyline`): one in a picture that is a painting whole. */
  readonly bare?: true;
  /**
   * The figure it stood there as until now, under another id: one still to come, drawn dark in its place, that comes into
   * the fight under its own name. The stage carries that figure on, so it steps into the light where it stands. Read as
   * the scene first names this one, where that one is in the scene no more. Absent: it is new to the stage, and walks in.
   */
  readonly was?: FigureId;
  /**
   * The game's own drawing brings it to its place (`Scenery.carry`), and it is there once this long has gone by since it
   * came to the scene, in ms: its plate and all that waits for it (`Views.waits`) wait until then. One that comes to the
   * scene while others are on their way is there with them. A scene that says it no more has it there at once. With motion off it stands there from the first. Absent: it walks in.
   */
  readonly comes?: number;
  /** The how manieth line it stands in behind the foremost of a crowd (a full cage): all of it is drawn behind whoever stands in one before it. Absent: 0. */
  readonly line?: number;
  /** How bright a fighter is drawn, 1 (absent) as its picture is: less for one out of the turn's work (a car that sits out). */
  readonly value?: number;
  /**
   * It has acted and cannot act again for now (a tapped creature): it leans over the way it faces
   * and its light is lower, on every stage, until the scene says otherwise. Absent: it stands upright.
   */
  readonly turned?: boolean;
  /**
   * What it will strike with next, where the page shows that: the word its attack will have (Beat "attack" `with`). One
   * that moves by itself may hold what it carries ready for it (`Told.ready`), until it has struck. Absent: it only stands.
   */
  readonly ready?: string;
  /** `ready` is the only way it has left to stand (one who hangs by her collar): a blow it gives doesn't end it. */
  readonly staysReady?: true;
  /**
   * The figure it stands on (a cow on an engine's footplate, a foe on a car's roof; ask last-train T6-train-stage), its
   * feet where it stands on it at rest: every move its carrier makes carries it, its own moves on top. It never walks
   * in or across on its own: it comes and goes with its carrier, or by its own beats. Absent: it stands on the ground.
   */
  readonly rides?: FigureId;
  /**
   * How one that comes to ride from the ground gets there: in a leap of `leap` ms; or, where it has just struck the train,
   * on from its blow over these places on the way (a roof, a load), each where its feet come down, and it is there `after`
   * ms from the blow (ms at Normal). Absent: in one leap at a walk's pace.
   */
  readonly climbs?: { readonly over: readonly Point[]; readonly after: number; readonly leap: number };
  /**
   * How one on wheels comes to the new place it has in this scene, where that is a move to be watched and no mere shunt: it
   * sets out so long `after` the scene, and is on its way `ms` (ms at Normal). Its plate and its signs go with it as ever.
   * Absent: at once, in the time a shunt takes.
   */
  readonly rolls?: { readonly after: number; readonly ms: number };
  /**
   * The poses drawn off the ground (a skater's ollie; ask only-skating T6-pose-lift), each with how high its drawing
   * stands above the feet, as a share of the figure's idle height: the stage raises the pose by it and keeps the
   * shadow on the floor. The finals' manifest gives each in stage units (`CharacterEntry.lifts`); `liftsOf` reads it.
   * Absent: every pose stands on the feet.
   */
  readonly lifts?: Readonly<Record<string, number>>;
  /**
   * How high its drawings stand, in its own height, for one whose pictures show more than itself: somebody who stands on
   * it, whom a stage of the game's own (`Theatre`) puts there. Absent: they are as high as it is.
   */
  readonly drawn?: number;
  /** How it lies on the ground where it fell, for one that is `down` and has no drawing of itself lying. Its `feet` are where it lies. */
  readonly lies?: Lies;
  /**
   * How it stands in the fight, as numbers under the game's own names, for a stage of the game's own (`Theatre`) whose
   * figures show it: a shell shut, a crust worn down. The shell's stage reads none of them.
   */
  readonly mood?: Readonly<Record<string, number>>;
  /** The address of a picture it has up for all to see, for a stage of the game's own (`Theatre`) whose figures have a place for one: the frame in its hand. The shell's stage reads none of it. */
  readonly shows?: string;
  /** It stands over one its blow has ended (Beat "hit" `ends`), wherever it has come from: it looks down at them. */
  readonly over?: true;
};

/**
 * A figure turned over: its struck drawing (its `hit`, else its idle) turned about that drawing's middle, `turn` radians
 * clockwise for one that faces left and the other way for one that faces right, the shares below with it. They are shares
 * of that drawing's whole height. `foot`: how far under its middle the line it lies on then is.
 * `from`, `to`: where its shadow begins and ends beside its middle. `cut`: what of the drawing is left out, where it shows
 * what struck it: that thing's outline, x and y in turn, as shares of the whole drawing's width and height. `nearer`: how much of it lies on this side of that line, an arm or a knee, its shadow
 * under that too. `dust`: false where the game's own scenery stirs up the ground it lands on.
 */
export type Lies = { readonly turn: number; readonly foot: number; readonly from: number; readonly to: number; readonly cut?: readonly number[]; readonly nearer?: number; readonly dust?: false };

/** A figure's pose lifts as the stage takes them (`StageFigure.lifts`), from its finals' manifest entry, both in stage units. */
export function liftsOf(entry: { readonly height: number; readonly lifts?: Readonly<Record<string, number>> }): Readonly<Record<string, number>> {
  return entry.height <= 0 ? {} : Object.fromEntries(Object.entries(entry.lifts ?? {}).map(([pose, lift]) => [pose, lift / entry.height]));
}

export type StageScene = {
  /** Where the stage stands in the design box. */
  readonly rect: Rect;
  /** The backdrop's key, which the stage table draws. */
  readonly backdrop: string;
  /**
   * How far the backdrop's picture stands over its own place, in stage px, for a scene whose ground lies higher than the
   * picture's: the strip that leaves bare at the stage's foot is the page's to cover (its bottom band). Absent: 0.
   */
  readonly raised?: number;
  readonly figures: readonly StageFigure[];
  /** Who stands in the light at rest. */
  readonly acting: FigureId | null;
  /** Where the bottom band (a hand, a bench) starts: the shade under it rises from here; null for none. */
  readonly bandTop: number | null;
  /**
   * How the fight stands, as numbers under the game's own names, for a stage of the game's own (`Theatre`) that shows it
   * in the picture: its light, its weather. The shell's stage reads none of them.
   */
  readonly mood?: Readonly<Record<string, number>>;
  /** What the game's own drawing on the stage reads of the scene (`StageTable.scenery`, and the 3D stage's `Cinema.makeWorld`): a train's heat, its act, the name on a sign. */
  readonly scenery?: Readonly<Record<string, string | number>>;
  /**
   * It is another place than the scene before it, and the page came to it at once (a room gone into from a road): who
   * stood there and is not named here is gone with the first frame, where one who leaves a place goes off it. Absent: the
   * same place.
   */
  readonly elsewhere?: true;
  /**
   * The page covers the stage whole: it is kept as it stands and draws nothing until a scene is shown again (a game
   * whose stage stands on more pages than the fight, `StageTable.pages`, on one that has no room for it).
   */
  readonly hidden?: true;
  /**
   * The picture stands quiet behind a page (a room just won, under what it paid): the figures and the place hold still as
   * they were (one in a move of its own, as soon as it is home from it), but for those `alive`, which go on slowly
   * (breathing) on a stage of the game's own, and those that `end`, which play what they do of their own (cinema/
   * `Animate`) out at its own speed. Absent: it is played on.
   */
  readonly quiet?: { readonly alive: readonly FigureId[]; readonly end?: readonly FigureId[] };
  /**
   * How far the place goes on under the stage's foot, in stage px, on a stage drawn in 3D (cinema/): the same picture
   * from the same place, with more of its ground, for a page that has room where the fight has its hand. Absent: 0.
   */
  readonly below?: number;
  /** A cut of the camera to a part of the stage, for a scene told in it, on a stage drawn in 3D (cinema/). Absent: all of it. */
  readonly shot?: Shot;
  /**
   * On a stage drawn in 3D, the picture travels with whoever ends the fight (Beat "attack" `past`): from the end of that
   * blow's pause on, and no sooner than `after` ms into it, it goes along, so that they and the one they struck last come
   * to rest inside it, and comes nearer until it reaches down to `foot`, in stage px from its own top, over what the page
   * had laid under it (`Travelled`). Absent: it stands where it is.
   */
  readonly travels?: { readonly foot: number; readonly after: number };
  /**
   * The ground they stand on, on a stage drawn in 3D: how far down the stage the floor is, and what stands raised on it,
   * from where to where and how far down its top is, in stage px. Whoever goes down lies on what he stood on, all of him,
   * a little further up it than those who stand; and whoever ends the fight (Beat "attack" `past`) comes to rest on the
   * floor. Absent: a fall is left to the figure, and they come to rest as low as the one they struck last stood.
   */
  readonly ground?: Ground;
};

/** A stage's ground, in stage px from its left and its top (`StageScene.ground`). */
export type Ground = { readonly floor: number; readonly raised: readonly { readonly from: number; readonly to: number; readonly top: number }[] };

/**
 * What a cut shows: a part of the stage in its own px, of the shape the stage has on the page (`below` with it; it may
 * reach past its edge), and who is in it. Nobody else is drawn. The place behind them comes nearer by less than they do;
 * `stands`: as near as they, for a part their feet are in. `over`: no cut but a way there, so long, in ms (0: at once),
 * from what the last picture showed (`travels` with it), and it stands once there; a stage that begins on it is there
 * from its first picture. Who was in that last picture and is not in this one goes from it as anybody who leaves a scene does.
 * Absent: a cut, which goes on coming a little nearer.
 */
export type Shot = { readonly part: Rect; readonly who: readonly FigureId[]; readonly stands?: true; readonly over?: number };

/**
 * How a figure takes a hit: a flash toward the skin's stage flash, or none; or `own`, one that answers with its own body
 * (stage/director.ts `Struck`, cinema/scene.tsx `Cast`): the stage shoves it, and its lean, hop and turn are its own.
 */
export type HitLook = "flash" | "none" | "own";
/**
 * How a figure goes down: ink draining into its shadow, two tinted copies slipping out of register, stone, a fade; or
 * `stays`, for a game whose defeat is no death (a game that cages its foes): it falls into its defeat pose (with
 * none, it crumples in its hit pose) and stays on the stage in it, in colour, for the rest of the fight, and the scene
 * names it from then on as `down`. `slides`: it is left behind, sliding off the stage's right edge in the pose it was in,
 * as a train runs on past a beaten foe or an uncoupled car (ask last-train T6-train-stage); the row closes up as the
 * scene lays it again. `tumbles`: the same, thrown off its feet first, over in an arc and down on the ground nearer the
 * eye, as an engine throws off what stands on its line.
 */
export type DefeatLook = "ink" | "split" | "stone" | "fade" | "stays" | "slides" | "tumbles";

/**
 * How a figure comes into the fight: walking in strides, or `slides`, on from its side's edge with no step (a car
 * coupled on, a vehicle drawing up; ask last-train T6-train-stage), or `stands`, in its place from the first frame (a
 * train the fight finds already running). One that does not walk in rolls to a new place too, with no step. `brakes`: it
 * walks in and stops hard: its head goes down and comes back, and the picture jolts. `glides`: on a board of its own, in
 * the time a walk in takes: one long way that slows to its place, with no step and no hop, of which its body is told
 * (`Told.walked`).
 */
export type EnterLook = "walks" | "slides" | "stands" | "brakes" | "glides";

/** A drawing made in code: SVG markup for a box of the given size. The stage rasterizes it; the fallback shows it. */
export type Drawn = (size: Size) => string;

/**
 * A stage drawn another way than the shell's 2D stage (a 3D one: cinema/stage.tsx `makeStage`, or one built outside a
 * game's rounds), given what any stage is given and nothing more (`StageProps`): the scene's figures, each by a stable
 * id for its place and its art key; the beats as they land on the replay's clock (`StageCue`, no game event); the motion
 * level, read every frame; the design box's scale. It may not read the game's state: none reaches it. It moves a
 * figure only by a beat, so a replay draws the same twice; it keeps the page's hooks (controls, numbers and piles stay
 * the page's, over its canvas, which takes no input). The shell draws it only where WebGL2 is there and the page was not
 * opened with `?nowebgl`, and draws the 2D stage in its place there and when it throws (stage/Stage.tsx): the screen
 * checks read that stage. `part`: what draws it, where that comes behind the title (cinema/later.tsx `laterTheatre`).
 */
export type Theatre = ComponentType<StageProps> & { readonly part?: Later<unknown>; /** Makes ready what the fight that comes next opens with, while another page stands; null: none comes next. */ readonly ahead?: (next: NextScene | null) => Promise<void> };

/** The scene a fight will open with, told to its stage beforehand (app/next-fight.ts). `spare`: resolves in a moment the page has to spare, for one short piece of work in each. */
export type NextScene = { readonly scene: StageScene; readonly scale: number; readonly form: Form; readonly spare: () => Promise<void> };

export type StageTable = {
  /** A stage of the game's own (`Theatre`); absent, the 2D stage draws. */
  readonly renderer?: Theatre;
  /**
   * Whether that stage draws with no WebGL2 too, its figures flat: it is then drawn there and on a page opened with
   * `?nowebgl` as well, and the 2D stage only where it throws. For a stage whose picture is the board itself
   * (places to drag a figure to, 2026-12-22), which the 2D stage knows nothing of.
   */
  readonly drawsFlat?: true;
  /** With nothing on the 2D stage on the move but its idles, it is drawn this often, ms. Absent: up to 60 times a second. */
  readonly idleEvery?: number;
  /** The poses an art key has, its idle first. */
  poses(art: string): readonly string[];
  looks(art: string): {
    readonly hit: HitLook;
    readonly defeat: DefeatLook;
    /**
     * How long it is left as it fell before it goes (its ink, its fade), in ms at Normal: a figure whose own fall the
     * game draws is down before it is gone. The replay goes on meanwhile; only a new picture waits for it. Absent, 0.
     */
    readonly goesAfter?: number;
    readonly enters?: EnterLook;
    /**
     * It is never seen on its way: where the scene has it in another place, or at another size, it stands there on that
     * frame, its shadow under it, a move of its own over, and in its place it neither breathes nor sways nor leans (Beast's SCP-1471,
     * 2026-12-24: "it stands there, and then it stands here"). Where the scene has it no more it is gone on that frame,
     * and back on the frame the scene has it again. Absent: it walks, or rolls, there.
     */
    readonly goes?: "at once";
    /** A blow its Block stops whole leaves it standing: no knock and no lean, and whoever struck it is thrown back. Absent: it braces. */
    readonly blocks?: "stands";
    /** No shadow and no light of the shell's under it: a vehicle on a rail, whose ground the game draws. */
    readonly floor?: false;
    /**
     * It leaps at one who stands on higher ground (a dog on the grass at a car on its rail; ask last-train
     * T6-train-stage): its blow carries it up to its victim, and it comes down in one arc on its way back to its place.
     * Absent: it strikes along the ground it stands on. `swerves`: one on wheels, which runs up to its victim's line first and along it, its shadow
     * under it, and back to its own the same way: past whoever stands on its line, never through them. `springs`: one that
     * stands on a thing of its own (a man on a handcar), which springs off it to its victim and back onto it in one arc
     * each way, and never sets a foot beside it; where it has a picture `air` (`poses`) it is that from the moment it is
     * off until its blow, and from its blow's picture until it is down again. `drops`: one that runs beside its victim: it
     * lets go and is on the ground at once, some of the way home, and falls back to its place on its feet.
     */
    readonly leaps?: true | "swerves" | "springs" | "drops";
    /**
     * A thing and no body (a machine on its wheels): it goes from one of its pictures into the next where it stands, with no
     * lean or stretch between them.
     */
    readonly rigid?: true;
    /**
     * Left behind (`slides`), it goes past whoever stands on its line in its way, on the ground nearer the eye: a beast that
     * has sat down. Absent: it falls off its line there, out of the picture's foot. `"off"`: it falls off it whoever stands
     * there, one who sat at the edge of a roof.
     */
    readonly passes?: true | "off";
    /**
     * Its attack picture is of the blow as it lands, the burst painted in: it stands this many ms from the contact, and the
     * figure goes there, winds up and comes home in its rest picture. Absent: it is held through the wind-up and the blow.
     */
    readonly bursts?: number;
    /**
     * The burst in its attack picture (`bursts`) is a star at its far end, where the weapon lands: that one is seen, and of
     * the stage's own only the lines that fly out, from there. Absent: the stage's star bursts on the victim.
     */
    readonly star?: true;
    /**
     * Carried off as it falls (`slides`, `tumbles`), its plate stays where it stood this long after the blow, in ms at
     * Normal, so its health is seen to run out. Absent: the plate is gone as it starts to go.
     */
    readonly plateStays?: number;
  };
  /** A backdrop by key: a picture from the art table, or a drawing made in code (blocks, ground, a room dug out). */
  backdrop(key: string): {
    readonly picture: string;
    /**
     * The row of the picture, a share of its height, that stands on the same row of the stage however the picture is
     * cropped to cover it (the rail a train stands on). Absent: the picture stands on the stage's foot.
     */
    readonly holds?: number;
  } | { readonly drawn: Drawn };
  /**
   * The game's own drawing on the 2D stage, round the figures the shell stands (stage/scenery.ts): the land a train runs
   * through, its wheels, its smoke. Loaded with the stage; the backdrop stands until it draws, and wherever it cannot.
   */
  readonly scenery?: () => Promise<SceneryMaker>;
  /** The stage is drawn past the design box to the window's sides, where the window is wider than the box (`DesignBox.bleed`). */
  readonly bleeds?: true;
  /**
   * The pages the stage stands on (`Views.stage` is asked for a scene on each), one stage across all of them, so what
   * moves on it goes on moving from page to page. Absent: the fight alone. None (`[]`): a game that draws its fights in its
   * own page and says so, for which no stage is fetched: 170 KB of canvas had the line before such a game's own pictures (2026-12-24).
   */
  readonly pages?: readonly PageKind[];
  /** The light under whoever acts: a glow, two rings of flat ink, or none. */
  readonly pool: "glow" | "rings" | null;
  /**
   * The shadow under each figure's feet on the stage drawn without WebGL (stage/fallback.tsx): an oval, as the WebGL
   * stage draws it (absent: the oval), or square, for figures that stand on a square foot (asked by the trunk's
   * block-world builder, 2026-12-19: ovals stood under its cubes).
   */
  readonly shadow?: "oval" | "square";
};

/** What the stage does for the page: wait for its drawings, read what it shows, draw one frame now. */
export type StageApi = { ready(): Promise<void>; /** The same of the drawings it stands there with: a page that comes waits for these (app/whole.ts), and not for the poses its figures strike in. Absent: for all of them. */ stands?(): Promise<void>; probe(): StageProbe; draw(): void; /** How the picture was drawn last, or null where it stands (`StageScene.travels`). */ travelled?(): Travelled | null; /** Where a figure was drawn last, the moves of its own too; null for one it does not draw. A stage that cannot say leaves the numbers where they fell. */ drawnAt?(who: FigureId): DrawnAt | null; /** Where the end is of what a figure strikes with, in the scene's px, from its blow until that is at its side again; null at any other time. What it takes with a blow is there. */ endOf?(who: FigureId): Point | null; /** Calls `does` as each picture is drawn, until what comes back is called: what the page lays on a figure goes along with it there, where a page drawn first is a picture behind. `on`: how far that picture has come on its way to a part of the stage (`Shot.over`), 0 to 1, and 1 where it is on none. */ drawn?(does: (on: number) => void): () => void };
/**
 * A figure's feet as they are drawn, in the scene's px, how wide it is, how far to the right of its place it is drawn
 * (stage/director.ts `strays`), how far a blow has thrown it off that (`thrown`) and how far from it he ends who comes to
 * stand over one his blow has ended (`comes`), where a stage can say. The last two are said whole as soon as it sets out.
 */
export type DrawnAt = { readonly x: number; readonly y: number; readonly w: number; readonly strays?: number; readonly thrown?: number; readonly comes?: number };

/** How far the picture has gone along with whoever ended the fight: `x` px of the design box to the right, and drawn `nearer` times its size, from its top left corner `from`. What lies on its figures goes with it (stage/fx/FxLayer.tsx). */
export type Travelled = { readonly x: number; readonly nearer: number; readonly from: Point };

/** The stage component's props: the contract between the shell's core (which renders it) and its stage. */
export type StageProps = {
  readonly scene: StageScene;
  readonly table: StageTable;
  readonly art: ArtTable;
  readonly tokens: ShellTokens["stage"];
  readonly clock: Clock;
  /**
   * The cues as they land (their beats, never the game's events: `StageCue`), the replay's clock, and where the stage
   * says how far a blow must travel. A cue asks for a picture at the frame's end (stage/frame-end.ts), never for one of its own.
   */
  readonly replay: Pick<Replayer<GameShape>, "progress" | "setReach" | "setGoing" | "setPlaced"> & Partial<Pick<Replayer<GameShape>, "lingers">> & { subscribe(fn: (d: StageCue) => void): () => void };
  /** Read every frame. */
  readonly motion: () => MotionSetting;
  readonly labels: boolean;
  /** The design box's scale on the window: the canvas's resolution follows it. */
  readonly scale: number;
  /** The design box's form (layout/screens.ts): the canvas's resolution is capped by it (stage/resolution.ts); absent, desk. */
  readonly form?: Form;
  /** How far past the scene's sides the stage is drawn, in design px (`DesignBox.bleed`). Absent: no further. */
  readonly bleed?: { readonly left: number; readonly right: number };
  /** A frozen page: idles held at rest, so a picture is the same whenever it is taken. */
  readonly frozen: boolean;
  /** A step held at its moment of action on a frozen page (page.ts MOMENT_TAG): its moves play on the held clock. */
  readonly holding?: () => boolean;
  /**
   * The run's introduction lies over the stage. The stage is built and drawn under it, so nothing is left to make when it
   * closes, and its figures come in then (stage/driver.ts `place`).
   */
  readonly under?: boolean;
  /** The first lesson is over, and its things run off the stage: the run's first fight comes in once they have (stage/driver.ts `place`). */
  readonly clears?: boolean;
  /**
   * The fight was under way when the run was taken up again: who is in it stands there as the stage begins, and nobody
   * walks in. Regression (filmed 2026-12-23): on CONTINUE in the middle of a turn everybody came in anew, one of them
   * straight through another. Asked once, as the stage is made.
   */
  readonly stands?: () => boolean;
  /**
   * One came back to this page by UNDO, or forward again (`ShellState.jump`), and it stands finished: everyone is in their
   * place in its first picture (stage/driver.ts `place`). Null on a page a step led to.
   */
  readonly jump?: number | null;
  /** Told the stage's api once it draws, and null when it goes (or WebGL is missing and the fallback draws). */
  readonly onApi: (api: StageApi | null) => void;
  /**
   * Told who stands in their place, whenever that changes: a figure counts once it has come in (a fight's start walks
   * each in) and until it is gone. A figure's plate, intent and statuses wait for it (ui/presence.ts).
   */
  readonly onPresent: (ids: readonly FigureId[]) => void;
  /**
   * Told how far each fighter on its way from one place in the fight to another still is from it (`Director.away`), as
   * each picture is drawn and once more with none: the page takes its plate and its intent along (ui/presence.ts
   * `carryParts`). A stage that does not tell has them wait at the new place, unseen, until the figure stands there.
   */
  readonly onAway?: (away: ReadonlyMap<FigureId, Away>) => void;
};

// ---------------------------------------------------------------------------
// The table's parts the shell draws: cards, plates, intents and statuses. The game's model fills them.

export type Rarity = "starter" | "common" | "uncommon" | "rare" | "special";

export type CardFace = {
  readonly uid: number;
  readonly title: string;
  /** Rules text; `{glyph:<name>}` is drawn as the glyph, its title the tooltip. */
  readonly text: string;
  /**
   * The first thing it does, in words with its number ("Hit 5"), for a game whose cards say what they do and use no signs: it
   * is drawn the largest under the picture, its number larger still, and `text` after it, a sentence to a line ("\n"); one that begins small goes on from it ("every foe.").
   * A "\n" in it sets its number on a line of its own, for a narrow face. "" for a card with nothing to say so large. Absent, as in every other game: `text` alone, drawn as it always was.
   */
  readonly first?: string;
  /**
   * All it says, for a game whose face draws a part of it apart from its words (the points of a trick, over its picture):
   * its explanation says this (2026-12-23, as asked: held, a card told all but its number). Absent: `first` and `text`.
   */
  readonly said?: string;
  /** The sentences of `text` that would come to nothing, were it played now: they stand where they are, faint. A number the game set into one is no part of it here. */
  readonly idle?: readonly string[];
  /** What `first` says comes to nothing now (a foe keeps the hit): its number stands where it was, struck through. */
  readonly stopped?: true;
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
  /**
   * How many times it was raised, for a game whose cards are raised more than once: a "+" for each behind its name (ui/card/name.ts
   * `plusesOf`), outside of what gives way to a long one (as asked, 2026-12-24: "cards should show if they have an upgrade or
   * not. Little + next to the card title!"). Absent: one where it is `upgraded`. The frame's second line goes by `upgraded` alone.
   */
  readonly plus?: number;
  /**
   * The card's id in the game's pack, where the game gives it: its wiki page is `c:<id>` (an explanation's Wiki
   * control, a click inside it), and `GameClient.upgradesOf` reads it back. Absent, the page is the wiki file's card
   * page of the face's title, if it has one.
   */
  readonly id?: string;
  /** Its tier where the game has several (0 the card as dealt), for `GameClient.upgradesOf` to read back. */
  readonly tier?: number;
  /**
   * The card it was before a change the page is offering (an upgrade): the face marks the words that are new and a cost
   * that is not the same. Absent, as everywhere but there: nothing is marked. `inPlace`: each change is written where it
   * is, what it was and what it is now ("Deal 5 ▸ 7 damage"), on a page that shows the card once and not both. `now`: the
   * same card, whose numbers are others at this moment: each such number is drawn in the colour of more or of less (style.ts
   * `.card-now`), not marked. `of`: that card itself, where the shell read the one against the other, for a sign of the
   * game's own on its faces (the Beast's noise).
   */
  readonly was?: { readonly text: string; readonly cost: number | null; readonly first?: string; readonly inPlace?: true; readonly now?: true; readonly of?: CardFace };
  /**
   * What it gives, as rows of icons and numbers: printed where the face is too small for its text (a hand card of which
   * only a part is in sight or that is too narrow, ui/hand/NarrowFace.tsx, over its name; a fan with its names in sight,
   * `CardProps.spine`, under it), so the card is read without being lifted. Absent, its name and its picture alone stand there.
   */
  readonly marks?: readonly (readonly CardMark[])[];
  /**
   * What playing it takes besides its cost, as it stands now (health, for the energy she is short of): a mark
   * under the cost, off the name, wherever the face is drawn.
   */
  readonly also?: CardMark;
  /** What the game has pinned on this card, by the name its `CardSlots.pinned` draws it by (a bill of sale). */
  readonly pinned?: string;
};

/** One icon with its number, an icon alone, or a number or sign alone; `faint` where it would come to nothing now. */
export type CardMark = { readonly glyph?: string; readonly text?: string; readonly faint?: true };

/** A part of a card's words (`CardSlots.sides`): "Play", ": ", "Deal 6 damage." One with no name stands above the others, what the card does without being used, with `glyph` before it. */
export type CardSide = { readonly name: string; readonly mark: string; readonly text: string; readonly glyph?: string };

/** A face as the game draws it whole (`CardSlots.whole`). */
export type CardDrawn = {
  readonly face: CardFace;
  readonly w: number;
  readonly h: number;
  /** Where it stands (`hand`, `peek`, `reward`), or null for a face shown apart. */
  readonly zone: string | null;
  /** Its words are read elsewhere (the hand's look): too narrow a face for them, or one of a fan. */
  readonly narrow: boolean;
  /** How much of its width is in sight, from its left edge. */
  readonly inSight: number;
  readonly playable: boolean;
  readonly selected: boolean;
  /** Its words say what they mean when they are pointed at. */
  readonly tips: boolean;
  /** What its cost says playing it takes: the attributes go on the mark that shows the cost (page.ts `saysAttrs`). */
  readonly says: Says | null;
  /** Told once the face is drawn and its words stand whole in it at no size, or at none of `readAt` px or more. */
  readonly onCut: (() => void) | undefined;
  readonly readAt: number;
};

/** What a slot is drawn on: the page's form, and the face's width in design px. The shell always says it; a test that draws a slot by itself need not. */
export type SlotAt = { readonly form: Form; readonly w: number };

/** What a game reads a face's name and words at (`CardSlots.reads`), in design px. */
export type FaceReads = {
  readonly name: number;
  readonly words: number;
  readonly text?: string;
  readonly whole?: true;
  /** Its name as it is written there, where that is not whole: its peek and its tooltip say it whole. */
  readonly title?: string;
  /**
   * Not the least sizes but the sizes, on a phone's face too (2026-12-24, as asked: a card's words in one size on all cards
   * of a hand, and every name on one line): the words at `words`, the first thing it does at `first`, and what gives way to
   * a card with more to say is its picture, down to none. The name stands on one line at `name`; one too long for that
   * has its letters a little closer, then smaller by half a px at a time to `nameLeast` (11). Words that stand at that size not even
   * with the picture gone are drawn whole, smaller, and the card says so (`data-smaller`), as it does of a name under its least.
   */
  readonly one?: true;
  readonly first?: number;
  readonly nameLeast?: number;
  /** With `one`, for a player who has the text larger: the size of a name that its row is as high as. A larger name stands over the row, above and below, so it takes nothing from the picture. */
  readonly row?: number | undefined;
};

/** A game's own marks in the frame's slots; the shell's are drawn where a slot is absent. */
export type CardSlots = {
  readonly cost?: (face: CardFace, at?: SlotAt) => ReactNode;
  /**
   * A mark over the picture's lower right corner, for a game whose cards take no cost: the same place on every face,
   * whatever its title. `room`: how tall the picture stands inside its line, so a mark that would not stand whole in it
   * is left out; null on a spine, where the mark stands in the cost's place, the strip a fan leaves in sight. A part of
   * it marked `data-corner="left"` stands in the lower left corner.
   */
  readonly over?: (face: CardFace, room: number | null, at?: SlotAt) => ReactNode;
  readonly rarity?: (face: CardFace, at?: SlotAt) => ReactNode;
  /**
   * How much of the title bar's right end the game's rarity mark takes, in design px, at a face `w` wide: the title
   * stops short of it (ask T7-rarity-pin: a tag pinned at the face's top right stood over the end of a long name on a
   * narrow face, the shell leaving room only for its own corner). Absent: the shell's corner's room.
   */
  readonly rarityRoom?: (face: CardFace, w: number) => number;
  /** Where the number of the player's cards that one on offer works with stands on it (ui/WorksWith.tsx), for a game whose cards have something else in their upper right corner. */
  readonly works?: CSSProperties;
  /**
   * The least sizes, in design px, a desk's face `w` by `h` keeps its name and its words at, before its picture; null for a
   * face too small to be read there (2026-12-23, as asked for one game: "nothing one has to read stands under 16 px at 1728
   * wide, in the hand too"). Absent: the shell's own steps. `text`: its words as they break there, where that is not as
   * they are, or without what the mark over its picture says (`over`): a face whose picture has no room for the mark says
   * all its words. A phone keeps to its own sizes, and takes `text` where the game draws such a mark. `whole`: its name's
   * letters get smaller than that before a word of it is broken. `larger`: how many times the normal size the player has the
   * text. The shell makes the words larger by that where the picture gives them the room, but on a face whose one size the
   * game says (`FaceReads.one`): there it is for the game to say a larger one.
   */
  readonly reads?: (face: CardFace, w: number, h: number, larger: number, at?: SlotAt) => FaceReads | null;
  /** The mark a card wears for a term of the game's, by the term's id: drawn in the term's own tip, so its word and its mark are known as one. Null for a term with none. */
  readonly term?: (id: string) => ReactNode;
  /** What is pinned on a card (`CardFace.pinned`), placed by itself over a face `h` high, or over as much of a narrow one as is in sight. */
  readonly pinned?: (what: string, h: number, at?: SlotAt) => ReactNode;
  /** How far a face's words stand clear of what `pinned` draws over it, in px beside its margin: at its left, its right and its foot, and at its left where it has no picture for that to lie on (absent: as with one); undefined where it lies over none of them. `reads`: what the face has its letters at. */
  readonly clear?: (face: CardFace, w: number, h: number, at: SlotAt, reads: FaceReads | null) => readonly [left: number, right: number, foot?: number, bare?: number] | undefined;
  /** The strip across the face's foot, or null for a card with none, whose words and picture have its height; `small`: the face is as low as a finger, and it stands on the picture's corner (ui/card/Brief.tsx). */
  readonly band?: (face: CardFace, small?: boolean, at?: SlotAt) => ReactNode;
  /**
   * The kind's word at the foot of a card's picture: absent, its middle; "none", for a game no rule of which reads a
   * card's kind: it was 11 px of nothing to be read on every face (the Beast, 2026-12-23).
   */
  readonly kind?: "none";
  /**
   * The parts of a card's words, for a game whose card says more than one thing (what it does played, and laid): each is
   * drawn as a paragraph of its own (`data-side`) with its name running in before it (`data-side-name`), and the mark
   * between the two is kept unseen, so the words read as the engine says them. Null: they are one sentence after another.
   */
  readonly sides?: (text: string) => readonly CardSide[] | null;
  /**
   * All that stands on a face, drawn by the game (a ticket torn between its two uses): the shell keeps the card's element
   * with what the page reads of it, its explanation, its presses and its flight. Absent: the shell's face, with the slots.
   */
  readonly whole?: (card: CardDrawn) => ReactNode;
  /**
   * Whose ink strokes a card's frame: absent or "rarity", an uncommon or rare face in its rarity's ink over the game's
   * `--card-frame`; "game", always the game's (a card wrapper may set it, as the second game's metal frames do), the
   * rarity marked by its corner alone (ask delve T7-card-metal).
   */
  readonly frame?: "rarity" | "game";
  /**
   * The size a held card's upgrades are laid out at on a desk, in design px, for a game that offers its cards large: each
   * is drawn from there as large as the card it is of (never smaller than this), and its explanation stands beside the
   * card where a side has room, so the two are read together; the card is marked `data-held-card` meanwhile. Absent: the shell's sizes, and the place of any explanation.
   */
  readonly upgrade?: { readonly w: number; readonly h: number };
  /** On a phone each upgrade of a held card says its pluses alone: they stand under the card's name in large, and in cards that small a long name was in letters no one reads. */
  readonly upgradePlus?: true;
};

export type IntentChip = {
  readonly glyph: string;
  /** The engine's number for it (a hit's damage), or null for a chip with none. */
  readonly n: number | null;
  readonly times: number;
  /** What the number counts up to ("8/16"). The chip is lit once it is reached. */
  readonly of?: number;
  /** What it adds to something of its own: the number has a plus. */
  readonly plus?: true;
  readonly tip: string;
  /** It comes a turn after this one: its chip is dashed, as all is that is not yet. */
  readonly later?: true;
  /** How many turns off it is, where that is more than one: so many small arrows, each a turn, stand after its number. */
  readonly turns?: number;
  /** The glyph of what its `times` count up (a boss that hits once for each loud card): both are drawn from none on, "7 ×(glyph)0", and it is faint while there are none. */
  readonly per?: string;
  /** A second glyph after its number, where two things are one sign. */
  readonly ends?: string;
  /** The wiki page of what it shows where its glyph's name says none (a move that is one foe's own: the foe's `e:<id>`). */
  readonly page?: string;
  /** Nothing comes of it as the turn stands: it is drawn faint, and its tip says so. */
  readonly idle?: true;
  /** It will not come: it is gray, and a line goes through it. */
  readonly misses?: true;
  /** What becomes of the figure once it has done the rest of its row: a small arrow stands before its glyph, and it is lit. */
  readonly then?: true;
  /** Its number is what a card looked at would make of it, and not so yet. */
  readonly would?: true;
};

export type Intent = {
  readonly chips: readonly IntentChip[];
  /** Drawn as an unread stamp: the figure's intent is not seen from here. */
  readonly unread: boolean;
  /** What the stamp says, where the game has more to say than that the move is hidden. */
  readonly says?: string;
};

/**
 * A status under a figure: its glyph, its count and its tooltip. `shown`: how its count is drawn, "none" for a state on
 * or off (its glyph alone) and "adds" for a hit's bonus ("+4"; asks beast T5-status-count, T7-shaken-count); absent,
 * its count. `title`: the chip's own name, where its glyph's name is not what the count is (delve's lights lit, drawn
 * by the Lampstone's lamp: ADDENDUM 10 item 5, 2026-12-19); absent, the glyph's name. `page`: the wiki page of a state that
 * is no term (a foe's own rule: the foe's `e:<id>`); absent, the term its name or its glyph is.
 */
export type StatusChip = { readonly glyph: string; readonly n: number; readonly tip: string; readonly shown?: "none" | "adds"; readonly title?: string; readonly page?: string };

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
  /**
   * The plate's tooltip line in the game's words, under the figure's name: a foe's moves in order, what it does (ask
   * T7-plate-tip: the line was fixed at "Health N of M.", so the plate could not say what the figure's hover said).
   * Absent: its health.
   */
  readonly tip?: string;
  /**
   * A short mark at the plate's left end: a car's place in the order its cars fire ("1", "2"; ask last-train
   * T6-train-stage). Absent: none.
   */
  readonly mark?: string;
  /**
   * What the plate shows in place of its health's numbers, and how it is said ("Isopod, 1/5"): a game's creature that is
   * a power and a toughness, or a player's life total. `bar`: the health's bar stays beside it.
   * Absent: the health now over the most, and its bar.
   */
  readonly instead?: { readonly drawn: ReactNode; readonly said: string; readonly bar?: true };
  /** The figure's wiki page (a foe's `e:<id>`), where the game gives it: its explanation's Wiki control. Absent: none. */
  readonly page?: string;
  /**
   * What the turn as it is laid out now leaves the figure with: `hp`, its health then, drawn on its own bar beside what
   * it has (the owner, 2026-12-21: "they give precise combat calculations"). `glyph`: drawn in the number's place (a
   * figure that falls). `mark` stands before the number where it is a bound ("≤"), or alone where it is not known ("?",
   * `hp` null). Absent: nothing is said.
   */
  readonly after?: { readonly hp: number | null; readonly glyph?: string; readonly mark?: string };
  /**
   * Block as something the player looks at would make it (a card under the pointer), as the game draws it in
   * the shield, the Block there is on it as `VALUE`'s own number. Absent: the Block there is, and no shield for none.
   */
  readonly blockThen?: ReactNode;
  /**
   * Health it will lose by itself before it next moves (delve's Cracks), out of the `hp` it will have then: the health bar
   * draws that part striped. Absent: none.
   */
  readonly soon?: { readonly hp: number; readonly loses: number };
  /** The health in each part its bar is cut into, counted from none (delve's Lake Serpent and its coils). Absent: one bar, uncut. */
  readonly part?: number;
  /**
   * A place on its bar where something happens once its health is down to it (the Company Town's half): a line across the
   * bar there, and the game's own sign (`drawn`) standing on the line. Absent: none.
   */
  readonly notch?: { readonly hp: number; readonly drawn: ReactNode };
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
  readonly plate: Fill & { readonly frame: string; readonly trough: string; readonly back: string; readonly health: Readonly<Record<string, string>>; /** The least size, in design px, of a number on a desk's plate, chip or shield; absent, the shell's (theme/css.ts `deskSize`). */ readonly least?: number; /** The least size, in design px, a desk prints a sign's name at with Names on, a chip's or a card's. Absent: 11. */ readonly named?: number };
  /** `better`: what an upgraded card is told by, its + and the second line of its frame. Absent: the card's own ink, in which the line looked like a slip of the pen, and one could not tell it from the plain one in a full hand (players by hand, 2026-12-27). */
  readonly card: Fill & { readonly frame: string; readonly better?: string; readonly back: Fill; readonly rarity: Readonly<Record<Rarity, string>> };
  readonly stage: {
    /** The line round every figure, or null for none. */
    readonly keyline: string | null;
    readonly flash: string;
    readonly pool: string;
    readonly dark: string;
    readonly rim: string;
    readonly shade: string;
    /** The heart of the star a blow bursts in. Absent: `dark`. */
    readonly heart?: string;
  };
  /**
   * The frame's inks (`Frame`, `BarDress`, `Caption`), for a game with a frame or dress: the page round the window, the
   * window's line, the mark (the face's ring, the progress line's fill), the progress line's trough, and a caption's
   * fill and text. Absent: a game drawn as before.
   */
  readonly frame?: { readonly page: string; readonly line: string; readonly mark: string; readonly trough: string; readonly caption: Fill };
};

export type FontSet = {
  /**
   * `card`: the face a card's rules are printed in, wherever the card stands. Absent, they take the letters of what they
   * stand in, so one card has the display face in a page's button (a hand, a reward) and the body's in a deck's list.
   */
  readonly faces: Readonly<Record<"display" | "body" | "mono", string>> & { readonly card?: string };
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
  /** How the game's explanations (ui/Tip.tsx) differ from the shell's. */
  readonly tips?: {
    /** `false`: none says how the mouse holds it. */
    readonly sayHold?: false;
    /** `"beside"`: a card's word or number is explained beside the whole card, on the side towards the page's middle (`placeOff`), where it otherwise keeps clear of the word's sentence or the number alone. */
    readonly cardWord?: "beside";
    /**
     * The explanations as slips of the game's own, `wide` design px across on that page, without the shell's edge, corners
     * and shadow: the name in a band (`[data-tip-band]`), its words under it (`[data-tip-body]`). What they are made of the
     * skin's `sheet` says, for `.tip[data-slip]`; `style`: what it measures with, and the game's own pictures it needs.
     * `card`: so wide where a held card's upgrades are drawn in it, at the right of its words and not under them.
     * `text`: how much larger the player has the words (theme/text.ts `textFactor`), 1 at the normal size.
     */
    readonly slip?: (page: Pick<DesignBox, "form" | "size">, picture: (key: string) => string | null, text: number) => { readonly wide: number; readonly card?: number; readonly style?: CSSProperties };
  };
  /**
   * The game's own rules, the last of the skin's stylesheet: how its buttons, its title and its pages' turns look
   * (app/turn.ts). The title that stands before the script has them too. Colours by `var(--…)` alone.
   */
  readonly sheet?: string;
};

export type SkinSet = {
  readonly skins: readonly [Skin, ...Skin[]];
  /** The skin a page draws with: `?skin=` on the page, else the saved setting, else the first. */
  pick(fromAddress: string | null, saved: string | null): Skin;
};

/** Glyphs by name: an SVG body drawn in a 24-unit box in the current colour, and its name for a tooltip and label mode. */
export type GlyphSet = Readonly<Record<string, { readonly svg: string; readonly title: string }>>;

/**
 * A game's pictures. A final of the art run is drawn by the call its name gives (art/names.ts `callOf`): `figure("hero",
 * pose)` or `figure("enemy/<id>", pose)` for `char.<id>.<pose>`, `picture` of the name with each dot a slash for the
 * rest. The wiring check (`screen.wired`) asks the table for every final of the acts built, and fails one it draws a
 * stand-in or another picture for.
 */
export type ArtTable = {
  /** A picture's URL by key (a card's, a backdrop's), or null when the game has none yet. */
  picture(key: string): string | null;
  /** A figure's picture in a pose, or null: the stage then draws the stand-in, leaning as the pose would. */
  figure(art: string, pose: string): string | null;
  /**
   * What a figure is drawn with besides, in a pose, the lowest first: limbs its stage moves by themselves, each on a sheet of the same size
   * and place as the figure's own. The wiki, the last runs and a kept run lay them on it (ui/Foe.tsx `FoeSheets`). Absent, or empty: its picture is all of it.
   */
  over?(art: string, pose: string): readonly string[];
  /** The drawing made in code that stands in for a picture, the same for a key every time. */
  standIn(key: string): Drawn;
  /** Every painting's own very small copy (art/small.ts): it stands in a picture's place until that is here, and no drawing made in code does. Absent: the drawings do. */
  readonly small?: Small;
  /** What those drawings are made with, where that comes behind the title (app/later.ts): a frame stands bare until it is here. */
  readonly part?: Later<unknown>;
  /** The art run's id of the figure drawn as `hero` (its finals are `char.<hero>.<pose>`); absent while it has none. */
  readonly hero?: string;
  /** A figure's idle as it was painted: the sheet's size and the painted part on it (left, top, right, bottom). Absent, or null, the shell shows the sheet whole (ui/Foe.tsx). */
  painted?(art: string): Painted | null;
  /** Which way a figure's picture in a pose is painted facing: the stage draws it left for right where the scene has it face the other way (`StageFigure.faces`). Absent, or null: as painted, whichever way it faces. */
  drawnFacing?(art: string, pose: string): "left" | "right" | null;
  /** Where the middle of a figure's foot is in a pose's picture, as a share of its width, where what else reaches the ground in it would be read as the foot (a weapon brought down). Absent, or null: read off the picture (stage/drawing.ts `measure`). */
  footAt?(art: string, pose: string): number | null;
  /**
   * Where a picture has what it is of, in shares of its width and height, [x, y]: a frame of another shape than the
   * picture's cuts it so that this point stays in it, at the same share of the frame. Absent, or null: at its middle.
   */
  middle?(key: string): readonly [number, number] | null;
};

export type Painted = { readonly w: number; readonly h: number; readonly box: readonly [number, number, number, number] };

// ---------------------------------------------------------------------------
// Words, gestures, frames, facts, audio and hooks.

/**
 * A line under an intro screen's picture: the telling's own words, or a person's, said by `by` (the name the screen
 * shows over the line, as the story names them).
 */
export type IntroLine = string | { readonly by: string; readonly text: string };

/**
 * One screen of a run's introduction (BRIEF 5.24, the owner 2026-12-10: "Give me an actual intro... a couple of screens
 * for cutscenes"; asks T2-intro-pictures): a picture that carries the screen, and a line or two under it.
 */
export type IntroScreen = {
  /**
   * The art table's key of its picture (`ArtTable.picture`): a final `panel.<id>` is `panel/<id>`. Until the game has
   * the picture its stand-in is drawn, and the page's facts say so (page.ts `GamePageFacts.intro`).
   */
  readonly picture: string;
  /** The words under the picture, in order. */
  readonly lines: readonly IntroLine[];
  /** The painting's own shape, width over height, where it is not the plate's (1672 by 941): its frame takes it, and none of the painting is cut. */
  readonly aspect?: number;
};

/** What a game that draws its introduction's screens itself (`Intro.draw`) is handed: the screen, and the controls, each to be stood whole. */
export type IntroDrawn = {
  readonly screen: IntroScreen;
  readonly box: DesignBox;
  readonly level: MotionLevel;
  /** SKIP, with the Rules control beside it in a game that gives its terms. */
  readonly skip: ReactNode;
  /** Which of the screens this is, as a row of dots. */
  readonly dots: ReactNode;
  /** CONTINUE, which holds the focus. */
  readonly go: ReactNode;
  /**
   * True: he was on this screen before the script came, which goes on with it as it stood: a game that asks how long a screen
   * has been seen before a press goes on from it has its answer. Regression (filmed on a phone, 2026-12-25): a press on CONTINUE
   * made just as the script came did nothing, for by the game's own count the painting he had read had only just come.
   */
  readonly stood?: boolean;
};

/**
 * A run's introduction (L109, the owner 2026-12-06: "The game needs an intro"; "The player needs to understand"),
 * which the shell draws over the run's first page when a new run starts. Either one page of words (`lines`), pressed
 * to go on, or screens drawn one at a time (`screens`), each a picture with its lines under it, with one control to go
 * on and one to skip the rest. `who` and `doing` are what a newcomer should be able to say after reading it, in the
 * game's own words, never shown.
 */
export type Intro = {
  /** Who the player is. */
  readonly who: string;
  /** What the player is doing, and why. */
  readonly doing: string;
  /**
   * On a phone, the height in design px of a bar the game draws over the introduction (a run bar on screen at every
   * point of a run, as one game's): the shell stands the introduction under it (app/Intro.tsx `PhoneScreen`).
   * Absent: none, the introduction from the box's top.
   */
  readonly phoneBar?: number;
  /** The same on the desk (app/Intro.tsx `introLayout`): the height in design px of the bar the game draws over the introduction. Absent: none. */
  readonly bar?: number;
  /**
   * The game's own drawing of a pictured screen, over the whole box, with the shell's controls stood where it likes
   * (`IntroDrawn`). A press anywhere, the keys and the focus go on as ever. Absent: the shell's page.
   */
  readonly draw?: (drawn: IntroDrawn) => ReactNode;
  /**
   * How the page under an introduction that covers it is painted while he reads (app/Under.tsx). Absent: in strips from its
   * foot up, which suits a page of wide rows. `left`: in upright strips from its left edge, which suits cards side by side.
   */
  readonly paintedFrom?: "left";
} & (
  | {
      /** The page's words, a short paragraph each. */
      readonly lines: readonly string[];
      readonly screens?: never;
    }
  | {
      /** The screens, in the order they are drawn. */
      readonly screens: readonly [IntroScreen, ...IntroScreen[]];
      readonly lines?: never;
    }
);

/** An intro's screens: its own, or its one page of words as one screen with no picture. */
export function introScreens(intro: Intro): readonly { readonly picture: string | null; readonly lines: readonly IntroLine[]; readonly aspect?: number }[] {
  return intro.screens ?? [{ picture: null, lines: intro.lines }];
}

/** A line's words and who says them (null: the telling's own). */
export const introLine = (l: IntroLine): { readonly by: string | null; readonly text: string } => (typeof l === "string" ? { by: null, text: l } : { by: l.by, text: l.text });

/**
 * What a page's facts say of the introduction drawn at its screen `at` (page.ts `IntroFacts`): what it says, and for
 * screens, every screen as declared, the one drawn, and whether its picture is a stand-in: the art table has none under
 * its key, nor a drawing on the painting of that name (a painting with a person drawn again on it, 2026-12-22). An intro
 * of one page of words says what it always said.
 */
export function introFacts(intro: Intro, at: number, art: Pick<ArtTable, "picture" | "standIn">): IntroFacts {
  const says = { who: intro.who, doing: intro.doing };
  if (intro.screens === undefined) return says;
  const drawn = Math.max(0, Math.min(intro.screens.length - 1, at));
  const key = intro.screens[drawn]!.picture;
  return { ...says, screens: intro.screens.map((s) => ({ picture: s.picture, lines: s.lines.map(introLine) })), at: drawn, standIn: !filesOf(art, key).some((u) => art.picture(key) !== null || loadsFinal(u, key.replaceAll("/", "."))) };
}

export type GameWords = {
  /** The run's introduction, when the game has one. */
  readonly intro?: Intro;
  readonly title: string;
  /** The hook in one sentence, under the title. */
  readonly hook: string | null;
  /** The drawers' names, for their buttons' tooltips and titles. */
  readonly drawers: Readonly<Record<string, string>>;
  /** A keyword of rules text and what it means: its tooltip. A game that gives `terms` has its words marked by them instead. */
  readonly keywords: Readonly<Record<string, string>>;
  /**
   * The game's terms (the YARD kit's design 2.1): its `wiki/terms.ts`, imported by its client and handed in here, with
   * the names of its things (`GameTerms.names`, registry.ts `thingNames`) so a term's word inside a name is not marked.
   * Given, every sentence the shell draws marks its terms by them (ui/Words.tsx: `[data-term]`, a popout of the term's
   * name and `short`, a page of its own in the game's wiki panel), and the wiki panel, its Rules control and its ask box
   * are drawn. Absent: `keywords` mark card text as before, and nothing else changes. A built client has the terms' words
   * alone (node/terms.ts): what a page says of a term is read from the wiki file.
   */
  readonly terms?: GameTerms;
  /**
   * The plate's shield (ui/plate/Plate.tsx): the game's word for Block and its tooltip's line (ask T7-plate-guard: delve's
   * is Guard on every screen). Absent: "Block", "Taken off a hit before health." `foe`: the line on a foe's plate, where
   * its Block goes at another time than yours.
   */
  readonly block?: { readonly word: string; readonly line: string; readonly foe?: string };
  /**
   * What each kind of card means, by the kind's word as a face shows it ("Skill"): the tooltip of a face's kind tag (ask
   * T7-kind-tip: it said the card's name again under the kind). A kind with no line draws its tag with no tooltip.
   */
  readonly kinds?: Readonly<Record<string, string>>;
  /**
   * What the hard setting does, said when the title's Hard is pointed at (ask T7-hard-healing: the shell said "less healing" for a
   * game whose rests heal the same on both). Absent: "Harder fights and less healing."
   */
  readonly hard?: string;
  /** What the regular setting is beside it, said when Regular is pointed at. Absent: "Easier fights. Good for a first run." */
  readonly regular?: string;
  /**
   * A line of the game's own under each way to begin on its title, where it has something true and short to say. Absent: it is its
   * word alone.
   */
  readonly starts?: { readonly regular?: string; readonly hard?: string; readonly tutorial?: string };
  /**
   * What the last fight's own page says of a run that is won and of one that is lost, large, before any other page opens
   * (app/Decided.tsx; docs/yard/shell/ends.md): five words at the most, to be said aloud, in the game's voice. Absent: "You
   * won." and "You lost." `null` for one its page says in a way of its own.
   */
  readonly over?: { readonly won?: string | null; readonly lost?: string | null };
  /** What a turn of a fight is called where the game's pages have their own word for it ("day"): UNDO says "Back to day 3", its list and a kept run "Day 2". Absent: "turn". */
  readonly turn?: string;
  /** How a kept run writes what money was left, where that is no sum to the player: a time of day. Absent: the number. */
  readonly purse?: (gold: number, act: number) => string;
  /** What is done to a card that gets better, where the game has its own word for it ("underlined"): over the better one, beside a card one holds, stands "Once underlined". Absent: "upgraded". */
  readonly upgraded?: string;
  /** What his cards are called, where the game has its own word for them ("keys"): the number on an offer says "5 of your 14 keys". Absent: "cards". */
  readonly cards?: string;
  /**
   * What the game takes from elsewhere, credited part by part (packages/protocol credits.ts; asks G5-shell-credits,
   * T1-credits; B5.26-licence): drawn on the shell's credits page, reached from the title and the settings, and on the
   * wiki's. Made from the game's data: its story's sources (the bible's `credits/` strings), its beds, its pictures'.
   * Absent or empty: no credits page.
   */
  readonly credits?: Credits;
};

export type Gestures<G extends GameShape> = (legal: Legal<G>, obs: ObsOf<G>) => Gesture;

export type FrameSource<G extends GameShape> = {
  /**
   * States built from the game's examples, which need no player: what the graphics loop draws before anyone plays.
   * `variant`: the variant the page plays (`?variant=`, the graphics loop's `--variant`), whose states these are; null
   * or absent, the default's.
   */
  scripted(variant?: string | null): readonly FrameRecord[];
  /** The tags a recorded frame may carry (the mechanic contract's frameTags); empty until a player plays the game. */
  readonly vocabulary: readonly string[];
  /** Moves the page to a frame's moment past its save (a drawer open, a cursor), as its tags say. */
  place(tags: readonly string[], send: Send<G>): void;
};

export type FactsTable<G extends GameShape> = {
  /** Words at rest a page of each kind may show; the fight's is the owner's, from the targets, and not the game's. */
  readonly budgets: Readonly<Partial<Record<Exclude<PageKind, "fight">, number>>>;
  /**
   * The words that name this game's turn clock, which no fight at rest shows (gfx/facts.ts `wordsProblems`). Absent:
   * `heat`, the first game's clock, as the reader held every game to before. A game whose Heat is no clock (a colour of mana,
   * say; ask T6-heat-word) names its own clock's words here, or none.
   */
  readonly clockWords?: readonly string[];
  /** Every number the screen may show, by the field its `data-value-of` names, as the engine says it. */
  truth(obs: ObsOf<G>): Readonly<Record<string, number>>;
  paid?(field: string, log: Log<EventOf<G>>): number | undefined;
  /** The card zones a pending choice must leave drawn and uncovered. */
  readonly reach: readonly string[];
  /** The pending choice's name, or null: what `body[data-pending]` says. */
  pending(obs: ObsOf<G>): string | null;
  /**
   * Who the fight's picture shows doing what (L78, the owner 2026-12-04: "the characters will need to change their
   * positions relative to what they're doing ... it should still make sense"), from the step's declared cast: who
   * acts, on whom, who stands by, each by the name the screen gives them. Null off a fight; absent for a game that
   * declares no cast.
   */
  staging?(obs: ObsOf<G>): Staging | null;
  /** On a fight, each figure as the state holds it (page.ts `FigureFacts`), from the observation and never from the views. */
  figures?(obs: ObsOf<G>): readonly FigureFacts[];
  /**
   * The scenes the run plays now (page.ts `SceneFacts`), from the observation and never from the views: a game whose
   * run plays scenes as it comes to a row of its map states them, and `screen.scene-shown` holds that the page draws
   * each one. Empty or absent: none plays.
   */
  scenes?(obs: ObsOf<G>): readonly SceneFacts[];
  /**
   * Where each thing a claim of the page's names (page.ts `Says`: a card by `card:<uid>`, a built thing by the game's
   * id) is, as the state holds it: "hand", "discard", "block:5", "beside". From the observation and never from the views:
   * a page that says a thing stays or leaves is held to it before and after the action it says it of (the generated
   * sweep, node/sweep.tsx). Absent: no claim of what stays or leaves can be read, and the sweep counts each as unread.
   */
  where?(obs: ObsOf<G>): Readonly<Record<string, string>>;
};

/** A fight's cast as the step declares it, by display name. */
export type Staging = {
  /** Who acts now: the figure in the light. */
  readonly actor: string;
  /** Whom it acts on; empty when it acts on nobody yet. */
  readonly on: readonly string[];
  /** Who stands in the picture and not in the fight. */
  readonly by: readonly string[];
};

/**
 * The first shape of a game's sound table: a sound's name by beat and a bed's by kind of page, with no way to make
 * either, so the shell cannot play it. A client that gives it is heard as giving no table (`audio.heard` says so); it
 * gives a `GameAudio` instead.
 */
export type AudioTable = {
  readonly beds: Readonly<Partial<Record<PageKind, string>>>;
  sound(beat: Beat): string | null;
};

/** Where the run stands, as a bed is chosen by it: its act (null before a run) and whether the fight is a boss's. */
export type BedAt = {
  readonly act: number | null;
  readonly boss: boolean;
  /** Which boss it is, by the game's own key for it, for a game with more than one at a depth: absent for none. */
  readonly who?: string;
  /** How far on the boss's fight is, for a game whose music follows it: the game's own count, absent for none. */
  readonly part?: number;
};

/** The bus a sound plays on: the table's effects, or the interface's. Beds play on the music bus. */
export type SoundBus = "effects" | "ui";

/**
 * A sound, drawn in the page by the game's own synth: each take (`variant`) is drawn into an offline context's
 * destination, `ms` long at 48 kHz, then levelled to its bus's peak and `level` dB, or to the momentary ceiling under
 * that peak, whichever is lower, as the shared renderer levels it for the audio report. Takes play in turn.
 */
export type AudioSound = {
  readonly bus: SoundBus;
  readonly variants: number;
  readonly ms: number;
  /** dB added to the bus's peak: a frequent tick, below zero, sits under a heavy blow. */
  readonly level: number;
  draw(ctx: BaseAudioContext, variant: number): void;
};

/**
 * A bed, looped under a page: a built track (each file a format of it, the first the browser can play is played), or a
 * loop drawn in the page, `seconds` long. A drawn loop is drawn once and kept; a `draw` with much to lay may do it over
 * several tasks, so that the page never stops for it. With `tail`, it is drawn that much longer and what runs past its
 * end is laid over its start, so a note let go at the end rings on into the next round and the loop has no join. `rate`:
 * the sample rate it is drawn and kept at (absent, 48 kHz): a dark sound needs less. `layerOf`: the loop, as long as this
 * one, that it is a layer of: it joins that one in step, wherever it stands. `enters`: a layer with a beginning that is to
 * be heard (a boss's own part, the last page's tune) starts at it, on the next multiple of so many seconds of the loop it
 * lies on, half a second on at the soonest, and not while a sound wants to be alone (`SoundAsk.alone`). `begins`: where in
 * itself a tune may begin, s: at the first of them the first time it is wanted, at the next one each time after, and round
 * again, so that a fight's music heard twenty times an evening does not always open with the same bars. Absent: at its start.
 * `bus`: "effects" for a bed that is no music (a train's wheels, rain): the player's volume for the sounds moves it, and the
 * one for the music does not. It stands down under a blow as the music does. `level`: how much louder or softer than it is
 * made it stands beside the game's other beds, dB. `live`: the page has it play itself into `to` from `at` on instead of a
 * loop of it, note by note as the game goes; what comes back is called with when it is to be still. `draw` stays what the tools hear.
 * `meanwhile`: another bed, a short piece of this one that is drawn in a moment, which is heard until this one is drawn.
 */
export type AudioBed = { readonly bus?: "effects"; readonly level?: number } & (
  | { readonly files: readonly string[]; /** Wanted again, it goes on where it was left, and does not begin again. */ readonly goesOn?: true; /** Over a ground, it goes on under the next page until a tune of that page's own is there. Absent: it goes as its page does. */ readonly stays?: true; /** For a small file that is heard early: what has the line before it. Once this resolves and all the page shows is here, it comes beside what is only fetched ahead. Absent: once the page waits for no picture at all. */ readonly after?: () => Promise<unknown> }
  | { readonly seconds: number; readonly tail?: number; readonly rate?: number; readonly layerOf?: string; readonly enters?: number; readonly begins?: readonly number[]; readonly meanwhile?: string; live?(ctx: BaseAudioContext, to: AudioNode, at: number): (until: number) => void; draw(ctx: BaseAudioContext): void | Promise<void> }
);

/** How the shell mixes a game's sound. A part left out is the first game's (audio/mix.ts `MIX`). */
export type AudioMix = {
  /** Each sound bus's sample peak, dBFS. */
  readonly busPeak?: Readonly<Record<SoundBus, number>>;
  /** The momentary loudness ceiling under a sound's peak, dB. */
  readonly momentaryUnderPeak?: number;
  /** The output's ceiling, dBTP: the limiter's threshold. */
  readonly truePeak?: number;
  /** Each bus's gain, dB, before the player's volume. */
  readonly gain?: Partial<Readonly<Record<"master" | "music" | "effects" | "ui", number>>>;
  /** How long one bed fades into the next, ms. */
  readonly crossfadeMs?: number;
  /** How long a bed takes to come up, ms, where the next page's is to be heard sooner than the last one's is gone. Absent: `crossfadeMs`. */
  readonly riseMs?: number;
  /** How far a page's ground sinks while a tune plays over it (`GameAudio.bed`), dB. Absent: not at all. */
  readonly groundUnder?: number;
  /** What sounds when a replay is skipped or overtaken by the next action rings out whole; absent, it dies away within about a second. What is yet to begin is never heard. */
  readonly ringOn?: boolean;
  /**
   * How far the beds give way to a heavy blow, dB, and to a lighter one by what it takes, coming back within a second. It
   * holds for a blow none of whose sounds asks for a dip of its own (`SoundAsk.dip`; one of 0 asks for none). Absent: 6;
   * 0: never.
   */
  readonly giveWay?: number;
  /** How many of one sound may play over each other, at any pitch: with one more the oldest dies away. Absent: 6. */
  readonly voices?: number;
};

/** How a page's tunes are heard where she stands (`GameAudio.heard`): nothing under `from` Hz nor over `to` Hz, and `gain` dB beside their own level. */
export type HeardAs = { readonly from: number; readonly to: number; readonly gain: number };

/**
 * What a pointer, a finger or a key does to a thing on the page (`GameAudio.touch`). `down`: a control goes down, said of
 * every one that takes a press: under a mouse as its button does, with a finger or a key as it is pressed, before `press`.
 */
export type Touch = "over" | "down" | "press" | "lift" | "back" | "refused";
/**
 * The thing it does it to. `id`: a control's action key, or its name where it has none (page.ts `data-control`); a card's
 * uid, with the `zone` it lies in; the name of a thing that is neither and answers the pointer (`data-touched`), which is
 * only ever come to ("over").
 */
export type Touched = { readonly kind: "control" | "card" | "thing"; readonly id: string; readonly zone?: string };

/** The page's beds in the game's own hand, for a game that plays some of its sounds itself (`GameAudio.bedHand`). */
export type BedHand = {
  /** They give way under a sound of its own, as `SoundAsk.dip` has them do: so many dB, `after` ms from now, for `ms` (absent: 120), and back by themselves. */
  sink(dB: number, after?: number, ms?: number): void;
  /** They are over, whatever plays gone within `over` ms, and not begun again for as long as the page asks for them. Any other begins as ever. */
  end(over: number): void;
  /** They are not over after all, for what ended them was taken back: they begin again. */
  again(): void;
  /** A sound of the page's own, at no step and no press: what is heard from behind a door on a page left standing. */
  play(a: SoundAsk): void;
  /** Whether the player has the music on: the sound, and a volume above nothing. A game that fetches its own (audio/songs.ts) fetches none else. */
  music(): boolean;
};

/**
 * What a game gives the shell to be heard (asks G5-shell-plays, G5-shell-audio-shape): its sounds and beds, its mix,
 * and the rules that choose them. A cue of an event plays the sound `event` names for the event's own values; where it
 * names none, each of the cue's beats plays the sound `beat` names. A page plays the bed `bed` names for its kind and
 * for where the run stands (`at`). No sound starts before the player's first press, and none at Instant or in a skip.
 */
export type GameAudio<G extends GameShape = GameShape> = {
  readonly sounds: Readonly<Record<string, AudioSound>>;
  readonly beds: Readonly<Record<string, AudioBed>>;
  readonly mix?: AudioMix;
  /** The sound an engine event plays, by the event's own values; null for none. */
  event?(e: EventOf<G>): string | null;
  /** The sound a beat plays; null for none. */
  beat?(b: Beat): string | null;
  /**
   * Where the run stands, read off the observation the page is drawn from; absent, no act and no boss. `model`: the
   * page's own, for one that still shows what the run has left: an act's closing, over the next act's first page. Absent
   * where no page asks (the wiki's).
   */
  at?(obs: ObsOf<G>, model?: ModelOf<G>): BedAt;
  /**
   * The bed under a page; null for none; a list plays together (the sea, and the music over it). The first is the page's
   * ground: the last page's plays on until it is there, so no page falls silent. The others are its tunes: they leave
   * with their page, and a drawn one begins at its beginning, once those before it are gone.
   */
  bed(page: PageKind, at: BedAt): string | readonly string[] | null;
  /**
   * How the page's tunes are heard there: out of a small radio, through a wall; null for as they were made. A tune that
   * goes on from page to page goes on where it is and only opens or closes, within half a second; the page's ground and
   * its sounds are heard as ever. Absent: every page hears them as they were made.
   */
  heard?(page: PageKind, at: BedAt): HeardAs | null;
  /**
   * The drawn beds the pages ahead will want from here: drawn beforehand, one at a time, once the page's own play, so a
   * boss's music is there as he is. In a game that has file beds too they come after the pictures of the pages ahead, as
   * `fetches` do, since a `draw` may fetch a file. Absent: each is drawn as it is wanted.
   */
  soon?(page: PageKind, at: BedAt): readonly string[];
  /**
   * The file beds whose files the page fetches before they are wanted, one at a time: once its own are heard and wholly
   * here and none of the pictures of the pages ahead is still to come, so a fight's music is there as the fight is. Asked
   * before a run too. Absent: each file comes as its bed is wanted, after the page's pictures.
   */
  fetches?(page: PageKind, at: BedAt): readonly string[];
  /**
   * The sound the page makes as it turns from one kind to another, and what the page then shows of the run (null with none
   * open); null for none. `model`: the page's own, for one that lays its things out one after another and is heard at each:
   * a list, each `after` its own moment.
   */
  page?(from: PageKind, to: PageKind, obs: ObsOf<G> | null, model: ModelOf<G> | null): SoundAsk | readonly SoundAsk[] | null;
  /**
   * The sound as what lies over the page turns, by its name (`Views.over`'s, or `intro:` and the introduction's screen);
   * null for nothing over it. `model`: the page's own, as `page` has it.
   */
  over?(from: string | null, to: string | null, obs: ObsOf<G> | null, model: ModelOf<G> | null): SoundAsk | readonly SoundAsk[] | null;
  /**
   * The sound of a change of the page that no cue tells and no page turns with, by its model before and after: a control
   * of the game's own going back to its place as a turn's replay settles. Null for none, as nearly every change is.
   */
  model?(from: ModelOf<G>, to: ModelOf<G>): SoundAsk | readonly SoundAsk[] | null;
  /**
   * How far the page's beds stand down for now, dB, read off the page as it is drawn at every change of it; 0 for not at
   * all. The quiet after a last blow lasts until the page says 0 again, and a blow meanwhile takes them no higher.
   */
  hush?(page: PageKind, obs: ObsOf<G> | null, model: ModelOf<G> | null): number;
  /** Whether the page's beds are heard through a wall, their low part alone, read off the page as `hush` is: a fight's music from outside its door. Absent: never. */
  muffled?(page: PageKind, obs: ObsOf<G> | null): boolean;
  /**
   * The sound of the player's own hand on the page; null for none. `over`: the mouse, or the keys' focus, comes to a thing
   * that can be pressed, once for each and never while a replay plays. `press`: a control pressed. `lift`: a card of the
   * hand picked up, by a press or a drag. `back`: put back, or let go over nothing. `refused`: a control or a card pressed
   * that takes no press now, or a card let go where it cannot go. What an action then does is heard by its cues.
   */
  touch?(what: Touch, on: Touched): SoundAsk | null;
  /** A blow of the game's own, heard as a volume is let go in the settings. Absent: what `beat` names for one of 8. */
  readonly blow?: SoundAsk;
  /**
   * The far sounds, which nobody asks for (an owl, a drip): one each `every` ms, from the one to the other, off the page's
   * kind, where the run stands and what the page shows of it; null for none there. It waits while a replay plays or anything else is heard, and there
   * is none on a hidden page. All of a game's far sounds come through here, so no two fall together.
   */
  readonly far?: { readonly every: readonly [number, number]; sound(page: PageKind, at: BedAt, obs: ObsOf<G> | null): SoundAsk | null };
  /** Given once, as the game's sound is installed, to a game whose own board says when the beds give way or are over. */
  bedHand?(hand: BedHand): void;
  /**
   * Given once, as the game's sound is installed, to a game with something to be heard that no cue, page or touch asks
   * for: a thing of the place, now and then, by itself. What it is given plays a sound of the table; nothing before the
   * player's first press nor while the page is hidden. `now`: the page that is up, the place it is in (`at`), and whether
   * a replay plays on it.
   */
  byItself?(play: (a: SoundAsk) => void, now: () => { readonly page: PageKind; readonly at: BedAt; readonly busy: boolean }): void;
  /**
   * Makes the page's audio context, asleep until the first press, and draws the interface's sounds, the page's drawn beds
   * and then every other sound before that press, once the page waits for none of its pictures, so that press neither stalls
   * nor waits. Every game has it; `false`: all is made and drawn from the first press on.
   */
  readonly early?: boolean;
  /**
   * How many drawn beds are held past their page, the one that plays among them; what is wanted, plays or is named by
   * `soon` is held whatever this says. Each is its whole length in memory. Absent: five. (Asked for so by a game's lead, 2026-12-23.)
   */
  readonly loopsKept?: number;
  /**
   * When a file bed's file is fetched. "unlock" (absent): every file bed's element is made and loaded on the press that
   * unlocks sound, so each may start later outside a press (iOS), and the browser fetches every bed then. "wanted": a
   * bed's element is made when its bed is first wanted and kept for its next time, so a page fetches only the beds it has
   * played; a bed iOS refuses outside a press starts on the next press.
   */
  readonly loads?: "unlock" | "wanted";
};

/** Whether a client's table is one the shell can play (a `GameAudio`), not the first shape. */
export const playable = <G extends GameShape>(a: GameAudio<G> | AudioTable | null): a is GameAudio<G> => a !== null && "sounds" in a && typeof (a as { bed?: unknown }).bed === "function";

type At = readonly [x: number, y: number];
/**
 * `hand` among a game's hooks, for a page that no selector reaches (a canvas, a window of its own): what a hand does next
 * for `key`, a press or a drag, in the page's pixels, asked again after each until the run moves. Null: there is no way by hand.
 */
export type HandHook = (key: ActionKey) => HandMove | null | Promise<HandMove | null>;
export type HandMove = { readonly press: At } | { readonly drag: readonly [from: At, to: At] };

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
  /** The game's sound, or null: a page with none plays nothing. */
  readonly audio: GameAudio<G> | AudioTable | null;
  readonly hooks: GameHooks<G> | null;
  /** The window its pages stand in (`Frame`); absent for a game drawn on the page's ground. */
  readonly frame?: Frame;
  /**
   * The design boxes its pages are laid out for, the first that fits the window drawn (layout/screens.ts `boxOf`);
   * absent means `["desk"]`, and the game is drawn as it always was. A game that lists `"phone"` branches on `box.form`
   * in every view, its stage, its frame's window and its layout functions.
   */
  readonly forms?: readonly Form[];
  /**
   * Whether its pages fill a window wider than the desk box's shape (layout/screens.ts `boxFor`): the box is then as wide
   * as the window, up to `WIDEST` design px, and every view, its stage and its frame's window lay out to `box.size.w`
   * (`fx` and `between()` stop at 1440). Absent: the box stops at 1440 by 900 and stands in the middle, as it always did.
   */
  readonly fillsWindow?: boolean;
  /** One of the engine's `starts` that the page opens on where its address names none: a trial, whose keys lie apart (`storageKey`). */
  readonly opensOn?: string;
  /**
   * How wide the box of its title and of the page before a run may be, in design px, where their picture goes on past
   * `WIDEST` (a screen of 21 by 9 is 2150). Absent: as wide as every other page of it.
   */
  readonly titleFills?: number;
  /**
   * Whether its pages draw their scenery out to the window's edges, a phone's and those in a tall desk window: the box then says what lies past it
   * (`DesignBox.bleed`) and does not clip. Absent: the box is clipped, and the page's ground stands round it.
   */
  readonly bleeds?: boolean;
  /**
   * How long a control that moves the game on stands in the open before it takes a press, in ms (ui/settle.ts): a click
   * meant for what stood there before goes nowhere. Absent: it takes one at once, as it always did. By form, where only
   * one needs it: under a thumb the page's buttons stand in one corner, page after page.
   */
  readonly settleMs?: number | Partial<Record<Form, number>>;
  /**
   * How long one page takes to give way to the next, in ms at Normal (app/turn.ts, which says how the game's own sheet draws
   * it). Absent: a plain fade of the page that goes off the one that comes, a short one where only a panel or a drawer over
   * the page comes or goes. `false`: every page comes by a cut, as it did. A function: by both ends' names, a page's kind
   * ("title", "newRun", "run", "fight"), a service's own ("service:shop"), either with its part ("reward:trophy", `Route`),
   * or what lies over the page ("intro", "over:scene", "drawer:deck"); null for a cut, undefined for the shell's.
   */
  readonly turn?: false | ((from: string, to: string) => { readonly ms: number } | null | undefined);
  /**
   * What the page he goes to cannot be seen without, asked before it is drawn: by the page's name as `turn` has it (`run`,
   * `fight`, `reward`, `service:shop`, `intro`, `over:scene`: the topmost of what comes), and what the run shows there. The
   * addresses of its pictures, the most important first: those that are here cost nothing, the others are fetched in that
   * order before anything else, a few at a time. A promise for what the game fetches in a way of its own; both may stand in
   * one list. Null where nothing is missed. The page he goes from stands until all of it is here, for five seconds at the
   * most (app/turn.ts).
   *
   * A page waits for the pictures it shows by itself, once it is drawn (app/whole.ts). This is for what cannot be read off
   * it: what is painted into a canvas or stands in a sheet, an opening that begins to play, and which of them comes first.
   * Absent: every page is drawn at once, and waits for what it shows.
   *
   * `at`: the page's model, which stands where there is no `obs` too (a scene over the title, after a reload), and the box
   * the page is drawn in, whose form says which size of a picture it takes; null before the first page stands.
   */
  readonly needs?: (page: string, obs: ObsOf<G> | null, at: { readonly model: ModelOf<G>; readonly box: DesignBox | null }) => Needs;
  /**
   * The files of script a run's first page cannot do without that no import of the page's own script brings: a table that is a
   * script of its own in a frame, a worker that has to answer before anything stands. By the addresses `?worker&url` gives,
   * the most important first: `() => import("./page.ts").then(({ pageUrl }) => [pageUrl])`. The build asks it once
   * (node/first-files.ts), and the page never. They are fetched while the title stands, behind the page's own script, and the
   * button he presses there counts them. Absent: the page fetches such a file as it comes to it.
   */
  readonly firstFiles?: () => Promise<readonly string[]>;
  /**
   * A run that begins in a fight comes to it as the way over the map comes to any other (`Engine.begins`): its foes come in
   * and its cards are dealt once the page is seen. Absent: they stand there, but after the lesson of a game that has `coached`.
   */
  readonly comesIn?: boolean;
  /**
   * How the cards of the hand move where the page only says where they stand (ui/hand/moves.ts; ui/hand/way.ts `HAND_MOVES`): those that
   * stay glide to their new places (`glide`), the one shown large grows out of its place and goes back into it (`grows`,
   * `back`), all in ms at Normal, and the cards beside it go aside, so that each shows as much of itself as before (`way` is
   * how much of that they do: 0 in a hand that has them go aside by itself). A card played
   * goes to where it acts in `plays`, and on to its pile (`waits`, `strikes`: where it is until its blow lands, and as it does). One an undo brings back glides home in `undone` from where it lay,
   * or out of the pile it had gone to, and is heard as a card put back is. 0 for none of it. Absent: the shell's. `false`: each stands where
   * the page puts it at once, and a card played flies only by a `card` beat of the game's.
   */
  readonly handMoves?: false | Partial<HandMoves>;
  /**
   * How long a number that a step changes takes to count to what it is (ui/numbers.ts; `COUNTS`): `each` ms for every one,
   * `most` in all, at Normal. It is every whole number marked `data-value-of`. Absent: the shell's. `false`: each stands
   * as it is at once.
   */
  readonly counts?: false | Partial<Counts>;
  /**
   * The game's own numbers over a figure: how long one stands, where, and its picture (stage/fx/numbers.ts). Absent: the
   * shell's, which rise from the plate and are gone after `POP_MS`.
   */
  readonly numbers?: NumberLook;
  /** The game's own picture of a status gained, in place of the shell's stamp (stage/fx/numbers.ts). */
  readonly stamps?: StampLook;
  /** What there is to read in the game beside its rules (a comic, a log), listed in the menu with them. */
  readonly reads?: () => readonly { readonly title: string; readonly line: string; readonly go: () => void }[];
  /**
   * The rules that runs won on Hard add to it, one at a time, in their order (session/harder.ts; the owner, 2026-12-26). The
   * shell keeps which are open, calls the level Hard +1, Hard +2 and so on, lets him go down and up (`HardSteps` in ui/Harder.tsx),
   * begins his runs on Hard under the last one's tuning, and says the rules on the title, in the run, as one opens and in the
   * wiki. Such runs count as the game's own. A tuning the page's address names goes before it.
   */
  readonly harder?: readonly HardRule[];
  /**
   * Where a run stands and what beat it, in the game's words, for the runs the shell remembers (session/past.ts; the
   * new-run page, the endings, the marks of his last runs): off the newest observation, and `end`, the step that ended
   * the run, on its last. Absent: a run is remembered by its result alone.
   */
  readonly runSaid?: (obs: ObsOf<G>, end: Committed<G> | null) => RunSaid;
  /**
   * What the game calls by another name now, by the name it had: a browser and a kept run remember in words what beat a run
   * and which fights were in it, and say it as it is called today.
   */
  readonly renamed?: Readonly<Record<string, string>>;
  /**
   * Where a run stands, in a few words ("Act 1, stop 3, 41 health"), for the title to say under CONTINUE: the shell's own
   * title, and a game's by `GoingOn.at` (app/going-on.ts). Absent: the place of `runSaid`, else its act and stop, and his
   * health.
   */
  readonly goesOn?: (obs: ObsOf<G>) => string;
  /**
   * A card or a thing on offer has the number of the player's cards it works with, by what stands on them (ui/WorksWith.tsx; which
   * words count is the game's to say, packages/wiki registry.ts `GameTerms.kinds`, `goes`). An answer of the game's own is asked
   * instead of the words, for one whose verbs know what they make and what they count; `beside`: what counts with his cards at this
   * moment, where that is not simply all he keeps (what he wears and not what is in his bag, and whoever goes along with him).
   * "own": the game draws all of it itself.
   */
  readonly worksWith?: "own" | (OwnAnswer & { readonly beside?: (obs: ObsOf<G>) => readonly Beside[] });
  /**
   * The game's own picture for the page of a phone held upright (app/Upright.tsx), in the room its words leave there: by its
   * art keys, `ground` filling that room and `figure` on it, its feet on the ground picture's row `stands` (a share of its
   * height; absent, on the room's foot); or one wide `picture` by its address, `wide` times as wide as it is high, of which
   * the part between the shares `keeps` of its width is always whole on the page; or a scene, laid by `--room-w` and
   * `--room-h`, the room's width and height. Absent, the page is the game's name alone. The page stands before the script
   * too (app/early.ts `upright`), with a scene where rules alone lay it (`early`).
   */
  readonly cover?:
    | { readonly ground: string; readonly figure?: string; readonly stands?: number }
    | { readonly picture: string; readonly wide: number; readonly keeps: readonly [from: number, to: number] }
    | { readonly scene: ComponentType; readonly early?: true };
  /**
   * The screens the story has shown on this device since the introduction, in the story's order, by the new-run page's
   * model: THE STORY draws them after the introduction's own (as asked, 2026-12-23). Absent, or none yet: the
   * introduction alone. Read for an introduction of screens (`Intro.screens`).
   */
  readonly storySince?: (model: ModelOf<G>) => readonly IntroScreen[];
  /**
   * The addresses (`ArtTable`) of the pictures the player meets next, nearest first, by what the run shows now (null
   * before one): the scene after this one, the cards of the starter, then of the offers, then the foes of this act, and
   * at the end every other picture of the game. The shell fetches them behind the page, one at a time (art/ahead.ts);
   * one that is here, and a null, is passed over. Absent: `plainOrder`'s, by the game's wiki.
   */
  readonly nextPictures?: (obs: ObsOf<G> | null) => readonly (string | null)[];
  /** How large the page is sent the game's pictures, by the names they have in the art run (art/sent.ts), over what every game sends (`SENT`). The build makes the copies. */
  readonly sent?: SentTable;
  /**
   * The first fight's guide (the YARD kit's design 2.5; wiki/Tutorial.tsx): a few steps, each a few words beside
   * the thing to touch, moving on when the player does it. For a game with no other lesson it is the Tutorial (`guided`).
   * Absent: no guide.
   */
  readonly tutorial?: readonly TutorialStep<G>[];
  /**
   * The Tutorial as small boards of the game's own (app/Boards.tsx), each one thing to do, said in one sentence and done
   * by doing it. SKIP ends them at any moment. Nothing in them is saved or counted. Absent: no lesson.
   */
  readonly boards?: readonly LessonBoard<G>[];
  /**
   * The Tutorial as a lesson (lesson/play.ts): a few steps on the game's own board, one thing to do and one sentence each,
   * Skip always there; a run waits under it. For a fight that a few words beside it (`tutorial`) do not teach. Absent: none.
   */
  readonly lesson?: Lesson<G>;
  /**
   * The Tutorial on the real fight page (wiki/Coached.tsx): a few steps, each done by doing it. Absent: no lesson.
   */
  readonly coached?: Coached<G>;
  /**
   * The Tutorial as one whole fight, laid over a run as it waits (app/store.ts `openTutorial`): played through beside the guide's words
   * (`tutorial`), or a lesson the game draws itself. `begins`: the fight, the same for everybody; absent, the first of a run on Regular
   * with a seed that never changes. `msg`: what the game's slice is told as it opens. `own`: the game draws the words and the way out
   * itself (`store.leaveTutorial`), and may go from one position to the next (`store.tutorialOn`). A game with a guide and no other
   * lesson has one without this field.
   */
  readonly guided?: { readonly begins?: () => StateOf<G>; readonly msg?: MsgOf<G>; readonly own?: true };
  /** What the in-game wiki draws with the game's own parts (`WikiParts`); absent, its pages are words alone. */
  readonly wiki?: WikiParts<G>;
  /**
   * "Why did I lose?" on the page of a lost run (the owner, 2026-12-24; docs/yard/shell/looking-back.md): a worker of the
   * game's own, made anew each time, that plays the lost fight again. Its script is fetched when the button is pressed. A
   * game on core writes the worker in three lines over packages/lookback. The engine needs `marks` and `opening`: they say
   * where a fight begins. Absent: no button, and the save keeps no fight.
   */
  readonly lookback?: () => Worker;
  /**
   * The page of a run its player kept (kept/; docs/yard/shell/kept-runs.md). `map`: which way an act goes on its map there, on a
   * desk, as on the game's own: up where this says nothing; a phone's goes across, from the right for "back". `look`: what a state of the run shows, for a
   * game whose observation is its own; without it that page has its fights and no more, and a game on packages/core needs none.
   * `tells` and `own`: a game that writes its runs down itself, for a run that `RunLook` has no words for, and the part of its script
   * that draws the page of one, fetched as the first is opened; `map`, `look` and `stop` are not asked then.
   * `stop`: for a run that travels on no map of stops, what the stop he stands at is, by what he does there (`key`) or as he comes
   * to it (null); null where that says nothing of it. `answers`: whether a step answers somebody, which is told though it changed no number.
   * `out`: for a game that leaves cards of the deck out of a fight, which of them, by `uid`, were in none as the run ended, and the word they stand under in its list.
   */
  readonly kept?: { readonly map?: "up" | "down" | "back"; readonly look?: (obs: ObsOf<G>) => RunLook | null; readonly tells?: KeptTells<G>; readonly own?: Later<KeptOwn>; readonly stop?: (obs: ObsOf<G>, key: ActionKey | null) => StopSaid | null; readonly answers?: (obs: ObsOf<G>, key: ActionKey) => boolean; readonly out?: { readonly says: string; readonly of: (obs: ObsOf<G>) => readonly number[] } };
  /**
   * A card's upgrades, each the face it becomes, in order: one for a game with one level, each tier above the card's
   * for a game with several, read from the game's own pack so each face is the engine's (the owner, LN528: "right
   * clicking on a card selection should show upgrades"; the kit's GRAMMAR.md rule 7). `face` is the card as drawn
   * (its `id` and `tier` where the game gives them), `model` the page's model now. [] for a card at its top: its held
   * explanation says "No further upgrade.". Null where the game cannot say for this face: it says nothing. Absent: no
   * card shows upgrades.
   */
  readonly upgradesOf?: (face: CardFace, model: ModelOf<G>) => readonly CardFace[] | null;
  /** "own": the game shows by a film of its own which card got better. Absent: the shell does, over whatever page comes (ui/Better.tsx). */
  readonly better?: "own";
  /**
   * How the shared look at the draw pile (ui/Sort.tsx, which the shell draws whenever the chassis's engine waits on one)
   * reads the game's observation, what it says and how its cards are dressed: absent, the game's observation is the
   * chassis's, the line is the shell's, and its cards are drawn in the shell's plain faces under the game's card frame.
   * `"own"`: the game's page draws its looks itself, and the shell draws no panel over them.
   */
  readonly sort?: SortParts<G> | "own";
  /**
   * Where a moment stood, in the player's words, for UNDO to say where it leads ("Back to The Bum Steer: before Trust
   * him."): a turn of a fight, or a stop by its name, which goes into that sentence as it is. Absent: as the chassis's
   * observation has it (session/stood.ts), a stop by its name on the map; one held inside the game's is found by
   * `sort.observation`, without which the way back's list is one line, "Now".
   */
  readonly stood?: (obs: ObsOf<G>) => Stood | null;
  /** The glyph of each kind of stop, as on the game's map: the signs of the way back's lines (session/lines.ts); a game whose signs change with the act hands them to `stoodAt` in its own `stood`. Absent: the glyph named as the kind is, where there is one. */
  readonly stopGlyphs?: () => Readonly<Record<string, string>>;
  /**
   * The way back's list (ui/WayBack.tsx). By form, in design px: how wide it is, how high a line of it at the least, and how
   * much of the page's top it leaves free; its look and its lines' are the game's sheet's (`[data-region="way-back"]`).
   * `Line`: a line as the game draws it, all that stands in it in place of its sign and its words, which stay its spoken
   * name. What is absent is the shell's.
   */
  readonly wayBack?: Partial<Readonly<Record<"desk" | "phone", { readonly wide: number; readonly tall: number; readonly top?: number }>>> & { readonly Line?: ComponentType<WayLine<G>> };
};

/**
 * A game's own telling of a run (`GameClient.kept`), while it is played: `begins` on its first page, or on the page a build finds
 * it on that nothing was told before; `step` is each action's, in order, with the log it wrote, and gives the telling with it.
 * A telling is data alone, never changed in place: every moment that UNDO goes back to holds its own, and it lies in the run's
 * save, where the next build of the game goes on from it. So a field that is added to it may be missing in one an older build
 * began. `story` is what lies in the browser once the run is kept (kept/story.ts `KeptStory.own`): it names whole all that it
 * names, for a later build of the game draws it, which may not know the card any more.
 */
export type KeptTells<G extends GameShape = GameShape, T = unknown> = {
  begins(first: ObsOf<G>): T;
  step(told: T, key: ActionKey, before: ObsOf<G>, after: ObsOf<G>, log: Log<EventOf<G>>): T;
  story(told: T, last: ObsOf<G>): unknown;
};
/**
 * `Page` draws such a story, whoever wrote it, in the room under the head of the shell's page (kept/Kept.tsx), which has the
 * run's difficulty, how it ended and when, the other kept runs, the file, Delete and the way out.
 */
export type KeptOwn = { readonly Page: ComponentType<KeptOwnProps> };
/** `note`: what the page has to say of a run that is not told whole, or null. */
export type KeptOwnProps = { readonly story: unknown; readonly won: boolean; readonly room: Size; readonly phone: boolean; readonly note: string | null };

/** What a game that draws the lines of the way back is handed for each: the line, the page it leads to, and the step that was taken from there, by its key (null: none was yet). */
export type WayLine<G extends GameShape = GameShape> = { readonly line: Line; readonly obs: ObsOf<G>; readonly step: string | null };

/** Where a look sends a card she does not keep: the word on its switch, the word once it is marked, and the place in a sentence. */
export type LetGo = { readonly word: string; readonly marked: string; readonly place: string };

export type SortMarks = { readonly attrs: Readonly<Record<`data-${string}`, string | number>>; readonly says: string };

/** What a game says of the shared look (`GameClient.sort`). */
export type SortParts<G extends GameShape = GameShape> = {
  /**
   * The chassis's observation inside the game's, for a game whose observation wraps it (one that holds the pack's as a
   * field): the look is read off it. Absent, the game's observation is the chassis's.
   */
  observation?(obs: ObsOf<G>): unknown;
  /** A card the look shows, as the game draws it in hand. */
  face?(card: SortCardView, obs: ObsOf<G> | null): CardFace;
  /** What is to be seen on a card of the look besides its face (what the element round it carries), and the sentence that says why; null for one like any other. */
  marks?(card: SortCardView, obs: ObsOf<G> | null): SortMarks | null;
  /** Where a card she does not keep goes, for a game that does not discard it: one place, or by the look its observation shows. Absent, the discard pile (ui/sort.ts `LET_GO`). */
  readonly letGo?: LetGo | ((obs: ObsOf<G> | null) => LetGo);
  /**
   * The look's one line, for a game whose draw does not take the kept cards first (one whose card's draw takes from
   * under them, so they wait for the next hand). Absent, the shell's (ui/sort.ts `sortLine`).
   */
  line?(choice: SortChoice, obs: ObsOf<G> | null): string;
  /** What the pointer reads on that line, for a game whose line names the choice alone. */
  lineTip?(choice: SortChoice, obs: ObsOf<G> | null): string;
};

/** What the guide reads to know a step's moment and whether it is done (`TutorialStep`). */
export type TutorialSeen<G extends GameShape = GameShape> = {
  readonly model: ModelOf<G>;
  readonly obs: ObsOf<G> | null;
  readonly page: PageKind;
  /** The last step the player took on this fight's page (its action and what it did), or null before one. */
  readonly step: Committed<G> | null;
  /** The input in use (app/input.ts): a step's words name its gesture ("Tap", not "Click"). */
  readonly input: "mouse" | "touch" | "keys";
};

/**
 * One step of the guide beside the Tutorial's fight (`GameClient.tutorial`): data and small predicates over what the shell knows.
 * `says`: a few words a person would say, by `seen.input` where the gesture differs ("Drag a card onto a slot." /
 * "Tap a card, then a slot."). `at`: what it points at, a selector of the game's own page attributes, or what gives one
 * where its words ask for one thing or another as the fight stands; the first element it names that is drawn (a step
 * whose thing is not drawn waits unshown). `clear`: what else its words speak about, a
 * selector of all of it (the things of "click a thing", their numbers too): the words never stand on it. `when`:
 * whether this is its moment (absent: always); a step not done waits for it, and the steps after it wait too. `done`:
 * whether the player has done it, read as the fight is drawn and after every step they take.
 */
export type TutorialStep<G extends GameShape = GameShape> = {
  readonly id: string;
  says(seen: TutorialSeen<G>): string;
  /** Who says it, for a game whose guide is spoken by someone in it: the name stands before the words. Absent, no one. */
  readonly by?: string;
  readonly at: string | ((seen: TutorialSeen<G>) => string);
  readonly clear?: string;
  when?(seen: TutorialSeen<G>): boolean;
  done(seen: TutorialSeen<G>): boolean;
};

/**
 * How a game's Tutorial is played: the kit's lesson (`lesson`), small boards of its own (`boards`), steps on its fight page
 * (`coached`), or one whole fight (`guided`, which the guide's words alone make too). Null for a game with none. Two of the
 * first three would lie over one page.
 */
export function lessonOf<G extends GameShape>(game: Pick<GameClient<G>, "lesson" | "boards" | "coached" | "guided" | "tutorial">): "lesson" | "boards" | "coached" | "guided" | null {
  const has = (["lesson", "boards", "coached"] as const).filter((k) => game[k] !== undefined);
  if (has.length > 1) throw new Error(`a game has one first lesson, and this one has ${has.join(" and ")}`);
  return has[0] ?? (game.guided !== undefined || (game.tutorial ?? []).length > 0 ? "guided" : null);
}

/** The most words a step of the lesson says. */
export const LESSON_WORDS = 8;
/** After this many wrong tries a step shows its move (`BoardSeen.shown`, `CoachedStep.puzzle`). */
export const LESSON_TRIES = 2;

/** What a step of the lesson reads to say what to touch. */
export type BoardSeen<G extends GameShape = GameShape> = {
  readonly model: ModelOf<G>;
  readonly obs: ObsOf<G> | null;
  readonly input: "mouse" | "touch" | "keys";
  /** It was tried wrong `LESSON_TRIES` times: the whole move is shown. */
  readonly shown: boolean;
};

/**
 * One step of the lesson (`GameClient.boards`). `start`: the board it opens on, a name of the engine's `starts`. `says`:
 * what to do, one sentence or two of at most `LESSON_WORDS` words, by the input in use and, where the thing takes two moves,
 * by how far he is (`seen`); what it said stands while a try plays. `at`: what is ringed now, each a
 * selector of the game's own page attributes. `came`: what a step the player took came to: true, the thing was done and
 * the next board opens; false, a wrong try, and the same board opens again; null, no try yet (a card laid). `done`: as the
 * replay of a right try is told, how long (ms at Normal) after this cue that is seen, and null for a cue that does not show
 * it: the step's mark fills then, and the next board opens on that, with nothing left to wait for. Absent: at the replay's end.
 */
export type LessonBoard<G extends GameShape = GameShape> = {
  readonly start: string;
  says(input: BoardSeen<G>["input"], seen: BoardSeen<G>): string;
  at(seen: BoardSeen<G>): readonly string[];
  came(step: Committed<G>): boolean | null;
  done?(cue: Delivered<EventOf<G>>): number | null;
};

/**
 * A lesson (`GameClient.coached`): positions the game stands up, played on its own fight page by its own engine. It keeps
 * nothing of what is played in it, and his run waits as it stood.
 */
export type Coached<G extends GameShape = GameShape> = { readonly steps: readonly CoachedStep<G>[]; readonly end?: CoachedEnd };

/**
 * What a lesson done ends on (the coordinator, 2026-12-23: "let it be a moment"): drawn over the picture's window, with
 * one sentence, until a press or `ms` later; then his run begins. `picture`: the art key it draws, fetched ahead.
 */
export type CoachedEnd = { readonly says: string; readonly ms: number; readonly picture: string; readonly View: ComponentType<{ readonly w: number; readonly h: number }> };

/**
 * One step of a lesson: one thing to do, one sentence (`says`, at most eight words), and what it points at (`at`),
 * as a guide's step has them. It is read with the page at rest. `begins`: the position it opens on where the
 * one he comes with does not serve (`serves`); the first step has one. `comes`: how the first one's is come to, as a run's
 * first fight is (`Engine.begins`): its foes come in and its cards are dealt before a word is said (as asked, 2026-12-25).
 * `done`: whether he has done it. `missed`: whether it can no longer be done from here; the page then goes back to where
 * the step began. `from`: the observation it began on. `puzzle`: what it points at is shown only after `LESSON_TRIES`
 * wrong tries.
 */
export type CoachedStep<G extends GameShape = GameShape> = {
  readonly id: string;
  says(seen: TutorialSeen<G>): string;
  readonly at: string | ((seen: TutorialSeen<G>) => string);
  readonly begins?: () => StateOf<G>;
  readonly comes?: () => ReturnType<NonNullable<Engine<G>["begins"]>>;
  serves?(seen: TutorialSeen<G>): boolean;
  done(seen: TutorialSeen<G>, from: ObsOf<G>): boolean;
  missed(seen: TutorialSeen<G>, from: ObsOf<G>): boolean;
  readonly puzzle?: true;
};

export type { WhyState };

/** The game's parts the in-game wiki draws with (`GameClient.wiki`). */
export type WikiParts<G extends GameShape = GameShape> = {
  /** A card's face by its id (the wiki's page `c:<id>`), as the game draws it: a term's "Makes it" and "Reads it" and a card's page show it small; null for none. */
  cardFace?(id: string): CardFace | null;
  /**
   * A card's picture as its face wears it, `w` cells by `h`, for the built wiki of a game whose client draws its cards in
   * code: each cell's ink ("#rrggbb"), row by row from the top. Or a picture taken in the game itself: what an SVG of that
   * size has in it (`image`). Absent, or null for a card, the wiki shows its face's glyph.
   */
  cardPicture?(id: string, w: number, h: number): { readonly w: number; readonly h: number; readonly pixels: readonly string[] } | { readonly w: number; readonly h: number; readonly image: string } | null;
  /** The fight's state for a refused action's Why: the hand's names, the table, in the game's words; null for none. */
  why?(model: ModelOf<G>): WhyState | null;
  /**
   * The page of one of the game's things by the title its tooltip opens with ("Money: 30", "Flatcar 3: free"), null for
   * none. Asked last: where the anchor names no page, no term and no card, and its title is no term whole (ui/Tip.tsx
   * `pageOfOpen`), so a tooltip the shell draws from the game's words (a bar item, a stop, an intent) needs no page of its own.
   */
  thingPage?(title: string): string | null;
  /**
   * The signs of each move of a foe by its id, as the game's fight draws them: a glyph of the game's set and the number
   * beside it ("" for none), by the move's name. The foe's page draws them before the line that opens with that name
   * ("Swing: 6 damage."). Absent, or none for a move, the line is words alone. `hard`: the numbers are Hard's.
   */
  foeSigns?(id: string, hard?: boolean): readonly { readonly of: string; readonly signs: readonly { readonly glyph: string; readonly n: string }[] }[];
  /**
   * The signs the fight draws over a foe now for what it does next, by its uid, each with its sentence; null for none. The
   * wiki's file is made of them as every fight is played (packages/wiki/src/made/turns.ts), so a row of its table of turns
   * says what stands over the foe's head; and with the wiki open over a fight the frame asks it for the turn that stands.
   */
  meant?(obs: ObsOf<G>, foe: number): readonly Meant[] | null;
  /**
   * A line at the head of the panel's own page that asks something of the game, on the title too: a press sends `msg` to its
   * slice and shuts the panel (a lesson shown again).
   */
  readonly front?: { readonly title: string; readonly says: string; readonly msg: MsgOf<G> };
  /**
   * A name as the game letters it: at the head of a row, of a page, and over a part of one. The panel says the name to a
   * screen reader itself, so what this draws is seen alone. Absent: the panel's own letters.
   */
  lettered?(name: string, at: "row" | "page" | "part"): ReactNode;
  /**
   * The foes' pictures for their pages where the game's stage builds its figures (cinema/still.ts): the figure the player
   * meets, and each foe's key in them, by its id. Absent, or where no 3D is drawn, a page shows the foe's painted idle.
   * With no `stills` the key names a picture of its own: the foe cut out close, where his idle has air round it.
   */
  readonly foes?: { readonly stills?: Stills; key(enemy: string): string };
  /** The panel's own page as the game draws it, in place of the list of its words (`WikiIndex`). Its script may come as the panel opens (app/later.ts). */
  readonly index?: ComponentType<WikiIndex>;
  /** Asked as the player comes near the control that opens the panel, and once the title has stood a while (main.tsx): the game fetches what it draws the panel with. */
  readonly near?: () => void;
  /**
   * A page as the game draws it: `sign` stands before its name, in place of the shell's picture, and `body` in place of its
   * lines, its questions and links as ever under it, or, `whole`, nothing of the shell's but the name; null for the
   * shell's own. `hard`: the numbers are Hard's.
   */
  page?(page: AskPage, hard: boolean): { readonly sign?: ReactNode; readonly body?: ReactNode; readonly whole?: true } | null;
  /** The wiki every game is to have, in this game's dress, which comes with it (`later(async () => (await import("./skin-wiki.tsx")).DRESS)`). Absent: the panel at the side, until this game's own pages are whole. */
  readonly frame?: Later<WikiFrame>;
};

/**
 * What a game brings to the wiki's frame (wiki/frame/): the frame is the same in every game, and this is its dress. A game
 * that gives one has the frame in place of the panel at the side, and its build writes `wiki/entries.json`, which fills it
 * (packages/wiki/src/entries.ts). Its cards, its signs and its pictures are the ones its pages draw.
 *
 * The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
 * every game wiki." And of the first of two designs, which this follows: "yeah, solid".
 */
export type WikiFrame = {
  /** Its sheet: the frame's own properties on `.wk` (`--w-leaf`, `--w-hot`, …; wiki/frame/css.ts has them all), and what this game draws otherwise, each rule under `.wk`. */
  readonly css?: string;
  /** What a foe has its eye on, drawn (ids of the file's `aims`): beside its rule on its page. */
  readonly Eyes?: ComponentType<{ readonly aims: readonly string[] }>;
  /** A card as it lies once it is played, beside the card on its page: a carriage in its train. Null for a card that leaves nothing. */
  readonly Placed?: ComponentType<{ readonly card: string }>;
  /** Pages (`t:caboose`) of what stands large on every page of a fight and says by itself what it is: lit, and given no name. */
  readonly bare?: readonly string[];
  /** The card as the game's pages draw it, where that is more than the shell's: one that asks for its picture as it is first shown. */
  readonly Card?: ComponentType<{ readonly face: CardFace; readonly w: number; readonly h: number; readonly read: true; readonly tips: false; readonly textLeast: number; readonly nameLeast: number; readonly wordsFirst: true; readonly kindWord: boolean }>;
  /** How wide a strip its pages leave free at their right, px: where the corner's signs stand in a column there, one under another, and not in a row beside the search. */
  readonly right?: Readonly<Record<"desk" | "phone", number>>;
  /** A picture as the game draws it itself, by an entry's address or a key of its own. `otherwise`: what the frame has for it. */
  readonly Pic?: ComponentType<PicLook & { readonly otherwise: ReactNode }>;
};

/** What a game's own front of the panel is handed (`WikiParts.index`): each page is opened by its id (wiki/store.ts `openWiki`). */
export type WikiIndex = {
  /** The foes that have stood in front of the player on this device, as pages (`e:<foe>`). */
  readonly stood: ReadonlySet<string>;
  /** The least a control of the panel is high. */
  readonly tap: number;
};

// ---------------------------------------------------------------------------
// The frame (ask T6-video-bar; the third game's screen dressed as a video its hero hosts). One rule says which part is
// whose: what a screen check must read (a number, a word at rest, a control, a line said over the fight, the window a
// stage or a scene stands in) is the shell's part or is declared to it here; pure dress (a picture, a colour, a shape,
// a line, a control's own drawing) is the skin's and the client's to draw as they like.

/**
 * One item of dress on the run bar (ui/RunBar.tsx `DressBar`): a glyph, a number and one short word ("214 watching"),
 * neither a resource nor a control. Its word is drawn at rest and counts toward the page's words at rest. Its number is
 * the engine's where it counts something in the run's state (`field`: the engine's field it shows, page.ts
 * `data-value-of`, held to `FactsTable.truth`), and a joke's own where it counts nothing.
 */
export type DressItem = {
  readonly glyph: string;
  readonly n: number;
  readonly word: string;
  readonly field?: string;
  /** What pointing at it says, as a bar item's tooltip does (ask T7-dress-tips); it is still never a control. */
  readonly tip?: { readonly title: string; readonly line: string };
  /** It is not drawn now and keeps its room, so that what stands beside it is where it was when it is. */
  readonly waits?: true;
};

/**
 * A line of parts under the run bar, each filled by its share of the run done, 0 to 1 (the third game's Route: one part
 * an act), with one word before it. It fires nothing: no part of it is pressed, dragged or focused.
 */
export type ProgressLine = { readonly word: string; readonly parts: readonly number[] };

/** What a game dresses its run bar with: a picture at its left (an art key: the host's face), dress items, a progress line under it. */
export type BarDress = {
  readonly face?: string;
  readonly items: readonly DressItem[];
  readonly progress?: ProgressLine;
};

/** A line said over the stage, as a video's caption (ui/Caption.tsx): who says it, and the line, at most `CAPTION_WORDS` words. */
export type Caption = { readonly by: string; readonly text: string };

/**
 * The window a fight's stage and a scene's picture stand in, on a page round it (the third game's player window). The
 * shell draws the page and the window's line in the skin's frame inks (`ShellTokens.frame`), clips the stage to the
 * window and draws the run's introduction in it; a game lays its pages out inside it. Absent: no frame, as before.
 */
export type Frame = {
  /** The window in the design box at its size. */
  window(box: DesignBox): Rect;
  /** The radius of its corners, in design px. */
  readonly radius: number;
};

/** A game's index writes `export default defineGame<MyShape>({ ... })`: the shape is checked where it is written. */
export const defineGame = <G extends GameShape>(client: GameClient<G>): GameClient<G> => client;
