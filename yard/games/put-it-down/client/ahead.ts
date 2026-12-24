// The order the shell fetches the pictures in, behind the page (`GameClient.nextPictures`): as each can be needed. Without this each came when it was
// first drawn: on a slow line whoever slid for the first time was not to be seen, and a fight or the page after it stood empty (test/ahead.test.ts).

import { askFor, hasCome, hasLanded, onceHere } from "../../../packages/shell/src/art/coming.ts";

/** What a run begins with (begins.tsx): it has a slow line to itself, for whoever presses waits for it. */
const STREET = /^(?:bg\.house|street\.sign|man\.below\.(?:goes|hangs)|lift\.open)$/;
/** What the first landing can't be seen without: itself, the two with the piano as they carry it in, and those of the first floors as they walk, get on, and sit. */
const FIRST = /^(?:bg\.fight\.low|grand(?:\.leg)?|mover\.[01]\.shoulder|foe\.(?:sitter|aunt|boy)\.(?:walks|climbs|stands|sits))$/;
/** Then what stands about in it, the map it goes up to, that landing, the two as an end goes up and down, the keys a run begins with, what else is done on that floor, all other keys, the landings above; then the pages after a fight, and the rest. */
const ORDER = [STREET, /^(?:foe\.crate\.sits|relic\.(?:cage|rice))$/, /^map/, FIRST, /^mover\.[01]\.(?:low|hip|high)$/, /^card\.(?:brace|shove|toolbox|grip|wax|middle|geton)$/, /^foe\.(?:sitter|aunt|boy|crate)/, /^mover/, /^card/, /^foe/, /^bg\.fight/, /^bg\.offer/, /^bg/, /./];
export const inOrder = (names: readonly string[]): readonly string[] => ((nth) => [...names].sort((a, b) => nth(a) - nth(b)))((name: string) => ORDER.findIndex((r) => r.test(name)));

/** Whether a picture can be drawn at once. */
export const isHere = hasCome;
/** Once here, each is held: the browser may let it go again, and whoever slid for the first time then was not to be seen for a frame. */
const held = new Map<string, HTMLImageElement>();
export function holds(urls: readonly string[]): void {
  if (typeof Image !== "undefined") for (const url of urls) onceHere(url, () => void (held.has(url) || held.set(url, Object.assign(new Image(), { src: url }))));
}
/** Asks for a picture, once, and gives it the line (`askFor`): done when it is ready to be drawn, or will not come. */
const asked = new Map<string, Promise<void>>();
const comes = (url: string): Promise<void> => asked.get(url) ?? asked.set(url, asks(url)).get(url)!;
const asks = (url: string): Promise<void> =>
  new Promise((r) => {
    const im = new Image(), over = askFor(url), done = (): void => (over(), r()), here = (): void => (held.set(url, im), hasLanded(url), done());
    im.onload = () => void im.decode().then(here, here);
    im.onerror = done;
    im.fetchPriority = "high";
    im.src = url;
  });
/** So long anything waits for the pictures it is to be drawn with, in ms. */
export const WAITS = 5000;
/** Asks for these before all others, and for those of `then` right behind them: done when the first are here, or have been waited for long enough. */
export async function allHere(urls: readonly string[], then: readonly string[] = []): Promise<void> {
  const all = (of: readonly string[]) => Promise.all(of.filter((url) => !isHere(url)).map(comes));
  await Promise.race([all(urls), new Promise((r) => setTimeout(r, WAITS))]);
  void all(then);
}
