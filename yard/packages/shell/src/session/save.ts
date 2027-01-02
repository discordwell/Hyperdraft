// Saves (SPEC §3.5): one slot a game, `yard.<ns>.save`, written synchronously with every accepted step and every
// undo, holding the state as plain data with its game, schema, content hash and variant (game.ts `Envelope`, version
// 2). A save of another game or another build is refused on load (game.ts `openEnvelope`), unless the game carries it
// over (engine.ts `migrateSave`); its profile is still read, so a new build keeps the player's history, and it is set
// aside before a new run is written over it (`setAside`). Settings are a game's too, under `yard.<ns>.settings`.
//
// localStorage belongs to the site's origin, and every game of the site shares it: nothing here writes a key that is
// not under the game's namespace.

import type { Difficulty, Envelope, EnvelopeExpect, GameShape, Namespace, Opened, Settings } from "../game.ts";
import { DEFAULT_SETTINGS, KEY, openEnvelope, storageKey } from "../game.ts";
import { FORMS } from "../layout/screens.ts";
import { fingerCanTouch } from "../theme/touch.ts";
import type { Past } from "./past.ts";
import { DIFFICULTIES, pastFromIndex, pastOf } from "./past.ts";

export type KeyValueStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

/** Reads the slot. A store that throws reads as no save. */
export function readSlot<G extends GameShape>(store: KeyValueStore, expect: EnvelopeExpect): Opened<G> {
  let raw: string | null;
  try {
    raw = store.getItem(storageKey(expect.game, KEY.save));
  } catch {
    return { kind: "none" };
  }
  return openEnvelope<G>(raw, expect);
}

/** Writes the slot. Returns the error text when storage throws; the game keeps playing either way. */
export function writeSlot<G extends GameShape>(store: KeyValueStore, env: Envelope<G>): string | null {
  const write = () => store.setItem(storageKey(env.game, KEY.save), JSON.stringify(env));
  try {
    write();
    return null;
  } catch {
    // Without room for all of it the run's own story gives way first (kept/tale.ts), then a save set aside: the run being played goes before both.
    const { tale: _, ...run } = env;
    const bare = () => store.setItem(storageKey(env.game, KEY.save), JSON.stringify(run));
    try {
      bare();
      return null;
    } catch {
      try {
        store.removeItem(storageKey(env.game, KEY.aside));
        bare();
        return null;
      } catch (e) {
        return e instanceof Error ? e.message : String(e);
      }
    }
  }
}

/**
 * Sets a save this build refuses aside, under a key of its own, as a new run is about to be written over it: one a game,
 * the newest. Regression (harness, 2026-12-22): the first step of a new run was written over it, and it was gone, though
 * a release taken back, or a later one that carries it over, could have opened it.
 */
export function setAside(store: KeyValueStore, expect: EnvelopeExpect): void {
  try {
    const held = store.getItem(storageKey(expect.game, KEY.save));
    if (held !== null && openEnvelope(held, expect).kind === "stale") store.setItem(storageKey(expect.game, KEY.aside), held);
  } catch {
    // No room for a second save.
  }
}

/**
 * Where the slot holds no run to go on with: the save set aside takes its place, if this build opens it and the run in it
 * `goesOn`, with the `profile` the slot had, which is the newer. A refused save in the slot is set aside in its turn.
 */
export function bringBack<G extends GameShape>(store: KeyValueStore, expect: EnvelopeExpect, goesOn: (env: Envelope<G>) => boolean, profile: unknown): boolean {
  try {
    const aside = storageKey(expect.game, KEY.aside);
    const raw = store.getItem(aside);
    const kept = openEnvelope<G>(raw, expect);
    if (raw === null || kept.kind !== "ok" || !goesOn(kept.envelope)) return false;
    store.removeItem(aside);
    setAside(store, expect);
    store.setItem(storageKey(expect.game, KEY.save), profile === null ? raw : JSON.stringify({ ...(JSON.parse(raw) as object), profile }));
    return true;
  } catch {
    return false;
  }
}

