/**
 * A game's picture on the shelf: a moment of its own fight, taken by `scripts/shelf/shoot.mjs`, which also writes
 * pictures.json (the size, and a mark of the content so that a new picture is never the browser's old one). A game
 * nobody has photographed yet shows the cover its build brought, two of its paintings, or its name on a colour of its own.
 */
import { useState } from 'react';
import { pic } from '../table/kit/face';
import pictures from './pictures.json';

const TAKEN: Readonly<Record<string, { v: string; w: number; h: number }>> = pictures;

/** The same colour for the same game, spread round the wheel. */
const hue = (id: string): number => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

interface PictureProps {
  id: string;
  name: string;
  cover?: string | null;
  faces?: readonly [string, string];
  /** On the first screen: it is asked for at once. The others load as they come near. */
  first?: boolean;
}

export function Picture({ id, name, cover = null, faces, first = false }: PictureProps) {
  const [broken, setBroken] = useState(false);
  const taken = TAKEN[id];
  const src = taken ? `/shelf/${id}.webp?v=${taken.v}` : cover;
  const load = { alt: '', decoding: 'async', loading: first ? 'eager' : 'lazy', onError: () => setBroken(true), ...(first && { fetchpriority: 'high' }) } as const;
  if (!broken && src !== null) return <img src={src} width={taken?.w} height={taken?.h} {...load} />;
  if (!broken && faces) return <span className="shelf-faces">{faces.map((art) => <img key={art} src={pic(art, 320)} {...load} />)}</span>;
  return <span className="shelf-plate" style={{ background: `oklch(0.42 0.09 ${hue(id)})` }}>{name}</span>;
}
