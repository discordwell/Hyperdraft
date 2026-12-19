/**
 * What the front door remembers about a returning visitor: where they went
 * from it last time, and whether a roguelike on the shelf holds a run in
 * progress that its game will continue. Both live in this browser's
 * localStorage (the second checked against the served build's save format);
 * every read survives a blocked or missing store by answering "nothing
 * remembered".
 */
import { useEffect, useState } from 'react';
import type { Roguelike } from './games';

/** Where the visitor last went from the front door: the Draft rack, or one roguelike, by its id. */
export type Door = 'draft' | `roguelike:${string}`;

export const gameDoor = (game: Roguelike): Door => `roguelike:${game.id}`;

const DOOR_KEY = 'hd.door';

/** A stored door this page still has. A bare "roguelike" (the two-door page's, before 2026-12-19) names no game. */
const isDoor = (v: string | null | undefined): v is Door => v === 'draft' || /^roguelike:[a-z0-9][a-z0-9-]*$/.test(v ?? '');

function store(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function lastDoor(): Door | null {
  try {
    const v = store()?.getItem(DOOR_KEY);
    return isDoor(v) ? v : null;
  } catch {
    return null;
  }
}

export function rememberDoor(door: Door): void {
  try {
    store()?.setItem(DOOR_KEY, door);
  } catch {
    // A blocked store only costs the "last time" mark.
  }
}

/**
 * The save format a YARD build publishes beside its page (yard/packages/client/src/shared/session/save-format.ts):
 * where it keeps the run, and the envelope fields its `readSave` checks before it loads one.
 */
interface SaveFormat {
  key: string;
  v: number;
  schema: number;
  contentHash: string;
  /**
   * The content hashes of tunings the game retired: the build continues a save carrying one, whatever schema it was
   * written at. Absent from a build older than the field.
   */
  retired?: string[];
}

function isSaveFormat(x: unknown): x is SaveFormat {
  const f = x as Partial<SaveFormat> | null;
  return (
    typeof f?.key === 'string' &&
    typeof f.v === 'number' &&
    typeof f.schema === 'number' &&
    typeof f.contentHash === 'string' &&
    (f.retired === undefined || (Array.isArray(f.retired) && f.retired.every((h) => typeof h === 'string')))
  );
}

/**
 * Whether the text saved under the format's key is a run the game will continue: written by this build (the game
 * refuses a save from another build, which every content change makes) or under a tuning the build lists as retired,
 * with a run that is not over.
 */
export function continuable(saved: string, format: SaveFormat): boolean {
  try {
    const env = JSON.parse(saved) as {
      v?: unknown;
      schema?: unknown;
      contentHash?: unknown;
      state?: { run?: unknown; screen?: { screen?: unknown } };
    } | null;
    const thisBuild = env?.schema === format.schema && env.contentHash === format.contentHash;
    const retired = typeof env?.contentHash === 'string' && (format.retired ?? []).includes(env.contentHash);
    return (
      env?.v === format.v &&
      (thisBuild || retired) &&
      env.state?.run != null &&
      env.state.screen?.screen !== 'over'
    );
  } catch {
    return false;
  }
}

/**
 * Whether the game holds a run in progress in this browser that it will continue. Asks the served build for its save
 * format, so a deploy that changed the game's content stops the promise along with the game. Any failure (no build
 * served, no network, no storage) answers false: the shelf then offers Play, which is never wrong.
 */
export async function hasRunInProgress(game: Roguelike, signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(`${game.href}save-format.json`, { cache: 'no-cache', signal });
    if (!res.ok) return false;
    const format: unknown = await res.json();
    if (!isSaveFormat(format)) return false;
    const saved = store()?.getItem(format.key) ?? null;
    return saved !== null && continuable(saved, format);
  } catch {
    return false;
  }
}

/** The games on `games` with a run in progress, filled in once their builds answer (empty until then). */
export function useRunsInProgress(games: readonly Roguelike[]): ReadonlySet<string> {
  const [ids, setIds] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    const abort = new AbortController();
    void Promise.all(games.map(async (g) => ((await hasRunInProgress(g, abort.signal)) ? g.id : null))).then((found) => {
      if (!abort.signal.aborted) setIds(new Set(found.filter((id): id is string => id !== null)));
    });
    return () => abort.abort();
  }, [games]);
  return ids;
}
