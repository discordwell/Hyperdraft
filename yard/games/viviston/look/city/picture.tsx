// The picture of Viviston on one canvas: small beside its number in the bar, larger at the end of the way on the map. It shows how many of its lights are left and which ones those are (asked for so, 2026-12-24).
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { pace } from '../../client/move/pace.ts';
import { CITY, type Sheet, dark, lamp, lamps, lights, quarterOf, round, shone, unlit } from './draw.ts';
import { staysOf } from './order.ts';

/** So far the glow of its outermost lights goes over its edge, in a city 1000 wide. */
const OVER = 84;
/** What is drawn once for each size, and after that only put down: the bar is made anew with every page. `ground`: what a light shines on; `lamp`: itself. */
type Laid = { readonly c: HTMLCanvasElement; readonly x: number; readonly y: number };
type Sheets = { readonly base: HTMLCanvasElement; readonly quarters: readonly { readonly ground: Laid; readonly lamp: Laid }[] };
const had = new Map<string, Sheets>();
/** `px`: pixels of the page for each unit of the city; `fine`: dots of the canvas for each of those. */
function sheetsOf(px: number, fine: number, of: number): Sheets {
  const key = [px, fine, of].map((n) => n.toFixed(4)).join(), old = had.get(key);
  if (old !== undefined) { had.delete(key); had.set(key, old); return old; }
  const k = px * fine, sheet = (at: Sheet, draw: (c: CanvasRenderingContext2D) => void): Laid => {
    // On whole dots, or every one of them would be put down a little blurred.
    const x = Math.floor((at.x + OVER) * k), y = Math.floor((at.y + OVER) * k), c = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(at.w * k) + 1), height: Math.max(1, Math.ceil(at.h * k) + 1) }), g = c.getContext('2d')!;
    g.setTransform(k, 0, 0, k, OVER * k - x, OVER * k - y); draw(g); return { c, x, y };
  };
  const made: Sheets = {
    base: sheet({ x: -OVER, y: -OVER, w: 1000 + 2 * OVER, h: 1000 * CITY + 2 * OVER }, (c) => { dark(c, lights(), px, false); for (const at of lamps(of)) unlit(c, at, px); }).c,
    quarters: lamps(of).map((at, q) => ({ ground: sheet(round(quarterOf(q), 60), (c) => shone(c, quarterOf(q))), lamp: sheet(round([at], 74 * 1.5 + 6 / px), (c) => lamp(c, q, at, px)) })),
  };
  had.set(key, made); if (had.size > 4) had.delete(had.keys().next().value!);
  return made;
}
/** How much of its light a quarter has, 0 to 1. */
type Burns = (q: number) => number;
function paint(c: HTMLCanvasElement, { base, quarters }: Sheets, burns: Burns): void {
  if (c.width !== base.width || c.height !== base.height) { c.width = base.width; c.height = base.height; }
  const g = c.getContext('2d')!; g.globalAlpha = 1; g.clearRect(0, 0, c.width, c.height); g.drawImage(base, 0, 0);
  for (const what of ['ground', 'lamp'] as const) quarters.forEach((one, q) => { const a = burns(q), { c: from, x, y } = one[what]; if (a > 0.004) { g.globalAlpha = a; g.drawImage(from, x, y); } });
}
/** While a stop is pointed at, the lights the way there would cost burn low, and those that would come on again begin to. */
const LOW = 0.22, BEGINS = 0.5;
/** So long a light takes from one to the other, ms. */
const EASES = 180;

/** `w`: its width on a page that is shown `shown` times as large. `to`: how many would be left. */
export function CityPicture({ w, shown, of, drawn, lit, to = lit, style }: { readonly w: number; readonly shown: number; readonly of: number; readonly drawn: number; readonly lit: number; readonly to?: number | undefined; readonly style?: CSSProperties }): ReactNode {
  const canvas = useRef<HTMLCanvasElement>(null), now = useRef<number[] | null>(null), frame = useRef(0), px = w / 1000;
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useLayoutEffect(() => {
    const c = canvas.current; if (c === null) return;
    const sheets = sheetsOf(px, Math.min(2, devicePixelRatio) * shown, of), stays = staysOf(drawn, of), goal = stays.map((n) => (n < Math.min(lit, to) ? 1 : n < lit ? LOW : n < to ? BEGINS : 0)), from = now.current ?? goal, ms = EASES * pace(), t0 = performance.now();
    cancelAnimationFrame(frame.current);
    const draw = (): void => { const t = ms === 0 || from === goal ? 1 : Math.min(1, (performance.now() - t0) / ms), at = (now.current = goal.map((to, q) => from[q]! + (to - from[q]!) * t)); paint(c, sheets, (q) => at[q]!); if (t < 1) frame.current = requestAnimationFrame(draw); };
    draw();
  }, [px, shown, of, drawn, lit, to]);
  return <span aria-hidden="true" style={{ position: 'relative', display: 'block', flex: 'none', width: w, height: w * CITY, ...style }}><canvas ref={canvas} style={{ position: 'absolute', left: -OVER * px, top: -OVER * px, width: (1000 + 2 * OVER) * px, height: (1000 * CITY + 2 * OVER) * px, pointerEvents: 'none' }} /></span>;
}
