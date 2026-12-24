/**
 * Opens a match and goes to it. It takes a moment, and the visitor may have gone elsewhere by then, or pressed Play on
 * another game: a match that arrives after that is let go. Every press ends in the match or in a word.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ahead, useTurning } from '../turning';
import { ANSWER_MS } from './api';

export interface Dealt {
  /** Where the match is played. */
  to: string;
  /** What has to be known on that page; run as the visitor goes in. It changes nothing on the page that is left. */
  enter?: () => void;
}

export const NOT_OPENED = 'The match did not open. Try again.';

export interface Opening {
  /** What is being opened, and what did not open: the name given to `open`. It is being opened until the page has turned to it: what was
   * pressed says and does the same until then ("Play Ada" became "Back to Ada" for half a second, the critic, 2026-12-24). */
  busy: string | null;
  failed: string | null;
  /** What is being opened has come, and the page is about to turn. */
  come: boolean;
  open: (what: string, deal: () => Promise<Dealt>) => void;
}

const IDLE = { busy: null, failed: null, come: false };

export function useOpening(): Opening {
  const go = useTurning();
  const [at, setAt] = useState<Omit<Opening, 'open'>>(IDLE);
  const press = useRef(0); // the last press; an answer to an earlier one is let go
  useEffect(() => () => {
    press.current += 1;
  }, []);
  // A link out of this app (a roguelike's) is followed while the page still stands and still hears its answers.
  useEffect(() => {
    if (at.busy === null) return;
    const leave = () => {
      press.current += 1;
      setAt(IDLE);
    };
    window.addEventListener('beforeunload', leave);
    return () => window.removeEventListener('beforeunload', leave);
  }, [at.busy]);
  const open = useCallback((what: string, deal: () => Promise<Dealt>) => {
    press.current += 1;
    const mine = press.current;
    const end = (then: () => void) => {
      clearTimeout(late);
      if (press.current !== mine) return;
      press.current += 1;
      then();
    };
    const fail = () => end(() => setAt({ ...IDLE, failed: what }));
    const late = setTimeout(fail, ANSWER_MS);
    setAt({ ...IDLE, busy: what });
    deal().then(async (dealt) => { // still pressed until the page can stand
      await ahead(dealt.to);
      return dealt;
    }).then(({ to, enter }) => end(() => {
      const turned = press.current;
      setAt({ ...IDLE, busy: what, come: true });
      enter?.();
      void go(to).finally(() => turned === press.current && setAt(IDLE)); // the page may be the same one still: a match dealt again
    }), fail);
  }, [go]);
  return { ...at, open };
}
