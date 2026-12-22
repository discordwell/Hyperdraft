/**
 * A game's picture on the shelf: `pictures/<id>.webp` and the same for a phone, `pictures/<id>-small.webp`: a moment of
 * its own fight taken by `scripts/shelf/shoot.mjs`. A game nobody has photographed yet shows the cover its build brought,
 * two of its paintings, or its name on a colour of its own.
 */
import { useEffect, useRef, useState } from 'react';
import { pic } from '../table/kit/face';

const TAKEN = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' });

/** How wide a picture is, whole and for a phone (shoot.mjs). */
const WIDE = { roguelike: [1280, 800], card: [1040, 450] } as const;
/** The width of box to choose for, which is not the box's own: every phone takes the small picture, still two dots to a
 * point there, and every larger window the whole one. */
const CHOOSE = { roguelike: '(max-width: 700px) 260px, 1200px', card: '(max-width: 700px) 150px, 900px' } as const;

/** The same colour for the same game, spread round the wheel. */
const hue = (id: string): number => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/** True once the element is within half a screen of the window. A browser's own `loading="lazy"` begins as much as three
 * screens ahead on a slow line, which on a phone is nearly the whole shelf, all at once with the picture being looked at. */
function useNear(already: boolean) {
  const at = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(already || !('IntersectionObserver' in window));
  useEffect(() => {
    if (near || !at.current) return;
    const watch = new IntersectionObserver((seen) => seen.some((s) => s.isIntersecting) && setNear(true), { rootMargin: '50% 0px' });
    watch.observe(at.current);
    return () => watch.disconnect();
  }, [near]);
  return { at, near };
}

interface PictureProps {
  id: string;
  name: string;
  cover?: string | null;
  faces?: readonly [string, string];
  kind?: keyof typeof WIDE;
  /** On the first screen: it is asked for at once. The others load as they come near. */
  first?: boolean;
}

export function Picture({ id, name, cover = null, faces, kind = 'card', first = false }: PictureProps) {
  const [broken, setBroken] = useState(false);
  const { at, near } = useNear(first);
  const taken = TAKEN[`./pictures/${id}.webp`];
  const small = TAKEN[`./pictures/${id}-small.webp`];
  const src = taken ?? cover;
  if (!broken && !near && (src || faces)) return <span ref={at} className="shelf-ahead" />;
  const load = { alt: '', decoding: 'async', onError: () => setBroken(true), ...(first && { fetchpriority: 'high' }) } as const;
  if (!broken && src) return <img src={src} {...(taken && small && { srcSet: `${small} ${WIDE[kind][1]}w, ${taken} ${WIDE[kind][0]}w`, sizes: CHOOSE[kind] })} {...load} />;
  if (!broken && faces) return <span className="shelf-faces">{faces.map((art) => <img key={art} src={pic(art, 320)} {...load} />)}</span>;
  return <span className="shelf-plate" style={{ background: `oklch(0.42 0.09 ${hue(id)})` }}>{name}</span>;
}
