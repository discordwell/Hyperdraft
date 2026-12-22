// Numbers, the game's or the player's own, tried without being written down: --try '{"NUMBERS.dark":6,"NUMBERS.start.lights":50}'.
// They are put in place before the first run, in this process or thread only.

import { CARDS } from "../content/cards.ts";
import { GROUPS, KINDS } from "../content/foes.ts";
import { NUMBERS } from "../content/numbers.ts";
import { WORTH } from "../fight/players.ts";
import { LONG, PROMISES } from "../rules/chart.ts";
import { SIEGE } from "../rules/siege.ts";
import { KNOWN } from "./road.ts";

const TABLES: Readonly<Record<string, unknown>> = { CARDS, GROUPS, KINDS, KNOWN, LONG, NUMBERS, PROMISES, SIEGE, WORTH };

export function tryOut(json: string): void {
  for (const [path, value] of Object.entries(JSON.parse(json || "{}") as Record<string, unknown>)) {
    const keys = path.split(".");
    const last = keys.pop() as string;
    let at: unknown = TABLES;
    for (const k of keys) at = (at as Record<string, unknown> | undefined)?.[k];
    if (typeof at !== "object" || at === null || !(last in at)) throw new Error(`--try: there is no ${path}`);
    (at as Record<string, unknown>)[last] = value;
  }
}
