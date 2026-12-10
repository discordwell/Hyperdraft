// A planted copy of one of the game's modules, for a deliberate break's test (synthesis 16.3): the file with each
// `[find, replace]` applied in turn, loaded from a scratch folder with its imports pointed back at the real ones.

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";

/**
 * The module at `file` with one defect in it. Each `find` must be in the file exactly once. A defect that is a counter
 * needs its declaration, its count and its read, so it takes three edits.
 */
export async function plantedCopy<M>(file: URL, ...edits: readonly (readonly [find: string, replace: string])[]): Promise<M> {
  let src = readFileSync(file, "utf8");
  for (const [find, replace] of edits) {
    expect(src.split(find).length - 1, `the planted line is in ${basename(fileURLToPath(file))} once: ${find}`).toBe(1);
    src = src.replace(find, () => replace);
  }
  const text = src.replace(/from "(\.{1,2}\/[^"]+)"/g, (_, rel: string) => `from ${JSON.stringify(fileURLToPath(new URL(rel, file)))}`);
  const dir = mkdtempSync(join(tmpdir(), "delve-plant-"));
  try {
    const copy = join(dir, basename(fileURLToPath(file)));
    writeFileSync(copy, text);
    return (await import(copy)) as M;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
