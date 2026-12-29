import { doorOf, playOf } from '../routes';
import { bring } from './ahead';
import { keepCode } from './memory';
import { drawable, type Board, type Dearest, type GameOnTable, type OpenMatch, type Page, type Preview } from './types';

/** The server answered, and the answer is no: 404 the match is gone, 410 the game changed too much for it to go on. */
export class TableError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

/** A line can drop a request without a word. One the server has not begun to answer in this time has failed. */
export const ANSWER_MS = 20_000;

/** `wait`: how many seconds the request itself asks the server to hold it. */
export async function request<T>(address: string, body?: unknown, signal?: AbortSignal, wait = 0): Promise<T> {
  const stop = new AbortController();
  const drop = () => stop.abort();
  signal?.addEventListener('abort', drop);
  if (signal?.aborted) drop();
  const late = setTimeout(drop, wait * 1000 + ANSWER_MS);
  const answer = await fetch(address, body === undefined ? { signal: stop.signal } : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop.signal,
  }).finally(() => clearTimeout(late));
  if (!answer.ok) {
    const said = await answer.json().catch(() => null);
    throw new TableError(answer.status, typeof said?.detail === 'string' ? said.detail : `The server answered ${answer.status}`);
  }
  return answer.json();
}

const ask = <T>(path: string, body?: unknown, signal?: AbortSignal, wait = 0): Promise<T> => request<T>(`/api/table${path}`, body, signal, wait);

let list: Promise<GameOnTable[]> | null = null; // on its way: who asks meanwhile gets the same one

export const table = {
  games: () => (list ??= ask<{ games: GameOnTable[] }>('/games').then((r) => r.games).finally(() => { list = null; })),
  open: (match: OpenMatch) => ask<Page>('', match).then(keepCode).then(bring),
  /** Deals the same match again, decks, level and options as they were, and says where it is played: a draft deals the
   * matches of its run itself. */
  again: (id: string) => ask<Page | { game: string; run: string }>(`/${id}/again`, {})
    .then((dealt) => ('id' in dealt ? playOf(bring(keepCode(dealt)).id) : `${doorOf(dealt.game)}/run/${dealt.run}`)),
  /** The steps after `since`; with `wait`, the server holds the request that many seconds until there is one. */
  look: <B extends Board>(id: string, since: number, wait = 0, signal?: AbortSignal) =>
    ask<Page<B>>(`/${id}?since=${since}&wait=${wait}`, undefined, signal, wait),
  /** `line`: the moves it begins, itself first, where nobody has been told yet should they lose the match. */
  move: <B extends Board>(id: string, move: string, at: number, line?: readonly string[]) => ask<Page<B>>(`/${id}/move`, { move, at, line }),
  preview: <B extends Board>(id: string, move: string, at: number) => ask<Preview<B>>(`/${id}/preview`, { move, at }).then(drawable),
  undo: <B extends Board>(id: string, at: number) => ask<Page<B>>(`/${id}/undo`, { at }),
  /** What a lost match was lost by, held for up to `wait` seconds until it is known. */
  dearest: (id: string, wait: number, signal?: AbortSignal) => ask<{ ready: boolean; look: Dearest | null }>(`/${id}/dearest?wait=${wait}`, undefined, signal, wait),
  concede: <B extends Board>(id: string, at: number) => ask<Page<B>>(`/${id}/concede`, { at }),
};
