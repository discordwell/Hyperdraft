// Saves (SPEC §3.5): one localStorage slot, written synchronously with every
// accepted step and every undo, holding the state as plain data with its
// schema and content hash. A save of an older schema this build reads (core
// migrateSave) is read as this build's; any other save from another build is
// refused on load, and its profile is still read, so a new build keeps the
// player's history.
//
// A save names its variant (BUILD.md V1; the named tunings of BRIEF 5.11) and
// its content hash is that variant's, so it loads under no other: a page that
// names a variant (`?variant=`) refuses a save of another one with a sentence
// the title shows, never a crash. A save of a variant the game has retired
// (Game.retired) continues on the game as it is.

import type { CardUid, Game, GameState, SentTo, TuningName } from "@yard/core";
import type { RecorderState } from "@yard/protocol";
import type { Tale } from "../../../../shell/src/kept/story.ts";
import { taleIn } from "../../../../shell/src/kept/story.ts";
import type { Delta } from "../../../../shell/src/session/delta.ts";
import { SCHEMA, contentHash, continueRetired, gameForRun, migrateSave, tuningOf } from "@yard/core";
import type { JournalEntry } from "./journal.ts";
import type { LeftSlot } from "./keys.ts";
import { SAVE_KEY, SETTINGS_KEY, STORAGE_PREFIX, isLeft } from "./keys.ts";
import type { Eve } from "./eve.ts";
import type { ClientProfile } from "./profile.ts";
import { NEW_CLIENT_PROFILE, parseProfile } from "./profile.ts";
import type { RunEnd } from "./past.ts";
import { savedEnd } from "./past.ts";
import type { CaseReceipt } from "./receipt.ts";
import type { TextSize } from "../theme/text.ts";
import { textSizeOf } from "../theme/text.ts";
import type { Speed } from "../timeline/durations.ts";

export { SAVE_KEY, SETTINGS_KEY, STORAGE_PREFIX } from "./keys.ts";

export type KeyValueStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

/** The cards lying in the spend slots, in the order they were laid, each with how many keys he had pressed before it, and the steps some were put on. */
export type Laid = { readonly turn: number; readonly cards: readonly { readonly uid: CardUid; readonly after: number }[]; readonly sent: SentTo };

export type Envelope = {
  readonly v: 1;
  readonly schema: number;
  readonly contentHash: string;
  readonly state: GameState;
  readonly journal: readonly JournalEntry[];
  readonly profile: ClientProfile;
  readonly receipt: CaseReceipt | null;
  /**
   * The run's record so far (BRIEF 5.13, @yard/protocol RunRecorder); "off" in a save by a build that recorded nothing
   * while RECORD RUNS was off; absent in a save from before the record.
   */
  readonly rec?: RecorderState | "off";
  /** The record is for this browser alone, and nothing more of the run is sent: RECORD RUNS was off as it began, or has been since (session.ts `stayHome`). */
  readonly home?: true;
  /** The variant the run plays (core variant.ts; its state's `run.tuning`, spelled out); absent in a save from before it: the default. */
  readonly variant?: TuningName;
  /** What the run's end did to the player's count (past.ts), once it is counted, so its page says it again after a reload. */
  readonly end?: RunEnd;
  /** The casebook's lines he has looked at (found.ts); absent before he first opens it. */
  readonly read?: readonly string[];
  /** Of a run that is lost and can be gone back into (undo.ts): his profile as it was before it ended. */
  readonly unlost?: ClientProfile;
  /** Of a run that stands at a case its day began of itself, with nothing done in it yet (eve.ts). */
  readonly eve?: Eve;
  /** How many of its last steps go back (undo.ts). A save from before 2026-12-26 has none of it on REGULAR, nor on HARD where nothing went back. */
  readonly back?: number;
  /** What lies in his spend slots (app/store.ts), absent when nothing does. */
  readonly laid?: Laid;
  /** The run's story so far (the shell's kept/tale.ts), each step told by the build that played it; and as it was before the first of the steps that go back, told by that one. */
  readonly tale?: Tale;
  readonly was?: Delta;
  /** Never written: the record as an earlier build kept it, which this one could not replay. */
  readonly older?: RecorderState;
};

export type SaveLoad =
  | { readonly kind: "none"; readonly profile: ClientProfile }
  | { readonly kind: "ok"; readonly envelope: Envelope }
  /** "This save is from another build." The profile is kept. */
  | { readonly kind: "stale"; readonly profile: ClientProfile }
  /** A run of another variant than the page plays (BUILD.md V1): kept in the slot, not loaded. The profile is kept. */
  | { readonly kind: "otherVariant"; readonly profile: ClientProfile; readonly saved: TuningName; readonly page: TuningName; readonly envelope: Envelope };

