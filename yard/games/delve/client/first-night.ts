// The first night (2026-12-24, as asked: "the box goes with its cards (and its sentence with the box), she gets up from the
// ledge, the night falls over the same meadow. The three steps one hears are then hers"). While what she chose on the first
// morning flies to her pack she gets off her ledge and walks on, the garden goes past behind her, and the night of the first
// fight comes down over it (first-night.tsx). The page then turns under her where she stands: the fight has her there.

/** How much longer the first morning's page stands for it than another reward's, and what its turn is shorter by (turns.ts): the whole takes as long as before. ms at Normal, as all of these. */
export const NIGHT_MORE = 180;
/** How long a page that changes is waited for (the shell's `cut`), which the night's `NIGHT_MORE` comes off: the wolves are there as soon as before. */
export const CUT = 300;

/** Her times in a page that stands `ms` more: off her ledge at `up`, on it goes at `goes` in `steps` steps till `there`; the night comes down from `dark` over the sky first, a foot of the page `low` later, each part of it in `falls`. */
export type Night = { readonly ms: number; readonly up: number; readonly goes: number; readonly there: number; readonly dark: number; readonly low: number; readonly falls: number };
const WALKS = 360, UP = 150, HASTE = 110, STANDS = 110;
/** How many steps she takes, one heard as each comes down. */
export const NIGHT_STEPS = 3;

export function nightIn(ms: number): Night {
  // She has come to rest as the page turns, and stands there as the fight has her stand.
  const there = ms - STANDS, goes = Math.max(HASTE, there - WALKS), up = Math.max(0, goes - UP), dark = Math.max(20, up - 40), falls = 230;
  return { ms, up, goes, there, dark, low: there - dark - falls, falls };
}
/** When each of her boots comes down, ms after the press. */
export const nightSteps = (n: Night): readonly number[] => Array.from({ length: NIGHT_STEPS }, (_, i) => Math.round(n.goes + ((n.there - n.goes) * (i + 1)) / NIGHT_STEPS));
