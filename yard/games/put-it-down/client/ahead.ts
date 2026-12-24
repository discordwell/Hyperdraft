// Every picture is fetched while the first page stands, in the order it can be needed. Without this each came when it was first drawn: on a
// slow line whoever slid for the first time was not to be seen, and a fight or the page after it stood empty (test/ahead.test.ts).

/** Before a run, the landing of the first floors and the one that stands in for it, and all who move on it, their keys; then the pages after a fight, and the rest. */
const ORDER = [/^(?:bg\.house|street|man\.below|lift\.open)/, /^bg\.fight(?:\.low)?$/, /^(?:grand|mover)/, /^foe\.(?:sitter|aunt|boy|crate)/, /^card/, /^foe/, /^bg\.offer/, /^map/, /^bg/, /./];
export const inOrder = (names: readonly string[]): readonly string[] => ((nth) => [...names].sort((a, b) => nth(a) - nth(b)))((name: string) => ORDER.findIndex((r) => r.test(name)));

/** So many at a time, that what the page itself asks for still comes through. */
const AT_ONCE = 4;
/** They are held, or the browser may let them go again. */
const held: HTMLImageElement[] = [];
export function fetchAhead(urls: Readonly<Record<string, string>>): void {
  if (typeof document === "undefined" || typeof Image === "undefined") return;
  const waiting = inOrder(Object.keys(urls)).map((name) => urls[name]!);
  const next = (): void => {
    const url = waiting.shift();
    if (url === undefined) return;
    const im = new Image();
    held.push(im);
    im.onload = im.onerror = next;
    im.src = url;
  };
  const go = (): void => Array.from({ length: AT_ONCE }).forEach(next);
  if (document.readyState === "complete") go();
  else addEventListener("load", go, { once: true });
}
