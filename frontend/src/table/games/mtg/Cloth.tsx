/** What comes off the loom, laid on the page. */
import { createContext, useContext, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { useBaked, type Job } from './cloth/bake';
import type { Dye } from './cloth/dye';
import { treeBox } from './cloth/ground';
import { ribs } from './cloth/weave';
import type { Layout } from './layout';

/** Woven pixels in a unit. */
export const Grain = createContext(2);
export const useGrain = () => useContext(Grain);

/** `n` units, for a style. */
export const u = (n: number): string => `calc(var(--u) * ${Math.round(n * 100) / 100})`;

export function Sheet({ of, className = '', style }: { of: ImageBitmap | undefined; className?: string; style?: CSSProperties }) {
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

function Woven({ job, className, style }: { job: Job; className?: string; style?: CSSProperties }) {
  const got = useBaked(job);
  return <Sheet of={got?.on} className={`ty-sheet ${className ?? ''}`} style={{ ...style, opacity: got ? 1 : 0 }} />;
}

export function Ground({ l, dyes }: { l: Layout; dyes: { you: Dye[]; foe: Dye[] } }) {
  const { W, H, phone } = l, k = Math.round(l.u * Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) * 100) / 100;
  const job = useMemo<Job>(() => {
    const mid = l.hem.foe.y + l.hem.foe.hang + (l.hem.you.y + l.hem.you.hang - l.hem.foe.y - l.hem.foe.hang) / 2, s = phone ? 0.5 : 1;
    return { what: 'ground', plan: {
      w: Math.round(W), h: Math.round(H), k, scale: phone ? 0.62 : 1, theirs: l.hem.foe, mine: l.hem.you, dyes, border: phone ? 5 : 11,
      beasts: phone ? [{ what: 'rabbit', x: 40, y: mid + 26, s, flip: 1, dye: '#efe2c6' }, { what: 'rabbit', x: 350, y: mid + 20, s, flip: -1, dye: '#c9a27a' }] : [
        { what: 'rabbit', x: 96, y: 398, s, flip: 1, dye: '#efe2c6' }, { what: 'rabbit', x: W - 92, y: 402, s, flip: -1, dye: '#c9a27a' },
        { what: 'bird', x: 214, y: 382, s: 0.84, flip: 1, dye: '#8fb4bd' }, { what: 'bird', x: W - 216, y: 376, s: 0.84, flip: -1, dye: '#e6c063' },
      ],
    } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W, H, k, phone, dyes.you.join(), dyes.foe.join()]);
  return <Woven job={job} className="ty-ground" />;
}

export function Tree({ x, y, h, dyes, seed }: { x: number; y: number; h: number; dyes: Dye[]; seed: number }) {
  const k = useGrain(), { w, up, foot } = treeBox(h);
  return <Woven job={{ what: 'tree', h, dyes, k, seed }} style={{ left: u(x - w / 2), top: u(y - up), width: u(w), height: u(up + foot) }} />;
}

/** The ribs of the warp over everything that is woven. */
export function Ribs() {
  const tile = useMemo(() => {
    try {
      return `url(${ribs(document.createElement('canvas'), 2).toDataURL()})`;
    } catch {
      return 'none'; // no canvas to draw on
    }
  }, []);
  return <div className="ty-ribs" style={{ backgroundImage: tile }} />;
}
