/**
 * Whether a roguelike on the shelf holds a run in progress that its game will continue: read from this browser's
 * localStorage and checked against the served build's save format. A blocked or missing store answers "nothing".
 */
import { useEffect, useState } from 'react';
import { useReturns } from '../shelf/returns';
import type { Roguelike } from './games';

function store(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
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
  /** The content hash of each named variant a run can be started on: a save of one continues too. */
  variants?: Record<string, string>;
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;
const areStrings = (x: unknown): boolean => x === undefined || (isObject(x) && Object.values(x).every((h) => typeof h === 'string'));

function isSaveFormat(x: unknown): x is SaveFormat {
  const f = x as Partial<SaveFormat> | null;
  return (
    typeof f?.key === 'string' &&
    typeof f.v === 'number' &&
    typeof f.schema === 'number' &&
    typeof f.contentHash === 'string' &&
    (f.retired === undefined || Array.isArray(f.retired)) &&
    areStrings(f.retired) &&
    areStrings(f.variants)
  );
}

/**
 * The screen a saved run stands on; null when the state holds no run. The state is the run's own (`run`, `screen`), or,
 * in a game that keeps things of its own beside the run (the row in the mine, what is laid on the train), one part of it is.
 */
function screenOf(state: unknown): unknown {
  if (!isObject(state)) return null;
  const run = [state, ...Object.values(state)].find((part) => isObject(part) && isObject(part.run) && isObject(part.screen));
  return isObject(run) && isObject(run.screen) ? run.screen.screen : null;
}

/**
 * Whether the text saved under the format's key is a run the game will continue: written by this build (the game
 * refuses a save from another build, which every content change makes) or under a tuning the build lists as retired,
 * with a run that is not over. A run that was won is continued to its ending; only a build that does so writes `won`.
 */
export function continuable(saved: string, format: SaveFormat): boolean {
  try {
    const env: unknown = JSON.parse(saved);
    if (!isObject(env) || env.v !== format.v || typeof env.contentHash !== 'string') return false;
    const { retired = [], variants = {} } = format;
    const thisBuild = env.schema === format.schema && [format.contentHash, ...Object.values(variants)].includes(env.contentHash);
    const screen = screenOf(env.state);
    return (thisBuild || retired.includes(env.contentHash)) && screen !== null && (screen !== 'over' || env.won === true);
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

/** The games on `games` with a run in progress, each filled in once its build answers (none until then). */
export function useRunsInProgress(games: readonly Roguelike[]): ReadonlySet<string> {
  const [ids, setIds] = useState<ReadonlySet<string>>(() => new Set());
  const returns = useReturns();
  useEffect(() => {
    const abort = new AbortController();
    for (const g of games) {
      void hasRunInProgress(g, abort.signal).then((running) => {
        if (!abort.signal.aborted) setIds((was) => (was.has(g.id) === running ? was : new Set(running ? [...was, g.id] : [...was].filter((id) => id !== g.id))));
      });
    }
    return () => abort.abort();
  }, [games, returns]);
  return ids;
}
