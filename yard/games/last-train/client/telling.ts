// The opening's paintings until they are here: whether they are what the player meets next, so that they are fetched
// before anything else (next.ts), and a small copy of each, which is in the page's own script, for a page turned before
// its painting has come (opening.tsx).

const COPIES = import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/panel.{intro_road,devil_desk,devil_rides_up,a1_call}.webp", { eager: true, query: "?still", import: "default" });
/** By the painting's art key. */
export const STILLS: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(COPIES).map(([file, still]) => [file.replace(/^.*\/panel\.(\w+)\.webp$/, "panel/$1"), still]));

/** Whether the next run opens with it (until a run is behind the player: the shell's `Store.story`), and whether it stands on the page now. */
let expected = true;
let stands = false;
export function expects(opening: boolean): void {
  expected = opening;
}
/** The opening stands, until what this returns is called. */
export function standing(): () => void {
  stands = true;
  return () => void (stands = false);
}
/** Whether the opening's paintings come before anything else. `begun`: a run is on the page. */
export const tells = (begun: boolean): boolean => stands || (expected && !begun);
