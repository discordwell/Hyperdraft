// What the built route writes beside a style's finals, `<finals>/built.json`: the batch is built, from which folder and
// at what scale (built/build.ts writes it; the art check's built part reads it, check/built.ts).

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Facing } from "../people.ts";

export const RECORD = "built.json";

export type BuiltRecord = {
  readonly style: string;
  /** The built style's folder, from the repository's root. */
  readonly models: string;
  readonly hero: string;
  /** Final pixels a voxel, for every figure but one whose height the game states. */
  readonly px: number;
  readonly renderer: string;
  /** Each picture by file: what it is made from, its pose and the way it faces. */
  readonly pictures: Readonly<Record<string, { readonly from: string; readonly pose: string | null; readonly facing: Facing; readonly below?: number }>>;
  /** Each model and scene the pictures are made from, by its path in the style's folder: a hash of its text. Absent on a record written before it was kept. */
  readonly sources?: Readonly<Record<string, string>>;
};

/** A hash of a model's or a scene's text, as the record keeps it. */
export const sourceHash = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 16);

/**
 * Why a built batch is older than its models, or null (ask T6-built-skip, the second game's style stage, 2026-12-10: the
 * art check, run while a build was replacing a renamed model, read the old record and threw ENOENT on the old model's
 * path). A model or scene the record names is gone from the style's folder, or its text is not the one the batch was
 * built from: the batch is read again once it is built again. `root` is the repository's root.
 */
export function recordStale(record: BuiltRecord, root: string): string | null {
  const gone: string[] = [];
  const changed: string[] = [];
  for (const from of [...new Set(Object.values(record.pictures).map((p) => p.from))].sort()) {
    const file = join(root, record.models, from);
    if (!existsSync(file)) gone.push(from);
    else if (record.sources?.[from] !== undefined && record.sources[from] !== sourceHash(readFileSync(file, "utf8"))) changed.push(from);
  }
  if (gone.length === 0 && changed.length === 0) return null;
  const said = [
    ...(gone.length === 0 ? [] : [`${gone.join(", ")} ${gone.length === 1 ? "is" : "are"} no longer in ${record.models}`]),
    ...(changed.length === 0 ? [] : [`${changed.join(", ")} changed since`]),
  ].join(", and ");
  return `the batch is older than its models (its record, built.json, names pictures made from them): ${said}; build it again with pnpm art:build, then check it`;
}
