/** What this browser remembers of the card games: a match left standing, the pace, which introductions were seen; `record.ts`
 * keeps how the matches went. */
import type { Level, Page } from './types';

export interface Left {
  id: string;
  game: string;
  you: string;
  foe: string;
  level: Level;
  /** As the bar said it when it was left ("Round 3 of 10"); matches left before 24 December 2026 have its number. */
  turn: string | number;
  at: number;
  /** What it is a match of, where it is one of several (a draft). */
  run?: string;
}

export type Pace = 'slow' | 'normal' | 'fast';
export const PACES: Record<Pace, number> = { slow: 2300, normal: 1300, fast: 650 };

const LEFT = 'hyperdraft:table:left';
/** Those that were left before the one that stands in `LEFT`, the latest first: a new match does not throw away what one was told to come back to (2026-12-28). */
const BEFORE = 'hyperdraft:table:before';
const BEFORE_MOST = 5;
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

const before = (): Left[] => read<Left[]>(BEFORE, []);

export function remember(page: Omit<Page, 'steps'>, turn: string): void {
  const all = leftMatches();
  if (page.over) {
    return forget(page.id);
  } else {
    const last = all[page.game];
    if (last && last.id !== page.id && !last.run) write(BEFORE, [last, ...before().filter((m) => m.id !== last.id && m.id !== page.id)].slice(0, BEFORE_MOST));
    all[page.game] = { id: page.id, game: page.game, you: page.decks.you.name, foe: page.decks.foe.name, level: page.level, turn, at: Date.now(), ...(page.run && { run: page.run }) };
  }
  write(LEFT, all);
}

/** This match was begun here and is not known to be over. */
export const isLeft = ({ id, game }: Pick<Page, 'id' | 'game'>): boolean => leftMatches()[game]?.id === id || before().some((m) => m.id === id);

/** It is over, or the server has it no longer: the one left before it is there to go on with. */
export function forget(id: string): void {
  const rest = before().filter((m) => m.id !== id);
  write(LEFT, Object.fromEntries(Object.entries(leftMatches()).flatMap(([game, m]) => (m.id !== id ? [[game, m]] : rest.filter((b) => b.game === game).slice(0, 1).map((b) => [game, b])))));
  const now = leftMatches();
  write(BEFORE, rest.filter((m) => now[m.game]?.id !== m.id));
}

/** What opens the seat of the person's own AI, kept in the browser that opened the match or the draft: the server tells it
 * to nobody once the AI sits there, and the message with it may be lost. */
const CODES = 'hyperdraft:table:codes';
const CODES_MOST = 40;
export const codeOf = (id: string): string | undefined => read<[string, string][]>(CODES, []).find(([of]) => of === id)?.[1];
export function keepCode<T extends { id: string; guest: { code: string | null } | null }>(opened: T): T {
  const code = opened.guest?.code;
  if (code) write(CODES, [[opened.id, code], ...read<[string, string][]>(CODES, []).filter(([of]) => of !== opened.id)].slice(0, CODES_MOST));
  return opened;
}

export interface Picked {
  you: string;
  foe: string;
  level: Level;
  /** The other side's deck was chosen by who sits here, and is not Hard's or the page's. */
  own?: boolean;
}
/** What was played last at a game's door. */
export const lastPicked = (game: string): Picked | undefined => read<Record<string, Picked>>(PICKED, {})[game];
export const anyPicked = (): boolean => Object.keys(read<Record<string, Picked>>(PICKED, {})).length > 0;
export const keepPicked = (game: string, picked: Picked): void => {
  choosing.delete(game);
  write(PICKED, { ...read<Record<string, Picked>>(PICKED, {}), [game]: picked });
};
/** What is chosen at a door and not played yet. It outlives a look at the wiki, after which the match began with the decks played last (2026-12-27). */
const choosing = new Map<string, Pick<Picked, 'you' | 'foe' | 'own'>>();
export const chosenAt = (game: string): Pick<Picked, 'you' | 'foe' | 'own'> | undefined => choosing.get(game);
export const keepChosen = (game: string, decks: Pick<Picked, 'you' | 'foe' | 'own'>): void => void choosing.set(game, decks);

