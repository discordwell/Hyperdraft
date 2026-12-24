/**
 * Where one is in the wiki, and the way there. The place is what follows the `#` of the address (`#/cards/shock`; `#/` is the
 * page under the wiki), so it can be sent to somebody, and each place is a step of the browser's: Back goes back one, and out
 * of the wiki from the first, on a phone too. The steps before it are kept beside the address, so loading the page again
 * loses nothing.
 */
import { useMemo, useRef } from 'react';
import { useLocation, useNavigate, type Location } from 'react-router-dom';

/** A path of the wiki, an old anchor (`#card-…`, see `anchors.ts`), or null for the page under it. */
export type Step = string | null;

const hashOf = (step: Step): string => (step === null ? '#/' : step.startsWith('#') ? step : `#${step}`);

/** The steps up to the place at this address. Null: it is no place of the wiki's. */
export function trailAt(at: Pick<Location, 'hash' | 'state'>): readonly Step[] | null {
  const kept = (at.state as Kept)?.wiki;
  if (kept?.length) return kept;
  return at.hash.startsWith('#/') ? [at.hash === '#/' ? null : at.hash.slice(1)] : null;
}

export interface Walk {
  /** Null: the wiki is not open at this address. */
  trail: readonly Step[] | null;
  /** One place on. `path` is where it stands in the address. */
  on: (step: Step, path?: string) => void;
  back: () => void;
  /** Out of it, to where the first step was taken from. */
  out: () => void;
}

type Kept = { wiki?: readonly Step[]; /** How many of these steps were taken here. The first may have come with the address. */ taken?: number } | null;

/** `leave`: what is done instead of going back out, on a page that is nothing but the wiki. */
export function useWalk(leave?: () => void): Walk {
  const at = useLocation(), go = useNavigate();
  const trail = useMemo(() => trailAt(at), [at]);
  const now = useRef({ at, go, trail, leave });
  now.current = { at, go, trail, leave };
  const left = useRef<string | null>(null);
  const does = useMemo(() => {
    /** The browser goes back a moment later: a second press in that moment would go back twice, and off the match. */
    const goBack = (steps: number) => {
      const { at, go } = now.current;
      if (left.current === at.key) return;
      left.current = at.key;
      go(-steps);
    };
    const out = () => {
      const { at, go, trail, leave } = now.current, taken = (at.state as Kept)?.taken ?? 0;
      if (leave) leave();
      else if (trail && taken === trail.length) goBack(taken);
      else go({ search: at.search, hash: '' });
    };
    return {
      on: (step: Step, path?: string) => {
        const { at, go, trail } = now.current, kept = at.state as Kept;
        left.current = null;
        go({ search: at.search, hash: path ?? hashOf(step) }, { state: { ...kept, wiki: [...(trail ?? []), step], taken: (trail && kept?.taken || 0) + 1 } });
      },
      back: () => ((now.current.trail?.length ?? 0) > 1 ? goBack(1) : out()),
      out,
    };
  }, []);
  return useMemo(() => ({ trail, ...does }), [trail, does]);
}
