/** A game's wiki as one file, `GET /api/wiki/<game>/entries.json` (src/wiki/entries.py). It is asked for once and kept as long as the page is open. */
import { useEffect, useState } from 'react';
import { readEntries, type Entries } from './entries';

const asked = new Map<string, Promise<Entries>>();
const here = new Map<string, Entries>();

export function loadEntries(game: string): Promise<Entries> {
  const had = asked.get(game);
  if (had) return had;
  const errand = fetch(`/api/wiki/${encodeURIComponent(game)}/entries.json`).then(async (r) => {
    const read = r.ok ? readEntries(await r.json()) : null;
    if (!read) throw new Error(`no wiki of ${game}: ${r.status}`);
    here.set(game, read);
    return read;
  });
  asked.set(game, errand);
  errand.catch(() => asked.delete(game)); // the next who asks tries again
  return errand;
}

export type Loaded = { state: 'loading' } | { state: 'failed'; again: () => void } | { state: 'ready'; entries: Entries };

export function useEntries(game: string): Loaded {
  const [, seen] = useState(0);
  const [failed, setFailed] = useState(false);
  const entries = here.get(game);
  useEffect(() => {
    if (here.has(game) || failed) return;
    let live = true;
    loadEntries(game).then(() => live && seen((n) => n + 1), () => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [game, failed]);
  return entries ? { state: 'ready', entries } : failed ? { state: 'failed', again: () => setFailed(false) } : { state: 'loading' };
}
