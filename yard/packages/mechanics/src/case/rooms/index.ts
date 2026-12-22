// Every room rule in the game, each act's from its own folder (rule.ts).

import { act1Rooms } from "./act1/index.ts";
import { act2Rooms } from "./act2/index.ts";
import { act3Rooms } from "./act3/index.ts";
import type { EncSim } from "@yard/core";
import type { RoomRule } from "./rule.ts";
import { roomOf } from "./rule.ts";

export const roomRules: readonly RoomRule[] = [...act1Rooms, ...act2Rooms, ...act3Rooms];

const rules: ReadonlyMap<string, RoomRule> = new Map(roomRules.map((r) => [r.id, r]));

export const roomRule = (id: string): RoomRule | undefined => rules.get(id);

/** The rule this fight is played by, or undefined for a fight like any other. */
export function ruleOf(es: EncSim): RoomRule | undefined {
  const named = roomOf(es).rule;
  return named === undefined ? undefined : rules.get(named.id);
}

/** The rule that listens for this word of a move or a step (`RoomRule.hears`): no two listen for the same one. */
export const heardBy = (ev: string): NonNullable<RoomRule["hears"]>[string] | undefined => roomRules.find((r) => r.hears?.[ev] !== undefined)?.hears![ev];
