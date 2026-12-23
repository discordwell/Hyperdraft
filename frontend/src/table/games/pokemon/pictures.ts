/** Which pictures of a card have come, at which width: a card made anew (lifted, played, stepped up) shows one in its first moment. */
import { pic } from '../../kit';

const come = new Map<string, Map<number, string>>();

export function hasCome(art: string, width: number, address: string): void {
  come.set(art, (come.get(art) ?? new Map()).set(width, address));
}

/** What to paint a card with until its picture is there: the one of this width, and under it the widest of the others. */
export function painted(art: string | null | undefined, width: number): string[] {
  const all = art ? come.get(art) : undefined;
  if (!all) return [];
  const own = all.get(width), other = [...all].filter(([w, a]) => w !== width && a !== own).sort((a, b) => b[0] - a[0])[0]?.[1];
  return [own, other].filter((a): a is string => !!a);
}

export const layers = (addresses: readonly string[]): string | undefined => (addresses.length ? addresses.map((a) => `url("${a}")`).join(', ') : undefined);

const asked = new Set<string>();
/** Fetches a picture before it is wanted. */
export function ahead(art: string | null | undefined, width: number): void {
  if (!art || come.get(art)?.has(width) || asked.has(`${art} ${width}`) || typeof Image === 'undefined') return;
  asked.add(`${art} ${width}`);
  const img = new Image();
  img.onload = () => hasCome(art, width, img.currentSrc || img.src);
  img.onerror = () => asked.delete(`${art} ${width}`);
  if (pic(art, width) === pic(art, width * 2)) img.src = pic(art, width);
  else img.srcset = `${pic(art, width)} 1x, ${pic(art, width * 2)} 2x`;
}
