/** A draft as the server tells it (`src/server/routes/draft.py`): one page, whatever was asked. */
import { TableError } from '../../../api';
import { keepCode, lessonAt, lessonIn, read, write } from '../../../memory';
import type { Dealt } from '../../../opening';
import { countRun } from '../../../record';
import type { Level, Visitor } from '../../../types';
import type { Card, Colour } from '../../../magic';
import { SEED } from './tutorial';

/** A card as it lies in a pack; it is known by its name, for there is one of each. */
export type PackCard = Card & { rarity: string; value: number };

export interface Lists {
  spells: string[];
  lands: Partial<Record<Colour, number>>;
  /** The lands were set by the person, and no card that comes or goes changes them. */
  by_hand?: boolean;
}

export interface Seat {
  seat: number;
  name: string;
  won: number;
  lost: number;
  colours: string;
  prize: string | null;
}

export interface Round {
  foe: number;
  name: string;
  match: string;
  won: boolean | null;
  /** The card the winner took: "" while the person has not chosen, null for none. */
  took?: string | null;
}

interface Always {
  id: string;
  level: Level;
  pool: string[];
  /** What the cards so far would make together, and which of them it is made of; null while there are too few to say. */
  plan: { colours: string; name: string; line: string; cards: string[] } | null;
  picks: { made: number; of: number };
  least: number;
  cards: Record<string, PackCard>;
  /** The person's own AI, when it drafts and plays in their place and they watch. */
  guest: Visitor | null;
}

export interface Picking extends Always {
  phase: 'pick';
  round: number;
  rounds: number;
  take: number;
  pack: string[];
  passing: 'left' | 'right';
  /** What the others took out of this pack since it was last here. */
  gone: string[];
  around: { seat: number; name: string; taken: number; colours: string }[];
}

export interface Settled extends Always {
  phase: 'build' | 'play' | 'spoils' | 'over';
  deck: Lists;
  suggested: Lists;
  size: number;
  table: Seat[];
  matches: Round[];
  others: { won: string; lost: string; took: string | null }[];
  record: [number, number];
  won: string[];
  /** The card won last: in the first hand of every match from now on, and none of the forty. */
  prize: string | null;
  swap: { in: string; out: string } | null;
  next?: { foe: number; name: string };
  spoils?: { name: string; cards: string[] };
  decks?: { seat: number; name: string; cards: string[] }[];
}

export type Run = Picking | Settled;

let begun: Run | null = null;
/** The draft that was begun on the page before, as long as nothing has been asked of it: it is there at once, and nobody waits for it twice. */
export const handed = (id: string): Run | null => (begun?.id === id ? begun : null);

/** Fetches a draft before its page is opened: from the last page of a match one goes there with the next press, and that waited a second and a half for it (2026-12-29). */
export async function readies(id: string): Promise<Run> {
  const run = await draft.look(id);
  return (begun = run);
}

async function ask<T = Run>(path: string, body?: unknown): Promise<T> {
  begun = null;
  const answer = await fetch(`/api/draft${path}`, body === undefined ? undefined : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!answer.ok) {
    const said = await answer.json().catch(() => null);
    throw new TableError(answer.status, typeof said?.detail === 'string' ? said.detail : `The server answered ${answer.status}`);
  }
  return answer.json();
}

export const draft = {
  begin: (level: Level, guest = false, seed?: number) => ask('', { level, guest, seed }).then(keepCode).then((run) => (begun = run)),
  look: (id: string) => ask(`/${id}`),
  pick: (id: string, cards: string[], made: number) => ask(`/${id}/pick`, { cards, made }),
  build: (id: string, deck: Lists) => ask(`/${id}/deck`, deck),
  play: (id: string) => ask<Settled & { match: string }>(`/${id}/play`, {}),
  take: (id: string, card: string | null) => ask(`/${id}/take`, { card }),
};

export const runOf = (id: string): string => `/draft/draft/run/${id}`;

/** Deals the draft the tutorial is given in. */
export const learn = async (): Promise<Dealt> => {
  const { id } = await draft.begin('regular', false, SEED);
  return { to: runOf(id), enter: () => lessonIn('draft', id) };
};
const isTutorial = (run: Pick<Run, 'id'>): boolean => lessonAt('draft') === run.id;

/** The drafts this browser left standing, for the door: the one it was last at is the first. */
const KEPT = 'hyperdraft:draft:run';
export interface Kept {
  id: string;
  level: Level;
  /** How far it has come, in words. */
  at: string;
  /** The match that is played now, and what was won and lost before it. */
  plays?: { match: string; won: number; lost: number };
  /** It has not come further than the tutorial: another one may take its place. */
  learns?: boolean;
}
export function allKept(): Kept[] {
  const was = read<Kept[] | Kept | null>(KEPT, null); // until 2026-12-24 it was one
  return Array.isArray(was) ? was : was ? [was] : [];
}
export const kept = (): Kept | null => allKept()[0] ?? null;
export const unkeep = (id: string): void => write(KEPT, allKept().filter((k) => k.id !== id));
/** What stood before this match of a draft, as long as it is the one that is played. */
export const before = (match: string): { won: number; lost: number } | null => allKept().find((k) => k.plays?.match === match)?.plays ?? null;
/** Remembers where the draft stands. One that was left standing here and is over now goes into the record. One that is begun takes the place
 * of the one played last, as a match does; the tutorial takes only another tutorial's, and what stands goes on standing. */
export function keep(run: Run): void {
  const all = allKept(), others = all.filter((k) => k.id !== run.id), here = others.length < all.length;
  if (run.phase === 'over') {
    if (here && !run.guest) countRun('draft', { id: run.id, level: run.level, won: run.record[0], lost: run.record[1] });
    return unkeep(run.id);
  }
  const learns = isTutorial(run) && run.phase === 'pick' && run.round === 1;
  const now = run.phase === 'play' ? run.matches.find((m) => m.won === null) : undefined;
  const stand = here ? others : learns ? others.filter((k) => !k.learns) : others.slice(1);
  write(KEPT, [{ id: run.id, level: run.level, at: learns ? `Tutorial, ${run.pool.length} cards taken` : whereOf(run), learns, ...(now && { plays: { match: now.match, won: (run as Settled).record[0], lost: (run as Settled).record[1] } }) }, ...stand]);
}

/** The person's place by its name: theirs, or the AI's that sits in it. */
export const nameAt = (run: Run, row: { seat: number; name: string }): string => (row.seat === 0 && run.guest ? run.guest.name ?? 'Your AI' : row.name);

function whereOf(run: Run): string {
  if (run.phase === 'pick') return `Pack ${run.round} of ${run.rounds}, ${run.pool.length} cards taken`;
  const [won, lost] = run.record;
  if (run.phase === 'over') return `Over, ${won}–${lost}`;
  return run.matches.length ? `${won}–${lost}, match ${Math.min(3, won + lost + 1)} of 3` : 'The deck';
}
