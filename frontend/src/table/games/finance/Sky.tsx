/** Rain when the Rate is high, a little paper in the air when it is not, and the scraps of a balloon that bursts. */
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MutableRefObject } from 'react';
import { still } from '../../kit/motion';
import { imageOf } from './art';
import type { Who } from '../../types';
import { SWELLS } from './blow';

interface Rect { x: number; y: number; w: number; h: number }
/** Where a balloon hung last, as it was drawn; `el` with its numbers in its `box`, and where its gear was. */
export interface Stood { who?: Who; x: number; y: number; w: number; h: number; draw: string; debt: number; turned?: boolean; gone?: boolean; el?: HTMLElement; box?: Rect; gear?: (Rect & { draw: string })[] }
interface Scrap { img: HTMLImageElement; at: Stood; from: number; to: number; dx: number; dy: number; spin: number; t0: number; since: number; first: boolean }

const COLOURS = ['#ff7a5c', '#ffd23e', '#7fc4ff', '#ff9ad0', '#fff6e2'];
const LIFE = 900;
/** Who bursts in this beat, and when each goes off, in ms from now. */
export interface Burst { ids: string[]; at: number[]; n: number }
const PARTY = 230;

const DROPS = { w: 720, h: 960 }, PAPERS = 15;
/** Always the same numbers from 0 to 1. */
const some = (i: number) => { const v = Math.sin(i * 127.1 + 3) * 43758.5453; return v - Math.floor(v); };
/** A sheet of rain, which falls past again and again (`.fi-rain`). */
const sheet = (n: number, from: number) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${DROPS.w}" height="${DROPS.h}"><path stroke="#d6e2ff" stroke-width="1.4" stroke-opacity=".46" d="${Array.from({ length: n }, (_, i) => {
  const long = 16 + 16 * some(from + i * 3);
  return `M${(5 + some(from + i * 3 + 1) * (DROPS.w - 10)).toFixed(0)} ${(some(from + i * 3 + 2) * (DROPS.h - 34)).toFixed(0)}l${(-long * 0.15).toFixed(1)} ${long.toFixed(0)}`;
}).join('')}"/></svg>`)}")`;
const NEAR = sheet(26, 1), FAR = sheet(34, 200);

/** What is in the air all day. The browser moves it by itself, in the same ten to sixteen steps a second for all of it: drawn on a canvas as
 *  large as the street it took two to three times the work (measured without a graphics card, 2026-12-23). */
export function Air({ rate }: { rate: number }) {
  if (rate >= 2) return <>{rate >= 3 && <i className="fi-rain" data-far="" style={{ backgroundImage: FAR }} />}<i className="fi-rain" style={{ backgroundImage: NEAR }} /></>;
  return <>{Array.from({ length: PAPERS }, (_, i) => {
    const every = 18 + 2 * ((i * 5) % 7); // even: a step is a tenth of a second for each of them
    return <i key={i} className="fi-paper" style={{ left: `${(some(i) * 100).toFixed(1)}%`, background: COLOURS[i % COLOURS.length], '--steps': every * 10 / 4, animationDuration: `${every}s, 1.6s`, animationDelay: `${-Math.round(some(i + 40) * every * 10) / 10}s, ${-(i % 16) / 10}s` } as CSSProperties} />;
  })}</>;
}

/** The scraps of what bursts; and, `party`, all the paper of the street in the air: you have won. */
export function Sky({ burst, stood, party }: { party: boolean; burst: Burst | null; stood: MutableRefObject<Map<string, Stood>> }) {
  const own = useRef<HTMLCanvasElement>(null);
  const scraps = useRef<Scrap[]>([]);
  const wake = useRef<() => void>(() => {});
  useLayoutEffect(() => { // in the very picture in which the balloon itself is gone
    if (!burst) return;
    burst.ids.forEach((id, nth) => {
      const at = stood.current.get(id);
      if (!at) return;
      const img = imageOf(at.draw, at.debt), n = still() ? 1 : burst.ids.length > 6 ? 9 : 13, since = performance.now(), t0 = since + burst.at[nth];
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) / n * Math.PI * 2, v = 0.35 + ((i * 7) % 5) * 0.09;
        scraps.current.push({ img, at, from: i / n * Math.PI * 2, to: (i + 1) / n * Math.PI * 2, dx: Math.cos(a) * v, dy: Math.sin(a) * v - 0.22, spin: ((i * 5) % 7 - 3) * 0.0013, t0, since, first: !i });
      }
    });
    wake.current();
  }, [burst, stood]);

  useEffect(() => {
    const c = own.current;
    const g = c?.getContext?.('2d');
    if (!c || !g) return;
    const calm = still(), paper = party && !calm; // calm: each of a string only hangs there until its turn, and is gone
    let frame = 0, last = 0;
    const bits = Array.from({ length: paper ? PARTY : 0 }, () => ({ x: Math.random(), y: -0.1 - Math.random() * 1.3, v: (0.6 + Math.random() * 0.6) * 7, k: Math.random() }));
    const draw = (now: number) => {
      const flying = scraps.current.length > 0;
      c.hidden = !flying && !paper;
      if (c.hidden) { frame = 0; return; }
      frame = requestAnimationFrame(draw);
      if (!flying && now - last < 33) return; // the whole street is drawn again each time, and a weak computer feels that
      const w = c.clientWidth, h = c.clientHeight, dpr = paper ? 1 : Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const dt = Math.min(100, now - last);
      last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      bits.forEach((b, i) => {
        b.y += b.v * dt / 24000;
        if (b.y > 1) { b.y = -0.03; b.x = Math.random(); }
        g.save();
        g.translate(b.x * w + Math.sin(now / 900 + i) * 14, b.y * h);
        g.rotate(now / 700 * (b.k - 0.5) + i);
        g.fillStyle = COLOURS[i % COLOURS.length];
        g.globalAlpha = 0.85;
        const wide = 8 + (i % 3) * 3, tall = 19 * Math.abs(Math.cos(now / (170 + b.k * 120) + i));
        g.fillRect(-wide / 2, -tall / 2, wide, tall);
        g.restore();
      });
      scraps.current = scraps.current.filter((s) => now - s.t0 < (calm ? 0 : LIFE));
      for (const s of scraps.current) {
        const { x, y, w: sw, h: sh } = s.at;
        if (!s.img.complete || !s.img.naturalWidth) continue;
        if (now < s.t0) { // whole yet: the nearer its turn is, the fuller it gets and the harder it trembles
          if (!s.first) continue;
          const near = calm ? 0 : (now - s.since) / (s.t0 - s.since || 1), full = calm ? 1 : 1 + 0.1 * near ** 2 + 0.1 * Math.max(0, 1 - (s.t0 - now) / SWELLS), wild = calm ? 0 : 1 + 3.5 * near;
          g.save();
          g.translate(x + sw / 2 + Math.sin(now / 9 + x) * wild, y + sh / 2 + Math.cos(now / 7 + y) * wild * 0.6);
          g.rotate(Math.sin(now / 23 + x) * 0.05 * near);
          g.scale(s.at.turned ? -full : full, full);
          g.drawImage(s.img, -sw / 2, -sh / 2, sw, sh);
          g.restore();
          continue;
        }
        const t = now - s.t0, k = t / LIFE, far = 1 - (1 - k) ** 3;
        g.save();
        g.globalAlpha = 1 - k ** 3;
        g.translate(x + sw / 2 + s.dx * far * 460, y + sh / 2 + s.dy * far * 460 + k * k * 300);
        g.rotate(s.spin * t);
        g.scale(s.at.turned ? -1 : 1, 1);
        g.beginPath();
        g.moveTo(0, 0);
        const mid = (s.from + s.to) / 2, r = Math.max(sw, sh) * 0.75;
        g.lineTo(Math.cos(s.from) * r, Math.sin(s.from) * r);
        g.lineTo(Math.cos(mid) * r * 0.62, Math.sin(mid) * r * 0.62);
        g.lineTo(Math.cos(s.to) * r, Math.sin(s.to) * r);
        g.closePath();
        g.clip();
        g.drawImage(s.img, -sw / 2, -sh / 2, sw, sh);
        g.restore();
      }
    };
    const start = () => {
      if (frame && !scraps.current.length) return;
      cancelAnimationFrame(frame);
      last = performance.now();
      draw(last);
    };
    wake.current = start;
    start();
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', start);
    };
  }, [party]);
  return <canvas ref={own} className="fi-sky" aria-hidden hidden />;
}
