// The light of the city on her: warm on the side that is turned to it, and along the edges there (asked for so, 2026-12-23).
import { her } from '../client/her-layer.tsx';
import { picture } from './art.ts';
import { FLANK as F } from './flank.ts';
import { laid } from './limbs.ts';

/** Which way the light comes from, as so many dots of her picture its edge is wide, and how soft that is. */
const EDGE = { x: 15, y: -9, soft: 3 } as const;
/** Before her, in `host`; it lies on her wherever she is. */
export function shine(host: HTMLElement): { dispose(): void } {
  const canvas = Object.assign(document.createElement('canvas'), { className: 'lk-shine', width: F.w, height: F.h }), g = canvas.getContext('2d')!; let frame = 0; host.append(canvas);
  const across = (c: CanvasRenderingContext2D, ...stops: readonly (readonly [at: number, much: number])[]): void => { const from = c.createLinearGradient(F.w, 0, 0.12 * F.w, 0.5 * F.h); for (const [at, much] of stops) from.addColorStop(at, `rgba(255,201,132,${much})`); c.globalCompositeOperation = 'source-in'; c.fillStyle = from; c.fillRect(0, 0, F.w, F.h); };
  void picture(F.picture).then((own) => {
    const edge = Object.assign(document.createElement('canvas'), { width: F.w, height: F.h }), e = edge.getContext('2d')!;
    e.drawImage(own, 0, 0, F.w, F.h); e.globalCompositeOperation = 'destination-out'; e.drawImage(own, -EDGE.x, -EDGE.y, F.w, F.h); across(e, [0, 0.95], [0.4, 0.5], [1, 0.1]);
    g.drawImage(own, 0, 0, F.w, F.h); across(g, [0, 0.42], [0.35, 0.2], [0.8, 0]);
    // Only on her: what is soft of it does not go out over her edge.
    const soft = Object.assign(document.createElement('canvas'), { width: F.w, height: F.h }), s = soft.getContext('2d')!; s.filter = `blur(${EDGE.soft}px)`; s.drawImage(edge, 0, 0); s.filter = 'none'; s.globalCompositeOperation = 'destination-in'; s.drawImage(own, 0, 0, F.w, F.h);
    g.globalCompositeOperation = 'source-over'; g.drawImage(soft, 0, 0); canvas.dataset['stands'] = 'true';
  });
  const draw = (): void => { frame = requestAnimationFrame(draw); const on = laid(); if (on === null || her()?.coming() === true) return; const o = on.at(0, 0), c = on.k * Math.cos(on.turn), z = on.k * Math.sin(on.turn); canvas.style.transform = `matrix(${c}, ${z}, ${-z}, ${c}, ${o.x}, ${o.y})`; };
  frame = requestAnimationFrame(draw);
  return { dispose() { cancelAnimationFrame(frame); canvas.remove(); } };
}
