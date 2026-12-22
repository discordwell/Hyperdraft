/**
 * A match as the client holds it: every step so far, and which one is on the screen.
 *
 * The server only ever adds steps, so an answer that arrives late adds nothing and can never put an old board over a
 * new one. The person's own steps show at once; the opponent's show one at a time, `pace` apart. The person may move
 * once the board has caught up.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TableError, table } from './api';
import type { Board, Move, Page, Preview, Step } from './types';

export const PACE_MS = 900;
const WAIT_S = 20;
const RETRY_MS = 1500;

export interface Table<B extends Board = Board> {
  page: Omit<Page<B>, 'steps'> | null;
  steps: Step<B>[];
  /** The step on the screen, and its board. */
  step: Step<B> | null;
  board: B | null;
  /** The opponent's steps are still being shown, or it is thinking. */
  watching: boolean;
  thinking: boolean;
  /** It is your move and the board has caught up; `moves` is empty otherwise. */
  yours: boolean;
  ask: string | null;
  moves: Move[];
  /** What the last refused move was refused for; cleared by the next one made. */
  refused: string | null;
  over: Page<B>['over'];
  act: (move: Move | string) => Promise<void>;
  look: (move: Move | string) => Promise<Preview<B>>;
  undo: { can: boolean; why: string | null; take: () => Promise<void> };
  concede: () => Promise<void>;
  /** Show the newest board now. */
  skip: () => void;
  /** Look back at an earlier step; null returns to now. */
  revisit: (n: number | null) => void;
  /** The match cannot be reached for good (gone, or begun under older rules): the words to show. */
  gone: string | null;
  /** The last request failed and is being tried again. */
  offline: boolean;
}

export function useTable<B extends Board = Board>(id: string, pace = PACE_MS): Table<B> {
  const [page, setPage] = useState<Omit<Page<B>, 'steps'> | null>(null);
  const [steps, setSteps] = useState<Step<B>[]>([]);
  const [shown, setShown] = useState(-1);
  const [back, setBack] = useState<number | null>(null);
  const [refused, setRefused] = useState<string | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const held = useRef<Step<B>[]>([]);
  const looks = useRef(new Map<string, Promise<Preview<B>>>());

  const take = useCallback((answer: Page<B>) => {
    const have = held.current.length;
    const fresh = answer.steps.filter((s) => s.n >= have);
    if (fresh.length && fresh[0].n !== have) return; // a gap: the next look asks from what we hold
    if (answer.last < have - 1) return; // older than what is on the screen
    const opening = have === 0;
    held.current = [...held.current, ...fresh];
    looks.current.clear();
    const { steps: _steps, ...rest } = answer;
    setSteps(held.current);
    setPage(rest);
    setOffline(false);
    // A match opened just now plays from the deal; one come back to is shown as it stands.
    if (opening && held.current.some((s) => s.by === 'you')) setShown(held.current.length - 1);
  }, []);

  const failed = useCallback((e: unknown) => {
    if (e instanceof TableError && (e.status === 404 || e.status === 410)) setGone(e.message);
    else setOffline(true);
  }, []);

  // One request at a time for whatever comes next, for as long as it is not our move.
  const turn = page?.turn;
  useEffect(() => {
    if (gone || (page && (page.over || turn === 'you'))) return;
    const stop = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = () => {
      table.look<B>(id, held.current.length - 1, held.current.length ? WAIT_S : 0, stop.signal)
        .then((answer) => {
          if (stop.signal.aborted) return;
          take(answer);
          if (answer.turn === 'foe') next();
        })
        .catch((e) => {
          if (stop.signal.aborted) return;
          failed(e);
          timer = setTimeout(next, RETRY_MS);
        });
    };
    next();
    return () => {
      stop.abort();
      clearTimeout(timer);
    };
    // `page` is read only to know whether there is one: a new page of the same turn must not restart the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, gone, turn, page === null, page?.over === null, take, failed]);

  // Show the steps one after another: ours at once, the opponent's `pace` apart.
  const last = steps.length - 1;
  useEffect(() => {
    if (shown >= last) return;
    const next = steps[shown + 1];
    const wait = next.by === 'foe' && steps[shown]?.by === 'foe' ? pace : next.by === 'foe' ? pace / 2 : 0;
    const timer = setTimeout(() => setShown((s) => Math.max(s, next.n)), wait);
    return () => clearTimeout(timer);
  }, [shown, last, steps, pace]);

  const caughtUp = shown >= last;
  const yours = page?.turn === 'you' && caughtUp && back === null && !busy;

  const send = useCallback(async (request: (at: number) => Promise<Page<B>>) => {
    setBusy(true);
    setBack(null);
    try {
      const answer = await request(held.current.length - 1);
      take(answer);
      setRefused(answer.refused ?? null);
    } catch (e) {
      failed(e);
      if (!(e instanceof TableError)) table.look<B>(id, held.current.length - 1).then(take).catch(failed);
    } finally {
      setBusy(false);
    }
  }, [id, take, failed]);

  const idOf = (move: Move | string) => (typeof move === 'string' ? move : move.id);
  const at = back ?? Math.min(shown, last);
  const step = steps[at] ?? null;

  return useMemo<Table<B>>(() => ({
    page, steps, step, board: step?.board ?? null,
    watching: page !== null && !page.over && (page.turn === 'foe' || !caughtUp),
    thinking: page?.turn === 'foe' && caughtUp,
    yours, ask: yours ? page!.ask : null, moves: yours ? page!.moves : [],
    refused, over: caughtUp ? page?.over ?? null : null,
    act: (move) => send((n) => table.move<B>(id, idOf(move), n)),
    look: (move) => {
      const key = idOf(move);
      const known = looks.current.get(key);
      if (known) return known;
      const asked = table.preview<B>(id, key, held.current.length - 1)
        .catch((): Preview<B> => { looks.current.delete(key); return { ok: false, reason: 'offline' }; });
      looks.current.set(key, asked);
      return asked;
    },
    undo: { can: yours && !!page?.undo.can, why: page?.undo.why ?? null, take: () => send((n) => table.undo<B>(id, n)) },
    concede: () => send((n) => table.concede<B>(id, n)),
    skip: () => setShown(held.current.length - 1),
    revisit: setBack,
    gone, offline,
  }), [page, steps, step, caughtUp, yours, refused, gone, offline, id, send]);
}
