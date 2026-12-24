// What a build makes out of files and keeps for the next one: each thing by its name, made again once any of the files has
// changed. The Beast's 127 card pictures took a minute of every build of its wiki, and of the game's own, though
// nothing about them had changed since the one before (2026-12-23).

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** `make` makes the thing `name` (a file's name), or says there is none; what it made is in `dir` for as long as the text of `files` stays as it is. */
export function keptBy<T>(files: readonly string[], dir: string): (name: string, make: () => T | null) => T | null {
  // By what the files say and not by where they are, so that every checkout of one state finds the same.
  const texts = files.map((f) => createHash("sha256").update(readFileSync(f)).digest("hex")).sort();
  const from = createHash("sha256").update(texts.join()).digest("hex");
  return (name, make) => {
    const file = join(dir, `${name}.json`);
    const had = existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as { readonly from: string; readonly made: T }) : null;
    if (had?.from === from) return had.made;
    const made = make();
    if (made === null) return null;
    mkdirSync(dir, { recursive: true });
    // Two builds may keep the same thing at once: a reader finds the one or the other, whole.
    const making = `${file}.${process.pid}`;
    writeFileSync(making, JSON.stringify({ from, made }));
    renameSync(making, file);
    return made;
  };
}