/** The profile a load carries, whichever way it went. */
export function profileOf(l: SaveLoad): ClientProfile {
  return l.kind === "ok" ? l.envelope.profile : l.profile;
}

/** The run a new run would overwrite in the slot: a loaded save's, or one of another variant's (it is not loaded, but it is there). */
export function slotEnvelope(l: SaveLoad): Envelope | null {
  return l.kind === "ok" || l.kind === "otherVariant" ? l.envelope : null;
}

const hashes = new WeakMap<Game, string>();

/** The running content's hash, computed once per game. */
export function hashOf(game: Game): string {
  let h = hashes.get(game);
  if (h === undefined) {
    h = contentHash(game.content);
    hashes.set(game, h);
  }
  return h;
}

/** `game` is the game the run plays (core gameForRun): the save carries its content hash and names its variant. */
export function envelopeOf(game: Game, state: GameState, journal: readonly JournalEntry[], profile: ClientProfile, receipt: CaseReceipt | null, rec: RecorderState | "off" | null = null, end: RunEnd | null = null, read: readonly string[] = [], unlost: ClientProfile | null = null, eve: Eve | null = null, back: number | undefined = undefined, home = false, laid: Laid | null = null, story: Pick<Envelope, "tale" | "was"> = {}): Envelope {
  const variant = tuningOf(game);
  return { v: 1, schema: SCHEMA, contentHash: hashOf(game), state, journal, profile, receipt, ...(rec === null ? {} : { rec }), ...(variant === null ? {} : { variant }), ...(end === null ? {} : { end }), ...(read.length === 0 ? {} : { read }), ...(unlost === null ? {} : { unlost }), ...(eve === null ? {} : { eve }), ...(back === undefined ? {} : { back }), ...(home ? { home: true as const } : {}), ...(laid === null ? {} : { laid }), ...story };
}

/** Writes the slot. Returns the error text when storage throws; the game keeps playing either way. */
export function writeSave(store: KeyValueStore, env: Envelope | LeftSlot): string | null {
  const write = (it: object): string | null => {
    try {
      store.setItem(SAVE_KEY, JSON.stringify(it));
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : String(e);
    }
  };
  // Without room for all of it the run's story gives way: the run being played goes before it.
  return write(env) === null ? null : write({ ...env, tale: undefined, was: undefined });
}

/** The game a saved state plays (core gameForRun), or null when this build does not have its variant. */
function savedGame(game: Game, state: GameState): Game | null {
  try {
    return gameForRun(game, state.run);
  } catch {
    return null;
  }
}

/**
 * The slot as this page may load it. `page` is the variant the page plays when its address or build names one: a save
 * of another variant is then refused as `otherVariant`. With none named, a save loads under its own variant.
 */
export function readSave(store: KeyValueStore, game: Game, page: TuningName | null = null): SaveLoad {
  let raw: string | null;
  try {
    raw = store.getItem(SAVE_KEY);
  } catch {
    return { kind: "none", profile: NEW_CLIENT_PROFILE };
  }
  if (raw === null) return { kind: "none", profile: NEW_CLIENT_PROFILE };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { kind: "stale", profile: NEW_CLIENT_PROFILE };
  }
  if (typeof parsed !== "object" || parsed === null) return { kind: "stale", profile: NEW_CLIENT_PROFILE };
  const env = parsed as Partial<Envelope>;
  const profile = parseProfile(env.profile);
  if (isLeft(parsed)) return { kind: "none", profile };
  if (env.v !== 1 || env.state === undefined || typeof env.state !== "object" || env.state === null) return { kind: "stale", profile };
  // A save of an older schema this build can read is read as this build's (core migrateSave; X4 gave cards a tier).
  let state: GameState;
  try {
    state = migrateSave(env.state);
  } catch {
    return { kind: "stale", profile };
  }
  // A save of a tuning the game no longer has continues on the game as it is (core continueRetired; the first game's
  // loose and extra loose, folded into one tuning, 2026-12-08, BRIEF 5.19), after its schema is read as this build's.
  // Its record was kept on the old content and could not replay on this one, so it is not carried on: the session
  // records from here only what it can replay.
  // What UNDO needs is (undo.ts): where the run done over on this one comes out as saved, all that went back goes back.
  const end = savedEnd(state.run.difficulty, env.end);
  const undo = { ...(end === null ? {} : { end }), ...(env.unlost === undefined ? {} : { unlost: parseProfile(env.unlost) }), ...(Number.isInteger(env.back) && env.back! >= 0 ? { back: Math.min(env.back!, env.journal?.length ?? 0) } : {}), ...(env.laid === undefined ? {} : { laid: env.laid }) };
  const tale = taleIn(env.tale), story = tale === null ? {} : { tale, ...(env.was === undefined ? {} : { was: env.was }) };
  const played = savedGame(game, state);
  const own = played !== null && env.contentHash === hashOf(played);
  const moved = own || env.contentHash !== state.contentHash ? null : continueRetired(game, state);
  if (moved !== null) {
    const now = tuningOf(gameForRun(game, moved.run));
    return { kind: "ok", envelope: { v: 1, schema: SCHEMA, contentHash: moved.contentHash, state: moved, journal: env.journal ?? [], profile, receipt: env.receipt ?? null, ...(now === null ? {} : { variant: now }), ...savedRead(env.read), ...undo, ...story, ...(env.rec === "off" ? { rec: "off" as const } : env.rec === undefined ? {} : { older: env.rec }) } };
  }
  const variant = played === null ? null : tuningOf(played);
  // The envelope's name and the state's must agree: a save that says one variant and plays another is not this build's.
  if (!own || (env.variant !== undefined && env.variant !== variant)) return { kind: "stale", profile };
  const envelope: Envelope = { v: 1, schema: SCHEMA, contentHash: env.contentHash, state, journal: env.journal ?? [], profile, receipt: env.receipt ?? null, ...(env.rec === undefined ? {} : { rec: env.rec }), ...(env.home === true ? { home: true as const } : {}), ...(variant === null ? {} : { variant }), ...savedRead(env.read), ...undo, ...story, ...(env.eve === undefined ? {} : { eve: env.eve }) };
  if (page !== null && variant !== null && variant !== page) return { kind: "otherVariant", profile, saved: variant, page, envelope };
  return { kind: "ok", envelope };
}

