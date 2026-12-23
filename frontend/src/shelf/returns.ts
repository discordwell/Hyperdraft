import { useEffect, useState } from 'react';

/**
 * Counts how often the visitor came back to this page as they left it: from another tab, or by Back, which can show a
 * page whole out of the browser's memory without loading it. What the page read before may be old by then.
 */
export function useReturns(): number {
  const [returns, setReturns] = useState(0);
  useEffect(() => {
    const again = () => setReturns((n) => n + 1);
    const shown = (e: PageTransitionEvent) => e.persisted && again();
    const seen = () => document.visibilityState === 'visible' && again();
    window.addEventListener('pageshow', shown);
    document.addEventListener('visibilitychange', seen);
    return () => {
      window.removeEventListener('pageshow', shown);
      document.removeEventListener('visibilitychange', seen);
    };
  }, []);
  return returns;
}
