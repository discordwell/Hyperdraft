// What the bar works out before it is drawn: her numbers while she fights, and how many faces it has room for.

import { SIEGE, harderAt, nextAt } from "../rules/siege.ts";
import type { Purse } from "./engine.ts";
import { BAR } from "./words.ts";

/** The bar in a fight goes by the board, at every moment: one screen never shows two numbers for one thing. */
export const fighting = (purse: Purse, now: Partial<Purse> | null): Purse => (now === null ? purse : { ...purse, ...now });

/**
 * The faces of those aboard in a room of the bar: how many are shown, how far it is from one to the next, and how many
 * only the "+3" at the end tells. They lie over each other as far as half, and never over what stands beside them.
 */
export function crewRow(many: number, room: number, size: number): { readonly shown: number; readonly step: number; readonly more: number } {
  const [most, least] = [size * 0.84, size * 0.5];
  const step = (places: number): number => (places < 2 ? most : Math.min(most, (room - size) / (places - 1)));
  if (many === 0 || step(many) >= least) return { shown: many, step: step(many), more: 0 };
  // The "+3" takes a face's place.
  const places = Math.max(1, Math.min(many, Math.floor((room - size) / least) + 1));
  return { shown: places - 1, step: step(places), more: many - places + 1 };
}

/** What the bar's card says of the lights: ours first, and what fewer of them cost: the mark of the siege we are past, and the next. */
export const lightsCard = (lights: number, dark: number): { readonly title: string; readonly line: string; readonly math: string } => ({
  title: BAR.lights.title, line: BAR.lights.line(lights, dark), math: BAR.siege(SIEGE.filter((t) => t.harder === harderAt(lights) || t === nextAt(lights))),
});
