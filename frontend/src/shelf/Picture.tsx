/**
 * A game's picture on the shelf: `pictures/<id>.webp` and the same for a phone, `pictures/<id>-small.webp`: a moment of
 * its own fight taken by `scripts/shelf/shoot.mjs`. A game nobody has photographed yet shows the cover its build brought,
 * two of its paintings, or its name on a colour of its own.
 */
import { useEffect, useRef, useState } from 'react';
import { pic } from '../table/kit/face';

const TAKEN = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' });

/** The two sizes of a picture (shoot.mjs), a roguelike's and a card game's, and the width of box each is chosen for. The
 * widths are not the boxes' own: they have every phone take the small one, which is still two dots to a point there, and
 * every larger window the full one of a roguelike. */
const SIZES = {
  large: { wide: 1280, small: 800, sizes: '(max-width: 700px) 260px, 1200px' },
  small: { wide: 720, small: 450, sizes: '(max-width: 700px) 150px, 340px' },
} as const;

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
  /** How large its box is. */
  size?: keyof typeof SIZES;
  /** On the first screen: it is asked for at once. The others load as they come near. */
  first?: boolean;
}

export function Picture({ id, name, cover = null, faces, size = 'small', first = false }: PictureProps) {
  const [broken, setBroken] = useState(false);
  const { at, near } = useNear(first);
  const taken = TAKEN[`./pictures/${id}.webp`];
  const small = TAKEN[`./pictures/${id}-small.webp`];
  const src = taken ?? cover;
  if (!broken && !near && (src || faces)) return <span ref={at} className="shelf-ahead" />;
  const load = { alt: '', decoding: 'async', onError: () => setBroken(true), ...(first && { fetchpriority: 'high' }) } as const;
  const of = SIZES[size];
  if (!broken && src) return <img src={src} {...(taken && small && { srcSet: `${small} ${of.small}w, ${taken} ${of.wide}w`, sizes: of.sizes })} {...load} />;
  if (!broken && faces) return <span className="shelf-faces">{faces.map((art) => <img key={art} src={pic(art, 320)} {...load} />)}</span>;
  return <span className="shelf-plate" style={{ background: `oklch(0.42 0.09 ${hue(id)})` }}>{name}</span>;
}
