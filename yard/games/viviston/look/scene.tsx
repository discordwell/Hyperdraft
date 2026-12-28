// The picture of somebody who is met, as large as the page has room for (asked for so, 2026-12-23): it lies behind her, still, as it is painted. Lifted it is small, before her, and goes along with the pointer; taken it goes into her.
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Spot } from '../client/fight/arms-types.ts';
import { calm, under } from '../client/her-layer.tsx';
import { opening } from '../client/move/pace.ts';
import type { Sized } from './row.ts';

/** `stands`: in its place; `quiet`: there too, while another is meant; `dark`: there, and about to be left; `up`: lifted; or it goes `into` her at that spot of the screen. */
export type Goes = 'stands' | 'quiet' | 'dark' | 'up' | { readonly into: Spot };
type Seat = Spot & { readonly s: number };

/** `at`: where the pointer is, on the screen, and `small`: how large it is there beside its size on the page. `stays`: asked as it goes away: it is gone at once then, and otherwise it fades. */
export function Scene({ thing, box, goes, at, small, stays, children }: { readonly thing: Sized; readonly box: Pick<DesignBox, 'scale' | 'offset'>; readonly goes: Goes; readonly at: { readonly current: Spot }; readonly small: number; readonly stays: () => boolean; readonly children: ReactNode }): ReactNode {
  const [host] = useState(() => (typeof document === 'undefined' ? null : Object.assign(document.createElement('div'), { className: 'lk-scene' }))), told = useRef({ thing, box, goes, small, stays }); told.current = { thing, box, goes, small, stays };
  const up = goes === 'up' || typeof goes === 'object';
  useLayoutEffect(() => { if (host !== null) (up ? under().front : under().hold).append(host); }, [host, up]);
  useLayoutEffect(() => {
    if (host === null) return;
    let frame = 0, last = 0, seat: Seat | null = null;
    const draw = (t: number): void => {
      frame = requestAnimationFrame(draw);
      const { thing, box: { scale: k, offset }, goes, small } = told.current, still = calm(), into = typeof goes === 'object' ? goes.into : null, dt = Math.min(0.1, (t - last) / 1000), share = (quick: number): number => (still ? 1 : 1 - Math.exp(-dt * quick)); last = t;
      const to: Seat = into !== null ? { ...into, s: 0.05 } : goes === 'up' ? { ...at.current, s: small } : { x: thing.x * k + offset.x, y: thing.y * k + offset.y, s: 1 }, was = seat ?? to, a = share(goes === 'up' ? 26 : 9);
      seat = { x: was.x + (to.x - was.x) * a, y: was.y + (to.y - was.y) * a, s: was.s + (to.s - was.s) * share(9) };
      host.style.width = `${thing.w * k}px`; host.style.height = `${thing.h * k}px`; host.style.transform = `translate(${(seat.x - (thing.w * k) / 2).toFixed(1)}px, ${(seat.y - (thing.h * k) / 2).toFixed(1)}px) scale(${seat.s.toFixed(4)})`;
    };
    draw(performance.now());
    return () => {
      cancelAnimationFrame(frame); const k = opening(); host.remove(); if (k === 0 || document.hidden || told.current.stays()) return;
      const gone = host.cloneNode(true) as HTMLElement; gone.style.animation = 'none'; under().hold.append(gone); gone.animate([{ opacity: getComputedStyle(gone).opacity }, { opacity: 0 }], { duration: 320 * k, fill: 'forwards' }).finished.then(() => gone.remove(), () => gone.remove());
    };
  }, [host]);
  useEffect(() => { if (host !== null) host.dataset['goes'] = typeof goes === 'object' ? 'into' : goes; }, [host, goes]);
  return host === null ? null : createPortal(children, host);
}
/** What of the picture is seen, where it is cut at its sides (`aboard-lay.ts`). */
export const cutAt = (middle: number): CSSProperties => ({ objectPosition: `${(100 * middle).toFixed(1)}% 50%` });
