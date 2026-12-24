/**
 * The roguelike shelf: every YARD game the site serves, read from `/roguelike/games.json`, which the site's build
 * writes from the games' release pins (scripts/roguelike/build-yard.sh; docs/yard/site/DESIGN.md 3). The shelf
 * (`/`) draws this list first, so a game lands on the shelf when its build does, and nothing here names one.
 */
import { useEffect, useState } from 'react';
import { newsOf, type News } from '../shelf/news';
import type { Cover, Photograph } from '../shelf/Picture';

/** One game as games.json lists it. */
export interface ShelfGame {
  /** Its folder under /roguelike/ on the server. */
  id: string;
  title: string;
  /** One line in the shelf's voice: what the game is. */
  hook: string | null;
  /** A 16:10 picture beside the page, or null: the title on a plain plate. */
  cover: string | null;
  difficulties: string[];
  /** The smallest window the game draws in, in CSS pixels; null when its build does not say. */
  screen: { width: number; height: number } | null;
  /** Where it stands, shown as written, for example "Early access, still being tuned". */
  note: string | null;
  /** Whether its build holds a rules wiki at `wiki/index.html` (a list written before the site said so: yes). */
  wiki: boolean;
  /** What its newest build brought, in one line of its maker's (`news` in the game's release pin). */
  news: News | null;
}

/** A shelf game with where it is played: a page outside this app, so a plain link; and with the addresses of its pictures. */
export interface Roguelike extends Omit<ShelfGame, 'cover'> {
  cover: Cover;
  href: string;
}

export type Shelf = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; games: Roguelike[] };

export const SHELF_URL = '/roguelike/games.json';

function isShelfGame(x: unknown): x is ShelfGame {
  const g = x as Partial<ShelfGame> | null;
  return typeof g?.id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(g.id) && typeof g.title === 'string' && Array.isArray(g.difficulties);
}

/** The photograph a build brought (scripts/roguelike/picture.py), whose files lie beside its page. */
function photographOf(home: string, told: unknown): Photograph | null {
  const { src, small, faint } = (told ?? {}) as Partial<Record<keyof Photograph, unknown>>;
  return typeof src === 'string' && typeof small === 'string' && typeof faint === 'string' ? { src: `${home}${src}`, small: `${home}${small}`, faint } : null;
}

/** The shelf as the server lists it; a game it cannot read is left off. */
export async function readShelf(signal?: AbortSignal): Promise<Roguelike[]> {
  const res = await fetch(SHELF_URL, { cache: 'no-cache', signal });
  if (!res.ok) throw new Error(`${SHELF_URL}: ${res.status}`);
  const body = (await res.json()) as { games?: unknown };
  const games = Array.isArray(body.games) ? body.games.filter(isShelfGame) : [];
  return games.map((g) => ({
    id: g.id,
    title: g.title,
    hook: g.hook ?? null,
    cover: { photograph: photographOf(`/roguelike/${g.id}/`, (g as { picture?: unknown }).picture), painted: g.cover ? `/roguelike/${g.id}/${g.cover}` : null },
    difficulties: g.difficulties,
    screen: g.screen ?? null,
    note: g.note ?? null,
    wiki: g.wiki !== false,
    news: newsOf(g.news, (g as { date?: unknown }).date),
    href: `/roguelike/${g.id}/`,
  }));
}

export function useShelf(): Shelf {
  const [shelf, setShelf] = useState<Shelf>({ state: 'loading' });
  useEffect(() => {
    const abort = new AbortController();
    readShelf(abort.signal).then(
      (games) => !abort.signal.aborted && setShelf({ state: 'ready', games }),
      () => !abort.signal.aborted && setShelf({ state: 'failed' }),
    );
    return () => abort.abort();
  }, []);
  return shelf;
}
