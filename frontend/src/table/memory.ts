/** What this browser remembers of the card games: a match left standing, the pace, which introductions were seen; `record.ts`
 * keeps how the matches went. */
import type { Level, Page } from './types';

export interface Left {
  id: string;
  game: string;
  you: string;
  foe: string;
  level: Level;
  turn: number;
  at: number;
}

export type Pace = 'slow' | 'normal' | 'fast';
export const PACES: Record<Pace, number> = { slow: 2300, normal: 1300, fast: 650 };

const LEFT = 'hyperdraft:table:left';
const PACE = 'hyperdraft:table:pace';
const PICKED = 'hyperdraft:table:picked';
const INTRO = 'hyperdraft:table:intro';

export function read<T>(key: string, or: T): T {
  try {
    const kept = localStorage.getItem(key);
    return kept === null ? or : (JSON.parse(kept) as T);
  } catch {
    return or;
  }
}

export function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* private window: nothing is remembered */ }
}

/** The matches left standing, by game. */
export const leftMatches = (): Record<string, Left> => read<Record<string, Left>>(LEFT, {});

export function remember(page: Omit<Page, 'steps'>, turn: number): void {
  const all = leftMatches();
  if (page.over) {
    if (all[page.game]?.id !== page.id) return;
    delete all[page.game];
  } else {
    all[page.game] = { id: page.id, game: page.game, you: page.decks.you.name, foe: page.decks.foe.name, level: page.level, turn, at: Date.now() };
  }
  write(LEFT, all);
}

/** This match was begun here and is not known to be over. */
export const isLeft = ({ id, game }: Pick<Page, 'id' | 'game'>): boolean => leftMatches()[game]?.id === id;

export function forget(id: string): void {
  write(LEFT, Object.fromEntries(Object.entries(leftMatches()).filter(([, m]) => m.id !== id)));
}

export interface Picked {
  you: string;
  foe: string;
  level: Level;
}
/** What was played last at a game's door. */
export const lastPicked = (game: string): Picked | undefined => read<Record<string, Picked>>(PICKED, {})[game];
export const keepPicked = (game: string, picked: Picked): void => write(PICKED, { ...read<Record<string, Picked>>(PICKED, {}), [game]: picked });

export const readPace = (): Pace => {
  const kept = read<string>(PACE, 'normal');
  return kept in PACES ? (kept as Pace) : 'normal';
};
export const writePace = (pace: Pace): void => write(PACE, pace);

export const introSeen = (game: string): boolean => read<string[]>(INTRO, []).includes(game);
export const markIntro = (game: string): void => write(INTRO, [...new Set([...read<string[]>(INTRO, []), game])]);
