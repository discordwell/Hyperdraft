/**
 * The roguelike shelf: every YARD game the site serves, read from `/roguelike/games.json`, which the site's build
 * writes from the games' release pins (scripts/roguelike/build-yard.sh; docs/yard/site/DESIGN.md 3). The front door's
 * Roguelike plate and the /roguelike page draw this list, so a game lands on the shelf when its build does, and
 * nothing here names one.
 */
import { useEffect, useState } from 'react';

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
}

/** A shelf game with where it is played: a page outside this app, so a plain link. */
export interface Roguelike extends ShelfGame {
  href: string;
}

export type Shelf = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; games: Roguelike[] };

export const SHELF_URL = '/roguelike/games.json';

function isShelfGame(x: unknown): x is ShelfGame {
  const g = x as Partial<ShelfGame> | null;
  return typeof g?.id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(g.id) && typeof g.title === 'string' && Array.isArray(g.difficulties);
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
    cover: g.cover ? `/roguelike/${g.id}/${g.cover}` : null,
    difficulties: g.difficulties,
    screen: g.screen ?? null,
    note: g.note ?? null,
    wiki: g.wiki !== false,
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

/** "Regular · Hard". */
export const difficultiesLine = (g: ShelfGame): string => g.difficulties.map((d) => d.charAt(0).toUpperCase() + d.slice(1)).join(' · ');

/** What the game needs of the screen, shown before the visitor taps Play (a phone may not do). */
export function screenLine(g: ShelfGame): string | null {
  if (g.screen === null) return null;
  return `Needs a window at least ${g.screen.width} by ${g.screen.height}: a laptop, a desktop or a tablet`;
}
