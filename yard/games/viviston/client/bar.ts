// What the bar works out before it is drawn: her numbers while she fights, and how many faces it has room for.

import { SIEGE, harderAt, nextAt } from "../rules/siege.ts";
import type { Purse } from "./engine.ts";
import { BAR } from "./words.ts";

/** The bar in a fight goes by the board, at every moment: one screen never shows two numbers for one thing. */
export const fighting = <T extends Partial<Purse>>(purse: T, now: Partial<Purse> | null): T => (now === null ? purse : { ...purse, ...now });
/** What a fight that stands under an open page counts now: the map and the signs had her containers from before it (found by players, 2026-12-26). Null: there is no fight. */
let counted: Partial<Purse> | null = null;
export const counts = { says: (now: Partial<Purse> | null): void => { counted = now; }, now: (): Partial<Purse> | null => counted };

/** How much of a face shows beside the next one at the least: with half of each covered, nobody could be told from anybody (asked for so by the lead, 2026-12-23). */
const SHOWS = 2 / 3;
/**
 * The faces of those aboard in a room of the bar: how many are shown, how large, how far it is from one to the next, and
 * how many only the "+3" at the end tells. A room less than 0 is one that nobody has measured yet. Where there are many they are a little smaller before anybody is left to the "+3".
 */
export function crewRow(many: number, room: number, whole: number): { readonly shown: number; readonly size: number; readonly step: number; readonly more: number } {
  const small = whole * (5 / 6), fits = Math.max(1, Math.floor((room - small) / (small * SHOWS) + 1e-9) + 1), places = Math.min(many, fits);
  const size = Math.max(small, Math.min(whole, room / (1 + (places - 1) * SHOWS))), step = places < 2 ? size : Math.min(size * 0.84, (room - size) / (places - 1));
  // While a stop is pointed at on a phone, what it would cost takes all of the room: the "+8" lay on the number before it and on the sign behind (reported 2026-12-26).
  if (room >= 0 && room < small) return { shown: 0, size: small, step: small, more: 0 };
  // The "+3" takes a face's place.
  return many <= fits ? { shown: many, size, step, more: 0 } : { shown: places - 1, size, step, more: many - places + 1 };
}

/**
 * How wide one of `all` cubicles is in the bar, `w` the page's width; undefined: as the style has it. Safari on most iPhones leaves 712 to 756 px of the
 * width, and there the settings were half outside the window and the "+3" of the people lay on the number before it (found on a phone's page 740 wide, 2026-12-24).
 */
export function cubicleWide(all: number, phone: boolean, w: number): number | undefined {
  const row = phone ? 15.5 - 0.051 * Math.max(0, 844 - w) : 24, own = (row * 16) / Math.max(16, all);
  return all > 16 || (phone && w < 844) ? own : undefined;
}

/** What the bar's card says of the lights: ours first, and what fewer of them cost: the mark of the siege we are past, and the next. */
export const lightsCard = (lights: number): { readonly title: string; readonly line: string; readonly math: string } => ({
  title: BAR.lights.title, line: BAR.lights.line(lights), math: BAR.siege(SIEGE.filter((t) => t.harder === harderAt(lights) || t === nextAt(lights))),
});
/** What the mark of a blow and its +1 say when they are pointed at. */
export const harderCard = (lights: number): { readonly title: string; readonly line: string } => {
  const n = harderAt(lights), next = nextAt(lights);
  return { title: BAR.blows, line: [BAR.harder(n), ...(next === null ? [] : [BAR.darker(next.lights, next.harder)])].join(" ") };
};