/** The casebook's lines looked at, as a save has them. */
const savedRead = (raw: unknown): { readonly read?: readonly string[] } => (Array.isArray(raw) ? { read: raw.filter((t): t is string => typeof t === "string") } : {});

/** The browser's localStorage, or null when the browser blocks it. */
export function browserStore(): KeyValueStore | null {
  try {
    const s = globalThis.localStorage;
    const probe = `${STORAGE_PREFIX}probe`;
    s.setItem(probe, "1");
    s.removeItem(probe);
    return s;
  } catch {
    return null;
  }
}

export function memoryStore(): KeyValueStore & { readonly data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

// ---------------------------------------------------------------------------
// Settings (SPEC §7.11), under their own key.

export type Volumes = { readonly master: number; readonly music: number; readonly ambience: number; readonly effects: number; readonly ui: number };

export type Settings = {
  readonly speed: Speed;
  /**
   * "system" follows prefers-reduced-motion (SPEC §6.13); "full" is the stage's light motion, "lively" one step past it
   * (stage/level.ts; the owner, 2026-12-07, BRIEF 5.16).
   */
  readonly motion: "system" | "reduced" | "full" | "lively";
  readonly volumes: Volumes;
  /** All sound at once: the speaker of the corner (ui/Speaker.tsx). Off, nothing is heard, however loud each is set. */
  readonly sound: boolean;
  /** iOS: play sound when the mute switch is on. */
  readonly playWhenMuted: boolean;
  /** Label mode (ui-v2 section 8): each symbol's name printed under it, for a player who wants words. */
  readonly labels: boolean;
  /** How large the words stand (theme/text.ts). */
  readonly text: TextSize;
  /**
   * RECORD RUNS (the owner, 2026-12-06, BRIEF 5.13: "Are you tracking analytics for the game, tracking to see what
   * players do? Because that would be good to do."): runs are recorded and sent (gameplay only, an anonymous id);
   * off, nothing of a run is sent (session.ts `stayHome`).
   */
  readonly record: boolean;
  /** How far this browser's player has come with the lesson (run/teach): never left (he may stand in it: `lessonAt`), left early, or taken to its end. */
  readonly lessons: "none" | "met" | "learnt";
  /** The lesson's position he stands at, from 0; null out of it. A page loaded again goes on from there. */
  readonly lessonAt: number | null;
};

export const DEFAULT_SETTINGS: Settings = {
  speed: "normal",
  motion: "system",
  volumes: { master: 1, music: 1, ambience: 1, effects: 1, ui: 1 },
  sound: true,
  playWhenMuted: false,
  labels: false,
  text: "normal",
  record: true,
  lessons: "none",
  lessonAt: null,
};

export function readSettings(store: KeyValueStore | null): Settings {
  if (store === null) return DEFAULT_SETTINGS;
  try {
    const raw = store.getItem(SETTINGS_KEY);
    if (raw === null) return DEFAULT_SETTINGS;
    const s = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...s, text: textSizeOf(s.text), sound: s.sound !== false, volumes: { ...DEFAULT_SETTINGS.volumes, ...s.volumes } };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function writeSettings(store: KeyValueStore | null, s: Settings): void {
  if (store === null) return;
  try {
    store.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // Settings are a convenience; a blocked store keeps them for this page only.
  }
}
