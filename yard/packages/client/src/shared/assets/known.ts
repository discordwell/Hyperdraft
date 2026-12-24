// The page's tables of its pictures (tables.ts). In a checkout they are whole, from the generated lists. A build writes
// this file anew (scripts/carry.ts): the page's script then holds what a run's opening can show, and rest.ts the rest.

import { BODIES, FACES, PEOPLE, POSES } from "../../assets/arrived.gen.ts";
import { SHAPES } from "./shapes.gen.ts";
import { known } from "./tables.ts";
import { TINY } from "./tiny.gen.ts";

declare const __BODIES__: readonly string[] | undefined;
declare const __OUTLINES__: Readonly<Record<string, string>> | undefined;

export const KNOWN = known({
  hashes: {},
  manifest: null,
  tiny: TINY,
  shapes: SHAPES,
  outlines: typeof __OUTLINES__ === "undefined" ? {} : __OUTLINES__,
  made: typeof __BODIES__ === "undefined" ? [] : __BODIES__,
  poses: POSES,
  people: PEOPLE,
  faces: FACES,
  bodies: BODIES,
  cases: null,
});
