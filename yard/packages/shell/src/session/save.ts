// Saves (SPEC §3.5): one slot a game, `yard.<ns>.save`, written synchronously with every accepted step and every
// undo, holding the state as plain data with its game, schema, content hash and variant (game.ts `Envelope`, version
// 2). A save of another game or another build is refused on load (game.ts `openEnvelope`), and its profile is still
// read, so a new build keeps the player's history. Settings are a game's too, under `yard.<ns>.settings`.
//
// localStorage belongs to the site's origin, and every game of the site shares it: nothing here writes a key that is
// not under the game's namespace.

import type { Envelope, EnvelopeExpect, GameShape, Namespace, Opened, Settings } from "../game.ts";
import { DEFAULT_SETTINGS, KEY, openEnvelope, storageKey } from "../game.ts";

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
  try {
    store.setItem(storageKey(env.game, KEY.save), JSON.stringify(env));
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : String(e);
  }
}

/** The browser's localStorage, or null when the browser blocks it; tried under the game's own namespace. */
export function browserStore(ns: Namespace): KeyValueStore | null {
  try {
    const s = globalThis.localStorage;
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

/** A stored volume: a number from 0 to 1, else the default's. */
const volumeOf = (v: unknown, d: number): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1 ? v : d);

/** Stored settings read field by field: a field that is missing or not one of its values is the default's. */
export function parseSettings(raw: unknown): Settings {
  if (typeof raw !== "object" || raw === null) return DEFAULT_SETTINGS;
  const s = raw as Partial<Record<keyof Settings, unknown>>;
  const d = DEFAULT_SETTINGS;
  return {
    speed: SPEEDS.find((v) => v === s.speed) ?? d.speed,
    motion: MOTIONS.find((v) => v === s.motion) ?? d.motion,
    labels: typeof s.labels === "boolean" ? s.labels : d.labels,
    record: typeof s.record === "boolean" ? s.record : d.record,
    skin: typeof s.skin === "string" ? s.skin : d.skin,
    sound: typeof s.sound === "boolean" ? s.sound : d.sound,
    music: volumeOf(s.music, d.music),
    effects: volumeOf(s.effects, d.effects),
  };
}

export function readSettings(store: KeyValueStore | null, ns: Namespace): Settings {
  if (store === null) return DEFAULT_SETTINGS;
  try {
    const raw = store.getItem(storageKey(ns, KEY.settings));
    return raw === null ? DEFAULT_SETTINGS : parseSettings(JSON.parse(raw));
  } catch {
    return DEFAULT_SETTINGS;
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
