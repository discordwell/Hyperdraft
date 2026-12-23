// Every picture of the road by its name: a choice in the dark by its own, a place by its name and its act.

import * as act1 from "./act1.ts";
import * as act2 from "./act2.ts";
import * as act3 from "./act3.ts";
import * as ends from "./ends.ts";
import { cove, sea, shop, wreck } from "./stands.ts";
import type { Act } from "./stands.ts";

const choices: Readonly<Record<string, (act: Act, out?: boolean) => string>> = { ...act1, ...act2, ...act3, ...ends };
const places: Readonly<Record<string, (act: Act) => string>> = { cove, sea, shop, wreck };

/** The picture named `id`, painted anew each time it is asked for; the act's open sea when nothing has that name. `out`: with its own light gone, for one that has a light to take. */
export function picture(id: string, act: Act, out = false): string {
  return choices[id]?.(act, out) ?? (places[id] ?? sea)(act);
}
