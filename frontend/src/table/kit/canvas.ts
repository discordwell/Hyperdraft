import { useEffect, useState, type RefObject } from 'react';

const TRIES = 6;

/** The key for a canvas drawn on with WebGL, and for the effect that makes its painter. A browser may take the drawing
 *  away at any time (a laptop wakes up, another graphics card takes over), and an empty board stays behind: the key then
 *  changes, and with it there is a new canvas and a new painter. */
export function useCanvasKey(canvas: RefObject<HTMLCanvasElement>, kind = 'board'): string {
  const [lost, setLost] = useState(0);
  const key = `${kind}${lost}`;
  useEffect(() => {
    const own = canvas.current;
    if (!own || lost >= TRIES) return;
    let soon = 0;
    const again = () => { soon = window.setTimeout(() => setLost(lost + 1), 200 * 2 ** lost); };
    own.addEventListener('webglcontextlost', again, { once: true });
    return () => {
      own.removeEventListener('webglcontextlost', again);
      clearTimeout(soon);
    };
  }, [canvas, key, lost]);
  return key;
}