export const readPace = (): Pace => {
  const kept = read<string>(PACE, 'normal');
  return kept in PACES ? (kept as Pace) : 'normal';
};
export const writePace = (pace: Pace): void => write(PACE, pace);

export const introSeen = (game: string): boolean => read<string[]>(INTRO, []).includes(game);
export const markIntro = (game: string): void => write(INTRO, [...new Set([...read<string[]>(INTRO, []), game])]);

/** Where each game's first lesson stands: the match it is given in, or null once it is over. Not there: it was never begun. */
const LESSON = 'hyperdraft:table:lesson';
const lessons = (): Record<string, string | null> => read<Record<string, string | null>>(LESSON, {});
const HANDS = 'hyperdraft:table:hands';
/** Whether each of these cards has been in a first hand of this game here. */
export const knowsHand = (game: string, names: readonly string[]): boolean => { const known = read<Record<string, string[]>>(HANDS, {})[game] ?? []; return names.every((name) => known.includes(name)); };
export const markHand = (game: string, names: readonly string[]): void => { const all = read<Record<string, string[]>>(HANDS, {}); write(HANDS, { ...all, [game]: [...new Set([...all[game] ?? [], ...names])] }); };

export const lessonAt = (game: string): string | null | undefined => lessons()[game];
/** `at`: the match it is given in, or the draft. */
export const lessonIn = (game: string, at: string): void => write(LESSON, { ...lessons(), [game]: at });
const TAUGHT = 'hyperdraft:table:taught';
/** What it teaches, the pages before a first match need not say again. The match stays one that was dealt to teach, also once the lesson is over. */
export function beginLesson(game: string, match: string): void {
  lessonIn(game, match);
  markIntro(game);
  write(TAUGHT, [...read<string[]>(TAUGHT, []).filter((id) => id !== match), match].slice(-24));
}
export const isTaught = (match: string): boolean => read<string[]>(TAUGHT, []).includes(match) || Object.values(lessons()).includes(match); // the second: begun before this was kept
export const endLesson = (game: string): void => write(LESSON, { ...lessons(), [game]: null });

/** The cards this browser has met, a list for each game, those met last at its end: the name of each, and a mark of each of its last few texts, with how many matches it was met in and the last of
 * them (`mark 2 m17`). A mark alone is one that is known: so all stand there that were read before the matches were counted. A card whose words have changed is new again. */
const CARDS = 'hyperdraft:table:read:';
const CARDS_MOST = 400;
const TEXTS_MOST = 4; // some cards print a number that grows
/** Met in so many matches, one knows what it says. */
const KNOWS = 3;
type MetCard = [name: string, ...texts: string[]];

const cardsMet = (game: string): MetCard[] => {
  const kept = read<unknown>(CARDS + game, []);
  return Array.isArray(kept) ? kept.filter((c): c is MetCard => Array.isArray(c) && c.every((v) => typeof v === 'string')) : [];
};
const markOf = (text: string): string => {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
};
const textOf = (game: string, name: string, text: string): [mark: string, times?: string, match?: string] | undefined => (
  cardsMet(game).find(([known]) => known === name)?.slice(1).map((t) => t.split(' ') as [string]).find(([mark]) => mark === markOf(text)));

/** Whether this browser has met the card, with these words, in three matches before this one. */
export function knowsCard(game: string, name: string, text: string, match: string): boolean {
  const [mark, times, last] = textOf(game, name, text) ?? [];
  return mark !== undefined && (times === undefined || Number(times) - Number(last === match) >= KNOWS);
}

/** It has been met in this match: counted once, however often it comes. */
export function meetCard(game: string, name: string, text: string, match: string): void {
  const [mark, times, last] = textOf(game, name, text) ?? [];
  if ((mark !== undefined && times === undefined) || last === match) return;
  const all = cardsMet(game), texts = all.find(([known]) => known === name)?.slice(1).filter((t) => t.split(' ')[0] !== markOf(text)) ?? [];
  write(CARDS + game, [...all.filter(([known]) => known !== name), [name, ...[...texts, `${markOf(text)} ${Number(times ?? 0) + 1} ${match}`].slice(-TEXTS_MOST)]].slice(-CARDS_MOST));
}
