import { useEffect, useReducer, useRef } from 'react';

/** Keeps the last of something on the screen for a moment after it is over, for it to leave. It may be made anew at every drawing. */
export function useLeaving<T>(now: T | null, ms: number): { shown: T | null; gone: boolean } {
  const last = useRef<T | null>(now), [, look] = useReducer((n: number) => n + 1, 0), gone = now === null;
  if (!gone) last.current = now;
  useEffect(() => {
    if (!gone || last.current === null) return;
    const timer = setTimeout(() => {
      last.current = null;
      look();
    }, ms);
    return () => clearTimeout(timer);
  }, [gone, ms]);
  return { shown: now ?? last.current, gone };
}
