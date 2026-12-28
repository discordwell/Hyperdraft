// Every picture of the road by its name: a choice in the dark by its own, a place by its name and its act.

import * as act1 from "./act1.ts";
import * as act2 from "./act2.ts";
import * as act3 from "./act3.ts";
import { MARK } from "./cast.ts";
import * as ends from "./ends.ts";
import { Paint, nights } from "./kit.ts";
import { cove, sea, shop, wreck } from "./stands.ts";
import type { Act } from "./stands.ts";
import { trader, traderFire, traderLit } from "./trader.ts";

const choices: Readonly<Record<string, (act: Act, out?: boolean, who?: string) => string>> = { ...act1, ...act2, ...act3, won: ends.won, ferry: ends.ferry, ferryLamp: ends.ferryLamp, lost: (act, _, who) => ends.lost(act, who), mark };
const places: Readonly<Record<string, (act: Act, out?: boolean) => string>> = { cove, sea, shop, wreck, trader, traderLit, traderFire };

/** No painting, only who stands on the chart. */
function mark(): string { const p = new Paint(nights[1], 0, 1); p.add(p.figure(MARK)); return p.svg(); }

/** Every painting there is, and the act it is of. */
export const paintings: readonly (readonly [id: string, act: Act])[] = [
  ...[act1, act2, act3].flatMap((of, i) => Object.keys(of).map((id) => [id, (i + 1) as Act] as const)),
  ...Object.keys(places).flatMap((id) => ([1, 2, 3] as const).map((act) => [id, act] as const)),
  ["mark", 2], ["won", 3], ...ends.beaters().map((foe) => [`lost:${foe}`, 3] as const),
];

/** Whether somebody painted it, or it was only ever built (skin/scenes/). */
export const isPainted = (id: string): boolean => { const name = id.split(":")[0]!; return name in choices || name in places; };

/** The picture named `id`, painted anew each time it is asked for; the act's open sea when nothing has that name. `lost:` and a foe's id is the last page with that foe on it. `out`: with its own light, or what else an answer takes from it, gone. */
export function picture(id: string, act: Act, out = false): string {
  const [name, who] = id.split(":");
  return choices[name!]?.(act, out, who) ?? (places[name!] ?? sea)(act, out);
}
