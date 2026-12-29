/**
 * The turn that cost a lost match (`src/table/dearest.py`): one line on the last page, and behind it that turn once more on the real table, as it was played and
 * as it would have been better. All words are the server's.
 */
import { useEffect, useState } from 'react';
import { table as server } from './api';
import { standing } from './Log';
import type { Board, Dearest, Page, Step } from './types';

/** The two ways to play it. */
export type Way = 'yours' | 'better';

/** The server holds a question for so many seconds; what is not known after so many of them never will be. */
const WAIT_S = 25, ASKS = 6, AGAIN_MS = 1500;

/** Asked for as soon as the match is lost; null until it is known, and for good where no turn stands out. The last page waits for nothing. */
export function useDearest(page: Omit<Page, 'steps'>): Dearest | null {
  const [look, setLook] = useState<Dearest | null>(null), { id, dearest } = page;
  useEffect(() => {
    if (!dearest) return;
    const stop = new AbortController();
    const ask = async () => {
      for (let i = 0; i < ASKS && !stop.signal.aborted; i++) {
        const said = await server.dearest(id, WAIT_S, stop.signal).catch(() => null);
        if (said?.ready) return stop.signal.aborted ? undefined : setLook(said.look);
        await new Promise((go) => setTimeout(go, AGAIN_MS));
      }
    };
    void ask();
    return () => stop.abort();
  }, [id, dearest]);
  return look;
}

/** The match up to that turn, and then the turn in one of the two ways, without what was taken back. */
export function courseOf<B extends Board>(steps: readonly Step<B>[], look: Dearest<B>, way: Way): Step<B>[] {
  const turn = way === 'better' ? look.steps : (standing(steps) as Step<B>[]).filter((s) => s.n > look.at && s.n <= look.to);
  return [...steps.slice(0, look.at + 1), ...turn.map((s, i) => ({ ...s, n: look.at + 1 + i, undoes: null }))];
}
