// The last ship before the city, on the map, and its stroke at a light (`before.ts`).
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useTip } from '../../../../packages/shell/src/ui/Tip.tsx';
import type { CityHangs, Rect } from '../../client/berths.ts';
import { CHART } from '../../client/words.ts';
import type { Painting } from '../softly.ts';
import { usePainting } from '../softly-page.ts';
import { type Before, STONE, beforeOf, lightOf, rectOf, secondRect, shapeOf, struckAt } from './before.ts';
import { FLASH, burns } from './burns.ts';
import { type Spot, door, strikes } from './draw.ts';
import { staysOf } from './order.ts';

/** Room round it on its own canvas, in pixels of the page. */
const ROUND = 4;
/** It stands in the glow of the lights behind it: they catch the stone along its upper edge and the one toward them, the more of them there are, and the stone itself is hardly seen. `k`: dots of the canvas for each pixel of the page; `w`, `h`: how large it is there. */
function paint(c: HTMLCanvasElement, im: Painting, of: Before, k: number, w: number, h: number, [ink, least]: readonly [string, string], glows: number): void {
  const { cut: [sx, sy, sw, sh], layers } = of, all = [Math.ceil((w + 2 * ROUND) * k), Math.ceil((h + 2 * ROUND) * k)] as const, sheet = (): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const s = Object.assign(document.createElement('canvas'), { width: all[0], height: all[1] }); return [s, s.getContext('2d')!]; };
  const [whole, s] = sheet(); s.imageSmoothingQuality = 'high'; for (let i = 0; i < layers; i++) s.drawImage(im, sx, sy, sw, sh, ROUND * k, ROUND * k, w * k, h * k);
  [c.width, c.height] = all; const g = c.getContext('2d')!, over = (how: GlobalCompositeOperation, draw: () => void): void => { g.globalCompositeOperation = how; draw(); }, inks = (ink: string) => (): void => { g.fillStyle = ink; g.fillRect(0, 0, ...all); };
  g.drawImage(whole, 0, 0); over('multiply', inks(ink)); over('lighten', inks(least)); over('destination-in', () => g.drawImage(whole, 0, 0));
  // The light falls on it from the right and from above, a breath of it into the stone and all of it on the edge.
  const falls = (strong: number): CanvasGradient => { const l = g.createLinearGradient(all[0] * 0.2, all[1], all[0], 0); for (const [at, a] of [[0, 0], [0.55, 0.3], [1, 1]] as const) l.addColorStop(at, `rgba(255,190,130,${a * strong})`); return l; };
  over('source-atop', () => { g.fillStyle = falls(0.16 * glows); g.fillRect(0, 0, ...all); });
  const [edge, e] = sheet(), thick = 1.4 * k, warm = e.createLinearGradient(0, 0, all[0], 0); for (const [at, a] of [[0, 0.3], [0.3, 0.7], [0.7, 1], [1, 1]] as const) warm.addColorStop(at, `rgba(255,196,140,${a})`);
  e.drawImage(whole, 0, 0); e.globalCompositeOperation = 'destination-out'; e.drawImage(whole, -thick, thick); e.globalCompositeOperation = 'source-in'; e.fillStyle = warm; e.fillRect(0, 0, ...all);
  over('source-over', () => { g.globalAlpha = glows; g.drawImage(edge, 0, 0); g.globalAlpha = 1; });
  // Its own light is never out.
  const at = lightOf(of, { x: ROUND + w / 2, y: ROUND + h / 2, w: w / 2, h: h / 2 }); g.setTransform(k, 0, 0, k, 0, 0); door(g, at, Math.max(1.15, h / 26));
}
function Shape({ of, near, w, h, shown, glows }: { readonly of: Before; readonly near: CityHangs['near']; readonly w: number; readonly h: number; readonly shown: number; readonly glows: number }): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null), [im, sharp] = usePainting(of.src), k = Math.min(2, devicePixelRatio) * shown;
  useLayoutEffect(() => { if (ref.current !== null && im !== null) paint(ref.current, im, of, k, w, h, STONE[near === 'far' ? 'far' : 'middle'], glows); }, [im, sharp, of, w, h, k, near, glows]);
  return <canvas ref={ref} style={{ position: 'absolute', left: -ROUND, top: -ROUND, width: w + 2 * ROUND, height: h + 2 * ROUND }} />;
}
/** So far round all of it the strokes are drawn, in pixels of the page. */
const EDGE = 40;
/** `stop`: where the light is of the ship that ends the act, for in the last one that is where it strikes from. */
export function BeforeCity({ last, second, at, stop, shown, of, drawn, lit }: { readonly last: string | null; /** Who lies behind that one, on Hard. */ readonly second: string | null; readonly at: CityHangs; readonly stop: Spot | null; readonly shown: number; readonly of: number; readonly drawn: number; readonly lit: number }): ReactNode {
  const is = useMemo(() => beforeOf(last, at.near), [last, at.near]), rect = is === null ? null : rectOf(is, at), behind = useMemo(() => shapeOf(second), [second]), its = behind === null ? null : secondRect(behind, at, stop), tip = useTip(CHART.before), another = useTip(CHART.behind), ref = useRef<HTMLCanvasElement>(null);
  const from = is !== null && rect !== null ? lightOf(is, rect) : at.near === 'near' ? stop : null, high = at.w * 0.61;
  const x0 = Math.min(at.x - at.w / 2, from?.x ?? Infinity) - EDGE, y0 = Math.min(at.y - high / 2, from?.y ?? Infinity) - EDGE, w = Math.max(at.x + at.w / 2, from?.x ?? 0) + EDGE - x0, h = Math.max(at.y + high / 2, from?.y ?? 0) + EDGE - y0;
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d'); if (c === null || !g || from === null) return;
    const k = shown * Math.min(2, devicePixelRatio), stays = staysOf(drawn, of); let frame = 0, empty = true;
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    const draw = (): void => {
      if (!empty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); }
      g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); empty = true;
      for (const { nth, since } of burns.struck()) if (strikes(g, from, struckAt(stays.indexOf(nth), at, [rect, its].filter((r) => r !== null)), since / FLASH)) empty = false;
      // One that is empty is taken off the page: a browser may go on showing what was on it.
      c.style.visibility = empty ? 'hidden' : 'visible'; if (burns.busy()) frame = requestAnimationFrame(draw);
    };
    draw(); const off = burns.starts(() => { cancelAnimationFrame(frame); draw(); });
    return () => { off(); cancelAnimationFrame(frame); };
  }, [last, second, at.near, x0, y0, w, h, shown, of, drawn, from?.x, from?.y]);
  const lies = (it: Before, r: Rect): ReactNode => <Shape of={it} near={at.near} w={r.w * 2} h={r.h * 2} shown={shown} glows={0.25 + (0.75 * lit) / of} />, box = (r: Rect): CSSProperties => ({ left: r.x - r.w, top: r.y - r.h, width: r.w * 2, height: r.h * 2 });
  return (
    <>
      {behind !== null && its !== null && <div className="lk-before" {...another} data-second={second} style={box(its)}>{lies(behind, its)}</div>}
      {is !== null && rect !== null && <div className="lk-before" {...tip} data-before={last} style={box(rect)}>{lies(is, rect)}</div>}
      {from !== null && <canvas ref={ref} className="lk-before-strikes" aria-hidden="true" style={{ left: x0, top: y0, width: w, height: h }} />}
    </>
  );
}
