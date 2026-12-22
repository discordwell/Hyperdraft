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

/** From one of the opponent's moves to the next. */
export const PACE_MS = 1300;
const WAIT_S = 20;
const RETRY_MS = 1500;

export interface Table<B extends Board = Board> {
  page: Omit<Page<B>, 'steps'> | null;
  steps: Step<B>[];
  /** The step on the screen, and its board. */
  step: Step<B> | null;
  board: B | null;
  /** A step of the other side (or, when watching, of either) about to be shown: it is announced over the board as it stands,
   * and then it happens. */
  coming: Step<B> | null;
  /** Steps are still being shown, or somebody else is thinking. */
  watching: boolean;
  thinking: boolean;
  /** It is your move and the board has caught up; `moves` is empty otherwise. */
  yours: boolean;
  /** A move is on its way to the server. */
  busy: boolean;
  /** An earlier step is on the screen. */
  lookingBack: boolean;
  ask: string | null;
  moves: Move[];
  /** What the last refused move was refused for; cleared by the next one made. */
  refused: string | null;
  over: Page<B>['over'];
  /** Resolves to the reason the move was refused, or null. */
  act: (move: Move | string) => Promise<string | null>;
  /** What a move would do. Kept until the match moves on; `reason: "late"` is no answer. */
  look: (move: Move | string) => Promise<Preview<B>>;
  undo: { can: boolean; why: string | null; take: () => Promise<string | null> };
  concede: () => Promise<string | null>;
  /** Show the next step now. */
  next: () => void;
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
  const [announced, setAnnounced] = useState(-1);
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
    if (opening && held.current.length > (answer.watch ? 4 : 1) && (answer.watch || held.current.some((s) => s.by === 'you'))) setShown(held.current.length - 1);
  }, []);

  const failed = useCallback((e: unknown) => {
    if (e instanceof TableError && (e.status === 404 || e.status === 410)) setGone(e.message);
    else setOffline(true);
  }, []);

  // One request at a time for whatever comes next, for as long as it is not our move; and until the server answers again.
  const turn = page?.turn;
  const watch = !!page?.watch;
  useEffect(() => {
    if (gone || (page && !offline && (page.over || (turn === 'you' && !watch)))) return;
    const stop = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const next = () => {
      table.look<B>(id, held.current.length - 1, held.current.length ? WAIT_S : 0, stop.signal)
        .then((answer) => {
          if (stop.signal.aborted) return;
          take(answer);
          if (answer.turn === 'foe' || (answer.turn && answer.watch)) next();
        })
        .catch((e) => {
          if (stop.signal.aborted) return;
          failed(e);
          clearTimeout(timer);
          timer = setTimeout(next, RETRY_MS);
        });
    };
    timer = setTimeout(next, offline ? RETRY_MS : 0);
    return () => {
      stop.abort();
      clearTimeout(timer);
    };
    // `page` is read only to know whether there is one: a new page of the same turn must not restart the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, gone, offline, watch, watch || turn, page === null, page?.over === null, take, failed]);

  // Show the steps one after another: the person's own at once, everybody else's `pace` apart, each announced before it happens.
  const last = steps.length - 1;
  const show = useCallback((n: number) => setShown((s) => Math.max(s, n)), []);
  useEffect(() => {
    if (shown >= last) return;
    const next = steps[shown + 1];
    const others = (s: Step<B> | undefined) => s?.by === 'foe' || (watch && s?.by === 'you');
    if (!others(next)) {
      show(next.n);
      return;
    }
    const plain = next.source === null && next.placement === null && next.targets.length === 0;
    const timer = plain ? setTimeout(() => show(next.n), pace * 0.5)
      : announced < next.n ? setTimeout(() => setAnnounced(next.n), others(steps[shown]) ? pace * 0.45 : pace * 0.2)
        : setTimeout(() => show(next.n), pace * 0.55);
    return () => clearTimeout(timer);
  }, [shown, announced, last, steps, pace, watch, show]);

  const caughtUp = shown >= last;
  const yours = page?.turn === 'you' && !watch && caughtUp && back === null && !busy;

  const send = useCallback(async (request: (at: number) => Promise<Page<B>>) => {
    setBusy(true);
    setBack(null);
    try {
      const answer = await request(held.current.length - 1);
      take(answer);
      setRefused(answer.refused ?? null);
      return answer.refused ?? null;
    } catch (e) {
      failed(e);
      return null;
    } finally {
      setBusy(false);
    }
  }, [id, take, failed]);

  const idOf = (move: Move | string) => (typeof move === 'string' ? move : move.id);
  const at = back ?? Math.min(shown, last);
  const step = steps[at] ?? null;

  return useMemo<Table<B>>(() => ({
    page, steps, step, board: step?.board ?? null,
    coming: back === null && announced === shown + 1 ? steps[announced] ?? null : null,
    watching: page !== null && (page.turn === 'foe' || (watch && page.turn !== null) || !caughtUp),
    thinking: (page?.turn === 'foe' || (watch && page?.turn === 'you')) && caughtUp,
    yours, busy, lookingBack: back !== null, ask: yours ? page!.ask : null, moves: yours ? page!.moves : [],
    refused, over: caughtUp ? page?.over ?? null : null,
    act: (move) => send((n) => table.move<B>(id, idOf(move), n)),
    look: (move) => {
      const key = idOf(move);
      const known = looks.current.get(key);
      if (known) return known;
      const asked = table.preview<B>(id, key, held.current.length - 1)
        .catch((): Preview<B> => ({ ok: false, reason: 'late' }))
        .then((seen) => {
          if (!seen.ok && seen.reason === 'late') looks.current.delete(key); // not an answer about the move
          return seen;
        });
      looks.current.set(key, asked);
      return asked;
    },
    undo: { can: yours && !!page?.undo.can, why: page?.undo.why ?? null, take: () => send((n) => table.undo<B>(id, n)) },
    concede: () => send((n) => table.concede<B>(id, n)),
    next: () => show(Math.min(shown + 1, held.current.length - 1)),
    skip: () => show(held.current.length - 1),
    revisit: setBack,
    gone, offline,
  }), [page, steps, step, back, shown, announced, show, caughtUp, yours, busy, watch, refused, gone, offline, id, send]);
}
