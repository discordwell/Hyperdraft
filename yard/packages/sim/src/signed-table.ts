// The run policy table a build keeps in its own game's folder, said to be that game's.
//
// A kit file (kit.ts). Builds of 2026-12-22 refuse a table that names no game and prices no card, their own among them, so
// their strongest player could not be made. The folder says whose it is: such a build is handed the same table with the
// game's name in it. The build's own file stays as it was.

import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

/** `flags` with the table they name in `folder`, the game's own, replaced by a copy that names the game; null where none is, or it names one. */
export function signedFlags(flags: readonly string[], yard: string, folder: string, game: { readonly id: string; readonly name: string }): string[] | null {
  const i = flags.indexOf("--policy");
  const path = i === -1 ? undefined : flags[i + 1];
  if (path === undefined || !resolve(yard, path).startsWith(resolve(folder) + sep) || !existsSync(resolve(yard, path))) return null;
  const table = JSON.parse(readFileSync(resolve(yard, path), "utf8")) as { fitted?: unknown };
  if (table.fitted !== undefined) return null;
  const text = JSON.stringify({ ...table, fitted: { game: game.id, name: game.name } });
  const to = join(tmpdir(), `yard-table-${game.id}-${createHash("sha256").update(text).digest("hex").slice(0, 12)}.json`);
  if (!existsSync(to)) {
    const part = `${to}.${process.pid}-${randomBytes(3).toString("hex")}`;
    writeFileSync(part, text);
    renameSync(part, to);
  }
  return flags.map((f, k) => (k === i + 1 ? to : f));
}
