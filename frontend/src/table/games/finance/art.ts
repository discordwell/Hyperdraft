/** The balloons, drawn by `scripts/art/finance/make.py`: a Trader at several fillings, for the Debt that is pumped into it. */
import index from './art/sprites.json';

const files = import.meta.glob<string>('./art/*.webp', { eager: true, query: '?url', import: 'default' });
const sizes = index as unknown as Record<string, Record<string, [number, number, number, number]>>;

export interface Sprite {
  src: string;
  /** In units of the model, the same for every filling of one animal; x and y: where its middle lies from the left and the top. */
  w: number;
  h: number;
  x: number;
  y: number;
}

export const picture = (name: string): string => files[`./art/${name}.webp`] ?? '';

/** The picture of a drawing with so much Debt in it. */
export function sprite(name: string, debt = 0): Sprite {
  const all = sizes[name] ?? sizes.balloon ?? {};
  const known = sizes[name] ? name : 'balloon';
  const n = Math.min(Object.keys(all).length - 1, debt);
  const [w, h, x, y] = all[n] ?? [1, 1, 0.5, 0.5];
  return { src: picture(`${known}.${n}`), w, h, x, y };
}

const seen = new Map<string, HTMLImageElement>();
/** The picture itself, decoded once and kept: what is drawn with it is there at once. */
export function imageOf(name: string, debt = 0): HTMLImageElement {
  const { src } = sprite(name, debt);
  let img = seen.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    seen.set(src, img);
    img.decode?.().catch(() => {});
  }
  return img;
}

/** Have every filling of these at hand, so that a balloon swells without a gap. */
export function fetchAll(names: Iterable<string>) {
  for (const name of names) for (const n of Object.keys(sizes[name] ?? {})) imageOf(name, Number(n));
}

const painted = new Map<string, HTMLImageElement>();
/** Whether a painting has been here already. It is kept, so that a match does not begin with its street coming out of the dark. */
export const isPainted = (src: string): boolean => painted.has(src);
/** A painting, once it can be drawn, or once it is clear that it cannot. */
export async function paints(src: string): Promise<void> {
  if (painted.has(src)) return;
  const img = new Image();
  img.src = src;
  await img.decode?.().then(() => void painted.set(src, img), () => {});
}
