/** Which pictures of a card have come, at which width: a card made anew (lifted, played, stepped up) shows one in its first moment. */
import { pic } from '../../kit';

const come = new Map<string, Map<number, string>>();

const kept = new Map<string, HTMLImageElement>(); // held, or the browser lets it go, and a card is bare again for its first moment

export function hasCome(art: string, width: number, address: string, img?: HTMLImageElement): void {
  come.set(art, (come.get(art) ?? new Map()).set(width, address));
  if (kept.has(address) || typeof Image === 'undefined') return;
  const keeps = img ?? new Image();
  if (!img) keeps.src = address;
  kept.set(address, keeps);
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
/** Fetches a picture before it is wanted; done when it has come, or will not. */
export function ahead(art: string | null | undefined, width: number): Promise<void> {
  if (!art || come.get(art)?.has(width) || asked.has(`${art} ${width}`) || typeof Image === 'undefined') return Promise.resolve();
  asked.add(`${art} ${width}`);
  return new Promise((done) => {
    const img = new Image();
    img.onload = () => { hasCome(art, width, img.currentSrc || img.src, img); done(); };
    img.onerror = () => { asked.delete(`${art} ${width}`); done(); };
    if (pic(art, width) === pic(art, width * 2)) img.src = pic(art, width);
    else img.srcset = `${pic(art, width)} 1x, ${pic(art, width * 2)} 2x`;
  });
}

interface Told { cards: { key: { name: string }; art: string }[]; decks: { name: string; cards: { key: { name: string } }[] }[] }
let told: Promise<Told> | undefined;
const SMALL = 80; // 10 KB each, half a megabyte for two decks
const AT_ONCE = 3; // what the table wants at once goes before them

/** Every card of these decks, small: one that comes up for the first time is itself from its first moment, and only gets sharper. */
export async function decksAhead(decks: readonly string[]): Promise<void> {
  told ??= fetch('/api/wiki/pokemon').then((r) => r.json() as Promise<Told>);
  try {
    const { cards, decks: all } = await told, arts = new Map(cards.map((c) => [c.key.name, c.art]));
    const each = decks.map((d) => all.find((o) => o.name === d)?.cards ?? []), most = Math.max(...each.map((d) => d.length));
    // By turns: with one deck after the other the first tray of the match came with two empty cards (2026-12-29).
    const waits = Array.from({ length: most }, (_, i) => each.flatMap((d) => d[i] ?? [])).flat().map((c) => arts.get(c.key.name));
    const next = async (): Promise<void> => { while (waits.length) await ahead(waits.shift(), SMALL); };
    await Promise.all(Array.from({ length: AT_ONCE }, next));
  } catch {
    told = undefined; // without it each comes when it is wanted
  }
}
