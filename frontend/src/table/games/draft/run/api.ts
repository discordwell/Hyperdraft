/** A draft as the server tells it (`src/server/routes/draft.py`): one page, whatever was asked. */
import { TableError } from '../../../api';
import { keepCode } from '../../../memory';
import { countRun } from '../../../record';
import type { Level, Visitor } from '../../../types';
import type { Card, Colour } from '../../../magic';

/** A card as it lies in a pack; it is known by its name, for there is one of each. */
export type PackCard = Card & { rarity: string; value: number };

export interface Lists {
  spells: string[];
  lands: Partial<Record<Colour, number>>;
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
  /** What the cards so far would make together; null while there are too few to say. */
  plan: { colours: string; name: string; line: string } | null;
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
  begin: (level: Level, guest = false) => ask('', { level, guest }).then(keepCode).then((run) => (begun = run)),
  look: (id: string) => ask(`/${id}`),
  pick: (id: string, cards: string[], made: number) => ask(`/${id}/pick`, { cards, made }),
  build: (id: string, deck: Lists) => ask(`/${id}/deck`, deck),
  play: (id: string) => ask<Settled & { match: string }>(`/${id}/play`, {}),
  take: (id: string, card: string | null) => ask(`/${id}/take`, { card }),
};

export const runOf = (id: string): string => `/draft/draft/run/${id}`;

/** The draft this browser was last at, for the door. */
const KEPT = 'hyperdraft:draft:run';
export interface Kept {
  id: string;
  level: Level;
  /** How far it has come, in words. */
  at: string;
}
/** Remembers where the draft stands. One that was left standing here and is over now goes into the record. */
export function keep(run: Run): void {
  if (run.phase === 'over' && kept()?.id === run.id && !run.guest) countRun('draft', { id: run.id, level: run.level, won: run.record[0], lost: run.record[1] });
  try {
    if (run.phase === 'over') localStorage.removeItem(KEPT);
    else localStorage.setItem(KEPT, JSON.stringify({ id: run.id, level: run.level, at: whereOf(run) } satisfies Kept));
  } catch { /* a private window remembers nothing */ }
}
export function kept(): Kept | null {
  try {
    return JSON.parse(localStorage.getItem(KEPT) ?? 'null') as Kept | null;
  } catch {
    return null;
  }
}
export const unkeep = (): void => {
  try {
    localStorage.removeItem(KEPT);
  } catch { /* nothing kept */ }
};

/** The person's place by its name: theirs, or the AI's that sits in it. */
export const nameAt = (run: Run, row: { seat: number; name: string }): string => (row.seat === 0 && run.guest ? run.guest.name ?? 'Your AI' : row.name);

export function whereOf(run: Run): string {
  if (run.phase === 'pick') return `Pack ${run.round} of ${run.rounds}, ${run.pool.length} cards taken`;
  const [won, lost] = run.record;
  if (run.phase === 'over') return `Over, ${won}–${lost}`;
  return run.matches.length ? `${won}–${lost}, match ${Math.min(3, won + lost + 1)} of 3` : 'The deck';
}
