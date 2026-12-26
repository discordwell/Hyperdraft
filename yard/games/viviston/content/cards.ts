// Every part, as the run and the pages read it. The parts themselves are written in `parts/`, for the fight: here their
// words get their numbers, and what no fight needs is left out.

import type { Part } from "../fight/types.ts";
import { textOf } from "../fight/words.ts";
import type { Card, Face, Way } from "../rules/types.ts";
import * as WRITTEN from "./parts/index.ts";
import { traitOf } from "./parts/peoples.ts";

const byId = (a: Part, b: Part): number => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const isPart = (x: unknown): x is Part => typeof x === "object" && x !== null && "grip" in x && "rarity" in x;

/** The parts as the fight takes them, by id, in the order of their ids: a bundler does not keep the order of `import *`, and
 *  the run deals from this order, so without it the same seed is another run in the browser than in the tests. */
export const PARTS: Readonly<Record<string, Part>> = Object.fromEntries(Object.values(WRITTEN).filter(isPart).sort(byId).map((p) => { const trait = traitOf(p.id); return [p.id, trait === undefined ? p : { ...p, trait }]; }));

/** A part as it is, or as one of its ways makes it, or both. */
function faceOf(p: Part, way: Way | "both" | null): Face {
  const ways = way === null ? [] : way === "both" ? [p.own, p.metal] : [p[way]];
  const grips = ways.map((w) => w?.grip ?? p.grip);
  const places = ways.map((w) => w?.places ?? p.places);
  return { called: ways.map((w) => w?.name ?? "").join(", "), grip: grips.length > 0 ? Math.max(...grips) : p.grip, places: places.length > 0 ? Math.min(...places) : p.places, text: textOf(p, way) };
}

export const CARDS: Readonly<Record<string, Card>> = Object.fromEntries(Object.values(PARTS).map((p): [string, Card] => [
  p.id, { ...faceOf(p, null), name: p.name, rarity: p.rarity, family: p.family, looks: p.looks, job: p.job, ways: p.own && p.metal ? { own: faceOf(p, "own"), metal: faceOf(p, "metal") } : null, both: p.own && p.metal ? faceOf(p, "both") : null },
]));

export const STARTER = ["palm", "palm", "palm", "palm", "palm", "seam", "seam", "sling", "sling", "greatArm"] as const;
