/**
 * A game's picture on the shelf: a moment of its own fight, taken by `scripts/shelf/shoot.mjs`, which also writes
 * pictures.json (the size, and a mark of the content so that a new picture is never the browser's old one). A game
 * nobody has photographed yet shows the cover its build brought, or its name on a colour of its own.
 */
import pictures from './pictures.json';

const TAKEN: Readonly<Record<string, { v: string; w: number; h: number }>> = pictures;

/** The same colour for the same game, spread round the wheel. */
const hue = (id: string): number => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

export function Picture({ id, name, cover = null, first = false }: { id: string; name: string; cover?: string | null; first?: boolean }) {
  const taken = TAKEN[id];
  const src = taken ? `/shelf/${id}.webp?v=${taken.v}` : cover;
  if (src === null) {
    return <span className="shelf-plate" style={{ background: `oklch(0.42 0.09 ${hue(id)})` }}>{name}</span>;
  }
  // Below the fold it loads when it comes near; the first ones are what the visitor came to see.
  return <img src={src} width={taken?.w} height={taken?.h} alt="" decoding="async" loading={first ? 'eager' : 'lazy'} {...(first && { fetchpriority: 'high' })} />;
}
