// Numbers, the game's or the player's own, tried without being written down: --try '{"NUMBERS.dark":6,"NUMBERS.start.lights":50}'.
// They are put in place before the first run, in this process or thread only.

import { CARDS } from "../content/cards.ts";
import { FOES, GROUPS } from "../content/foes.ts";
import { NUMBERS } from "../content/numbers.ts";
import { LONG, PROMISES } from "../rules/chart.ts";
import { STAND_IN } from "../rules/stand-in.ts";
import { TAKES } from "./road.ts";

const TABLES: Readonly<Record<string, unknown>> = { CARDS, FOES, GROUPS, LONG, NUMBERS, PROMISES, STAND_IN, TAKES };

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
