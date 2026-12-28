// The order the shell fetches the pictures in, behind the page (`GameClient.nextPictures`): as each can be needed. Without this each came when it was
// first drawn: on a slow line whoever slid for the first time was not to be seen, and a fight or the page after it stood empty (test/ahead.test.ts).

import { hasCome, onceHere } from "../../../packages/shell/src/art/coming.ts";

/** What a run begins with (begins.tsx): it has a slow line to itself, for whoever presses waits for it. */
const STREET = /^(?:bg\.house|street\.sign|man\.below\.(?:goes|hangs)|lift\.open)$/;
/** What the first landing can't be seen without: itself, the two with the piano as they carry it in, and those of the first floors as they walk, get on, and sit. */
const FIRST = /^(?:bg\.fight\.low|grand(?:\.leg)?|mover\.[01]\.shoulder|foe\.(?:sitter|aunt|boy)\.(?:walks|climbs|stands|sits))$/;
/** Then what stands about in it, the map it goes up to, that landing, the two as an end goes up and down, the keys a run begins with, what else is done on that floor, all other keys, the landings above; then the pages after a fight, and the rest. */
const ORDER = [STREET, /^(?:foe\.crate\.sits|note\.house|relic\.(?:cage|rice))$/, /^(?:map|bg\.room$)/, FIRST, /^mover\.[01]\.(?:low|hip|high)$/, /^card\.(?:brace|shove|toolbox|grip|wax|middle|geton)$/, /^foe\.(?:sitter|aunt|boy|crate)/, /^mover/, /^card/, /^foe/, /^bg\.fight/, /^bg\.offer/, /^bg/, /./];
/** Painted, and met by nobody yet, for no rule knows them: last of all. */
const UNMET = /^(?:foe\.(?:pegs|dog|pupil|painter|beater)|lid\.(?:peg|paint|rug)$)/;
/** What nobody sees before floor 14, after all the rest: the landings up there, the view, and who sleeps on the lid there. */
const NOON = /^(?:bg\.fight\.(?:siesta|wash|corner|hot|pipe)|bg\.corner\.|map\.(?:corner|far\.noon)|lid\.|foe\.(?!night\.)\w+\.(?:sleeps|wakes)$)/;
export const inOrder = (names: readonly string[]): readonly string[] => ((nth) => [...names].sort((a, b) => nth(a) - nth(b)))((name: string) => (UNMET.test(name) ? ORDER.length + 1 : NOON.test(name) ? ORDER.length : ORDER.findIndex((r) => r.test(name))));

/** Whether a picture can be drawn at once. */
export const isHere = hasCome;
/** Once here, each is held: the browser may let it go again, and whoever slid for the first time then was not to be seen for a frame. */
const held = new Map<string, HTMLImageElement>();
export function holds(urls: readonly string[]): void {
  if (typeof Image !== "undefined") for (const url of urls) onceHere(url, () => void (held.has(url) || held.set(url, Object.assign(new Image(), { src: url }))));
}
