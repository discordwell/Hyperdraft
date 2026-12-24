import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

/** The browser is asked again after so long, each time after twice as long, and from then on so often, ms. */
const FIRST_MS = 60, MOST_MS = 10_000;
/** A drawing that has stood for so long was a good one: the next loss is a first one again. */
const STOOD_MS = 30_000;
/** The drawing has been away for so long, page in sight, before anybody is told, ms. */
export const AWAY_MS = 5000;

/** Whether the browser would draw for us now. Asked on a canvas of its own, and given back at once: a phone has few to give. */
function gives(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl || gl.isContextLost()) return false;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}

export interface CanvasKey {
  /** For the canvas, and for the effect that makes its painter. */
  key: string;
  /** `lost`: the browser does not draw this moment, and is being asked to. `away`: it has not for a while. It is asked on. */
  at: 'here' | 'lost' | 'away';
  /** The painter was given no drawing. */
  refused: () => void;
}

/** The key for a canvas drawn on with WebGL. A browser may take the drawing away at any time (a laptop wakes up, a phone's page comes
 *  back from behind another, another graphics card takes over) and may give none for a while: Chrome for two minutes after its drawing
 *  process has died twice. It is asked until it does, and the key then changes: with it there is a new canvas and a new painter. */
export function useCanvasKey(canvas: RefObject<HTMLCanvasElement>, kind = 'board'): CanvasKey {
  const [made, setMade] = useState(0), [at, setAt] = useState<CanvasKey['at']>('here'), ask = useRef<() => void>(), losses = useRef(0);
  const key = `${kind}${made}`;
  useEffect(() => {
    const own = canvas.current, since = performance.now();
    if (!own) return;
    let timer = 0, asked = 0, told = 0;
    const asks = () => {
      if (document.hidden) return; // it gives none to a page nobody sees: `seen` asks on
      if (gives()) {
        setAt('here');
        setMade((n) => n + 1);
        return;
      }
      timer = window.setTimeout(asks, Math.min(MOST_MS, FIRST_MS * 2 ** asked));
      asked += 1;
    };
    const lost = (e?: Event) => {
      if (e?.type === 'webglcontextlost') own.style.visibility = 'hidden'; // a browser puts a torn page there
      if (told) return;
      if (typeof WebGL2RenderingContext === 'undefined') { // it never will
        setAt('away');
        return;
      }
      setAt('lost');
      told = window.setTimeout(() => setAt('away'), AWAY_MS);
      if (performance.now() - since > STOOD_MS) losses.current = 0;
      timer = window.setTimeout(asks, Math.min(MOST_MS, FIRST_MS * 2 ** losses.current));
      losses.current += 1;
    };
    const seen = () => {
      clearTimeout(timer);
      if (told && !document.hidden) asks();
    };
    ask.current = lost;
    own.addEventListener('webglcontextlost', lost);
    own.addEventListener('webglcontextcreationerror', lost);
    document.addEventListener('visibilitychange', seen);
    return () => {
      own.removeEventListener('webglcontextlost', lost);
      own.removeEventListener('webglcontextcreationerror', lost);
      document.removeEventListener('visibilitychange', seen);
      clearTimeout(timer);
      clearTimeout(told);
    };
  }, [canvas, key]);
  return { key, at, refused: useCallback(() => ask.current?.(), []) };
}
