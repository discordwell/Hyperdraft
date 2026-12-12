// What made each of a game's records (harness unit HU, 2026-12-11): the client build it read and a hash of the code
// that made it, the record's step and everything it imports (harness/run/modules.ts `graphHash`). A record of the
// build that other code made (a fix to the facts step, the resize sweep or the whole-game test reached the trunk after
// it was made) is not the gate's: the gate makes it again (harness/run/records.ts), and never reads it as new. The
// stamps are `loops/.cache/<id>/made.json`, written by each step as it writes its record.
//
// Before this, a record was held to its client build and its walker alone, so a regate after a harness fix to the code
// that writes a record, but not to the client, read the record the old code made (ask: the third game's regate after
// HT, gap 6 of harness unit HU).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { graphHash } from "../harness/run/modules.ts";

/** The records a step stamps, and the step that makes each, from the repository's root. */
export const MAKERS = { facts: "yard/loops/facts.ts", resize: "yard/loops/resize.ts", whole: "yard/loops/whole.ts" } as const;
export type Made = keyof typeof MAKERS;

/** A record's stamp: the client build it read, the code that made it, and when. */
export type Stamp = { readonly build: string; readonly maker: string; readonly at: string };

const REPO = fileURLToPath(new URL("../..", import.meta.url));
const MEMO = new Map<string, string>();

/** The hash of the code that makes `kind`, as this checkout holds it (once a process). */
export function makerOf(kind: Made): string {
  let h = MEMO.get(kind);
  if (h === undefined) MEMO.set(kind, (h = graphHash(REPO, [MAKERS[kind]])));
  return h;
}

/** Where a game's stamps are kept under a yard/ folder. */
export const madeFile = (root: string, gameId: string): string => join(root, "loops", ".cache", gameId, "made.json");

const read = (root: string, gameId: string): Partial<Record<Made, Stamp>> => {
  try {
    return JSON.parse(readFileSync(madeFile(root, gameId), "utf8")) as Partial<Record<Made, Stamp>>;
  } catch {
    return {};
  }
};

/** Files the stamp of a record a step just wrote of `build`. */
export function stampMade(root: string, gameId: string, kind: Made, build: string): void {
  const file = madeFile(root, gameId);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify({ ...read(root, gameId), [kind]: { build, maker: makerOf(kind), at: new Date().toISOString() } }, null, 1)}\n`);
}

/** Why the record of `build` under `root` was not made by this code, or null when it was. */
export function madeWhy(root: string, gameId: string, kind: Made, build: string): string | null {
  const s = read(root, gameId)[kind];
  const cmd = kind === "facts" ? `pnpm gfx --game ${gameId}` : kind === "resize" ? `node loops/resize.ts --game ${gameId}` : `pnpm full --game ${gameId}`;
  if (s === undefined || s.build !== build) return `no stamp says what code made it (${existsSync(madeFile(root, gameId)) ? `${kind} is not stamped for build ${build}` : "loops/.cache/<id>/made.json is missing"}): \`${cmd}\` makes it again`;
  if (s.maker !== makerOf(kind)) return `it was made by other code (${MAKERS[kind]} and what it imports: ${s.maker}, now ${makerOf(kind)}): \`${cmd}\` makes it again`;
  return null;
}
