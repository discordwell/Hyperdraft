// Every picture is fetched while the first page stands, in the order it can be needed. Without this each came when it was first drawn: on a
// slow line whoever slid for the first time was not to be seen, and a fight or the page after it stood empty (test/ahead.test.ts).

/** What a run begins with (begins.tsx): it has a slow line to itself, for whoever presses waits for it. */
const STREET = /^(?:bg\.house|street\.sign|man\.below\.(?:goes|hangs)|lift\.open)$/;
/** Who comes to the first landing, and how they come: the two with the piano, and those of the first floors as they walk, get on, and sit. */
const FIRST = /^(?:grand(?:\.leg)?|mover\.[01]\.(?:low|hip|shoulder|high)|foe\.(?:sitter|aunt|boy)\.(?:walks|climbs|stands|sits))$/;
/** Then what stands about in it, the map it goes up to, the landing of the first floors and the one that stands in for it, who comes there, the keys a run begins with, what else is done on that floor, all other keys; then the pages after a fight, and the rest. */
const ORDER = [STREET, /^(?:foe\.crate\.sits|relic\.(?:cage|rice))$/, /^map/, /^bg\.fight(?:\.low)?$/, FIRST, /^card\.(?:brace|shove|toolbox|grip|wax|middle|geton)$/, /^foe\.(?:sitter|aunt|boy|crate)/, /^mover/, /^card/, /^foe/, /^bg\.offer/, /^bg/, /./];
export const inOrder = (names: readonly string[]): readonly string[] => ((nth) => [...names].sort((a, b) => nth(a) - nth(b)))((name: string) => ORDER.findIndex((r) => r.test(name)));

/** So many at a time, that what the page itself asks for still comes through. */
const AT_ONCE = 4;
/** Each one asked for, and those that have come. They are held, or the browser may let them go again. */
const asked = new Map<string, { readonly im: HTMLImageElement; readonly done: Promise<void> }>(), come = new Set<string>();
/** Whether a picture can be drawn at once. Where there is no page there is nothing to wait for. */
export const isHere = (url: string): boolean => typeof Image === "undefined" || come.has(url);
/** Asks for a picture, once: done when it is here, or will not come. `first`: before all others, and ready to be drawn. */
export function fetched(url: string, first = false): Promise<void> {
  const had = asked.get(url);
  if (had !== undefined) return had.done;
  const im = new Image(), done = new Promise<void>((r) => {
    const here = (): void => (come.add(url), r());
    im.onload = () => (first ? void im.decode().then(here, here) : here());
    im.onerror = () => r();
  });
  if (first) im.fetchPriority = "high";
  asked.set(url, { im, done });
  im.src = url;
  return done;
}
/** So long anything waits for the pictures it is to be drawn with, in ms. */
export const WAITS = 5000;
/** Asks for these before all others: done when they are here, or have been waited for long enough. */
export const allHere = async (urls: readonly string[]): Promise<void> => void (await Promise.race([Promise.all(urls.map((url) => fetched(url, true))), new Promise((r) => setTimeout(r, WAITS))]));
export function fetchAhead(urls: Readonly<Record<string, string>>): void {
  if (typeof document === "undefined" || typeof Image === "undefined") return;
  const all = inOrder(Object.keys(urls)), waiting = all.filter((name) => !STREET.test(name));
  const next = async (): Promise<void> => {
    for (let name = waiting.shift(); name !== undefined; name = waiting.shift()) await fetched(urls[name]!);
  };
  const go = async (): Promise<void> => {
    await allHere(all.filter((name) => STREET.test(name)).map((name) => urls[name]!));
    for (let i = 0; i < AT_ONCE; i++) void next();
  };
  if (document.readyState === "complete") void go();
  else addEventListener("load", () => void go(), { once: true });
}
