// The rule a fight is played by, as the case track asks for it. The rules put themselves in here as they load (index.ts), so
// a game that has the case's steps and no such rooms does not carry the first game's.

import type { EncSim, Json } from "@yard/core";
import type { RoomRule } from "./rule.ts";
import { roomOf } from "./rule.ts";

const rules = new Map<string, RoomRule>();
export const putIn = (some: readonly RoomRule[]): void => some.forEach((r) => void rules.set(r.id, r));

export const roomRule = (id: string): RoomRule | undefined => rules.get(id);

/** The rule this fight is played by, or undefined for a fight like any other. */
export function ruleOf(es: EncSim): RoomRule | undefined {
  const named = roomOf(es).rule;
  return named === undefined ? undefined : rules.get(named.id);
}

/** What it remembers (rule.ts `keep`), null until it does. */
export const ruleState = (es: EncSim): Json => es.enc.mech?.["case"] ?? null;
