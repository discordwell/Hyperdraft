/**
 * A game's picture on the shelf: `pictures/<id>.webp` and the same for a phone, `pictures/<id>-small.webp`: a moment of
 * its own fight taken by `scripts/shelf/shoot.mjs`. A roguelike's build that was photographed as it was published brings its
 * own, which goes before them. A game nobody has photographed yet shows the cover its build brought, two of its paintings,
 * or its name on a colour of its own. Printed cards that are not ours to publish are windows in the photograph: the page
 * lays them behind it (`pictures/laid.json`), from where the game itself has them.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { pic } from '../table/kit/face';
import FAINT from './pictures/faint.json';
import LAID from './pictures/laid.json';

const TAKEN = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' });

/** How wide a picture is, whole and for a phone (shoot.mjs). */
const WIDE = { roguelike: [1280, 800], card: [1040, 450] } as const;
/** The width of box to choose for, which is not the box's own: every phone takes the small picture, still two dots to a
 * point there, and every larger window the whole one. */
const CHOOSE = { roguelike: '(max-width: 700px) 260px, 1200px', card: '(max-width: 700px) 150px, 900px' } as const;

/** A painting behind the photograph: where its middle is and how wide it is, in shares of the picture, and how much of it
 * is cut away above, right, below and left, in shares of itself. */
interface Lies {
  art: string;
  x: number;
  y: number;
  w: number;
  cut?: number[];
}

/** The same colour for the same game, spread round the wheel. */
const hue = (id: string): number => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/** True once the element is within half a screen of the window. A browser's own `loading="lazy"` begins as much as three
 * screens ahead on a slow line, which on a phone is nearly the whole shelf, all at once with the picture being looked at. */
function useNear(already: boolean) {
  const at = useRef<HTMLSpanElement>(null);
  const [near, setNear] = useState(already || !('IntersectionObserver' in window));
  useLayoutEffect(() => { // what is in sight already comes with the first picture of the page
    const box = at.current?.getBoundingClientRect();
    if (!near && box?.height && box.top < window.innerHeight * 1.5) setNear(true);
  }, [near]);
  useEffect(() => {
    if (near || !at.current) return;
    const watch = new IntersectionObserver((seen) => seen.some((s) => s.isIntersecting) && setNear(true), { rootMargin: '50% 0px' });
    watch.observe(at.current.closest('.shelf-row') ?? at.current); // in a row that is pushed along, those outside it come with it
    return () => watch.disconnect();
  }, [near]);
  return { at, near };
}

/** A picture of a game in its two sizes, and sixteen dots of it. */
export interface Photograph {
  src: string;
  small: string;
  faint: string;
}

/** What a build brought to be shown of it: the photograph taken of it as it was published, and a cover, or neither. */
export interface Cover {
  photograph: Photograph | null;
  painted: string | null;
}

interface PictureProps {
  id: string;
  name: string;
  cover?: Cover;
  faces?: readonly [string, string];
  kind?: keyof typeof WIDE;
  /** On the first screen: it is asked for at once. The others load as they come near. */
  first?: boolean;
}

export function Picture({ id, name, cover, faces, kind = 'card', first = false }: PictureProps) {
  const [broken, setBroken] = useState(0); // how many of them did not come
  const [here, setHere] = useState(false);
  const { at, near } = useNear(first);
  const taken = TAKEN[`./pictures/${id}.webp`];
  const bundled: Partial<Photograph> | null = taken ? { src: taken, small: TAKEN[`./pictures/${id}-small.webp`], faint: (FAINT as Record<string, string>)[id] } : null;
  const shown = [cover?.photograph, bundled, cover?.painted ? { src: cover.painted } : null].filter((p): p is Partial<Photograph> => Boolean(p))[broken];
  const laid = (LAID as Record<string, Lies[]>)[id] ?? [];
  const ground: CSSProperties | undefined = shown?.faint ? { backgroundImage: `url(${shown.faint})` } : undefined;
  if (!broken && !near && (shown || faces)) return <span ref={at} className="shelf-ahead" style={ground} />;
  const load = { alt: '', decoding: 'async', onError: () => setBroken((n) => n + 1), fetchpriority: first ? 'high' : 'low' } as const; // low: on a slow line the game that is pressed goes before the others' pictures
  if (shown) {
    // It comes out of its own colours (`faint`: sixteen dots of it, which came with the page or the list).
    return (
      <span className="shelf-ahead" style={ground}>
        {shown === bundled && laid.map((c) => <img key={`${c.art} ${c.x}`} className="shelf-laid" src={pic(c.art, c.w > 0.15 ? 320 : 160)} alt="" decoding="async" style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%`, width: `${c.w * 100}%`, clipPath: c.cut && `inset(${c.cut.map((n) => `${n * 100}%`).join(' ')})` }} />)}
        <img key={shown.src} ref={(img) => void (img?.complete && img.naturalWidth && setHere(true))} data-here={here ? '' : undefined} onLoad={() => setHere(true)}
          src={shown.src} {...(shown.small && { srcSet: `${shown.small} ${WIDE[kind][1]}w, ${shown.src} ${WIDE[kind][0]}w`, sizes: CHOOSE[kind] })} {...load} />
      </span>
    );
  }
  if (!broken && faces) return <span className="shelf-faces">{faces.map((art) => <img key={art} src={pic(art, 320)} {...load} />)}</span>;
  return <span className="shelf-plate" style={{ background: `oklch(0.42 0.09 ${hue(id)})` }}>{name}</span>;
}
