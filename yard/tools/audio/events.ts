// The engine's event kinds, which a game's cue table must cover (DESIGN 7.6: "The cue table comes from the engine's
// event types"). Read from the engine's own declaration, the `GameEvent` union in packages/core/src/events.ts: the
// `e` of each member. A kind the engine adds shows here the day it lands. (The repository's TypeScript is the native
// compiler, with no stable API to ask, so the declaration is read as text: each member is `| { readonly e: "<kind>"; ... }`.)

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export const EVENTS_FILE = resolve(import.meta.dirname, "../../packages/core/src/events.ts");

/** The `e` of every member of a `GameEvent` union declared in `source`, sorted. */
export function eventKinds(source: string): readonly string[] {
  const start = source.indexOf("export type GameEvent =");
  if (start < 0) throw new Error("no `export type GameEvent =` in the engine's events");
  const rest = source.slice(start);
  const end = rest.search(/\n(export |\/\*\*\n \* )/);
  const union = end < 0 ? rest : rest.slice(0, end);
  const kinds = [...union.matchAll(/\|\s*\{\s*readonly e: "([A-Za-z0-9_]+)"/g)].map((m) => m[1]!);
  if (kinds.length === 0) throw new Error("the engine's GameEvent union has no member with a string `e`");
  return [...new Set(kinds)].sort();
}

/** The engine's event kinds, from its events.ts. */
export const engineEvents = (file: string = EVENTS_FILE): readonly string[] => eventKinds(readFileSync(file, "utf8"));
