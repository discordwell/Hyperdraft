/** The figure of a creature, or the smoke it leaves, there from the first moment it stands on the table. */
import { useLayoutEffect, useRef } from 'react';
import { cover } from './warm';

export function Picture({ src, turned = false }: { src: string; turned?: boolean }) {
  const img = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => (img.current ? cover(img.current) : undefined), [src]);
  return <img ref={img} src={src} alt="" draggable={false} data-turned={turned ? '' : undefined} />;
}
