// Every kind of foe and who stands with whom. What a foe does is written in `foes/`, for the fight; who is locked up in it
// is the story's.

import type { FoeKind } from "../fight/types.ts";
import type { Foe, Group } from "../rules/types.ts";
import { BOSSES, HARD, SHIPS } from "../story/ships.ts";
import * as ALL from "./foes/index.ts";
import { GROUPS as WRITTEN } from "./groups.ts";

const isFoe = (x: unknown): x is FoeKind => typeof x === "object" && x !== null && "hull" in x && "plan" in x;

/** The foes as the fight takes them, by id. */
export const KINDS: Readonly<Record<string, FoeKind>> = Object.fromEntries(Object.entries(ALL).filter((e): e is [string, FoeKind] => isFoe(e[1])));

type Told = { readonly name: string; readonly prisoner?: string; readonly frees?: string | null };
const TOLD: Readonly<Record<string, Told>> = { ...SHIPS, ...HARD, ...BOSSES };

export const FOES: Readonly<Record<string, Foe>> = Object.fromEntries(Object.entries(KINDS).map(([id, k]): [string, Foe] => {
  const who = TOLD[id]?.prisoner ?? TOLD[id]?.frees;
  return [id, { parts: k.parts, ...(who ? { frees: who } : {}) }];
}));
export const FOE_NAMES: Readonly<Record<string, string>> = { clerk: "Clerk", pigeon: "Pigeon", turretA: "The Smallest", turretB: "The Next One Up", turretC: "The Middle One", turretD: "The Tall One", cable: "The Cable", porter: "Porter", ...Object.fromEntries(Object.entries(TOLD).map(([id, t]) => [id, t.name])) };

/** An act meets the first one's groups of a rank that nobody has written for it yet. */
const again = (act: number): Record<string, Group> =>
  Object.fromEntries(Object.entries(WRITTEN).filter(([, g]) => g.act === 1 && !Object.values(WRITTEN).some((x) => x.act === act && x.rank === g.rank)).map(([id, g]) => [`${id}${act}`, { ...g, act }]));
export const GROUPS: Readonly<Record<string, Group>> = { ...WRITTEN, ...again(2), ...again(3) };
