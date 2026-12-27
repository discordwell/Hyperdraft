// Every kind of foe and who stands with whom. What a foe does is written in `foes/`, for the fight; who is locked up in it
// is the story's.

import type { FoeKind } from "../fight/types.ts";
import type { Foe } from "../rules/types.ts";
import { BOSSES, HARD, SHIPS } from "../story/ships.ts";
import { backAs } from "./foes/appeal.ts";
import { GROUPS } from "./groups.ts";
import * as ALL from "./foes/index.ts";

const isFoe = (x: unknown): x is FoeKind => typeof x === "object" && x !== null && "hull" in x && "plan" in x;

/** The foes as the fight takes them, by id, in the order of their ids (see cards.ts: a bundler changes the order of `import *`). */
export const KINDS: Readonly<Record<string, FoeKind>> = Object.fromEntries(Object.entries(ALL).filter((e): e is [string, FoeKind] => isFoe(e[1])).sort(([a], [b]) => (a < b ? -1 : 1)));

type Told = { readonly name: string; readonly prisoner?: string; readonly frees?: string | null };
const TOLD: Readonly<Record<string, Told>> = { ...SHIPS, ...HARD, ...BOSSES };

/** Whoever stands at the end of an act. */
const GREAT: ReadonlySet<string> = new Set(Object.values(GROUPS).flatMap((g) => (g.rank === "boss" ? g.foes : [])));
/** The Fuse is a hull packed with fuel. The others are called, or belong to a great one. */
const EMPTY: ReadonlySet<string> = new Set(["fireship", "turretA", "turretB", "turretC", "turretD", "cable", "chain", "clerk", "porter", "pigeon", "station"]);
export const FOES: Readonly<Record<string, Foe>> = Object.fromEntries(Object.entries(KINDS).map(([id, k]): [string, Foe] => {
  const who = TOLD[id]?.prisoner ?? TOLD[id]?.frees;
  const back = backAs(id, k, GREAT.has(id));
  return [id, { parts: k.parts, wrecks: k.calls !== undefined ? "more" : k.wreck > 0 ? 1 : 0, ...(EMPTY.has(id) ? { empty: true as const } : {}), ...(who ? { frees: who } : {}), ...(back === null ? {} : { back }) }];
}));
export const FOE_NAMES: Readonly<Record<string, string>> = { clerk: "Runner", pigeon: "Hound", turretA: "Fourth Son", turretB: "Third Son", turretC: "Second Son", turretD: "First Son", cable: "Tether", chain: "Chain", porter: "Lapwing", station: "Shutter", ...Object.fromEntries(Object.entries(TOLD).map(([id, t]) => [id, t.name])) };

export { GROUPS } from "./groups.ts";
