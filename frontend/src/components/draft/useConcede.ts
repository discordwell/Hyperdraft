/**
 * A person's concede, as the coordinator decided it on 2026-12-15 (PLAN §3.1, §4.6): the view asks
 * one question, the layout's "Leave the match?", Leave sends the concede, and once the server answers
 * the view shows the game's end, the kit's `EndScreen` with `CONCEDED_CAUSE`, and stays on the match.
 *
 * `send` posts the concede (a view passes `() => matchAPI.concede(matchId, playerId)`), so the kit
 * imports no API. One concede is sent per match: a call while one runs, or after one was taken, sends
 * nothing. A new `matchId` starts over, since a view stays mounted across a rematch.
 */

import { useCallback, useRef, useState } from 'react';

/** The cause every conceded end gives: the coordinator's decision of 2026-12-15 (PLAN §4.6, FE-5). */
export const CONCEDED_CAUSE = 'You conceded';

export interface Concede {
  /** The server took this match's concede. */
  conceded: boolean;
  /** A concede is on its way. */
  pending: boolean;
  /** Why the last try failed; the next try clears it. */
  error: string | null;
  /** Sends the concede. It never rejects: a failure lands in `error`, and in `onError`. */
  concede: () => Promise<void>;
}

interface State {
  match: string | null | undefined;
  phase: 'open' | 'sending' | 'conceded';
  error: string | null;
}

export function useConcede(
  matchId: string | null | undefined,
  send: () => Promise<unknown>,
  /** Where the view shows its errors, for a view that shows them through its store. */
  onError?: (message: string) => void,
): Concede {
  const [state, setState] = useState<State>({ match: matchId, phase: 'open', error: null });
  const sendRef = useRef(send);
  sendRef.current = send;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const matchRef = useRef(matchId);
  matchRef.current = matchId;
  // The match a concede is running for, or was taken for.
  const taken = useRef<string | null>(null);

  const concede = useCallback(async () => {
    const match = matchId;
    if (!match || taken.current === match) return;
    taken.current = match;
    setState({ match, phase: 'sending', error: null });
    try {
      await sendRef.current();
      setState((s) => (s.match === match ? { match, phase: 'conceded', error: null } : s));
    } catch (e) {
      const message = e instanceof Error && e.message ? e.message : 'Failed to concede';
      if (taken.current === match) taken.current = null;
      setState((s) => (s.match === match ? { match, phase: 'open', error: message } : s));
      if (matchRef.current === match) onErrorRef.current?.(message);
    }
  }, [matchId]);

  const now: State = state.match === matchId ? state : { match: matchId, phase: 'open', error: null };
  return { conceded: now.phase === 'conceded', pending: now.phase === 'sending', error: now.error, concede };
}
