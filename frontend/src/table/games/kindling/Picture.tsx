/** The figure of a creature, or the smoke it leaves, there from the first moment it stands on the table. */
import { useLayoutEffect, useRef } from 'react';
import { cover } from './warm';

const TRIES = 5;
export function Picture({ src, turned = false }: { src: string; turned?: boolean }) {
  const img = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => (img.current ? cover(img.current) : undefined), [src]);
  /** The line was gone for a moment: it is asked for again, and nobody stands there as a torn sheet for the rest of the match (a new player, 2026-12-29). */
  const fails = () => {
    const me = img.current, n = Number(me?.dataset.lost ?? 0) + 1;
    if (!me || n > TRIES) return;
    me.dataset.lost = `${n}`;
    setTimeout(() => { if (me.isConnected) me.src = `${src}?${n}`; }, 600 * n);
  };
  return <img ref={img} src={src} alt="" draggable={false} data-turned={turned ? '' : undefined} onError={fails} onLoad={() => delete img.current?.dataset.lost} />;
}
