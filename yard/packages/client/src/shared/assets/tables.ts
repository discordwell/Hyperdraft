// What the page knows of its pictures without asking for them: which there are and under what name, how the art measured
// them, each place's tiny copy, each figure's measures and outline, who has a body and who a face of his own. These
// grow with every painting, so a build puts into the page's script only what a run's opening can show (known.ts), and
// the rest in a script of its own (rest.ts) that comes behind the first scene (scripts/tables.ts splits them; resolve.ts
// `learn` takes the rest in). In a checkout the page knows them all from the start.

import type { Shape } from "../../stage/shape.ts";
import { HASHES } from "./carried.ts";

/** One pose's numbers, in the order the file keeps them: width, height, top, bottom, left, right, feet, head left and right, ends left and right. */
export type Row = readonly [number, number, number, number, number, number, number, number, number, number, number];

export const rowOf = (s: Shape): Row => [s.width, s.height, s.top, s.bottom, s.left, s.right, s.feetX, s.headLeft, s.headRight, s.ends.left, s.ends.right].map((n) => Math.round(n * 10) / 10) as unknown as Row;

export type Tables = {
  /** Each carried file's hash by its address in public/ (carried.ts); none in a checkout. */
  readonly hashes: Readonly<Record<string, string>>;
  /** The art folder's manifest, or null where the page has to fetch it. */
  readonly manifest: ArtJson | null;
  /** By a painting's name: a place as a few hundred bytes (tiny.ts), a figure's measures (shapes.ts), and whoever has a body's outline (stage/outline.ts). */
  readonly tiny: Readonly<Record<string, string>>;
  readonly shapes: Readonly<Record<string, Row>>;
  readonly outlines: Readonly<Record<string, string>>;
  /** Every painting with a body in public/bodies (stage/made.ts). */
  readonly made: readonly string[];
  /** The people of the new fights (arrived.gen.ts): each fighter's painted poses, who stands by, whose face there is, and whose paintings have a body. */
  readonly poses: Readonly<Record<string, readonly string[]>>;
  readonly people: readonly string[];
  readonly faces: readonly string[];
  readonly bodies: readonly string[];
  /** The cases whose pictures are all here, or null for every case. */
  readonly cases: readonly string[] | null;
};

/** The manifest as the art folder keeps it: these three by name, the rest whole. */
export type ArtJson = { readonly characters: Readonly<Record<string, unknown>>; readonly people: Readonly<Record<string, unknown>>; readonly backgrounds: Readonly<Record<string, unknown>>; readonly [more: string]: unknown };

/** The tables as the page keeps them, which grow by what comes later. The files' hashes are carried.ts's own. */
export type Known = {
  manifest: ArtJson | null;
  readonly tiny: Record<string, string>;
  readonly shapes: Record<string, Row>;
  readonly outlines: Record<string, string>;
  readonly made: Set<string>;
  readonly poses: Record<string, readonly string[]>;
  readonly people: Set<string>;
  readonly faces: Set<string>;
  readonly bodies: Set<string>;
  cases: ReadonlySet<string> | null;
};

export function known(t: Tables): Known {
  const k: Known = { manifest: null, tiny: {}, shapes: {}, outlines: {}, made: new Set(), poses: {}, people: new Set(), faces: new Set(), bodies: new Set(), cases: new Set() };
  add(k, t);
  return k;
}

/** Takes more of the tables in. */
export function add(k: Known, t: Tables): void {
  Object.assign(HASHES, t.hashes);
  const m = k.manifest;
  if (m === null) k.manifest = t.manifest;
  else if (t.manifest !== null) k.manifest = { ...m, ...t.manifest, characters: { ...m.characters, ...t.manifest.characters }, people: { ...m.people, ...t.manifest.people }, backgrounds: { ...m.backgrounds, ...t.manifest.backgrounds } };
  Object.assign(k.tiny, t.tiny);
  Object.assign(k.shapes, t.shapes);
  Object.assign(k.outlines, t.outlines);
  Object.assign(k.poses, t.poses);
  for (const n of t.made) k.made.add(n);
  for (const n of t.people) k.people.add(n);
  for (const n of t.faces) k.faces.add(n);
  for (const n of t.bodies) k.bodies.add(n);
  k.cases = t.cases === null || k.cases === null ? null : new Set([...k.cases, ...t.cases]);
}
