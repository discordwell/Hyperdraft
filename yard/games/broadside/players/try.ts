// Numbers, the game's or the players' own, tried without being written down: --try '{"FOES.trailer.guns.0.hit":11,"NUMBERS.rules.hand":4}'.
// They are put in place before the first fight, in this process or thread only.

import { ACTS, FOES, GROUPS } from "../content/foes.ts";
import { CARDS } from "../content/cards.ts";
import { NUMBERS, PAYS } from "../content/numbers.ts";
import { SHOP } from "../content/shop.ts";
import { K } from "../fight/numbers.ts";
import { TRADE } from "./wheel.ts";

const TABLES: Readonly<Record<string, unknown>> = { ACTS, CARDS, FOES, GROUPS, K, NUMBERS, PAYS, SHOP, TRADE };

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
