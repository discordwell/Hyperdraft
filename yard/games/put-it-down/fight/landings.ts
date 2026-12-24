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
