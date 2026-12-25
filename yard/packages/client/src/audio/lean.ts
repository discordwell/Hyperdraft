// The lean copies of the tunes a first minute wants (tools/audio/lean.ts makes them), for a slow line: which of the two is
// heard is the engine's to say, by packages/shell/src/art/lean.ts.

import type { BedFormat, BedId } from "./files.ts";

const FILES = import.meta.glob<string>("./lean/*.{webm,m4a}", { eager: true, query: "?url", import: "default" });

/** The lean copy of a tune, or null for one that has none. */
export const leanUrl = (id: BedId, format: BedFormat): string | null => FILES[`./lean/${id}.${format}`] ?? null;
/** How many tunes have one. */
export const LEANS = Object.keys(FILES).filter((f) => f.endsWith(".webm")).length;
