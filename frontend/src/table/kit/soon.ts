/**
 * What a later moment needs is fetched while one plays: two at a time, behind everything the page itself asks for, and not before the first hand stands. What comes next goes first
 * (`next`), what may come some day waits (`later`): a match began on a phone's line with the blows of giants that nobody had in his deck, and the cards of the hand came after them
 * (weighed on 2026-12-29). Whoever needs one before its turn asks for it himself, as ever: it is the same file.
 */
const AT_ONCE = 2, LOOKS_MS = 400;
const ranks: Record<'next' | 'later', string[]> = { next: [], later: [] };
const held = new Map<string, HTMLImageElement>(); // or the browser lets go of it
let going = 0, timer: ReturnType<typeof setTimeout> | undefined;

const handStands = (): boolean => !!document.querySelector('.t-play') && !document.querySelector('.t-covered, .t-play[data-deals], [data-arriving]');

function go(): void {
  clearTimeout(timer);
  timer = undefined;
  if (!handStands()) {
    timer = setTimeout(go, LOOKS_MS);
    return;
  }
  while (going < AT_ONCE) {
    const src = ranks.next.shift() ?? ranks.later.shift();
    if (src === undefined) return;
    if (held.has(src)) continue;
    const img = new Image();
    held.set(src, img);
    going += 1;
    img.fetchPriority = 'low';
    img.src = src;
    void img.decode().catch(() => held.delete(src)).finally(() => { going -= 1; go(); });
  }
}

export function soon(urls: readonly string[], rank: 'next' | 'later' = 'next'): void {
  if (typeof Image === 'undefined' || !Image.prototype.decode) return;
  const fresh = urls.filter((src) => !held.has(src) && !ranks[rank].includes(src));
  if (!fresh.length) return;
  ranks[rank].push(...fresh);
  if (rank === 'next') ranks.later = ranks.later.filter((src) => !fresh.includes(src));
  if (timer === undefined) go();
}

/** Whether it is here. One that was asked for and is still on its way is not: whoever can show the moment without it does, and no hole is seen. */
export const hasCome = (src: string): boolean => { const img = held.get(src); return !img || (img.complete && img.naturalWidth > 0); };