/** The browser's localStorage, or what only this tab keeps, over a reload; null when the browser blocks it. Tried under the game's own namespace. */
export function browserStore(ns: Namespace, tab = false): KeyValueStore | null {
  try {
    const s = tab ? globalThis.sessionStorage : globalThis.localStorage;
    const probe = storageKey(ns, KEY.tried);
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
// Settings (SPEC §7.11), a game's, under their own key.

const SPEEDS: readonly Settings["speed"][] = ["normal", "fast", "instant"];
const MOTIONS: readonly Settings["motion"][] = ["system", "reduced", "full", "lively"];
const TEXTS: readonly Settings["text"][] = ["normal", "large", "largest"];

/** A stored volume: a number from 0 to 1, else the default's. */
const volumeOf = (v: unknown, d: number): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1 ? v : d);

/**
 * The settings of somebody who has set nothing. On a phone narrower than its box, which draws the page smaller (layout/screens.ts `FORMS.phone`), the words begin one
 * size larger, so that what was 12 px to read is 12 there too. Regression (Facebook's browser on an iPhone, held upright, 2027-01-02: 660 px wide lying sideways): a part's words stood 10.9 high.
 */
export const firstSettings = (): Settings => (fingerCanTouch() && Math.max(innerWidth, innerHeight) < FORMS.phone.narrow.w ? { ...DEFAULT_SETTINGS, text: "large" } : DEFAULT_SETTINGS);

/** Stored settings read field by field: a field that is missing or not one of its values is the default's. */
export function parseSettings(raw: unknown): Settings {
  if (typeof raw !== "object" || raw === null) return firstSettings();
  const s = raw as Partial<Record<keyof Settings, unknown>>;
  const d = firstSettings();
  return {
    speed: SPEEDS.find((v) => v === s.speed) ?? d.speed,
    motion: MOTIONS.find((v) => v === s.motion) ?? d.motion,
    labels: typeof s.labels === "boolean" ? s.labels : d.labels,
    text: TEXTS.find((v) => v === s.text) ?? d.text,
    record: typeof s.record === "boolean" ? s.record : d.record,
    skin: typeof s.skin === "string" ? s.skin : d.skin,
    sound: typeof s.sound === "boolean" ? s.sound : d.sound,
    music: volumeOf(s.music, d.music),
    effects: volumeOf(s.effects, d.effects),
  };
}

export function readSettings(store: KeyValueStore | null, ns: Namespace): Settings {
  if (store === null) return firstSettings();
  try {
    const raw = store.getItem(storageKey(ns, KEY.settings));
    return raw === null ? firstSettings() : parseSettings(JSON.parse(raw));
  } catch {
    return firstSettings();
  }
}

export function writeSettings(store: KeyValueStore | null, ns: Namespace, s: Settings): void {
  if (store === null) return;
  try {
    store.setItem(storageKey(ns, KEY.settings), JSON.stringify(s));
  } catch {
    // Settings are a convenience; a blocked store keeps them for this page only.
  }
}

// ---------------------------------------------------------------------------
// What the player started last (2026-12-22): the new-run page opens on it, so a player of Hard presses START alone.

/** The JSON under a game's key, or null when there is none or it cannot be read. */
function readJson(store: KeyValueStore, key: string): unknown {
  try {
    const raw = store.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

/** The value down `path` of parsed JSON, or undefined where the path stops. */
const at = (raw: unknown, ...path: readonly (string | number)[]): unknown => path.reduce<unknown>((v, k) => (typeof v === "object" && v !== null ? (v as Record<string | number, unknown>)[k] : undefined), raw);

/**
 * The difficulty of the last run this browser started: as kept beside the settings, else as the record of the run in
 * the slot names it, so a browser from before it was kept opens on what its player last played too. Regular for someone new.
 */
export function readLast(store: KeyValueStore | null, ns: Namespace): Difficulty {
  if (store === null) return "regular";
  const kept = at(readJson(store, storageKey(ns, KEY.last)), "difficulty") ?? at(readJson(store, storageKey(ns, KEY.save)), "rec", "lines", 0, "setup", "difficulty");
  return DIFFICULTIES.find((d) => d === kept) ?? "regular";
}

/** What a browser somebody has played in holds: a run started or kept, the Tutorial gone through or left, the guide an earlier build had beside a first fight. */
const PLAYED = [KEY.last, KEY.save, KEY.aside, KEY.past, KEY.lesson, "guide"] as const;
/** Whether somebody has played here before. What a title keeps on the device by itself says nothing of it. */
export function playedBefore(store: KeyValueStore, ns: Namespace): boolean {
  try {
    return PLAYED.some((k) => store.getItem(storageKey(ns, k)) !== null);
  } catch {
    return true;
  }
}

export function writeLast(store: KeyValueStore | null, ns: Namespace, difficulty: Difficulty): void {
  try {
    store?.setItem(storageKey(ns, KEY.last), JSON.stringify({ difficulty }));
  } catch {
    // As the settings: a blocked store keeps the choice for this page only.
  }
}

/** The seed of the run he has not begun yet (app/store.ts `nextRun`), or null where none is drawn. */
export function readSeed(store: KeyValueStore | null, ns: Namespace): number | null {
  const kept = store === null ? null : readJson(store, storageKey(ns, KEY.seed));
  return typeof kept === "number" && Number.isInteger(kept) && kept >= 0 ? kept : null;
}
/** Null once that run has begun. */
export function writeSeed(store: KeyValueStore | null, ns: Namespace, seed: number | null): void {
  try {
    if (seed === null) store?.removeItem(storageKey(ns, KEY.seed));
    else store?.setItem(storageKey(ns, KEY.seed), JSON.stringify(seed));
  } catch {
    // As the settings: kept for this page only.
  }
}

// ---------------------------------------------------------------------------
// The runs this browser remembers (session/past.ts), under their own key.

/** The past stored, or null where none is yet or the store throws. */
export function storedPast(store: KeyValueStore | null, ns: Namespace): Past | null {
  const raw = store === null ? null : readJson(store, storageKey(ns, KEY.past));
  return raw === null ? null : pastOf(raw);
}

/** The past a page starts with: the stored one, else the one its index of recorded runs tells (session/runlog.ts), which is kept from then on. */
export function firstPast(store: KeyValueStore | null, ns: Namespace): Past {
  const stored = storedPast(store, ns);
  if (store === null || stored !== null) return stored ?? pastFromIndex(null);
  const told = pastFromIndex(readJson(store, storageKey(ns, KEY.runs)));
  if (told.last.length > 0) writePast(store, ns, told);
  return told;
}

export function writePast(store: KeyValueStore | null, ns: Namespace, past: Past): void {
  try {
    store?.setItem(storageKey(ns, KEY.past), JSON.stringify(past));
  } catch {
    // As the settings: a blocked store remembers for this page only.
  }
}
