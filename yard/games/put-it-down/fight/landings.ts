// Before which painted landing a fight stands: the house changes as one climbs. The first floors are low over the street in the morning, the last
// ones have nothing but sky beyond the rail, and where they are all of one mind the whole floor's windows stand open. The lift keeps the middle
// one, since its cabin is cut out of that picture (../art/lift.py). Pure.

/** The pictures by their keys, and the last floor each stands on. A new one is cut in with `python3 games/put-it-down/art/take_in.py SHEET.png bg.fight.low --whole`. */
export const LANDINGS = { low: { key: "bg/fight/low", to: 4 }, middle: { key: "bg/fight", to: 8 }, high: { key: "bg/fight/high", to: Infinity }, whole: { key: "bg/fight/whole", to: 0 } } as const;

/** The picture's key. `kind`: what the stop is on the map. `painted`: whether a picture is there; the middle one stands in for one that is not. */
export function landingOf(at: { readonly floor: number; readonly kind: string | undefined }, painted: (key: string) => boolean): string {
  const { low, middle, high, whole } = LANDINGS;
  const one = at.kind === "boss" ? middle : at.kind === "hard" ? whole : at.floor <= low.to ? low : at.floor <= middle.to ? middle : high;
  return painted(one.key) ? one.key : middle.key;
}

/** The red door at the left, which every landing has at the same place: the middle of its frame and its leaf, and how wide the note on it is, in shares of the picture's width; and the least it is, in px. */
const DOOR = { x: 121 / 1920, note: 78 / 1920, least: 66 } as const;
/** How high somebody is who stands on the landing, and what he says over his head at the most (board.tsx `saysOf`); each more who stands beside him may have to say it over the other. */
const HEAD = 176, SAID = 108, MORE = 60;
/**
 * Where the note of the man underneath hangs, in the landing's own px. `under`: where what hangs under the bar leaves off, for the next one behind the doors may be told there. `stand`:
 * how many stand on the floor at his end, before the door: it is `seen` as long as none of their numbers can come over it.
 */
export function noteAt(at: { readonly floor: number; readonly wide: number; readonly under: number; readonly q: number; readonly stand: number }, broad: number): { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly seen: boolean } {
  const w = Math.max(DOOR.least, at.wide * DOOR.note), h = w / broad;
  return { x: at.wide * DOOR.x - w / 2, y: at.under, w, h, seen: at.stand === 0 || at.under + h <= at.floor - HEAD - SAID * at.q - MORE * at.q * (at.stand - 1) };
}
