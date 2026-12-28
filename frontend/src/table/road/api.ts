/** A road as the server tells it (`src/server/routes/road.py`), one page whatever was asked; and what this browser remembers of roads. */
import { doorOf } from '../../routes';
import { request } from '../api';
import { read, write } from '../memory';
import type { Board, Deck, Level } from '../types';

export interface Offer {
  deck: string;
  cards: string[];
  /** What it took out of decks it has beaten: the card, and whose it was. */
  took: [card: string, whose: string][];
  /** The best of its cards, where it was beaten itself and they are gone: the first two one meets. */
  lost?: string[];
  /** What lies open once it is beaten, where that is not itself: a deck of your own side that it carries (SCP). */
  lies?: { deck: string; cards: string[] };
  /** What is most worth taking out of it for your deck; only where you are to choose. */
  best?: string[];
}
export interface Fought {
  /** Which of the two offers. */
  foe: number;
  match: string;
  won: boolean | null;
  /** Your card that ended it. */
  by: string | null;
}
export interface Stop {
  offers: Offer[];
  matches: Fought[];
  /** The card taken, and the one given up for it; null until you went on. */
  swaps: [take: string, give: string][] | null;
}
export type RoadCard = Board['cards'][string] & { most: number };
export interface Road {
  id: string;
  game: string;
  level: Level | null;
  phase: 'meet' | 'play' | 'take' | 'over';
  deck: string;
  /** Your deck as it is now: each card, and out of whose deck it was taken. */
  cards: [card: string, whose: string | null][];
  stops: Stop[];
  record: [won: number, lost: number];
  /** So many are to be won, and with so many lost it is over. */
  matches: number;
  losses: number;
  /** How many cards one taking is at most. */
  takes: number;
  decks: Record<string, Deck>;
  faces: Record<string, RoadCard>;
}

let begun: Road | null = null;
/** The road that was begun on the page before, as long as nothing has been asked of it: it is there at once. */
export const handed = (id: string): Road | null => (begun?.id === id ? begun : null);

const ask = <T = Road>(path: string, body?: unknown): Promise<T> => {
  begun = null;
  return request<T>(`/api/road${path}`, body);
};
export const roads = {
  begin: (game: string, deck: string) => ask('', { game, deck }).then((road) => (begun = road)),
  look: (id: string) => ask(`/${id}`),
  play: ({ id, stops }: Road, foe: number, level?: Level) => ask<Road & { match: string }>(`/${id}/play`, { foe, level, at: stops.length }),
  take: ({ id, stops }: Road, swaps: [string, string][]) => ask(`/${id}/take`, { swaps, at: stops.length }),
};
export const roadOf = ({ game, id }: Pick<Road, 'game' | 'id'>): string => `${doorOf(game)}/run/${id}`;

/** The decks beaten so far, in order, each with the match that did it and what was taken. */
export const beatenOf = (road: Road): { offer: Offer; by: string | null; swaps: [string, string][] }[] => road.stops.flatMap(({ offers, matches, swaps }) => {
  const last = matches[matches.length - 1];
  return last?.won ? [{ offer: offers[last.foe], by: last.by, swaps: swaps ?? [] }] : [];
});

// ------------------------------------------------------------------------------------------------ what this browser remembers

const KEPT = 'hyperdraft:table:roads';
export interface Standing { id: string; won: number; lost: number; of: number; when?: number }
interface Kept {
  /** The road that goes on. */
  at?: Standing;
  /** The furthest, at each level: how many decks were beaten. */
  best: Partial<Record<Level, number>>;
  /** Of so many. */
  of?: number;
}
const all = (): Record<string, Kept> => read<Record<string, Kept>>(KEPT, {});
/** Nobody has walked any road in this browser: it is told what one is. */
export const neverWalked = (): boolean => Object.values(all()).every(({ best }) => !Object.keys(best).length);
export const roadsOf = (game: string): Kept => all()[game] ?? { best: {} };

export function keepRoad(road: Road): void {
  const { at, best } = roadsOf(road.game), [won, lost] = road.record;
  const far = road.level && { ...best, [road.level]: Math.max(won, best[road.level] ?? 0) };
  const goes = road.phase !== 'over' && (road.level !== null || !at || at.id === road.id); // one just looked at does not take the place of one that is under way
  const now = goes ? { id: road.id, won, lost, of: road.matches, when: Date.now() } : at?.id === road.id ? undefined : at;
  write(KEPT, { ...all(), [road.game]: { at: now, best: far || best, of: road.matches } });
}
export function dropRoad(game: string, id: string): void {
  const { at, ...rest } = roadsOf(game);
  if (at?.id === id) write(KEPT, { ...all(), [game]: rest });
}
