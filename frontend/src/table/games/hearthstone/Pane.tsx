/** Glass on the page: a picture painted once by a worker, laid down unlit with its lit self over it. */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Painting } from '../../kit';
import { useBaked, type Job } from './bake';
import type { Edge, Shape } from './paint/pane';

/** Pixels of the screen in one of the page. */
export const SCREEN = typeof devicePixelRatio === 'number' ? Math.min(2, devicePixelRatio) : 1;
/** Pixels of the screen in a unit of the layout. */
export const Scale = createContext(SCREEN);
export const useScale = () => useContext(Scale);

export function Picture({ of, className = '', style }: { of: ImageBitmap | undefined; className?: string; style?: CSSProperties }) {
  const own = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const sheet = own.current;
    if (!sheet || !of || !of.width) return;
    sheet.width = of.width;
    sheet.height = of.height;
    sheet.getContext('2d')?.drawImage(of, 0, 0);
  }, [of]);
  return <canvas ref={own} className={className} style={style} aria-hidden />;
}

/** Both sides of a baked picture. `data-lit` on it or on what it stands in says how much of the day comes through. */
export function Lit({ job, className = '' }: { job: Job; className?: string }) {
  const got = useBaked(job);
  return (
    <span className={`hs-glass ${className}`} data-ready={got ? '' : undefined}>
      <Picture of={got?.off} className="hs-off" />
      <Picture of={got?.on} className="hs-on" />
    </span>
  );
}

const SIZES: Record<Shape, [number, number]> = { pane: [160, 208], round: [150, 150], stone: [68, 76], plate: [74, 94], hero: [290, 432] };
export const jobOf = (art: string, shape: Shape, edge: Edge, k: number, [w, h] = SIZES[shape]): Job =>
  ({ what: 'pane', art, shape, edge, w: Math.round(w * k), h: Math.round(h * k) });

/** How long a painting still lies over the glass that takes its place (`hs-turns` in the CSS). */
const TURNS_MS = 420;

/** A card's pane, from its painting. The painting itself stands there until its glass is cut, and stays where the browser cannot make glass. */
export function Pane({ art, shape, edge = 'warm', size }: { art: string; shape: Shape; edge?: Edge; size?: [number, number] }) {
  const k = useScale(), got = useBaked(jobOf(art, shape, edge, k, size)), [painted, setPainted] = useState(!got);
  useEffect(() => {
    if (!got || !painted) return;
    const timer = setTimeout(setPainted, TURNS_MS, false);
    return () => clearTimeout(timer);
  }, [got, painted]);
  return (
    <span className="hs-glass" data-shape={shape} data-edge={edge} data-ready={got ? '' : undefined}>
      {got && <Picture of={got.off} className="hs-off" />}
      {got && <Picture of={got.on} className="hs-on" />}
      {(!got || painted) && <Painting art={art} width={shape === 'hero' ? 320 : 160} />}
    </span>
  );
}
