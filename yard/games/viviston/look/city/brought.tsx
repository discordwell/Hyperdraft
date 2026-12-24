// What she carries comes to the city: each light rises from its own place along her back, over all that lies between, and falls onto its quarter, which catches from it. It is what the whole run was for (asked for so, 2026-12-24).
import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import type { CityHangs, Lying } from '../../client/berths.ts';
import { burns } from './burns.ts';
import { CITY, flies, lampOf } from './draw.ts';
import { HIGH, OVER, WIDE } from './picture.tsx';
import { staysOf } from './order.ts';

/** From where to where along her they start, and how high over her middle, for her length. */
const RACKS = [-0.32, 0.26] as const, BACK = 0.07;
export function Brought({ her, at: { near, x, y, w }, shown, of, drawn }: { readonly her: Lying; readonly at: CityHangs; readonly shown: number; readonly of: number; readonly drawn: number }): ReactNode {
  const ref = useRef<HTMLCanvasElement>(null), px = w / 1000, left = x - w / 2, top = y - (w * CITY) / 2;
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d'); if (c === null || !g) return;
    const k = px * shown * Math.min(2, devicePixelRatio), stays = staysOf(drawn, of); let frame = 0, empty = true;
    c.width = Math.ceil(WIDE * k); c.height = Math.ceil(HIGH * k);
    const draw = (): void => {
      const all = burns.brought();
      if (!empty) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); }
      g.setTransform(k, 0, 0, k, OVER * k, OVER * k); empty = all.length === 0;
      for (const { nth, t, along } of all) flies(g, { x: (her.x + (RACKS[0] + (RACKS[1] - RACKS[0]) * along) * her.w - left) / px, y: (her.y - BACK * her.w - top) / px }, lampOf(near, stays.indexOf(nth)), t, px * shown);
      if (burns.busy()) frame = requestAnimationFrame(draw);
    };
    draw(); const off = burns.starts(() => { cancelAnimationFrame(frame); draw(); });
    return () => { off(); cancelAnimationFrame(frame); };
  }, [near, px, shown, of, drawn, left, top, her.x, her.y, her.w]);
  return <canvas ref={ref} className="lk-viviston-brought" aria-hidden="true" style={{ left: left - OVER * px, top: top - OVER * px, width: WIDE * px, height: HIGH * px }} />;
}
