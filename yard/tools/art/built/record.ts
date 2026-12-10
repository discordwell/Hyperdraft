// What the built route writes beside a style's finals, `<finals>/built.json`: the batch is built, from which folder and
// at what scale (built/build.ts writes it; the art check's built part reads it, check/built.ts).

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
};
