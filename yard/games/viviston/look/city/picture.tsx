// The canvas of the city (`canvas.ts`) on a page of React.
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from 'react';
import type { Nearness } from '../../client/berths.ts';
import { burns } from './burns.ts';
import { CityCanvas, HIGH, OVER, type Over, type Shows, WIDE } from './canvas.ts';
import { CITY, comes, has, sharper } from './draw.ts';

/** How many lights are said to be lit now: one that goes is still counted until it is dark. */
export const useBurning = (now: number): number => useSyncExternalStore(burns.subscribe, burns.said, burns.said) ?? now;

/** `w`: its width on a page that is shown `shown` times as large. `to`: how many would be left. */
export function CityPicture({ near = 'far', w, shown, of, drawn, lit, to = lit, over, style }: { readonly near?: Nearness; readonly w: number; readonly shown: number; readonly of: number; readonly drawn: number; readonly lit: number; readonly to?: number | undefined; readonly over?: Over | undefined; readonly style?: CSSProperties }): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null), city = useRef<CityCanvas | null>(null), px = w / 1000, shows = useRef<Shows | null>(null), frame = useRef(0);
  const go = useMemo(() => (): void => { cancelAnimationFrame(frame.current); if (city.current !== null && shows.current !== null && city.current.draw(shows.current)) frame.current = requestAnimationFrame(go); }, []);
  useLayoutEffect(() => { if (ref.current === null) return; if (city.current?.canvas !== ref.current) city.current = new CityCanvas(ref.current); shows.current = { near, px, fine: Math.min(2, devicePixelRatio) * shown, of, drawn, lit, to, over }; const shown_ = (): void => { go(); void sharper(near)?.then(go); }; if (has(near)) shown_(); else void comes(near).then(shown_); }, [near, px, shown, of, drawn, lit, to, over]);
  useEffect(() => { const off = burns.starts(go); return () => { off(); cancelAnimationFrame(frame.current); }; }, []);
  return <span aria-hidden="true" style={{ position: 'relative', display: 'block', flex: 'none', width: w, height: w * CITY, ...style }}><canvas ref={ref} style={{ position: 'absolute', left: -OVER * px, top: -OVER * px, width: WIDE * px, height: HIGH * px, pointerEvents: 'none' }} /></span>;
}
