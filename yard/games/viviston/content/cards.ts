// Every part, as the run and the pages read it. The parts themselves are written in `parts/`, for the fight: here their
// words get their numbers, and what no fight needs is left out.

import type { Part } from "../fight/types.ts";
import { fill } from "../rules/fill.ts";
import type { Card, Face, Way } from "../rules/types.ts";
import * as WRITTEN from "./parts/index.ts";
import { MISSING } from "./parts/missing.ts";

const isPart = (x: unknown): x is Part => typeof x === "object" && x !== null && "grip" in x && "rarity" in x;

/** The parts as the fight takes them, by id. */
export const PARTS: Readonly<Record<string, Part>> = { ...MISSING, ...Object.fromEntries(Object.values(WRITTEN).filter(isPart).map((p) => [p.id, p])) };

const INSTEAD = "Instead:";
/** A part as it is, or as one of its ways makes it: what a way says stands under the part's own words, or in their place. */
function faceOf(p: Part, way: Way | null): Face {
  const w = way === null ? undefined : p[way];
  const [grip, places] = [w?.grip ?? p.grip, w?.places ?? p.places];
  const said = w === undefined ? p.text : w.text.startsWith(INSTEAD) ? w.text.slice(INSTEAD.length) : `${p.text} ${w.text}`;
  return { called: w?.name ?? "", grip, places, text: fill(said.trim(), { ...p.n, ...w?.n, grip, places }) };
}

export const CARDS: Readonly<Record<string, Card>> = Object.fromEntries(Object.values(PARTS).map((p): [string, Card] => [
  p.id, { ...faceOf(p, null), name: p.name, rarity: p.rarity, family: p.family, looks: p.looks, job: p.job, ways: p.own && p.metal ? { own: faceOf(p, "own"), metal: faceOf(p, "metal") } : null },
]));

export const STARTER = ["palm", "palm", "palm", "palm", "palm", "seam", "seam", "sling", "sling", "greatArm"] as const;
