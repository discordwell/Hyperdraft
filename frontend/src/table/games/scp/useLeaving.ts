import { useEffect, useState } from 'react';

/** Keeps the last of something on the screen for a moment after it is over, for it to leave. */
export function useLeaving<T>(now: T | null, ms: number): { shown: T | null; gone: boolean } {
  const [last, setLast] = useState<T | null>(now);
  useEffect(() => {
    if (now !== null) {
      setLast(now);
      return;
    }
    const timer = setTimeout(() => setLast(null), ms);
    return () => clearTimeout(timer);
  }, [now, ms]);
  return { shown: now ?? last, gone: now === null };
}
