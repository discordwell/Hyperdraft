// Numbers, the game's or the player's own, tried without being written down: --try '{"NUMBERS.dark":6,"NUMBERS.start.lights":50}'.
// They are put in place before the first run, in this process or thread only.

import { CARDS } from "../content/cards.ts";
import { book } from "../content/index.ts";
import type { Door } from "../fight/door.ts";
import type { Difficulty } from "../rules/types.ts";
import { GROUPS, KINDS } from "../content/foes.ts";
import { NUMBERS } from "../content/numbers.ts";
import { WORTH } from "../fight/players.ts";
import { HELPS, SAVES } from "../content/worths.ts";
import { LONG, PROMISES } from "../rules/chart.ts";
import { PUTS_OUT, SIEGE } from "../rules/siege.ts";
import { KNOWN } from "./road.ts";

const TABLES: Readonly<Record<string, unknown>> = { CARDS, GROUPS, HELPS, KINDS, KNOWN, LONG, NUMBERS, PROMISES, PUTS_OUT, SAVES, SIEGE, WORTH };

export function tryOut(json: string): void {
  for (const [path, value] of Object.entries(JSON.parse(json || "{}") as Record<string, unknown>)) {
    const keys = path.split(".");
    // The engine copies each foe as it is loaded, before this: only what lies in `n` is read again.
    if (keys[0] === "KINDS" && keys[2] !== "n") throw new Error(`--try: ${path} would change nothing, a foe's ${keys[2]} is read once, as the engine is loaded; only KINDS.<id>.n.<name> can be tried`);
    const last = keys.pop() as string;
    let at: unknown = TABLES;
    for (const k of keys) at = (at as Record<string, unknown> | undefined)?.[k];
    if (typeof at !== "object" || at === null || !(last in at)) throw new Error(`--try: there is no ${path}`);
    (at as Record<string, unknown>)[last] = value;
  }
}

/**
 * Ships as they are on the difficulty that is counted: --set '{"grinder.hull":30,"grinder.n.hit":9}'. Some have a hull and numbers of their own on Hard, which --try does not reach, and it
 * reaches no hull and no pull.
 */
export function setShips(json: string, difficulty: Difficulty): void {
  for (const [path, value] of Object.entries(JSON.parse(json || "{}") as Record<string, number>)) {
    const [id = "", ...way] = path.split("."), { known } = book.door as unknown as Door, last = way.pop() ?? "";
    const it = way.reduce<unknown>((x, k) => (x as Record<string, unknown> | undefined)?.[k], (difficulty === "hard" ? known.hard : known.foes).get(id)) as Record<string, number> | undefined;
    if (it?.[last] === undefined) throw new Error(`--set: there is no ${path}`);
    it[last] = value;
  }
}
