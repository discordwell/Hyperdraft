// Where a session keeps what its player must not see: the seed, and the state with the pile in its order. Until 2026-12-25 both
// lay in the player's own folder, which its brief lets it read, so a language model could have known what comes
// (docs/yard/players/SEARCH.md 5). They lie apart now, by a name that the folder's session.json gives; a run from before has all of
// it in its folder and is read there.

import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const root = (): string => process.env["YARD_SESSIONS"] ?? join(homedir(), ".yard", "sessions");

/** A new place, and its name for the player's folder. */
export function keepAway(): { readonly kept: string; readonly at: string } {
  const kept = randomUUID(), at = join(root(), kept);
  mkdirSync(at, { recursive: true });
  return { kept, at };
}

/** Where the run in `dir` keeps it: `file` is the folder's own session.json. */
export function keptOf(dir: string, file: string): string {
  const path = join(dir, file);
  if (!existsSync(path)) return dir;
  const { kept } = JSON.parse(readFileSync(path, "utf8")) as { readonly kept?: unknown };
  return typeof kept === "string" && /^[0-9a-f-]+$/.test(kept) ? join(root(), kept) : dir;
}
