// Every picture of the road by its name: a choice in the dark by its own, a place by its name and its act.

import * as act1 from "./act1.ts";
import * as act2 from "./act2.ts";
import * as act3 from "./act3.ts";
import * as ends from "./ends.ts";
import { cove, sea, shop, wreck } from "./stands.ts";
import type { Act } from "./stands.ts";

const choices: Readonly<Record<string, (act: Act) => string>> = { ...act1, ...act2, ...act3, ...ends };
const places: Readonly<Record<string, (act: Act) => string>> = { cove, sea, shop, wreck };

/** Every painting there is, and the act it is of. */
export const paintings: readonly (readonly [id: string, act: Act])[] = [
  ...[act1, act2, act3].flatMap((of, i) => Object.keys(of).map((id) => [id, (i + 1) as Act] as const)),
  ...Object.keys(places).flatMap((id) => ([1, 2, 3] as const).map((act) => [id, act] as const)),
  ["won", 3], ["lost", 3],
];

/** The picture named `id`, painted anew each time it is asked for; the act's open sea when nothing has that name. */
export function picture(id: string, act: Act): string {
  return choices[id]?.(act) ?? (places[id] ?? sea)(act);
}
